"use client";

import { useState } from "react";
import { CheckIcon, ImageIcon } from "lucide-react";
import { formatBytes, type UploadedImage } from "@/lib/uploads";
import { ImageUploader } from "@/components/uploads/image-uploader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * Temporary guarded surface proving the reusable ImageUploader end to end
 * (browser → Express → ImgBB → `uploads` record). Section 7 replaces this
 * with the real profile editor that persists the uploaded image to `/api/me`.
 */
export function UploadPreviewCard() {
  const [uploaded, setUploaded] = useState<UploadedImage | null>(null);

  return (
    <Card className="mt-4 max-w-2xl">
      <CardHeader>
        <CardTitle className="font-display text-xl">Profile image upload</CardTitle>
        <CardDescription>
          Uploads a validated image to ImgBB and records it for your account. Saving it
          to your profile arrives with the profile editor.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ImageUploader
          id="profile-image-upload"
          purpose="profile"
          variant="avatar"
          label="Profile image"
          description="JPG, PNG or WebP · up to 4 MB. Larger photos are resized automatically."
          value={uploaded}
          onChange={setUploaded}
        />

        {uploaded ? (
          <div className="rounded-xl border border-primary/25 bg-primary/8 px-3.5 py-3 text-sm">
            <p className="flex items-center gap-2 font-medium text-foreground">
              <CheckIcon aria-hidden="true" className="size-4 text-primary" />
              Stored as a tracked upload
            </p>
            <dl className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-[auto_1fr] sm:gap-x-3">
              <dt className="font-medium text-foreground">Dimensions</dt>
              <dd className="metric">
                {uploaded.width}×{uploaded.height} · {formatBytes(uploaded.bytes)} ·{" "}
                {uploaded.format.toUpperCase()}
              </dd>
              <dt className="font-medium text-foreground">Image URL</dt>
              <dd className="break-all">
                <a
                  href={uploaded.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="metric inline-flex items-center gap-1.5 text-primary underline-offset-4 hover:underline"
                >
                  <ImageIcon aria-hidden="true" className="size-3.5" />
                  {uploaded.url}
                </a>
              </dd>
              <dt className="font-medium text-foreground">Upload id</dt>
              <dd className="metric break-all">{uploaded.id}</dd>
            </dl>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
