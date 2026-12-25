/**
 * Client-side image preparation for uploads. The server enforces the hard
 * limits (4 MB, JPG/PNG/WebP by magic bytes, max dimension); this module is a
 * convenience layer that resizes/compresses large photos in the browser first
 * so most phone photos upload comfortably under the 4 MB limit.
 */

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
/** Leave headroom for multipart boundaries and ImgBB base64 overhead. */
export const CLIENT_UPLOAD_TARGET_BYTES = 3_500_000;
/** Refuse to decode enormous source files before touching canvas memory. */
export const MAX_CLIENT_SOURCE_BYTES = 25 * 1024 * 1024;
export const MAX_CLIENT_DIMENSION = 2560;

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
type AllowedMime = (typeof ALLOWED_MIME_TYPES)[number];

const EXTENSION_TO_MIME: Record<string, AllowedMime> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const MIME_TO_EXTENSION: Record<AllowedMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export class ImagePreparationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImagePreparationError";
  }
}

export interface PreparedImage {
  blob: Blob;
  filename: string;
  mime: string;
  compressed: boolean;
  bytes: number;
  originalBytes: number;
}

const DAMAGED_IMAGE_MESSAGE =
  "That image file appears to be damaged. Try another image.";
const UNSUPPORTED_IMAGE_MESSAGE = "Choose a JPG, PNG or WebP image.";

function isAllowedMime(value: string): value is AllowedMime {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(value);
}

/** Trusts a non-empty browser MIME; falls back to the extension only if empty. */
export function resolveAllowedMime(file: Pick<File, "name" | "type">): AllowedMime | null {
  const declared = file.type.toLowerCase();
  if (declared.length > 0) return isAllowedMime(declared) ? declared : null;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_TO_MIME[extension] ?? null;
}

function replaceExtension(filename: string, extension: string): string {
  const base = filename.replace(/\.[^./\\]+$/, "").trim() || "image";
  return `${base}.${extension}`;
}

interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
}

async function decodeImage(blob: Blob): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(blob);
      if (bitmap.width > 0 && bitmap.height > 0) {
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          release: () => bitmap.close(),
        };
      }
      bitmap.close();
    } catch {
      // Fall through to the <img> decoder (older browsers / odd codecs).
    }
  }

  const url = URL.createObjectURL(blob);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("decode-failed"));
      element.src = url;
    });
    if (image.naturalWidth < 1 || image.naturalHeight < 1) {
      throw new Error("decode-failed");
    }
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      release: () => URL.revokeObjectURL(url),
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(
            new ImagePreparationError(
              "We couldn't prepare that image. Try a smaller JPG or PNG.",
            ),
          );
        }
      },
      type,
      quality,
    );
  });
}

/**
 * Returns a blob ready for `POST /api/uploads`. Small, already-allowed images
 * pass through untouched; larger files are decoded, scaled to at most 2560 px
 * on the longest side and encoded to WebP under the client target size.
 */
export async function prepareImageForUpload(file: File): Promise<PreparedImage> {
  const mime = resolveAllowedMime(file);
  if (!mime) {
    throw new ImagePreparationError(UNSUPPORTED_IMAGE_MESSAGE);
  }
  if (file.size === 0) {
    throw new ImagePreparationError("That file is empty. Choose another image.");
  }
  if (file.size > MAX_CLIENT_SOURCE_BYTES) {
    throw new ImagePreparationError(
      "That image is larger than 25 MB. Choose a smaller image.",
    );
  }

  if (file.size <= CLIENT_UPLOAD_TARGET_BYTES) {
    return {
      blob: file,
      filename: file.name || `image.${MIME_TO_EXTENSION[mime]}`,
      mime,
      compressed: false,
      bytes: file.size,
      originalBytes: file.size,
    };
  }

  let decoded: DecodedImage;
  try {
    decoded = await decodeImage(file);
  } catch {
    throw new ImagePreparationError(DAMAGED_IMAGE_MESSAGE);
  }

  try {
    const longestSide = Math.max(decoded.width, decoded.height);
    let scale = Math.min(1, MAX_CLIENT_DIMENSION / longestSide);

    for (let attempt = 0; attempt < 6; attempt += 1) {
      const targetWidth = Math.max(1, Math.round(decoded.width * scale));
      const targetHeight = Math.max(1, Math.round(decoded.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const context = canvas.getContext("2d");
      if (!context) {
        throw new ImagePreparationError(
          "Your browser couldn't prepare this image. Try a smaller JPG or PNG.",
        );
      }
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(decoded.source, 0, 0, targetWidth, targetHeight);

      let encoded: Blob;
      try {
        // WebP keeps transparency at a much smaller size than PNG; browsers
        // without a WebP encoder fall back to PNG per the canvas spec, which
        // is also accepted by the server.
        encoded = await canvasToBlob(canvas, "image/webp", 0.86);
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }

      if (encoded.size <= CLIENT_UPLOAD_TARGET_BYTES) {
        const outputMime = encoded.type || "image/webp";
        if (!isAllowedMime(outputMime)) {
          throw new ImagePreparationError(
            "Your browser produced an unsupported image format. Try another image.",
          );
        }
        return {
          blob: encoded,
          filename: replaceExtension(file.name || "image", MIME_TO_EXTENSION[outputMime]),
          mime: outputMime,
          compressed: true,
          bytes: encoded.size,
          originalBytes: file.size,
        };
      }

      scale *= 0.8;
    }

    throw new ImagePreparationError(
      "We couldn't compress this image below 4 MB. Try a smaller image.",
    );
  } finally {
    decoded.release();
  }
}
