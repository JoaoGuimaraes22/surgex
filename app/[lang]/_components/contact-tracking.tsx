"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics";

/**
 * Counts contacts started on the site as Web Analytics custom events: `WhatsApp` (a wa.me / whatsapp.com link to a
 * number, or a form that opens one), `Phone` (tel:) and `Email` (mailto:). They are the client report's «Contactos pelo
 * site» (ignite `client metrics` → `contacts`). One listener for every link on the page, so no component has to
 * remember to track; `window.open` is wrapped for the forms that send their message to WhatsApp. A share link
 * (`wa.me/?text=`, no number) is not a contact. Custom events need Vercel Pro (the team is on Pro).
 */
function contactEvent(url: string): "WhatsApp" | "Phone" | "Email" | null {
  if (/^https?:\/\/(wa\.me\/\+?\d|(api\.|www\.)?whatsapp\.com\/send\?(.*&)?phone=\d)/i.test(url)) return "WhatsApp";
  if (/^tel:/i.test(url)) return "Phone";
  if (/^mailto:/i.test(url)) return "Email";
  return null;
}

export function ContactTracking() {
  useEffect(() => {
    const send = (url: string) => {
      const name = contactEvent(url);
      if (name) track(name, { path: window.location.pathname });
    };
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (a) send(a.getAttribute("href") ?? "");
    };
    const open = window.open;
    window.open = function (url?: string | URL, ...rest: [string?, string?]) {
      if (url) send(String(url));
      return open.call(window, url, ...rest);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      window.open = open;
    };
  }, []);
  return null;
}
