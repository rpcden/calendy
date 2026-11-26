"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";

export default function Contact() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  function send(e: React.FormEvent) {
    e.preventDefault();
    const text = `Hi, I'm ${name}. ${message}`;
    window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }

  return (
    <section id="contact" className="bg-volt text-midnight">
      <div className="mx-auto grid max-w-[1500px] gap-12 px-5 py-20 md:grid-cols-[1fr_1fr] md:px-10 md:py-28">
        <div>
          <h2 className="display text-6xl md:text-8xl">Talk to a human</h2>
          <p className="mt-6 max-w-md text-xl">
            Bulk orders, gifting, a design question. Send a message and we reply on WhatsApp, usually within a few hours.
          </p>
          <p className="mt-6 font-semibold">
            Or email <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </p>
        </div>
        <form onSubmit={send} className="space-y-5 self-center">
          <div>
            <label htmlFor="c-name" className="block pb-1 font-semibold">Your name</label>
            <input
              id="c-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border-0 border-b-2 border-midnight bg-midnight/10 px-3 py-3 text-midnight placeholder:text-midnight/50 focus:bg-midnight/20 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="c-msg" className="block pb-1 font-semibold">Message</label>
            <textarea
              id="c-msg"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border-0 border-b-2 border-midnight bg-midnight/10 px-3 py-3 text-midnight placeholder:text-midnight/50 focus:bg-midnight/20 focus:outline-none"
            />
          </div>
          <button type="submit" className="btn bg-midnight text-bone">
            Send on WhatsApp
          </button>
        </form>
      </div>
    </section>
  );
}
