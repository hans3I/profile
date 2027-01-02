"use client";

import { useEffect, useState } from "react";
import { poke } from "@/components/Scene";

/** The email address, with a button that copies it. */
export function Email({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <p className="email">
      <a href={`mailto:${address}`}>{address}</a>
      <button type="button" aria-live="polite" onClick={() => navigator.clipboard.writeText(address).then(() => { setCopied(true); poke("sender"); }, () => {})}>
        {copied ? "Copied" : "Copy"}
      </button>
    </p>
  );
}

/** The time where Hansel lives. It appears in the browser, because the page itself is built ahead of time. */
export function JakartaTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const read = () => setTime(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }));
    read();
    const t = setInterval(read, 10_000);
    return () => clearInterval(t);
  }, []);
  const asleep = time < "06:00";
  return <p className="clock">{time && `It is ${time} in Jakarta. ${asleep ? "I am probably asleep, but I will read it in the morning." : "I am probably building something."}`}</p>;
}
