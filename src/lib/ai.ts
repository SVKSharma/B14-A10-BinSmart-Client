import { apiFetchData } from "@/lib/api";

/**
 * Client contract for the Bin Smart AI recycling assistant (Section 29).
 * Mirrors the server's `POST /api/ai/chat` limits and strict body schema:
 * one new message plus optional prior history (max 10 user/assistant turns,
 * each ≤2000 chars). Chat history lives only in component memory.
 */

export const AI_MESSAGE_MAX_LENGTH = 2_000;
export const AI_HISTORY_MAX_MESSAGES = 10;
export const AI_HISTORY_MESSAGE_MAX_LENGTH = 2_000;

export type AiChatRole = "user" | "assistant";

export interface AiChatHistoryMessage {
  role: AiChatRole;
  content: string;
}

export interface AiChatRequest {
  message: string;
  history?: AiChatHistoryMessage[];
}

/** Response from `POST /api/ai/chat`. */
export interface AiChatResponse {
  reply: string;
  /** ISO timestamp when the server generated the reply. */
  generatedAt: string;
}

export interface AiSuggestedPrompt {
  id: string;
  /** Short chip label shown in the UI. */
  label: string;
  /** Full question sent to the assistant. */
  prompt: string;
}

/** Suggested questions covering the assistant's supported waste topics. */
export const AI_SUGGESTED_PROMPTS: readonly AiSuggestedPrompt[] = [
  {
    id: "plastic-bottle",
    label: "Where do plastic bottles go?",
    prompt:
      "Which Bin Smart waste category should I use for clean plastic bottles, and how should I prepare them?",
  },
  {
    id: "paper-recycling",
    label: "How is paper recycled?",
    prompt: "How is paper recycled, and how should I prepare paper and cardboard for collection?",
  },
  {
    id: "accepted-waste",
    label: "What waste does Bin Smart accept?",
    prompt: "Which types of waste does Bin Smart accept for collection?",
  },
  {
    id: "request-pickup",
    label: "How do I request a pickup?",
    prompt: "How do I create a collection request on Bin Smart, and what happens after I submit it?",
  },
  {
    id: "e-waste",
    label: "How do I dispose of old electronics?",
    prompt:
      "How should I handle old electronics, batteries and chargers — are they e-waste, and what safety steps matter?",
  },
  {
    id: "reduce-waste",
    label: "Tips to reduce kitchen waste",
    prompt: "Give me practical tips to reduce and reuse organic kitchen waste at home.",
  },
];

/**
 * Sends one chat turn to `POST /api/ai/chat`. No streaming and no
 * persistence — callers keep the conversation in memory.
 */
export async function sendAiChat(
  payload: AiChatRequest,
  signal?: AbortSignal,
): Promise<AiChatResponse> {
  return apiFetchData<AiChatResponse>("/api/ai/chat", {
    method: "POST",
    body: payload,
    signal,
  });
}

/**
 * Builds a server-safe history slice: last 10 messages only, roles normalized
 * to user/assistant, blank content dropped and each message clamped to the
 * server's 2000-character per-message limit.
 */
export function buildAiChatHistory(
  messages: ReadonlyArray<{ role: AiChatRole; content: string }>,
): AiChatHistoryMessage[] {
  return messages
    .filter((message) => message.content.trim().length > 0)
    .slice(-AI_HISTORY_MAX_MESSAGES)
    .map((message) => ({
      role: message.role,
      content: message.content.trim().slice(0, AI_HISTORY_MESSAGE_MAX_LENGTH),
    }));
}
