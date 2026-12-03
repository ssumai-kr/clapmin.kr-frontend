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
        as IT Operation. Until then I'm frontend lead on SSUport, the university's scholarship
        platform. The most recent thing I rebuilt is the chat box at the bottom of this page — it
        used to be a regex keyword matcher, and is now a Claude-backed assistant streaming off an
        edge function.
      </p>
      <p className="mb-4 text-[13.5px] leading-[1.75] text-white/55 [text-wrap:pretty]">
        I care about the seam between front and back: how it looks, how it holds up under real
        traffic, and how it feels to use. I sweat the small stuff — motion, load states, the edges
        of a layout — as much as the architecture underneath it.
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
