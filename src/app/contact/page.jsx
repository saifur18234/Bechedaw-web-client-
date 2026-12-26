"use client";
import { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { inputCls, labelCls, btnPrimary } from "../components/shared";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.includes("@") || !form.message.trim()) return toast.error("Please fill name, a valid email and your message");
    try {
      const key = "bechedaw-contact-messages";
      const arr = JSON.parse(localStorage.getItem(key) || "[]");
      arr.push({ ...form, at: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(arr));
    } catch {}
    setSent(true);
    toast.success("Message saved — we usually reply within a day");
  }
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Contact us</h1>
      <p className="mt-2 text-sm text-stone-500">Help with an order, a listing, or selling on Bechedaw — send us a message.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-3">
          {[
            { icon: Mail, t: "Email", d: "hello@bechedaw.com" },
            { icon: Phone, t: "Phone", d: "+880 1XXX-XXXXXX (Sat–Thu, 10am–6pm)" },
            { icon: MapPin, t: "Office", d: "Dhaka, Bangladesh" },
          ].map((x) => (
            <div key={x.t} className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><x.icon className="h-5 w-5" /></span>
              <div><p className="font-display font-bold">{x.t}</p><p className="text-sm text-stone-500">{x.d}</p></div>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          {sent ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-brand" />
              <h2 className="mt-3 font-display text-xl font-bold">Message received</h2>
              <p className="mt-1 text-sm text-stone-500">Thanks, {form.name.split(" ")[0]}. We&apos;ll reply to {form.email} soon. For order help, include your order ID from My Orders.</p>
              <button onClick={() => { setSent(false); setForm({ name: "", email: "", subject: "", message: "" }); }} className={`${btnPrimary} mt-5`}>Send another message</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className={labelCls}>Your name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} required /></div>
                <div><label className={labelCls}>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} required /></div>
              </div>
              <div><label className={labelCls}>Subject</label><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Help with order #…" className={inputCls} /></div>
              <div><label className={labelCls}>Message</label><textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputCls} required /></div>
              <button className={btnPrimary}><Send className="h-4 w-4" /> Send message</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
