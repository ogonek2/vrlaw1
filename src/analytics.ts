declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const CONSENT_KEY = "vr_cookie_consent";

export type CookieConsent = "accepted" | "rejected" | null;

export function getCookieConsent(): CookieConsent {
  const value = localStorage.getItem(CONSENT_KEY);
  if (value === "accepted" || value === "rejected") return value;
  return null;
}

export function setCookieConsent(value: Exclude<CookieConsent, null>) {
  localStorage.setItem(CONSENT_KEY, value);
  if (value === "accepted") initAnalytics();
}

export function initAnalytics() {
  const id = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;
  if (!id || getCookieConsent() !== "accepted") return;
  if (document.getElementById("ga4-script")) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag("js", new Date());
  window.gtag("config", id);

  const script = document.createElement("script");
  script.id = "ga4-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);
}

export function trackEvent(
  name: "whatsapp_click" | "call_click" | "form_open" | "form_submit" | "consultation_cta",
  params: Record<string, string> = {},
) {
  if (getCookieConsent() !== "accepted" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}
