import {
  ApiError,
  dispatchSessionInvalid,
  toApiError,
  type ApiErrorField,
} from "@/lib/api";
import {
  prepareImageForUpload,
  type PreparedImage,
} from "@/lib/image-compression";

export const UPLOAD_PURPOSES = [
  "category",
  "profile",
  "operator-profile",
  "waste",
  "collection-proof",
] as const;

export type UploadPurpose = (typeof UPLOAD_PURPOSES)[number];

/** Response `data` shape returned by `POST /api/uploads`. */
export interface UploadedImage {
  id: string;
  purpose: UploadPurpose;
  url: string;
  publicId: string;
  width: number;
  height: number;
  bytes: number;
  format: "jpg" | "png" | "webp";
  createdAt: string;
}

export interface UploadImageOptions {
  purpose: UploadPurpose;
  /** Called with a 0–100 percentage while the file is in flight. */
  onProgress?: (percent: number) => void;
  /** Called when client-side preparation (decode/resize/compress) starts. */
  onPrepare?: () => void;
  /** Called once the browser has prepared the file, before the request starts. */
  onPrepared?: (info: {
    compressed: boolean;
    bytes: number;
    originalBytes: number;
  }) => void;
  /** Optional abort signal; aborts the in-flight request. */
  signal?: AbortSignal;
  /** Set false for probes that shouldn't broadcast session-invalid events. */
  notifyOnAuthError?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseFields(value: unknown): ApiErrorField[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    if (typeof item.path !== "string" || typeof item.message !== "string") return [];
    return [{ path: item.path, message: item.message }];
  });
}

function parseUploadDto(payload: unknown): UploadedImage | null {
  if (!isRecord(payload) || !isRecord(payload.data)) return null;
  const data = payload.data;
  if (
    typeof data.id !== "string" ||
    typeof data.url !== "string" ||
    typeof data.publicId !== "string" ||
    typeof data.purpose !== "string" ||
    typeof data.width !== "number" ||
    typeof data.height !== "number" ||
    typeof data.bytes !== "number" ||
    typeof data.format !== "string" ||
    typeof data.createdAt !== "string"
  ) {
    return null;
  }
  if (!(UPLOAD_PURPOSES as readonly string[]).includes(data.purpose)) return null;
  if (data.format !== "jpg" && data.format !== "png" && data.format !== "webp") {
    return null;
  }
  return {
    id: data.id,
    purpose: data.purpose as UploadPurpose,
    url: data.url,
    publicId: data.publicId,
    width: data.width,
    height: data.height,
    bytes: data.bytes,
    format: data.format,
    createdAt: data.createdAt,
  };
}

function normalizeXhrError(status: number, payload: unknown): ApiError {
  const apiError = toApiError(status, payload);
  // The server's upload route uses the standard `{ error: { code, message } }`
  // envelope; `toApiError` already handles both envelopes. Normalize the
  // generic fallback messages for statuses that carry no server message.
  if (apiError.fields.length === 0 && isRecord(payload) && isRecord(payload.error)) {
    return new ApiError(
      status,
      apiError.code,
      apiError.message,
      parseFields(payload.error.fields),
    );
  }
  return apiError;
}

/**
 * Sends one prepared image as multipart form data (`image` + `purpose`) to
 * Express through the same-origin `/api/uploads` route.
 *
 * Uses XMLHttpRequest rather than fetch so the UI can show real upload
 * progress. Errors are normalized to `ApiError` exactly like `apiFetch`, and
 * 401 / disabled-account 403 responses broadcast the session-invalid event.
 */
export function sendPreparedImage(
  prepared: PreparedImage,
  options: UploadImageOptions,
): Promise<UploadedImage> {
  return new Promise<UploadedImage>((resolve, reject) => {
    const { signal, notifyOnAuthError = true } = options;

    if (signal?.aborted) {
      reject(new DOMException("The upload was aborted.", "AbortError"));
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/uploads");
    xhr.setRequestHeader("Accept", "application/json");
    xhr.responseType = "text";

    const form = new FormData();
    form.append("purpose", options.purpose);
    form.append(
      "image",
      new File([prepared.blob], prepared.filename, { type: prepared.mime }),
      prepared.filename,
    );

    function cleanup() {
      signal?.removeEventListener("abort", handleAbort);
    }

    function handleAbort() {
      xhr.abort();
    }

    signal?.addEventListener("abort", handleAbort, { once: true });

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || event.total === 0) return;
      const percent = Math.min(99, Math.round((event.loaded / event.total) * 100));
      options.onProgress?.(percent);
    };

    xhr.onerror = () => {
      cleanup();
      reject(
        new ApiError(
          0,
          "NETWORK_ERROR",
          "We couldn't reach the server. Check your connection and try again.",
        ),
      );
    };

    xhr.onabort = () => {
      cleanup();
      reject(new DOMException("The upload was aborted.", "AbortError"));
    };

    xhr.onload = () => {
      cleanup();
      const status = xhr.status;
      const text = typeof xhr.response === "string" ? xhr.response : "";
      let payload: unknown;
      if (text) {
        try {
          payload = JSON.parse(text);
        } catch {
          payload = undefined;
        }
      }

      if (status >= 200 && status < 300) {
        const upload = parseUploadDto(payload);
        if (!upload) {
          reject(
            new ApiError(
              502,
              "INVALID_RESPONSE",
              "The server returned an unexpected response. Please try again.",
            ),
          );
          return;
        }
        options.onProgress?.(100);
        resolve(upload);
        return;
      }

      const apiError = normalizeXhrError(status, payload);
      if (
        notifyOnAuthError &&
        (status === 401 || (status === 403 && apiError.code === "ACCOUNT_DISABLED"))
      ) {
        dispatchSessionInvalid({ code: apiError.code, status });
      }
      reject(apiError);
    };

    xhr.send(form);
  });
}

/**
 * Full upload pipeline: validate/prepare/compress the image in the browser,
 * then upload it to `POST /api/uploads` for ImgBB storage.
 */
export async function uploadImage(
  file: File,
  options: UploadImageOptions,
): Promise<UploadedImage> {
  options.onPrepare?.();
  options.onProgress?.(0);

  const prepared = await prepareImageForUpload(file);
  if (options.signal?.aborted) {
    throw new DOMException("The upload was aborted.", "AbortError");
  }

  options.onPrepared?.({
    compressed: prepared.compressed,
    bytes: prepared.bytes,
    originalBytes: prepared.originalBytes,
  });
  return sendPreparedImage(prepared, options);
}

/** Human-readable size label for upload summaries. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 102.4) / 10} KB`;
  return `${Math.round((bytes / (1024 * 1024)) * 100) / 100} MB`;
}
