"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { Bot, Send, X, Loader2 } from "lucide-react";
import { api, formatBDT, clearTokenCache } from "../lib/api";
import { authClient } from "../lib/auth-client";
import toast from "react-hot-toast";

export default function AiAssistant() {
  // Authenticated-only: hidden while the session loads and for logged-out
  // visitors (backend also enforces this with a 401).
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState([
    { role: "bot", text: "Hi, I'm the Bechedaw Assistant. Tell me what you're looking for — for example “used iPhone under 30000 in Dhaka” — and I'll search real listings for you." },
  ]);
  const endRef = useRef(null);

  const QUICK_PROMPTS = ["How does payment work?", "How can I become a seller?", "How can I track my order?"];

  async function send(e, preset) {
    e?.preventDefault();
    const text = (preset ?? input).trim();
    if (!text || busy) return;
    setInput(""); setBusy(true);
    // Recent conversation (text only, no listing cards) so the backend can
    // resolve follow-ups like "which one is cheapest?".
    const history = msgs.slice(-8).map((m) => ({ role: m.role === "user" ? "user" : "assistant", text: m.text }));
    setMsgs((m) => [...m, { role: "user", text }]);
    try {
      const body = { message: text, history };
      const res = await api.post("/api/ai/chat", body, { auth: true });
      setMsgs((m) => [...m, { role: "bot", text: res.data?.reply || "No reply.", listings: res.data?.listings || [] }]);
    } catch (e) {
      if (e?.status === 401) {
        // Session expired: stop interacting and guide the user to sign in.
        clearTokenCache();
        setOpen(false);
        toast.error("Your session has expired. Please sign in again to use the assistant.");
      } else {
        setMsgs((m) => [...m, { role: "bot", text: "Sorry — the assistant is busy right now. You can browse listings with filters in the meantime.", retryText: text }]);
      }
    } finally {
      setBusy(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  if (isPending || !session?.user) return null;

  return (
    <>
      <button onClick={() => setOpen(!open)} className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-brand px-4 py-3 font-semibold text-white shadow-xl shadow-brand/30 transition hover:bg-brand-dark" aria-label="Open Bechedaw Assistant">
        {open ? <X className="h-5 w-5" /> : <><Bot className="h-5 w-5" /><span className="hidden sm:inline">Bechedaw Assistant</span></>}
      </button>
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex h-[480px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl sm:right-5">
          <div className="flex items-center gap-3 bg-brand px-4 py-3 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15"><Bot className="h-5 w-5" /></span>
            <div>
              <p className="font-display text-sm font-bold">Bechedaw Assistant</p>
              <p className="text-xs text-emerald-100">Help with products, buying & selling</p>
            </div>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-stone-50 px-3 py-3">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "rounded-br-sm bg-brand text-white" : "rounded-bl-sm bg-white text-stone-800 shadow-sm"}`}>
                  {m.text}
                  {m.listings?.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {m.listings.map((l) => (
                        <Link key={l.id} href={`/listings/${l.id}`} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1.5 text-xs font-medium text-stone-800 hover:border-brand">
                          {l.image && <img src={l.image} alt={l.title} className="h-9 w-9 shrink-0 rounded object-cover" />}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate">{l.title}</span>
                            <span className="block truncate text-[11px] font-normal capitalize text-stone-500">
                              {[l.condition, l.category, l.location].filter(Boolean).join(" · ")}
                            </span>
                          </span>
                          <span className="shrink-0 font-bold text-brand-dark">{formatBDT(l.price)}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {m.retryText && !busy && (
                    <button onClick={() => send(null, m.retryText)} className="mt-2 block rounded-full border border-brand px-3 py-1 text-xs font-semibold text-brand-dark hover:bg-brand hover:text-white">
                      Retry
                    </button>
                  )}
                </div>
              </div>
            ))}
            {busy && <div className="flex items-center gap-2 text-xs text-stone-500"><Loader2 className="h-4 w-4 animate-spin" /> Thinking…</div>}
            <div ref={endRef} />
          </div>
          <div className="flex flex-wrap gap-1.5 border-t border-stone-200 bg-white px-3 pt-2.5">
            {QUICK_PROMPTS.map((q) => (
              <button key={q} disabled={busy} onClick={() => send(null, q)} className="rounded-full border border-stone-300 px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:border-brand hover:text-brand-dark disabled:opacity-50">
                {q}
              </button>
            ))}
          </div>
          <form onSubmit={send} className="flex items-center gap-2 border-t border-stone-200 px-3 py-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="I need a used laptop under 40000…" className="flex-1 rounded-full border border-stone-300 px-4 py-2.5 text-sm outline-none focus:border-brand" />
            <button disabled={busy} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white transition hover:bg-brand-dark disabled:opacity-50" aria-label="Send"><Send className="h-4 w-4" /></button>
          </form>
        </div>
      )}
    </>
  );
}
