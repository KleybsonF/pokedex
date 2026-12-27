"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { ToastMessage } from "@/hooks/usePokedex";

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const toneStyles = {
    success:
      "border-emerald-500/40 bg-slate-900 dark:bg-emerald-950 text-white",
    error: "border-red-500/40 bg-red-950 text-white",
    info: "border-slate-700 bg-slate-900 text-white",
  }[toast.tone];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 max-w-md w-full pointer-events-none"
    >
      <div
        className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs sm:text-sm font-semibold shadow-xl animate-fade-slide-up ${toneStyles}`}
      >
        {toast.tone === "success" && (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        )}
        {toast.tone === "error" && (
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
        )}
        {toast.tone === "info" && (
          <Info className="w-4 h-4 text-sky-400 shrink-0" />
        )}
        <span>{toast.text}</span>
      </div>
    </div>
  );
}
