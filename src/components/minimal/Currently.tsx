import { useState } from "react";
import { Copy, Check } from "lucide-react";

const EMAIL = "fhsjdvs@gmail.com";

export default function Currently() {
  const [copied, setCopied] = useState(false);
  return (
    <section>
      <h2 className="mb-3 text-[13.5px] font-medium text-white">Currently</h2>
      <p className="mb-3 text-[13.5px] leading-[1.75] text-white/55 [text-wrap:pretty]">
        Finishing my last semester at Soongsil, and joining BMW Financial Services Korea in January
        as IT Operation. Until then: frontend lead on SSUport, the university's scholarship
        platform, and rebuilding the chat box below into a Claude-backed assistant.
      </p>
      <p className="mb-4 text-[13.5px] leading-[1.75] text-white/55 [text-wrap:pretty]">
        What pulls me in is the messy half of the work — a process scattered across spreadsheets,
        group chats and somebody's head — and moving it into a system that carries the rules
        itself, so they hold because the system enforces them, not because someone remembered.
      </p>
      <button
        onClick={() => {
          navigator.clipboard?.writeText(EMAIL);
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        }}
        className="flex items-center gap-2 text-[13px] text-white/55 transition-colors hover:text-white"
      >
        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
        {copied ? "copied" : EMAIL}
      </button>
    </section>
  );
}
