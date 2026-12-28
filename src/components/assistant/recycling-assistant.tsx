"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  CircleAlertIcon,
  LeafIcon,
  LightbulbIcon,
  MessageCircleIcon,
  RecycleIcon,
  RotateCcwIcon,
  SendIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Trash2Icon,
  UserRoundIcon,
} from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "cn";
import { getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import {
  AI_MESSAGE_MAX_LENGTH,
  AI_SUGGESTED_PROMPTS,
  buildAiChatHistory,
  sendAiChat,
  type AiChatHistoryMessage,
  type AiChatRole,
} from "@/lib/ai";
import { PageHeader } from "@/components/dashboard/page-header";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

interface ChatMessage {
  id: string;
  role: AiChatRole;
  content: string;
}

interface FailedTurn {
  message: string;
  /** History that was sent with the failed message, reused when retrying. */
  history: AiChatHistoryMessage[];
}

const CAPABILITIES: ReadonlyArray<{
  icon: typeof RecycleIcon;
  title: string;
  description: string;
}> = [
  {
    icon: RecycleIcon,
    title: "Explain waste categories",
    description: "What belongs in each Bin Smart category and how to prepare it.",
  },
  {
    icon: SparklesIcon,
    title: "Suggest the right category",
    description: "Describe an item and get the closest matching category.",
  },
  {
    icon: LeafIcon,
    title: "Explain recycling",
    description: "How plastic, paper, glass and metal are processed and reused.",
  },
  {
    icon: MessageCircleIcon,
    title: "Guide pickup requests",
    description: "How collection requests work from submission to completion.",
  },
  {
    icon: LightbulbIcon,
    title: "Share reduction tips",
    description: "Practical ways to reduce, reuse, clean and segregate waste.",
  },
];

const KEEP_IN_MIND: ReadonlyArray<{
  icon: typeof ShieldCheckIcon;
  text: string;
}> = [
  {
    icon: ShieldCheckIcon,
    text: "I can't see your account, collection requests, payments, fees or platform statistics. Check the Overview, My Requests and Payments pages in the dashboard for live details.",
  },
  {
    icon: LightbulbIcon,
    text: "I explain general recycling guidance. Exact fees are calculated by Bin Smart after your waste is weighed — never from a chat estimate.",
  },
  {
    icon: SparklesIcon,
    text: "AI answers can occasionally be imperfect. If you're unsure which category to choose, confirm on the Waste Categories page before submitting a request.",
  },
];

const MARKDOWN_COMPONENTS: Components = {
  a: ({ children, ...props }) => (
    <a {...props} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
  table: ({ children, ...props }) => (
    <div className="my-2 max-w-full overflow-x-auto">
      <table {...props}>{children}</table>
    </div>
  ),
};

const MARKDOWN_CLASS =
  "min-w-0 text-sm leading-relaxed break-words [overflow-wrap:anywhere] " +
  "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0 " +
  "[&_p]:my-1.5 [&_p]:leading-relaxed " +
  "[&_h1]:mt-3 [&_h1]:mb-1.5 [&_h1]:text-base [&_h1]:font-semibold [&_h1]:tracking-tight " +
  "[&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:text-[0.95rem] [&_h2]:font-semibold " +
  "[&_h3]:mt-2.5 [&_h3]:mb-1 [&_h3]:text-sm [&_h3]:font-semibold " +
  "[&_h4]:mt-2 [&_h4]:mb-1 [&_h4]:text-sm [&_h4]:font-semibold " +
  "[&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 " +
  "[&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 " +
  "[&_li]:pl-0.5 [&_li>p]:my-0.5 [&_li>ul]:my-1 [&_li>ol]:my-1 " +
  "[&_strong]:font-semibold [&_em]:italic " +
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 " +
  "[&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground " +
  "[&_pre]:my-2 [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-background/70 [&_pre]:p-3 [&_pre]:text-xs [&_pre]:ring-1 [&_pre]:ring-foreground/10 " +
  "[&_code]:rounded [&_code]:bg-background/70 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.85em] " +
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0 " +
  "[&_hr]:my-3 [&_hr]:border-border " +
  "[&_table]:my-0 [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs " +
  "[&_th]:border [&_th]:border-border [&_th]:bg-background/60 [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_th]:font-medium " +
  "[&_td]:border [&_td]:border-border [&_td]:px-2 [&_td]:py-1 [&_td]:align-top";

/** Renders assistant replies (CommonMark + GFM) safely as formatted JSX. */
function AssistantMarkdown({ content }: { content: string }) {
  return (
    <div className={MARKDOWN_CLASS} data-slot="assistant-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={MARKDOWN_COMPONENTS}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function AssistantAvatar() {
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
    >
      <RecycleIcon className="size-4" />
    </span>
  );
}

function MessageBubble({
  role,
  content,
  pending = false,
  failed = false,
}: {
  role: AiChatRole;
  content: string;
  pending?: boolean;
  failed?: boolean;
}) {
  const isUser = role === "user";
  return (
    <li
      data-slot="assistant-message"
      data-role={role}
      data-pending={pending || undefined}
      data-failed={failed || undefined}
      className={cn(
        "flex items-start gap-2.5",
        isUser ? "justify-end" : "justify-start",
        pending && "opacity-90",
      )}
    >
      {!isUser ? <AssistantAvatar /> : null}
      <div
        className={cn(
          "max-w-[86%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words sm:max-w-[80%]",
          isUser
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md bg-muted/70 text-foreground ring-1 ring-foreground/5",
          failed && "ring-2 ring-destructive/50",
        )}
      >
        <span className="sr-only">
          {isUser ? "You" : "Bin Smart recycling assistant"} said:{" "}
        </span>
        {isUser ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          <AssistantMarkdown content={content} />
        )}
        {pending ? (
          <span className="mt-1 flex items-center gap-1.5 text-[11px] opacity-80">
            <Spinner className="size-3" label="Sending your message" />
            Sending…
          </span>
        ) : null}
        {failed ? (
          <span className="mt-1 block text-[11px] opacity-90">
            Not sent — use Try again below.
          </span>
        ) : null}
      </div>
      {isUser ? (
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-foreground"
        >
          <UserRoundIcon className="size-4" />
        </span>
      ) : null}
    </li>
  );
}

function AssistantThinkingBubble() {
  return (
    <li
      data-slot="assistant-message-loading"
      className="flex items-start justify-start gap-2.5"
    >
      <AssistantAvatar />
      <div className="rounded-2xl rounded-bl-md bg-muted/70 px-3.5 py-3 text-sm text-muted-foreground ring-1 ring-foreground/5">
        <span className="flex items-center gap-2 text-xs">
          <Spinner className="size-3.5" label="Assistant is thinking" />
          Thinking about your recycling question…
        </span>
        <span className="mt-2 flex gap-1" aria-hidden="true">
          <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground/60 motion-reduce:animate-none" />
          <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground/60 [animation-delay:150ms] motion-reduce:animate-none" />
          <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground/60 [animation-delay:300ms] motion-reduce:animate-none" />
        </span>
      </div>
    </li>
  );
}

/**
 * Customer AI recycling assistant at `/dashboard/assistant` (Section 29).
 *
 * Consumes `POST /api/ai/chat` with an in-memory conversation (never
 * persisted). Supports suggested prompts, multi-turn context (last 10
 * messages), Enter-to-send with Shift+Enter newlines, a thinking indicator,
 * friendly error + retry for failed turns, clear chat, and responsive /
 * screen-reader friendly layout. The assistant is general guidance only and
 * never displays or fabricates account records.
 */
export function RecyclingAssistant() {
  const navConfig = getRoleNavConfig("customer");
  const accent = ACCENT_STYLES[navConfig.accent];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState<FailedTurn | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const idCounterRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const conversationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = conversationRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages.length, pendingMessage, failed, isSending]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  function nextMessageId(): string {
    idCounterRef.current += 1;
    return `chat-${idCounterRef.current}`;
  }

  async function submitMessage(rawMessage: string, history: AiChatHistoryMessage[]) {
    const message = rawMessage.trim();
    if (!message || isSending) return;
    if (message.length > AI_MESSAGE_MAX_LENGTH) {
      setError(
        `Keep your question to ${AI_MESSAGE_MAX_LENGTH} characters or fewer.`,
      );
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setFailed(null);
    setPendingMessage(message);
    setIsSending(true);

    try {
      const result = await sendAiChat({ message, history }, controller.signal);
      if (controller.signal.aborted || abortRef.current !== controller) return;
      const userId = nextMessageId();
      const assistantId = nextMessageId();
      setMessages((previous) => [
        ...previous,
        { id: userId, role: "user", content: message },
        { id: assistantId, role: "assistant", content: result.reply },
      ]);
      setPendingMessage(null);
    } catch (caught) {
      if (controller.signal.aborted || abortRef.current !== controller) return;
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setPendingMessage(null);
      setFailed({ message, history });
      setError(
        getApiErrorMessage(
          caught,
          "The recycling assistant couldn't reply. Please try again.",
        ),
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsSending(false);
      }
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;
    void submitMessage(input, buildAiChatHistory(messages));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (isSending) return;
    void submitMessage(input, buildAiChatHistory(messages));
  }

  function handleSuggestion(prompt: string) {
    if (isSending) return;
    void submitMessage(prompt, buildAiChatHistory(messages));
  }

  function handleRetry() {
    if (!failed || isSending) return;
    void submitMessage(failed.message, failed.history);
  }

  function handleClear() {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setPendingMessage(null);
    setFailed(null);
    setError(null);
    setInput("");
    setIsSending(false);
  }

  const trimmedInputLength = input.trim().length;
  const isOverLimit = input.length > AI_MESSAGE_MAX_LENGTH;
  const canSend = trimmedInputLength > 0 && !isSending && !isOverLimit;
  const showEmptyState =
    messages.length === 0 && !pendingMessage && !failed && !isSending;
  const clearDisabled =
    messages.length === 0 && !pendingMessage && !failed && !isSending && !error;

  return (
    <div data-slot="recycling-assistant" className="space-y-6">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-full", accent.railMarker)}
            />
            {navConfig.workspaceLabel}
          </span>
        }
        title="Recycling questions, answered."
        description="Bin Smart's AI recycling educator explains waste categories, how materials are recycled and how pickups work. It never sees your account, requests, payments or platform records."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10"
            onClick={handleClear}
            disabled={clearDisabled}
            data-slot="assistant-clear"
          >
            <Trash2Icon aria-hidden="true" />
            Clear chat
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:items-start">
        <section
          aria-label="Chat with the Bin Smart recycling assistant"
          className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
        >
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
              >
                <RecycleIcon className="size-4" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-base leading-tight font-medium tracking-[-0.015em] text-foreground">
                  Recycling assistant
                </h2>
                <p className="text-xs text-muted-foreground">
                  General waste &amp; recycling guidance · AI-generated
                </p>
              </div>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              Up to 10 earlier messages kept in context
            </span>
          </header>

          <div
            ref={conversationRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            aria-label="Conversation with Bin Smart recycling assistant"
            aria-busy={isSending || undefined}
            data-slot="assistant-conversation"
            className="max-h-[30rem] min-h-72 flex-1 overflow-y-auto px-4 py-5 sm:min-h-80 sm:px-5"
          >
            {showEmptyState ? (
              <div className="flex h-full min-h-60 flex-col items-center justify-center gap-3 px-2 py-6 text-center">
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"
                >
                  <SparklesIcon className="size-5" />
                </span>
                <div className="max-w-md space-y-1.5">
                  <p className="font-display text-lg font-medium tracking-[-0.02em] text-foreground">
                    Ask anything about waste and recycling
                  </p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Sorting a tricky item, wondering how something is recycled,
                    or planning a pickup request — pick a suggested question
                    below or type your own.
                  </p>
                </div>
              </div>
            ) : (
              <ol className="space-y-4" aria-label="Chat messages">
                {messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    role={message.role}
                    content={message.content}
                  />
                ))}
                {pendingMessage ? (
                  <MessageBubble role="user" content={pendingMessage} pending />
                ) : null}
                {isSending ? <AssistantThinkingBubble /> : null}
                {failed && !isSending ? (
                  <MessageBubble role="user" content={failed.message} failed />
                ) : null}
              </ol>
            )}
          </div>

          {error ? (
            <div className="px-4 pt-3 sm:px-5">
              <FormAlert tone="error">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span>
                    {failed ? "Your message wasn't sent. " : ""}
                    {error}
                  </span>
                  {failed ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={handleRetry}
                      loading={isSending}
                      data-slot="assistant-retry"
                    >
                      {!isSending ? <RotateCcwIcon aria-hidden="true" /> : null}
                      Try again
                    </Button>
                  ) : null}
                </div>
              </FormAlert>
            </div>
          ) : null}

          <div
            data-slot="assistant-suggestions"
            className="mt-4 border-t border-border px-4 pt-4 sm:px-5"
          >
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Try asking
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {AI_SUGGESTED_PROMPTS.map((suggestion) => (
                <li key={suggestion.id}>
                  <button
                    type="button"
                    disabled={isSending}
                    onClick={() => handleSuggestion(suggestion.prompt)}
                    data-slot="assistant-suggestion"
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
                  >
                    {suggestion.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <form
            onSubmit={handleFormSubmit}
            data-slot="assistant-composer"
            className="mt-4 border-t border-border px-4 py-4 sm:px-5"
          >
            <label htmlFor="assistant-message" className="sr-only">
              Message to the recycling assistant
            </label>
            <Textarea
              id="assistant-message"
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                if (error && !failed) setError(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask about waste categories, recycling or pickup steps…"
              maxLength={AI_MESSAGE_MAX_LENGTH}
              aria-invalid={isOverLimit || undefined}
              aria-describedby="assistant-composer-hint"
              className="max-h-48 min-h-20 resize-none overflow-y-auto"
            />
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <p
                id="assistant-composer-hint"
                className="text-xs leading-relaxed text-muted-foreground"
              >
                Enter to send · Shift + Enter for a new line ·{" "}
                <span className="metric">
                  {input.length}/{AI_MESSAGE_MAX_LENGTH}
                </span>
              </p>
              <Button
                type="submit"
                size="sm"
                disabled={!canSend}
                loading={isSending}
                data-slot="assistant-send"
              >
                {!isSending ? <SendIcon aria-hidden="true" /> : null}
                {isSending ? "Thinking…" : "Send"}
              </Button>
            </div>
            {isOverLimit ? (
              <p className="mt-2 text-xs text-destructive" role="alert">
                Keep your question to {AI_MESSAGE_MAX_LENGTH} characters or
                fewer.
              </p>
            ) : null}
          </form>
        </section>

        <aside className="min-w-0 space-y-4" aria-label="Assistant guidance">
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-lg font-medium tracking-[-0.02em]">
                What I can help with
              </CardTitle>
              <CardDescription>
                Practical waste-sorting and recycling education, grounded in
                Bin Smart&apos;s active categories.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3.5">
                {CAPABILITIES.map((capability) => (
                  <li key={capability.title} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                    >
                      <capability.icon className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {capability.title}
                      </p>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {capability.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display text-lg font-medium tracking-[-0.02em]">
                Keep in mind
              </CardTitle>
              <CardDescription>
                What the assistant can and cannot do.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {KEEP_IN_MIND.map((item) => (
                  <li key={item.text} className="flex items-start gap-2.5">
                    <item.icon
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    />
                    <span className="text-xs leading-relaxed text-muted-foreground">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-muted/50 px-3 py-2.5">
                <CircleAlertIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Never share passwords, verification codes or payment details
                  in chat. Your conversation stays in this browser tab and is
                  not saved.
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
