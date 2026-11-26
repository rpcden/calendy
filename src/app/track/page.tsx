"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function TrackPage() {
  const router = useRouter();
  const [id, setId] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch(`/api/track?id=${encodeURIComponent(id)}&phone=${encodeURIComponent(phone)}`);
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong. Please try again.");
      return;
    }
    router.push(`/order/${data.id}`);
  }

  return (
    <div className="mx-auto grid max-w-[1500px] gap-12 px-5 pt-14 md:grid-cols-2 md:px-10 md:pt-20">
      <div>
        <h1 className="display text-[clamp(3.5rem,9vw,8rem)]">Where is my calendar?</h1>
        <p className="mt-6 max-w-md text-xl text-bone-dim">
          Enter your order number from the confirmation page and the last 4 digits of the mobile number you ordered with.
        </p>
      </div>
      <form onSubmit={submit} className="space-y-5 self-center">
        <div>
          <label htmlFor="id" className="block pb-1 font-semibold">Order number</label>
          <input id="id" required className="field uppercase" placeholder="CAL-XXXXXXXXXX" value={id} onChange={(e) => setId(e.target.value)} />
        </div>
        <div>
          <label htmlFor="phone" className="block pb-1 font-semibold">Last 4 digits of mobile number</label>
          <input id="phone" required inputMode="numeric" maxLength={4} pattern="\d{4}" className="field" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        {error && <p role="alert" className="border-l-4 border-fuchsia bg-fuchsia/10 p-4">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Looking up" : "Track order"}</button>
      </form>
    </div>
  );
}
