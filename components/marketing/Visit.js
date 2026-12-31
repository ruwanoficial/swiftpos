"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { pages, sourceOf, localDay } from "@/lib/visitors.mjs";
import { PLATFORM_HOST } from "@/lib/utils/domains.mjs";
export default function Visit() {
  const path = usePathname(),
    last = useRef(null);
  useEffect(() => {
    if (
      ![PLATFORM_HOST, "www." + PLATFORM_HOST].includes(location.hostname) ||
      navigator.doNotTrack === "1" ||
      navigator.globalPrivacyControl
    )
      return;
    if (!Object.hasOwn(pages, path)) {
      last.current = null;
      return;
    }
    function record() {
      if (document.visibilityState !== "visible" || last.current === path)
        return;
      const source = last.current ? "Internal" : sourceOf(document.referrer);
      last.current = path;
      try {
        const day = localDay(),
          key = "ceylonra:daily",
          saved = JSON.parse(localStorage.getItem(key) || "null");
        const id = saved?.day === day ? saved.id : crypto.randomUUID();
        localStorage.setItem(key, JSON.stringify({ day, id }));
        fetch("/api/visit", {
          method: "POST",
          credentials: "omit",
          referrerPolicy: "origin",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path, id, source }),
        }).catch(() => {});
      } catch {}
    }
    record();
    document.addEventListener("visibilitychange", record);
    return () => document.removeEventListener("visibilitychange", record);
  }, [path]);
  return null;
}
