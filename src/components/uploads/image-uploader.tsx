"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import Image from "next/image";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  ImagePlusIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react";
import { cn } from "cn";
import { getApiErrorMessage } from "@/lib/api";
import {
  ImagePreparationError,
  resolveAllowedMime,
} from "@/lib/image-compression";
import {
  formatBytes,
  uploadImage,
  type UploadedImage,
  type UploadPurpose,
} from "@/lib/uploads";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

type UploadPhase = "idle" | "preparing" | "uploading" | "error";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
const DEFAULT_HINT = "JPG, PNG or WebP · up to 4 MB · larger photos are optimised automatically.";

interface ImageUploaderProps {
  /** Server-validated purpose for this upload (drives role/ownership checks). */
  purpose: UploadPurpose;
  /** Newly uploaded asset in this editing session. */
  value: UploadedImage | null;
  onChange: (value: UploadedImage | null) => void;
  /** Existing saved image URL shown when `value` is null (e.g. editing a record). */
  existingUrl?: string | null;
  /** Called when the user removes the existing saved image. */
  onClearExisting?: () => void;
  label?: string;
  description?: string;
  /** Field-level error from the parent form (shown below the control). */
  error?: string;
  required?: boolean;
  disabled?: boolean;
  variant?: "default" | "avatar";
  id?: string;
  className?: string;
  previewAlt?: string;
}

/**
 * Reusable image picker: drag-and-drop or browse, local preview, client-side
 * resize/compression, upload progress, retry, replace and remove. All real
 * validation happens again on the server; this is purely the editing surface.
 */
