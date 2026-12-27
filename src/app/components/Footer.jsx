"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Tag,
  Globe,
  Camera,
  Play,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import toast from "react-hot-toast";

function XIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-label="X"
    >
      <path d="M18.9 2.1h3.4l-7.4 8.5 8.7 11.3h-6.8l-5.3-6.9-6.1 6.9H2l7.9-9L2.1 2.1h7l4.8 6.3 5-6.3Zm-1.2 17.9h1.9L7.4 4H5.4l12.3 16Z" />
    </svg>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  return (
    <footer className="mt-auto bg-brand-deep text-stone-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-brand">
              <Tag className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-bold text-white">
              Bechedaw<span className="text-accent">.com</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-300">
            Bangladesh&apos;s community marketplace for pre-loved goods. Buy and
            sell electronics, furniture, vehicles, books and more — with
            verified sellers, moderated listings and secure payments.
          </p>
          <div className="mt-5 space-y-2 text-sm">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-accent" /> Dhaka, Bangladesh
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-accent" /> +880 1XXX-XXXXXX
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-accent" /> hello@bechedaw.com
            </p>
          </div>
          <div className="mt-5 flex gap-3">
            {[
              { Icon: Globe, label: "Facebook" },
              { Icon: Camera, label: "Instagram" },
              { Icon: Play, label: "YouTube" },
            ].map(({ Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
            <a
              href="#"
              aria-label="X"
              className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20"
            >
              <XIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div>
          <h4 className="font-display font-bold text-white">Quick Links</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              { n: "Browse Listings", h: "/listings" },
              { n: "Categories", h: "/categories" },
              { n: "Become a Seller", h: "/become-a-seller" },
              { n: "About Us", h: "/about" },
              { n: "Contact", h: "/contact" },
            ].map((l) => (
              <li key={l.n}>
                <Link href={l.h} className="transition hover:text-accent">
                  {l.n}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-display font-bold text-white">Company</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/about" className="hover:text-accent">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-accent">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/about#terms" className="hover:text-accent">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link href="/about#privacy" className="hover:text-accent">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-bold text-white">
            Stay in the loop
          </h4>
          <p className="mt-4 text-sm text-stone-300">
            New listings and price drops, once a week. No spam.
          </p>
          <form
            className="mt-3 flex overflow-hidden rounded-lg bg-white/10"
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.includes("@"))
                return toast.error("Enter a valid email");
              toast.success("Subscribed — welcome to Bechedaw!");
              try {
                localStorage.setItem("bechedaw-newsletter", email);
              } catch {}
              setEmail("");
            }}
          >
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-stone-400"
            />
            <button
              className="bg-accent px-3 text-stone-900 transition hover:brightness-110"
              aria-label="Subscribe"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-sm text-stone-400 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} Bechedaw.com — Community Buy &amp; Sell
            Marketplace
          </p>
          <p>Buy preloved. Waste less.</p>
        </div>
      </div>
    </footer>
  );
}
