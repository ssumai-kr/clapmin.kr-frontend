import { useEffect, useRef, useState } from "react";

interface Message { who: "you" | "ai"; text: string }

const SUGGESTIONS = ["What does he build?", "Tech stack", "Projects", "Contact"];

/** Apple-style "liquid glass": translucent tint + heavy blur + specular edge. */
const glass: React.CSSProperties = {
  background: "linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))",
  backdropFilter: "blur(22px) saturate(180%)",
  WebkitBackdropFilter: "blur(22px) saturate(180%)",
  boxShadow:
    "inset 0 1px 0 0 rgba(255,255,255,0.35), inset 0 0 0 1px rgba(255,255,255,0.04), 0 12px 40px -8px rgba(0,0,0,0.55)",
};

/**
 * The bubble renders raw text by design (no Markdown), and the system prompt
 * tells the model so. It still slips in **bold** and `code` now and then, and
 * those markers then show up literally, so strip the two it actually emits.
 * Deliberately narrow: single `*` and `_` are left alone, because they appear
 * inside real answers (file globs, snake_case) far more often than as emphasis.
 *
 * Inline code is parked behind placeholders before bold is stripped, rather
 * than split apart or unwrapped first. Two spans each holding a recursive
 * glob would otherwise lend their stars to each other and come out as
 * different patterns, while splitting instead would strand the markers of a
 * bold run that encloses a span. Masking handles both: the stars inside a
 * span are invisible to the bold pass, and a run spanning one still matches.
 */
function plain(text: string) {
  const spans: string[] = [];
  const masked = text
    // A literal NUL would collide with the placeholders below. It has no
    // business in a chat reply, so drop it rather than escape around it.
    .replace(/\0/g, "")
    .replace(/`([^`\n]+)`/g, (_m, inner: string) => `\0${spans.push(inner) - 1}\0`);

  return masked
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\0(\d+)\0/g, (m, i: string) => spans[Number(i)] ?? m);
}

/** Soft moving highlight along the top edge, like light catching glass. */
function Sheen({ rounded }: { rounded: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.14] to-transparent ${rounded}`}
    />
  );
}