export function ImageUploader({
  purpose,
  value,
  onChange,
  existingUrl = null,
  onClearExisting,
  label = "Image",
  description,
  error,
  required = false,
  disabled = false,
  variant = "default",
  id,
  className,
  previewAlt,
}: ImageUploaderProps) {
  const generatedId = useId();
  const inputId = id ?? `${generatedId}-image`;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const statusId = `${inputId}-status`;

  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const previewUrlRef = useRef<string | null>(null);
  const lastFileRef = useRef<File | null>(null);

  const [phase, setPhase] = useState<UploadPhase>("idle");
  const [progress, setProgress] = useState(0);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [optimisedNote, setOptimisedNote] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);

  const isBusy = phase === "preparing" || phase === "uploading";
  const isLocked = disabled || isBusy;
  const savedUrl = value?.url ?? existingUrl ?? null;
  const previewSrc = localPreview ?? savedUrl;
  const hasValue = Boolean(previewSrc);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  function replaceLocalPreview(nextUrl: string | null) {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = nextUrl;
    setLocalPreview(nextUrl);
  }

  function openPicker() {
    if (isLocked) return;
    inputRef.current?.click();
  }

  function resetInput() {
    if (inputRef.current) inputRef.current.value = "";
  }

  async function startUpload(file: File) {
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;
    abortRef.current?.abort();
    lastFileRef.current = file;
    setUploadError(null);
    setOptimisedNote(null);
    setCanRetry(true);

    if (!resolveAllowedMime(file)) {
      replaceLocalPreview(null);
      setPhase("error");
      setProgress(0);
      setUploadError("Choose a JPG, PNG or WebP image.");
      resetInput();
      return;
    }

    replaceLocalPreview(URL.createObjectURL(file));
    setPhase("preparing");
    setProgress(0);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const uploaded = await uploadImage(file, {
        purpose,
        signal: controller.signal,
        onProgress: (percent) => {
          if (requestIdRef.current !== requestId) return;
          setPhase("uploading");
          setProgress(percent);
        },
        onPrepared: (info) => {
          if (requestIdRef.current !== requestId) return;
          if (info.compressed) {
            setOptimisedNote(
              `Optimised from ${formatBytes(info.originalBytes)} to ${formatBytes(info.bytes)} before upload.`,
            );
          }
        },
      });

      if (requestIdRef.current !== requestId) return;
      replaceLocalPreview(null);
      setPhase("idle");
      setProgress(0);
      onChange(uploaded);
    } catch (caught) {
      if (requestIdRef.current !== requestId) return;
      if (caught instanceof DOMException && caught.name === "AbortError") return;

      replaceLocalPreview(null);
      setPhase("error");
      setProgress(0);
      if (caught instanceof ImagePreparationError) {
        setUploadError(caught.message);
      } else {
        setUploadError(
          getApiErrorMessage(caught, "We couldn't upload your image. Please try again."),
        );
      }
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void startUpload(file);
  }

  function handleRetry() {
    const file = lastFileRef.current;
    if (!file || isLocked) return;
    void startUpload(file);
  }

  function handleRemove() {
    requestIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    lastFileRef.current = null;
    replaceLocalPreview(null);
    setPhase("idle");
    setProgress(0);
    setUploadError(null);
    setOptimisedNote(null);
    setCanRetry(false);
    resetInput();
    if (value) onChange(null);
    if (!value && existingUrl) onClearExisting?.();
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    if (isLocked) return;
    const file = event.dataTransfer.files?.[0];
    if (file) void startUpload(file);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!isLocked) setDragActive(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setDragActive(false);
  }

  const describedBy =
    [description ? hintId : null, error || uploadError ? errorId : null, isBusy ? statusId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const inErrorState = Boolean(error || uploadError);
  const inputDisabled = disabled || isBusy;

  const fileInput = (
    <input
      ref={inputRef}
      id={inputId}
      type="file"
      accept={ACCEPTED_TYPES}
      className="sr-only"
      tabIndex={-1}
      disabled={inputDisabled}
      aria-label={label}
      aria-describedby={describedBy}
      aria-invalid={inErrorState || undefined}
      onClick={(event) => event.stopPropagation()}
      onChange={handleInputChange}
    />
  );

  const overlay = isBusy ? (
    <div
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-background/85 px-4 text-center backdrop-blur-[2px]",
        variant === "avatar" ? "rounded-full" : "rounded-xl",
      )}
    >
      <Spinner label={phase === "preparing" ? "Preparing image" : "Uploading image"} />
      <p className="text-xs font-medium text-foreground">
        {phase === "preparing" ? "Preparing image…" : `Uploading… ${progress}%`}
      </p>
      <div
        role="progressbar"
        aria-label="Upload progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={phase === "preparing" ? 0 : progress}
        className={cn(
          "h-1.5 w-full max-w-44 overflow-hidden rounded-full bg-muted",
          variant === "avatar" && "max-w-16",
        )}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: `${phase === "preparing" ? 15 : Math.max(progress, 4)}%` }}
        />
      </div>
    </div>
  ) : null;

  const savedMeta =
    value && !isBusy
      ? `${value.format.toUpperCase()} · ${value.width}×${value.height} · ${formatBytes(value.bytes)}`
      : null;

  return (
    <div data-slot="image-uploader" className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={inputId} className="leading-snug">
          {label}
          {required ? (
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          ) : null}
        </Label>
        {value && !isBusy ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
            <CircleCheckIcon aria-hidden="true" className="size-3.5" />
            Uploaded
          </span>
        ) : null}
      </div>

      <div
        data-drag-active={dragActive || undefined}
        data-variant={variant}
        className={cn(
          "group/uploader relative rounded-2xl border border-dashed border-input bg-muted/40 transition-colors",
          variant === "avatar" ? "p-3" : "p-3",
          dragActive && "border-primary bg-accent",
          inErrorState && "border-destructive/60",
          isLocked ? "cursor-default" : "cursor-pointer hover:border-primary/60",
        )}
        onClick={(event) => {
          if (event.target === event.currentTarget) openPicker();
        }}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {fileInput}

        {variant === "avatar" ? (
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "relative size-24 shrink-0 overflow-hidden rounded-full bg-muted ring-1 ring-border",
                !hasValue && "flex items-center justify-center",
              )}
            >
              {previewSrc ? (
                <Image
                  src={previewSrc}
                  alt={previewAlt ?? "Profile image preview"}
                  fill
                  unoptimized
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <ImagePlusIcon aria-hidden="true" className="size-7 text-muted-foreground" />
              )}
              {overlay}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {savedMeta ?? description ?? "Square photos look best. " + DEFAULT_HINT}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={hasValue ? "outline" : "default"}
                  size="sm"
                  disabled={isLocked}
                  onClick={openPicker}
                >
                  {hasValue ? (
                    <RefreshCwIcon aria-hidden="true" />
                  ) : (
                    <UploadCloudIcon aria-hidden="true" />
                  )}
                  {hasValue ? "Replace" : "Choose image"}
                </Button>
                {hasValue && (value || onClearExisting) ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isLocked}
                    onClick={handleRemove}
                  >
                    <Trash2Icon aria-hidden="true" />
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        ) : hasValue ? (
          <div className="space-y-3">
            <div
              className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-muted ring-1 ring-border"
              onClick={(event) => event.stopPropagation()}
            >
              <Image
                src={previewSrc!}
                alt={previewAlt ?? "Selected image preview"}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 480px"
                className="object-cover"
              />
              {overlay}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="min-w-0 text-xs leading-relaxed text-muted-foreground">
                {isBusy
                  ? "Keep this tab open while the image uploads."
                  : (savedMeta ?? "Current image")}
              </p>
              <div className="flex shrink-0 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isLocked}
                  onClick={(event) => {
                    event.stopPropagation();
                    openPicker();
                  }}
                >
                  <RefreshCwIcon aria-hidden="true" />
                  Replace
                </Button>
                {value || onClearExisting ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isLocked}
                    onClick={(event) => {
                      event.stopPropagation();
                      handleRemove();
                    }}
                  >
                    <Trash2Icon aria-hidden="true" />
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 px-4 py-6 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-signal text-signal-foreground">
              <UploadCloudIcon aria-hidden="true" className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">Drop an image here</p>
              <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
                {description ?? DEFAULT_HINT}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLocked}
              onClick={(event) => {
                event.stopPropagation();
                openPicker();
              }}
            >
              <ImagePlusIcon aria-hidden="true" />
              Choose image
            </Button>
          </div>
        )}

        {variant !== "avatar" && !hasValue && overlay ? (
          <div className="absolute inset-0">{overlay}</div>
        ) : null}
      </div>

      {isBusy ? (
        <p id={statusId} role="status" aria-live="polite" className="sr-only">
          {phase === "preparing"
            ? "Preparing image for upload."
            : `Uploading image, ${progress}% complete.`}
        </p>
      ) : null}

      {optimisedNote && value ? (
        <p className="text-xs leading-relaxed text-muted-foreground">{optimisedNote}</p>
      ) : null}

      {uploadError ? (
        <div
          id={uploadError ? errorId : undefined}
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/8 px-3.5 py-2.5 text-sm leading-snug text-foreground"
        >
          <span className="flex min-w-0 items-start gap-2">
            <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
            <span>{uploadError}</span>
          </span>
          {canRetry ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLocked}
              onClick={handleRetry}
            >
              <RotateCcwIcon aria-hidden="true" />
              Try again
            </Button>
          ) : null}
        </div>
      ) : null}

      {error && !uploadError ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-sm leading-snug text-destructive"
        >
          <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
