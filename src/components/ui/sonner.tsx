"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group cn-toaster"
      containerAriaLabel="Notifications"
      swipeDirections={["right", "left", "top", "bottom"]}
      gap={10}
      offset={{ top: 20, right: 20, bottom: 20, left: 20 }}
      mobileOffset={{ top: 14, right: 16, bottom: 16, left: 16 }}
      icons={{
        success: <CircleCheckIcon aria-hidden="true" />,
        info: <InfoIcon aria-hidden="true" />,
        warning: <TriangleAlertIcon aria-hidden="true" />,
        error: <OctagonXIcon aria-hidden="true" />,
        loading: (
          <Loader2Icon
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
          />
        ),
        close: <XIcon aria-hidden="true" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "1.25rem",
          "--width": "392px",
        } as React.CSSProperties
      }
      toastOptions={{
        closeButtonAriaLabel: "Dismiss notification",
        classNames: {
          toast: "cn-toast",
          title: "cn-toast-title",
          description: "cn-toast-description",
          icon: "cn-toast-icon",
          content: "cn-toast-content",
          closeButton: "cn-toast-close",
          actionButton: "cn-toast-action",
          cancelButton: "cn-toast-cancel",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