export default function AskDock() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { who: "ai", text: "Hi — I'm Sumin's assistant. Ask me about his work, stack, or projects." },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  // On phones the software keyboard covers a `position: fixed` bottom bar: the
  // layout viewport does not shrink, so the dock stays under the keyboard. The
  // visual viewport does shrink, so we measure the gap and lift the dock by it.
  const [kb, setKb] = useState({ inset: 0, height: 0 });
  // Whether the log is parked at the newest message. A visitor who scrolls up
  // mid-stream is reading something; yanking them back down on every chunk
  // would make earlier messages impossible to read while a reply arrives.
  const followRef = useRef(true);
  // Random per-visit id so log entries can be grouped into a conversation.
  // Not tied to the visitor — regenerated on every page load.
  const sidRef = useRef<string>(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2),
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
        inputRef.current?.focus();
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const sync = () =>
      setKb({
        inset: Math.max(0, window.innerHeight - vv.height - vv.offsetTop),
        height: vv.height,
      });
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
    };
  }, []);

  // Streamed replies grow the log downward; without this the newest text sits
  // below the fold and the visitor has to scroll by hand to watch it arrive.
  useEffect(() => {
    const el = logRef.current;
    if (el && followRef.current) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  function onLogScroll() {
    const el = logRef.current;
    if (!el) return;
    // A little slack, so sub-pixel rounding does not read as "scrolled away".
    followRef.current = el.scrollHeight - el.clientHeight - el.scrollTop < 24;
  }

  async function send(q: string) {
    const text = q.trim();
    if (!text || busy) return;
    setOpen(true);
    setDraft("");
    setBusy(true);
    followRef.current = true;

    // Build the API history, then drop the seeded greeting so it starts with "user".
    const history = [...messages, { who: "you" as const, text }].map((m) => ({
      role: m.who === "you" ? ("user" as const) : ("assistant" as const),
      content: m.text,
    }));
    while (history.length && history[0].role === "assistant") history.shift();

    // Show the user's message + an empty assistant bubble to stream into.
    setMessages((m) => [...m, { who: "you", text }, { who: "ai", text: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, sid: sidRef.current }),
      });
      if (res.status === 429) {
        const info = await res.json().catch(() => null);
        const msg =
          info?.scope === "daily"
            ? "오늘 질문 한도를 다 쓰셨어요. 더 궁금한 점은 fhsjdvs@gmail.com 으로 보내주세요."
            : "질문이 너무 빨라요. 잠시 후 다시 시도해 주세요.";
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { who: "ai", text: msg };
          return copy;
        });
        return;
      }
      if (!res.ok || !res.body) throw new Error("bad response");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { who: "ai", text: acc };
          return copy;
        });
      }
    } catch {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          who: "ai",
          text: "지금 답변을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
        };
        return copy;
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center px-4 pb-[calc(22px+env(safe-area-inset-bottom))]"
      style={{
        transform: kb.inset > 0 ? `translateY(-${kb.inset}px)` : undefined,
        transition: "transform .18s ease-out",
      }}
    >
      <div className="pointer-events-auto flex w-full max-w-[560px] flex-col gap-2.5">
        {open && (
          <div
            ref={logRef}
            onScroll={onLogScroll}
            className="relative flex max-h-[46vh] flex-col gap-3.5 overflow-y-auto overscroll-contain rounded-2xl border border-white/15 p-3.5"
            style={{
              ...glass,
              // 46vh of the *layout* viewport is most of the screen once the
              // keyboard is up. Measure against what is actually visible, and
              // reserve room for the form, the notice and the gaps below. No
              // lower bound: on a short viewport (landscape phone, keyboard
              // up) a floor would push the dock's own top off the screen, so
              // the log gives way instead and the input stays reachable.
              maxHeight: kb.height
                ? `${Math.min(kb.height * 0.46, Math.max(0, kb.height - 150))}px`
                : undefined,
            }}
          >
            <Sheen rounded="rounded-t-2xl" />
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9.5px] tracking-[0.14em] text-white/40">ASK ABOUT ME</span>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="-mr-1.5 flex h-9 w-9 items-center justify-center rounded-full text-[15px] text-white/40 hover:text-white sm:mr-0 sm:h-auto sm:w-auto sm:text-[11.5px]"
              >
                <span aria-hidden className="sm:hidden">✕</span>
                <span aria-hidden className="hidden sm:inline">esc</span>
              </button>
            </div>
            {messages.map((m, i) => (m.text === "" ? null : (
              <div key={i} className="flex items-start gap-2.5">
                <span className="min-w-[26px] pt-[3px] font-mono text-[10.5px] text-white/30">{m.who}</span>
                <p className={`whitespace-pre-wrap text-[13px] leading-[1.7] [text-wrap:pretty] ${m.who === "you" ? "text-white" : "text-white/60"}`}>
                  {m.who === "ai" ? plain(m.text) : m.text}
                </p>
              </div>
            )))}
            {busy && messages[messages.length - 1]?.text === "" && (
              <span className="pl-9 text-[13px] text-white/35">…</span>
            )}
            {messages.length < 2 && (
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-full border border-white/[0.08] bg-white/5 px-3 py-2 text-[12.5px] text-white/60 hover:bg-white/10 hover:text-white sm:px-[11px] sm:py-[5px] sm:text-[11.5px]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="relative flex items-center gap-2.5 overflow-hidden rounded-full border border-white/20 py-[9px] pl-4 pr-2.5"
          style={glass}
        >
          <Sheen rounded="rounded-t-full" />
          <span className="h-[11px] w-[11px] flex-shrink-0 rounded-full border-[1.5px] border-white/50" />
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={() => setOpen(true)}
            placeholder="Ask me anything"
            enterKeyHint="send"
            autoComplete="off"
            // 16px is the threshold below which iOS Safari zooms the page in on
            // focus and leaves it zoomed; the desktop size is restored at sm.
            className="min-w-0 flex-1 bg-transparent text-[16px] text-white outline-none placeholder:text-white/40 sm:text-[13.5px]"
          />
          <span className="hidden flex-shrink-0 rounded-md border border-white/25 px-1.5 py-0.5 font-mono text-[10.5px] text-white/50 sm:block">
            ⌘K
          </span>
          <button
            type="submit"
            aria-label="Send"
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white text-[15px] text-[#171717] hover:bg-white/80 sm:h-7 sm:w-7 sm:text-[13px]"
          >
            ↑
          </button>
        </form>

        {/* Data-collection notice. Remove this <p> if you stop logging chats. */}
        {open && (
          <p className="px-1 text-center text-[10.5px] leading-relaxed text-white/30">
            대화는 서비스 개선을 위해 저장될 수 있어요. 개인정보는 입력하지 말아주세요.
          </p>
        )}
      </div>
    </div>
  );
}
