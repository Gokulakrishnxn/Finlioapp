"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Spinner } from "@/components/app/form";
import { Icon } from "@/components/app/icons";
import { btn } from "@/components/app/ui";
import { markViewed, respondQuote } from "@/app/(public)/actions";

/** Records the first customer view once the page is on screen (members previewing are ignored server-side). */
export function ViewTracker({ token }: { token: string }) {
  useEffect(() => {
    void markViewed(token);
  }, [token]);
  return null;
}

export function PrintButton({ label = "Download PDF" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={btn("secondary", "md")}>
      <Icon name="download" size={16} /> {label}
    </button>
  );
}

export function QuoteResponse({ token }: { token: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [choice, setChoice] = useState<boolean | null>(null);
  const [error, setError] = useState("");

  const answer = (accept: boolean) =>
    start(async () => {
      setError("");
      setChoice(accept);
      const res = await respondQuote(token, accept);
      if (!res.ok) {
        setChoice(null);
        return setError(res.error);
      }
      router.refresh();
    });

  return (
    <div className="space-y-2.5">
      <button type="button" disabled={pending} onClick={() => answer(true)} className={btn("primary", "lg", "w-full")}>
        {pending && choice === true ? <Spinner /> : <Icon name="check" size={16} strokeWidth={2.4} />}
        Accept quote
      </button>
      <button type="button" disabled={pending} onClick={() => answer(false)} className={btn("secondary", "lg", "w-full")}>
        {pending && choice === false && <Spinner />}
        Decline
      </button>
      {error && (
        <p role="alert" className="animate-fade rounded-lg bg-[#fdf3f1] px-3 py-2 text-[13px] text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  );
}
