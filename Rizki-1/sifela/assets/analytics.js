/* ============================================================
   Google Analytics 4 — aktif hanya bila VITE_GA4_MEASUREMENT_ID diisi.
   Tidak mengirim data pribadi, isi pesan, CV, atau bukti pembayaran.
   ============================================================ */

const CONFIGURED_ID = String(
  (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_GA4_MEASUREMENT_ID) || ""
).trim().toUpperCase();

const MEASUREMENT_ID = /^G-[A-Z0-9]+$/.test(CONFIGURED_ID) ? CONFIGURED_ID : "";
const SCRIPT_ID = "sifela-ga4-script";

const SENSITIVE_KEY =
  /^(email|e_mail|phone|telepon|whatsapp|name|nama|full_name|password|token|secret|user_id|uid|contact|kontak|address|alamat|file|path|cv|cover|proof|bukti|query|search_term|kata_kunci)$/i;

let started = false;

function gtag() {
  (window.dataLayer = window.dataLayer || []).push(Array.prototype.slice.call(arguments));
}

function cleanValue(key, value) {
  if (SENSITIVE_KEY.test(key)) return undefined;
  if (typeof value === "string") return value.slice(0, 120);
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.slice(0, 12).map((v, i) => cleanValue(String(i), v)).filter(v => v !== undefined);
  if (value && typeof value === "object") {
    const out = {};
    Object.keys(value).slice(0, 20).forEach(k => {
      const v = cleanValue(k, value[k]);
      if (v !== undefined) out[k] = v;
    });
    return out;
  }
  return undefined;
}

function cleanParams(params) {
  const out = {};
  Object.keys(params || {}).forEach(key => {
    const value = cleanValue(key, params[key]);
    if (value !== undefined) out[key] = value;
  });
  return out;
}

export function initAnalytics() {
  if (!MEASUREMENT_ID || started || typeof document === "undefined") return false;
  started = true;

  window.dataLayer = window.dataLayer || [];
  gtag("js", new Date());
  gtag("config", MEASUREMENT_ID, { send_page_view: false });

  if (!document.getElementById(SCRIPT_ID)) {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(MEASUREMENT_ID);
    document.head.appendChild(script);
  }
  return true;
}

export function trackEvent(name, params) {
  if (!MEASUREMENT_ID || !started || !name) return;
  gtag("event", name, cleanParams(params));
}

export function trackPageView(extra) {
  if (!MEASUREMENT_ID || !started) return;
  gtag("event", "page_view", cleanParams(Object.assign({
    page_location: window.location.href,
    page_path: window.location.pathname + window.location.hash,
    page_title: document.title
  }, extra)));
}

export function analyticsConfigured() {
  return !!MEASUREMENT_ID;
}
