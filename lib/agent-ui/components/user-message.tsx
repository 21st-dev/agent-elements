import React, { memo } from "react"
import type { UIMessage } from "ai"
import { cn } from "../utils/cn"
import { useThemeConfig } from "../theme-config"
import { ImageThumb } from "./image-thumb"

interface UserMessageProps {
  message: UIMessage
  className?: string
}

type MessagePart = UIMessage["parts"][number]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isTextPart(part: MessagePart): part is { type: "text"; text: string } {
  return part.type === "text" && typeof (part as { text?: unknown }).text === "string"
}

function getImageUrlFromPart(part: unknown): string | null {
  if (!isRecord(part)) return null
  const type = part.type
  if (typeof type !== "string") return null

  if (type === "image") {
    const imagePart = part as { url?: string; image?: string }
    return imagePart.url ?? imagePart.image ?? null
  }

  if (type === "data-image") {
    const dataPart = part as { data?: { url?: string } }
    return dataPart.data?.url ?? null
  }

  if (type === "file") {
    const filePart = part as { mimeType?: string; url?: string; data?: string }
    if (filePart.mimeType?.startsWith("image/")) {
      if (filePart.url) return filePart.url
      if (filePart.data) {
        return `data:${filePart.mimeType};base64,${filePart.data}`
      }
    }
  }

  return null
}

export const UserMessage = memo(function UserMessage({
  message,
  className,
}: UserMessageProps) {
  const config = useThemeConfig()
  const textParts = message.parts?.filter(isTextPart) ?? []
  const text = textParts.map((p) => p.text).join("")

  const images: string[] = []
  for (const part of message.parts ?? []) {
    const imageUrl = getImageUrlFromPart(part)
    if (imageUrl) images.push(imageUrl)
  }
  if (isRecord(message) && Array.isArray(message.experimental_attachments)) {
    for (const att of message.experimental_attachments as Array<{
      contentType?: string
      url?: string
    }>) {
      if (att.contentType?.startsWith("image/") && att.url) {
        images.push(att.url)
      }
    }
  }

  if (!text && images.length === 0) return null

  if (config.messageStyle === "full-width") {
    return (
      <div
        className={cn("an-user-message w-full text-sm", className)}
        style={{
          borderRadius: "var(--an-message-border-radius, 16px)",
          padding: "var(--an-user-message-padding, 10px 14px)",
          border: "1px solid var(--an-border-color, #e5e5e5)",
          background: "var(--an-background, #ffffff)",
          color: "var(--an-foreground, #1a1a1a)",
          boxShadow: config.messageShadow
            ? "0 4px 12px rgba(0,0,0,0.08)"
            : "none",
        }}
      >
        {images.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-2">
            {images.map((url, i) => (
              <ImageThumb key={i} src={url} />
            ))}
          </div>
        )}
        {text && (
          <p
            className={`leading-relaxed whitespace-pre-wrap wrap-break-word ${config.textContrast === "high" ? "text-foreground/90" : "text-foreground/70"}`}
          >
            {text}
          </p>
        )}
      </div>
    )
  }

  // bubble-right (default)
  return (
    <div
      className={cn(
        "an-user-message flex flex-col items-end gap-1 pb-2",
        className,
      )}
    >
      {images.length > 0 &&
        images.map((url, i) => (
          <div
            key={i}
            className="max-w-[200px] p-1.5 bg-foreground/4 shadow-[0_0_0_1px_rgba(128,128,128,0.12)]"
            style={{ borderRadius: "var(--an-message-border-radius, 16px)" }}
          >
            <img
              src={url}
              alt="attachment"
              className="block object-cover max-w-[184px] max-h-[120px]"
              style={{
                borderRadius:
                  "calc(var(--an-message-border-radius, 16px) - 4px)",
              }}
            />
          </div>
        ))}
      {text && (
        <div style={{ maxWidth: "calc(95% - 40px)", marginInlineStart: 70 }}>
          <div
            className="px-3.5 py-1.5 text-sm transition-colors"
            style={{
              borderRadius: "var(--an-message-border-radius, 16px)",
              background: "var(--an-user-message-bg, #f5f5f5)",
              color:
                "var(--an-user-message-text, var(--an-foreground, #1a1a1a))",
              boxShadow: config.messageShadow
                ? "0 4px 12px rgba(0,0,0,0.08)"
                : "none",
            }}
          >
            <p className="leading-5 whitespace-pre-wrap wrap-break-word">
              {text}
            </p>
          </div>
        </div>
      )}
    </div>
  )
})
