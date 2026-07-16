"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

type CenteredModalProps = {
  children: ReactNode;
  close: () => void;
  labelledBy?: string;
  label?: string;
  className?: string;
};

export function CenteredModal({ children, close, labelledBy, label, className = "" }: CenteredModalProps) {
  const portalRoot = typeof document === "undefined" ? null : document.body;

  useEffect(() => {
    if (!portalRoot) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [close, portalRoot]);

  if (!portalRoot) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      className={`fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#0b251e]/60 p-3 backdrop-blur-sm sm:p-5 ${className}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      {children}
    </div>,
    portalRoot,
  );
}
