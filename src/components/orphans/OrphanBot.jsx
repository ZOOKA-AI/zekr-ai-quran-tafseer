import { useEffect, useRef, useState } from "react";
import { appParams } from "@/lib/app-params";

const binding = import.meta.env.ORPHANS_BINDING;
const assistantOrigin = binding?.platformOrigin;
const uuid =
  /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export default function OrphanBot() {
  const frame = useRef(null);
  const [show, setShow] = useState(false);
  const [reference, setReference] = useState(null);
  const referenceLink = useRef(null);
  useEffect(() => {
    if (reference) referenceLink.current?.focus();
  }, [reference]);
  const onPortal = binding?.portalOrigin === window.location.origin;
  useEffect(() => {
    if (!show || !onPortal) return;
    let active = null;
    function relay(event) {
      if (
        event.origin !== assistantOrigin ||
        event.source !== frame.current?.contentWindow
      )
        return;
      if (event.data?.type === "zooka:orphans:reference") {
        try {
          const url = new URL(event.data.url);
          const hosts = [
            "quranenc.com",
            "hadeethenc.com",
            "islamhouse.com",
            "creativecommons.org",
          ];
          if (
            url.protocol === "https:" &&
            hosts.includes(url.hostname) &&
            !url.port &&
            !url.username &&
            !url.password
          )
            setReference({ url: url.href });
        } catch {
          /* Ignore invalid URLs. */
        }
        return;
      }
      if (!uuid.test(event.data?.id)) return;
      const { type, id, body } = event.data;
      if (type === "zooka:orphans:cancel") {
        if (active?.id === id) {
          active.controller.abort();
          active = null;
        }
        return;
      }
      if (
        type !== "zooka:orphans:request" ||
        active ||
        !body ||
        typeof body !== "object"
      )
        return;
      const target = event.source;
      const reply = (type, data) => {
        if (target === frame.current?.contentWindow)
          target.postMessage({ type, id, ...data }, assistantOrigin);
      };
      const controller = new AbortController();
      active = { id, controller };
      void (async () => {
        try {
          if (!appParams.token) {
            reply("zooka:orphans:response", { result: "sign_in" });
            return;
          }
          // Only this same-origin handler sees the existing Base44 session token.
          const response = await fetch("/api/orphans-agent", {
            method: "POST",
            credentials: "same-origin",
            cache: "no-store",
            redirect: "error",
            headers: {
              Authorization: "Bearer " + appParams.token,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
            signal: controller.signal,
          });
          if (
            !response.ok ||
            !response.body ||
            !/^application\/x-ndjson(?:;|$)/i.test(
              response.headers.get("content-type") || ""
            )
          ) {
            reply("zooka:orphans:response", {
              result: response.status === 401 ? "sign_in" : "unavailable",
            });
            return;
          }
          const reader = response.body.getReader(),
            decoder = new TextDecoder("utf-8", { fatal: true });
          try {
            let size = 0;
            for (;;) {
              const { done, value } = await reader.read();
              if (done) break;
              size += value.byteLength;
              if (size > 2 * 1024 * 1024) throw new Error("response_too_large");
              reply("zooka:orphans:chunk", {
                chunk: decoder.decode(value, { stream: true }),
              });
            }
            const tail = decoder.decode();
            if (tail) reply("zooka:orphans:chunk", { chunk: tail });
          } finally {
            await reader.cancel().catch(() => {});
            reader.releaseLock();
          }
          reply("zooka:orphans:response", { result: "ok" });
        } catch {
          if (!controller.signal.aborted)
            reply("zooka:orphans:response", { result: "unavailable" });
        } finally {
          if (active?.id === id) active = null;
        }
      })();
    }
    window.addEventListener("message", relay);
    return () => {
      window.removeEventListener("message", relay);
      active?.controller.abort();
    };
  }, [show, onPortal]);
  return (
    <section
      dir="rtl"
      className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4 text-emerald-950"
    >
      <h2 className="font-bold">الاستفسارات عن الخدمة</h2>
      <p className="text-sm">
        للاستفسار عن خدمة الأيتام، تواصل مع إدارة المشروع. لا ترسل بيانات شخصية
        أو وثائق عبر المساعد.
      </p>
      <a className="underline" href="mailto:info@zooka-ai.com">
        info@zooka-ai.com
      </a>
      {onPortal && (
        <div>
          <button
            type="button"
            className="rounded border px-3 py-2"
            aria-expanded={show}
            onClick={() => {
              setShow(!show);
              setReference(null);
            }}
          >
            {show ? "إغلاق المساعد" : "فتح المساعد الخاص"}
          </button>
        </div>
      )}
      {onPortal && show && (
        <iframe
          ref={frame}
          className="min-h-[36rem] w-full rounded border"
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="origin"
          title="مساعد خدمة الأيتام"
          src={assistantOrigin + "/orphansservice/assistant"}
        />
      )}
      {show && reference && (
        <p>
          <a
            ref={referenceLink}
            href={reference.url}
            target="_blank"
            rel="noreferrer noopener"
            className="break-all underline"
          >
            فتح المرجع الرسمي · <bdi>{reference.url}</bdi>
          </a>
        </p>
      )}
    </section>
  );
}
