import { useEffect } from "react";

/**
 * Invisible Google Translate auto-translation.
 * Source language: pt. Detects browser language and translates automatically.
 * No UI shown to the user.
 */
export const useAutoTranslate = () => {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const nav = window.navigator.language || "pt";
    const lang = nav.toLowerCase().slice(0, 2);
    const supported = ["en", "es", "pt"];
    const target = supported.includes(lang) ? lang : "pt";
    if (target === "pt") return; // base language, no translation needed

    // If already initialized, just set cookie
    const setCookie = (value: string) => {
      const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
      document.cookie = `googtrans=${value};expires=${expires};path=/`;
      try {
        const host = window.location.hostname;
        document.cookie = `googtrans=${value};expires=${expires};path=/;domain=.${host}`;
      } catch {}
    };
    setCookie(`/pt/${target}`);

    // Inject the google translate element & script (only once)
    if (document.getElementById("google_translate_element")) return;

    const div = document.createElement("div");
    div.id = "google_translate_element";
    div.style.cssText = "position:absolute;left:-9999px;top:-9999px;height:0;width:0;overflow:hidden;";
    document.body.appendChild(div);

    (window as any).googleTranslateElementInit = () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        new (window as any).google.translate.TranslateElement(
          {
            pageLanguage: "pt",
            includedLanguages: "en,es,pt",
            autoDisplay: false,
            layout: (window as any).google.translate.TranslateElement.InlineLayout.SIMPLE,
          },
          "google_translate_element",
        );
      } catch (e) {
        console.warn("[translate] init failed", e);
      }
    };

    const script = document.createElement("script");
    script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.body.appendChild(script);
  }, []);
};
