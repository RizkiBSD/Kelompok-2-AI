/* ============================================================
   Sifela.id — aplikasi dengan backend Supabase
   ============================================================ */
import { supabase, supabaseUrl, passwordRecoveryLink, authLinkError } from "./supabase.js";
import SIFELA_DATA from "./data.js";
import { initAnalytics, trackEvent, trackPageView } from "./analytics.js";

(function () {
  "use strict";

  /* ---------------- konstanta ---------------- */
  const DATA = SIFELA_DATA;

  const FREE = { visibleJobs: 6, applies: 3, maxRadius: 10 };
  const MAX_RADIUS = 50;
  const FREE_PARTNER_JOBS = 2;
  const MATCH_MIN = 70;

  const PLANS = [
    { id: "bulanan", label: "1 Bulan", price: 29000, days: 30, note: "Paling fleksibel" },
    { id: "triwulan", label: "3 Bulan", price: 75000, days: 90, note: "Hemat 14%" },
    { id: "semester", label: "6 Bulan", price: 139000, days: 180, note: "Hemat 20%" }
  ];

  const PARTNER_PLANS = [
    { id: "mitra-bulanan", label: "1 Bulan", price: 49000, days: 30, note: "Mulai dari sini" },
    { id: "mitra-3bulan", label: "3 Bulan", price: 129000, days: 90, note: "Hemat 12%" },
    { id: "mitra-6bulan", label: "6 Bulan", price: 239000, days: 180, note: "Hemat 19%" }
  ];

  /* halaman yang bisa dibuka lewat #/nama-halaman */
  const TABS = ["beranda", "cari", "rekomendasi", "lamaran", "pesan", "notifikasi", "akun", "premium", "mitra", "checkout", "sukses"];

  /* warna aksen per kategori, dipakai di logo kartu lowongan */
  const CAT_COLOR = {
    fnb: "#c2410c", retail: "#7c3aed", kreatif: "#db2777", konten: "#0891b2",
    event: "#d97706", tutor: "#059669", admin: "#475569", logistik: "#0369a1",
    data: "#4f46e5", teknologi: "#0f172a"
  };

  const ICONS = {};
  DATA.categories.forEach(c => { ICONS[c.id] = c.icon; });
  const CAT_LABEL = {};
  DATA.categories.forEach(c => { CAT_LABEL[c.id] = c.label; });
  const TYPE_LABEL = {};
  DATA.types.forEach(t => { TYPE_LABEL[t.id] = t.label; });
  const DAY_LABEL = {};
  DATA.days.forEach(d => { DAY_LABEL[d.id] = d.label; });

  /* ---------------- state ---------------- */
  const state = {
    user: null,
    session: null,
    applications: [],
    employerApplications: [],
    employerLoadedFor: null,
    admin: {
      mitra: [], jobs: [], payments: [], profiles: [], visits: [],
      counts: {}, visitsAvailable: false, visitsTotal: 0, payFilter: "pending"
    },
    adminLoadedFor: null,
    adminLoading: false,
    recovering: false,
    tab: "beranda",
    filters: {
      q: "", city: "bandung", radius: 10, cats: [], types: [],
      days: [], minPay: 0, scheduleOnly: false, matchOnly: false, sort: "relevance"
    },
    modal: null,
    checkout: { product: "plus", planId: "bulanan", method: "qris", status: "idle", afterLogin: false },
    chat: { threads: [], messages: [], names: {}, active: null },
    notifications: [],
    payments: [],
    paymentSettings: {
      bank_name: "SeaBank", bank_account: "901348997178",
      ewallet_number: "0895375521153", qris_version: 0, note: ""
    },
    realtime: null,
    detailId: null,
    jobsStatus: "idle" /* idle | loading | ready | error */
  };

  /* ---------------- helper ---------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const DEFAULT_TITLE = document.title;
  const DEFAULT_DESCRIPTION =
    ($('meta[name="description"]') && $('meta[name="description"]').content) || "";
  const DEFAULT_OG_DESCRIPTION = "Temukan lowongan, kirim lamaran, dan terhubung langsung dengan perusahaan di Sifela.id.";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function fmtRp(n) {
    if (n >= 1000000) return "Rp" + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1) + "jt";
    if (n >= 1000) return "Rp" + Math.round(n / 1000) + "rb";
    return "Rp" + n;
  }

  /* nominal penuh untuk halaman harga/pembayaran: Rp29.000 */
  function fmtRpFull(n) {
    return "Rp" + Number(n || 0).toLocaleString("id-ID");
  }

  /* ---------------- pelacak kunjungan ringan (tanpa data pribadi) ---------------- */
  const VISIT_KEY = "sifela.visitor.id";
  const trackedVisits = {};
  let visitTrackingDisabled = false;

  function visitorId() {
    try {
      let id = localStorage.getItem(VISIT_KEY);
      if (!id || !/^[a-zA-Z0-9-]{8,64}$/.test(id)) {
        id = (window.crypto && typeof window.crypto.randomUUID === "function")
          ? window.crypto.randomUUID()
          : "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(VISIT_KEY, id);
      }
      return id;
    } catch (_) {
      return "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    }
  }

  function trackVisit(view) {
    if (visitTrackingDisabled) return;
    const path = "/" + String(view || "landing");
    if (trackedVisits[path]) return;
    trackedVisits[path] = true;
    const row = {
      visitor_id: visitorId(),
      path: path.slice(0, 120),
      referrer: document.referrer ? String(document.referrer).slice(0, 300) : null
    };
    supabase.from("site_visits").insert(row).then(({ error }) => {
      if (error) {
        trackedVisits[path] = false;
        if (/relation .* does not exist|schema cache|Could not find the table/i.test(error.message || "")) {
          visitTrackingDisabled = true;
        }
      }
    }, () => { trackedVisits[path] = false; });
  }

  function unitLabel(u) {
    return { jam: "/jam", proyek: "/proyek", hari: "/hari", paket: "/paket", bulan: "/bulan" }[u] || "";
  }

  function payLabel(job) {
    if (!job || Number(job.pay) <= 0) return "Gaji tidak disebutkan";
    return fmtRp(job.pay) + unitLabel(job.unit);
  }

  function hourly(job) {
    if (job.unit === "jam") return job.pay;
    if (job.hours > 0) return Math.round(job.pay / job.hours);
    return null;
  }

  function initials(name) {
    return (name || "?").trim().split(/\s+/).slice(0, 2)
      .map(w => w[0] || "").join("").toUpperCase();
  }

  function haversine(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const toRad = d => d * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function cityOf(id) { return DATA.cities.find(c => c.id === id) || DATA.cities[0]; }

  function distanceTo(job) {
    if (job.remote) return 0;
    const c = cityOf(job.city);
    return haversine(c.lat, c.lng, job.lat, job.lng);
  }

  function km(d) {
    if (d <= 0) return "0 km";
    return d.toFixed(1).replace(".0", "") + " km";
  }

  function threadKey(userId, jobId) {
    return (userId || "") + "|" + (jobId || "");
  }

  function readStamp(key) {
    try { return Number(localStorage.getItem("sifela.chat.read." + key)) || 0; }
    catch (_) { return 0; }
  }

  function markRead(key) {
    try { localStorage.setItem("sifela.chat.read." + key, String(Date.now())); }
    catch (_) { /* penyimpanan lokal tidak tersedia */ }
  }

  function timeAgo(value) {
    const t = Date.parse(value || "") || 0;
    if (!t) return "";
    const mins = Math.max(0, Math.floor((Date.now() - t) / 60000));
    if (mins < 1) return "baru saja";
    if (mins < 60) return mins + " mnt";
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + " jam";
    const days = Math.floor(hours / 24);
    if (days < 7) return days + " hari";
    return new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  }

  function setMeta(selector, value) {
    const el = $(selector);
    if (el) el.setAttribute("content", value || "");
  }

  function jobUrl(id) {
    return location.origin + location.pathname + "#lowongan/" + encodeURIComponent(id);
  }

  function setJobMeta(job) {
    const title = job.title + " — Sifela.id";
    const desc = String(job.desc || "").replace(/\s+/g, " ").trim().slice(0, 300) ||
      "Lihat detail lowongan " + job.title + " di " + job.org + " pada Sifela.id.";
    const url = jobUrl(job.id);
    document.title = title;
    setMeta('meta[name="description"]', desc);
    setMeta("#og-title", title);
    setMeta("#og-description", desc);
    setMeta("#og-url", url);
    setMeta("#twitter-title", title);
    setMeta("#twitter-description", desc);
    const canonical = $("#job-canonical");
    if (canonical) canonical.setAttribute("href", url);
    const ogType = $("#og-type");
    if (ogType) ogType.setAttribute("content", "article");

    const type = job.type === "project" || job.type === "freelance" ? "CONTRACT" : "PART_TIME";
    const salary = Number(job.pay) > 0 ? {
      "@type": "MonetaryAmount",
      currency: "IDR",
      value: {
        "@type": "QuantitativeValue",
        value: Number(job.pay),
        unitText: unitLabel(job.unit).replace(/^\//, "") || "jam"
      }
    } : undefined;
    const schema = {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: job.title,
      description: job.desc || job.title,
      identifier: { "@type": "PropertyValue", name: "Sifela.id", value: job.id },
      datePosted: job.createdAt || new Date().toISOString(),
      validThrough: job.expiresAt || undefined,
      employmentType: type,
      hiringOrganization: { "@type": "Organization", name: job.org },
      jobLocation: {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          addressLocality: cityOf(job.city).name,
          addressRegion: cityOf(job.city).name,
          addressCountry: "ID"
        }
      },
      baseSalary: salary,
      url: url
    };
    const ld = $("#job-jsonld");
    if (ld) ld.textContent = JSON.stringify(schema);
  }

  function resetJobMeta() {
    document.title = DEFAULT_TITLE;
    setMeta('meta[name="description"]', DEFAULT_DESCRIPTION);
    setMeta("#og-title", DEFAULT_TITLE);
    setMeta("#og-description", DEFAULT_OG_DESCRIPTION);
    setMeta("#og-url", "https://sifela-id.vercel.app/");
    setMeta("#twitter-title", DEFAULT_TITLE);
    setMeta("#twitter-description", DEFAULT_OG_DESCRIPTION);
    const canonical = $("#job-canonical");
    if (canonical) canonical.setAttribute("href", "https://sifela-id.vercel.app/");
    const ogType = $("#og-type");
    if (ogType) ogType.setAttribute("content", "website");
    const ld = $("#job-jsonld");
    if (ld) ld.textContent = "{}";
  }

  function detailIdFromHash() {
    const m = location.hash.match(/^#lowongan\/([0-9a-f-]{36})$/i);
    return m ? m[1] : null;
  }

  async function openDetailFromHash() {
    const id = detailIdFromHash();
    if (!id) return;
    if (!DATA.jobs.some(j => j.id === id)) await loadJobs();
    const job = DATA.jobs.find(j => j.id === id);
    if (!job) return;
    if (state.modal === "job" && state.detailId === id) return;
    openJob(id);
  }

  /* area + jarak, tanpa mengulang "Remote" dua kali */
  function areaText(job) {
    const bits = [job.area];
    if (job.remote) {
      if (normalize(job.area) !== "remote") bits.push("Remote");
    } else {
      const d = distanceTo(job);
      if (d > 0) bits.push(km(d));
    }
    return bits.filter(Boolean).join(" · ");
  }

  /* latar logo kartu mengikuti warna kategori */
  function catStyle(cat) {
    const c = CAT_COLOR[cat] || "#4f46e5";
    return ' style="background:' + c + '1a;color:' + c + '"';
  }

  function daysText(job) {
    if (!job.days || !job.days.length) return "Jadwal bebas";
    if (job.days.length === 7) return "Setiap hari";
    return job.days.map(d => DAY_LABEL[d]).join(" · ");
  }

  function timeText(job) {
    if (!job.start || !job.end) return "";
    return job.start + "–" + job.end;
  }

  function toast(msg, kind) {
    const root = $("#toast-root");
    const t = document.createElement("div");
    t.className = "toast" + (kind ? " " + kind : "");
    t.textContent = msg;
    root.appendChild(t);
    setTimeout(() => {
      t.style.transition = "opacity .25s ease, transform .25s ease";
      t.style.opacity = "0";
      t.style.transform = "translateY(6px)";
      setTimeout(() => t.remove(), 260);
    }, 3200);
  }

  /* ---------------- profil & sesi (Supabase) ---------------- */
  function defaultProfile(city) {
    return {
      city: city || "bandung",
      interests: [],
      skills: [],
      days: ["sen", "sel", "rab", "kam", "jum"],
      radius: 10,
      onboarded: false,
      headline: "",
      campus: "",

      /* data kerja yang dapat dicantumkan pengguna */
      phone: "",
      address: "",
      education: "",
      portfolio: "",
      expectedPay: 0,
      availability: "sesuai-jadwal",
      workType: "",
      cvName: "",
      cvUrl: "",
      cvData: "",
      experiences: []
    };
  }

  function ensureProfile(user) {
    if (!user) return user;
    user.profile = Object.assign({}, defaultProfile(user.profile && user.profile.city), user.profile || {});
    if (!Array.isArray(user.profile.experiences)) user.profile.experiences = [];
    return user;
  }

  function sessionEmail() {
    return state.session && state.session.user ? state.session.user.email : null;
  }
  function currentUid() {
    return state.session && state.session.user ? state.session.user.id : null;
  }

  /* Simpan perubahan profil ke tabel profiles (RLS: hanya baris sendiri). */
  async function persistUser() {
    if (!currentUid() || !state.user) return;
    const p = state.user.profile;
    const { error } = await supabase.from("profiles").update({
      full_name: state.user.name,
      city: p.city,
      interests: p.interests,
      skills: p.skills,
      days: p.days,
      radius: p.radius,
      onboarded: !!p.onboarded,
      headline: p.headline,
      campus: p.campus,
      phone: p.phone,
      address: p.address,
      education: p.education,
      portfolio: p.portfolio,
      expected_pay: Number(p.expectedPay) || 0,
      availability: p.availability,
      work_type: p.workType,
      cv_path: p.cvUrl || "",
      experiences: p.experiences || [],
      saved: state.user.saved || [],
      plan_type: (state.user.plan && state.user.plan.type) || "free",
      plan_until: (state.user.plan && state.user.plan.until) || 0,
      partner_plan_type: (state.user.partnerPlan && state.user.partnerPlan.type) || "free",
      partner_plan_until: (state.user.partnerPlan && state.user.partnerPlan.until) || 0
    }).eq("id", currentUid());
    if (error) toast("Gagal menyimpan profil: " + error.message, "warn");
  }

  function myPostedJobs() {
    if (!currentUid()) return [];
    return DATA.jobs.filter(j => j.owner === currentUid());
  }

  /* ---------------- pemetaan Supabase -> bentuk UI ---------------- */
  function rowObject(v) { return Array.isArray(v) ? (v[0] || {}) : (v || {}); }

  function mapProfile(row, authUser) {
    const p = row || {};
    const email = (authUser && authUser.email) || "";
    const cvPath = p.cv_path || "";
    return ensureProfile({
      id: p.id,
      name: p.full_name || email.split("@")[0] || "Pengguna Sifela",
      email: email,
      role: p.role === "mitra" ? "mitra" : p.role === "admin" ? "admin" : "pencari",
      isVerified: !!p.is_verified,
      company: {
        name: p.company_name || "",
        description: p.company_description || "",
        website: p.website || "",
        contact: p.contact || "",
        documents: p.company_documents || []
      },
      profile: {
        city: p.city || "bandung",
        interests: p.interests || [],
        skills: p.skills || [],
        days: p.days || [],
        radius: p.radius || 10,
        onboarded: !!p.onboarded,
        headline: p.headline || "",
        campus: p.campus || "",
        phone: p.phone || "",
        address: p.address || "",
        education: p.education || "",
        portfolio: p.portfolio || "",
        expectedPay: Number(p.expected_pay) || 0,
        availability: p.availability || "sesuai-jadwal",
        workType: p.work_type || "",
        cvName: cvPath ? cvPath.split("/").pop() : "",
        cvUrl: cvPath,
        cvData: "",
        experiences: p.experiences || []
      },
      plan: { type: p.plan_type || "free", until: Number(p.plan_until) || 0 },
      partnerPlan: {
        type: p.partner_plan_type || "free",
        until: Number(p.partner_plan_until) || 0
      },
      saved: p.saved || [],
      applications: []
    });
  }

  function mapJob(row) {
    const r = row || {};
    const owner = rowObject(r.profiles);
    const created = r.created_at ? Date.parse(r.created_at) : Date.now();
    return {
      id: r.id,
      title: r.title || "Lowongan",
      org: r.company_name || owner.company_name || owner.full_name || "Mitra Sifela",
      cat: r.category || "fnb",
      type: r.employment_type || "shift",
      city: r.city || "bandung",
      area: r.area || r.location || "",
      lat: Number(r.lat) || -6.9175,
      lng: Number(r.lng) || 107.6191,
      pay: Number(r.pay || r.salary_min) || 0,
      unit: r.unit || "jam",
      hours: Number(r.hours) || 0,
      days: r.work_days || [],
      start: r.start_time || "",
      end: r.end_time || "",
      slots: Number(r.slots) || 1,
      skills: r.skills || [],
      rating: Number(r.rating) || 0,
      reviews: Number(r.reviews) || 0,
      verified: !!owner.is_verified,
      urgent: false,
      remote: !!r.remote,
      posted: Math.max(0, Math.floor((Date.now() - created) / 864e5)),
      views: Number(r.views) || 0,
      boosted: !!r.boosted,
      desc: r.description || "",
      owner: r.employer_id,
      status: r.status || "pending",
      createdAt: r.created_at || null,
      expiresAt: r.expires_at || null,
      custom: true
    };
  }

  function mapApplication(a) {
    const status = a.status || "pending";
    return {
      id: a.id,
      jobId: a.job_id,
      applicantId: a.applicant_id,
      at: a.created_at ? Date.parse(a.created_at) : Date.now(),
      status: status === "pending" ? "sent" : status === "reviewed" ? "review" : status,
      rawStatus: status,
      cvUrl: a.cv_url || "",
      cvName: a.cv_file_name || "",
      coverLetter: a.cover_letter || "",
      applicantName: rowObject(a.profiles).full_name || "Pelamar",
      jobTitle: rowObject(a.jobs).title || "Lowongan"
    };
  }

  function publicJobs() {
    return DATA.jobs.filter(j => j.status === "approved");
  }

  async function loadJobs() {
    const now = new Date().toISOString();
    state.jobsStatus = "loading";
    renderLanding();
    const { data, error } = await supabase
      .from("jobs")
      .select("*, profiles!jobs_employer_id_fkey(company_name, full_name, is_verified)")
      .or("expires_at.is.null,expires_at.gt." + now)
      .order("created_at", { ascending: false });
    if (error) {
      state.jobsStatus = "error";
      renderLanding();
      toast("Gagal memuat lowongan: " + error.message, "warn");
      return;
    }
    DATA.jobs = (data || []).map(mapJob);
    state.jobsStatus = "ready";
    if ($("#stat-jobs")) $("#stat-jobs").textContent = publicJobs().length;
    renderLanding();
  }

  /* Ringkasan di beranda: kategori dan lowongan terbaru dari data publik. */
  function renderLanding() {
    const jobs = publicJobs();
    const catHost = $("#landing-cats");
    if (catHost) {
      const counts = {};
      jobs.forEach(j => { counts[j.cat] = (counts[j.cat] || 0) + 1; });
      catHost.innerHTML = DATA.categories.map(c =>
        '<button class="cat-tile" data-landing-cat="' + c.id + '">' +
          '<span class="cat-ico">' + c.icon + "</span>" +
          "<strong>" + esc(c.label) + "</strong>" +
          '<span class="cat-count">' + (counts[c.id] || 0) + " lowongan</span>" +
        "</button>").join("");
    }

    const jobHost = $("#landing-jobs");
    if (jobHost) {
      let jobHtml;
      if (state.jobsStatus === "error") {
        jobHtml = '<div class="lj-empty">' +
          "<p>Lowongan belum bisa dimuat. Periksa koneksi internet Anda, lalu coba lagi.</p>" +
          '<button type="button" class="btn btn-outline btn-sm" data-retry-jobs>Coba lagi</button>' +
        "</div>";
      } else if (state.jobsStatus === "loading" || state.jobsStatus === "idle") {
        jobHtml = '<p class="lj-empty">Memuat lowongan…</p>';
      } else if (jobs.length) {
        jobHtml = jobs.slice(0, 6).map(j =>
          '<button class="lj-card" data-job="' + esc(j.id) + '">' +
            '<span class="lj-logo">' + ICONS[j.cat] + "</span>" +
            '<span class="lj-body">' +
              "<strong>" + esc(j.title) + "</strong>" +
              '<span class="lj-org">' + esc(j.org) + "</span>" +
              '<span class="lj-meta">' + esc(areaText(j)) + " · " + esc(daysText(j)) + "</span>" +
            "</span>" +
            '<span class="lj-side"><b>' + esc(payLabel(j)) + "</b><small>Lihat detail →</small></span>" +
          "</button>").join("");
      } else {
        jobHtml = '<p class="lj-empty">Lowongan akan muncul di sini setelah tersedia.</p>';
      }
      jobHost.innerHTML = jobHtml;
    }
  }

  async function loadMyApplications() {
    if (!currentUid()) { state.applications = []; return; }
    const { data, error } = await supabase
      .from("applications")
      .select("*, jobs!inner(id, title)")
      .eq("applicant_id", currentUid())
      .order("created_at", { ascending: false });
    if (error) { toast("Gagal memuat lamaran: " + error.message, "warn"); return; }
    state.applications = (data || []).map(mapApplication);
    if (state.user) state.user.applications = state.applications;
  }

  async function loadEmployerApplications() {
    if (!currentUid()) return [];
    const { data, error } = await supabase
      .from("applications")
      .select("*, profiles!applications_applicant_id_fkey(full_name), jobs!inner(id, title, employer_id)")
      .eq("jobs.employer_id", currentUid())
      .order("created_at", { ascending: false });
    if (error) { toast("Gagal memuat pelamar: " + error.message, "warn"); return []; }
    state.employerApplications = (data || []).map(mapApplication);
    return state.employerApplications;
  }

  async function loadAdminData() {
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    const [profilesRes, jobsRes, jobsCountRes, paymentsRes, appsCountRes, visitsRes, visitsCountRes] = await Promise.all([
      supabase.from("profiles")
        .select("id, full_name, role, is_verified, company_name, contact, company_documents, plan_type, plan_until, partner_plan_type, partner_plan_until, city, created_at")
        .order("created_at", { ascending: false })
        .limit(1000),
      supabase.from("jobs")
        .select("*, profiles!jobs_employer_id_fkey(company_name, full_name)")
        .in("status", ["pending", "rejected"])
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "approved"),
      supabase.from("payment_confirmations").select("*").order("created_at", { ascending: false }).limit(1000),
      supabase.from("applications").select("id", { count: "exact", head: true }),
      supabase.from("site_visits")
        .select("visitor_id, path, created_at")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(5000),
      supabase.from("site_visits").select("id", { count: "exact", head: true })
    ]);

    const profiles = profilesRes.error ? [] : (profilesRes.data || []);
    const names = {};
    profiles.forEach(p => { names[p.id] = p.full_name || "Pengguna Sifela"; });
    const jobs = jobsRes.error ? [] : (jobsRes.data || []).map(mapJob);
    const paymentsRaw = paymentsRes.error ? [] : (paymentsRes.data || []);
    const payments = paymentsRaw.map(p => Object.assign({}, p, {
      profiles: { full_name: names[p.user_id] || "Pengguna Sifela" }
    }));
    const visitsAvailable = !visitsRes.error && !visitsCountRes.error;
    const visits = visitsAvailable ? (visitsRes.data || []) : [];
    const countRole = r => profiles.filter(p => p.role === r).length;

    state.admin = {
      mitra: profiles.filter(p => p.role === "mitra"),
      jobs: jobs,
      payments: payments,
      profiles: profiles,
      visits: visits,
      visitsTotal: visitsAvailable ? (visitsCountRes.count || 0) : 0,
      visitsAvailable: visitsAvailable,
      counts: {
        users: profiles.length,
        pelamar: countRole("pelamar"),
        mitra: countRole("mitra"),
        mitraVerified: profiles.filter(p => p.role === "mitra" && p.is_verified).length,
        jobsApproved: jobsCountRes.count || 0,
        jobsPending: jobs.filter(j => j.status === "pending").length,
        jobsRejected: jobs.filter(j => j.status === "rejected").length,
        applications: appsCountRes.count || 0
      },
      payFilter: state.admin.payFilter || "pending"
    };
    state.adminLoadedFor = currentUid();
    state.adminLoading = false;
  }

  /* ============================================================
     PEMBAYARAN
     ============================================================ */
  async function loadPaymentData() {
    const { data: settings } = await supabase
      .from("payment_settings").select("*").eq("id", 1).maybeSingle();
    if (settings) state.paymentSettings = Object.assign({}, state.paymentSettings, settings);
    const uid = currentUid();
    if (!uid) { state.payments = []; return; }
    const { data, error } = await supabase
      .from("payment_confirmations")
      .select("*").eq("user_id", uid)
      .order("created_at", { ascending: false }).limit(20);
    if (error) { toast("Gagal memuat pembayaran: " + error.message, "warn"); return; }
    state.payments = data || [];
    if (state.checkout.status === "pending" &&
        !state.payments.some(p => p.status === "pending")) {
      state.checkout.status = "idle";
    }
  }

  async function refreshPlan() {
    const uid = currentUid();
    if (!uid || !state.user) return;
    const { data } = await supabase
      .from("profiles")
      .select("plan_type, plan_until, partner_plan_type, partner_plan_until")
      .eq("id", uid).maybeSingle();
    if (!data) return;
    const next = {
      plan: { type: data.plan_type || "free", until: Number(data.plan_until) || 0 },
      partnerPlan: {
        type: data.partner_plan_type || "free",
        until: Number(data.partner_plan_until) || 0
      }
    };
    const changed = next.plan.type !== state.user.plan.type ||
      next.plan.until !== state.user.plan.until ||
      next.partnerPlan.type !== state.user.partnerPlan.type ||
      next.partnerPlan.until !== state.user.partnerPlan.until;
    state.user.plan = next.plan;
    state.user.partnerPlan = next.partnerPlan;
    if (!changed) return;
    renderSidebar();
    if (paymentViewOpen()) renderSuccess();
    else renderApp();
  }

  function paymentStatusBadge(status) {
    const cls = status === "approved" ? "badge-verified"
      : status === "pending" ? "badge-urgent" : "badge-type";
    const label = status === "approved" ? "Disetujui"
      : status === "pending" ? "Menunggu verifikasi" : "Perlu diperiksa";
    return '<span class="badge ' + cls + '">' + label + "</span>";
  }

  function qrisUrl() {
    const v = Number(state.paymentSettings.qris_version) || 0;
    if (!v) return "";
    return supabaseUrl + "/storage/v1/object/public/payment_qris/qris.png?v=" + v;
  }

  /* ============================================================
     PESAN & NOTIFIKASI
     ============================================================ */
  function chatName(userId, jobId) {
    const uid = currentUid();
    const job = DATA.jobs.find(j => j.id === jobId);
    if (job && job.owner === userId) return job.org;
    if (job && job.owner === uid) {
      const applicant = state.employerApplications.find(a => a.applicantId === userId);
      if (applicant) return applicant.applicantName;
    }
    return state.chat.names[userId] || "Pengguna Sifela";
  }

  async function loadChatNames(ids) {
    const missing = ids.filter(id => id && !state.chat.names[id]);
    if (!missing.length) return;
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, company_name")
      .in("id", missing);
    (data || []).forEach(p => {
      state.chat.names[p.id] = p.company_name || p.full_name || "Pengguna Sifela";
    });
  }

  function buildThreads() {
    const uid = currentUid();
    if (!uid) { state.chat.threads = []; return; }
    const map = new Map();

    if (state.chat.active) {
      const parts = state.chat.active.split("|");
      if (parts.length === 2 && parts[0] && parts[1]) {
        map.set(state.chat.active, {
          key: state.chat.active, userId: parts[0], jobId: parts[1], last: null, unread: 0, priority: false
        });
      }
    }

    state.chat.messages.forEach(msg => {
      const other = msg.sender_id === uid ? msg.recipient_id : msg.sender_id;
      const key = threadKey(other, msg.job_id);
      if (!other || !msg.job_id) return;
      let t = map.get(key);
      if (!t) {
        t = { key: key, userId: other, jobId: msg.job_id, last: null, unread: 0, priority: false };
        map.set(key, t);
      }
      const at = Date.parse(msg.created_at) || 0;
      if (!t.last || at > (Date.parse(t.last.created_at) || 0)) {
        t.last = msg;
        t.priority = !!msg.priority && msg.recipient_id === uid;
      }
      if (msg.recipient_id === uid && at > readStamp(key)) t.unread++;
    });

    state.chat.threads = Array.from(map.values()).sort((a, b) =>
      (b.priority ? 1 : 0) - (a.priority ? 1 : 0) ||
      (Date.parse(b.last && b.last.created_at) || 0) - (Date.parse(a.last && a.last.created_at) || 0));
  }

  async function loadMessages() {
    const uid = currentUid();
    if (!uid) { state.chat.messages = []; state.chat.threads = []; updateNavBadges(); return; }
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .or("sender_id.eq." + uid + ",recipient_id.eq." + uid)
      .order("created_at", { ascending: true });
    if (error) { toast("Gagal memuat pesan: " + error.message, "warn"); return; }
    state.chat.messages = data || [];
    const others = state.chat.messages.map(m => m.sender_id === uid ? m.recipient_id : m.sender_id);
    await loadChatNames(Array.from(new Set(others)));
    buildThreads();
    updateNavBadges();
  }

  async function loadNotifications() {
    const uid = currentUid();
    if (!uid) { state.notifications = []; updateNavBadges(); return; }
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) { toast("Gagal memuat notifikasi: " + error.message, "warn"); return; }
    state.notifications = data || [];
    updateNavBadges();
  }

  function updateNavBadges() {
    const unreadChat = (state.chat.threads || []).reduce((n, t) => n + (t.unread || 0), 0);
    const unreadNotif = (state.notifications || []).filter(n => !n.read).length;
    [["#chat-badge", unreadChat], ["#notif-badge", unreadNotif]].forEach(([sel, n]) => {
      const el = $(sel);
      if (!el) return;
      el.textContent = n > 99 ? "99+" : String(n);
      el.hidden = n <= 0;
    });
  }

  async function markNotificationsRead() {
    const uid = currentUid();
    if (!uid || !state.notifications.some(n => !n.read)) return;
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", uid)
      .eq("read", false);
    if (error) return;
    state.notifications.forEach(n => { n.read = true; });
    updateNavBadges();
    if (state.tab === "notifikasi") renderNotifikasi();
  }

  function subscribeRealtime() {
    if (state.realtime) { supabase.removeChannel(state.realtime); state.realtime = null; }
    const uid = currentUid();
    if (!uid) return;
    state.realtime = supabase.channel("sifela-inbox-" + uid.slice(0, 8))
      .on("postgres_changes", {
        event: "INSERT", schema: "public", table: "messages", filter: "recipient_id=eq." + uid
      }, async (payload) => {
        await loadMessages();
        if (state.tab === "pesan") renderChat();
        toast(payload.new && payload.new.priority ? "Pesan prioritas diterima." : "Pesan baru diterima.", "ok");
      })
      .on("postgres_changes", {
        event: "INSERT", schema: "public", table: "notifications", filter: "user_id=eq." + uid
      }, async () => {
        await loadNotifications();
        await refreshPlan();
        if (state.tab === "notifikasi") renderNotifikasi();
      })
      .on("postgres_changes", {
        event: "UPDATE", schema: "public", table: "payment_confirmations", filter: "user_id=eq." + uid
      }, async () => {
        await loadPaymentData();
        await refreshPlan();
        if (paymentViewOpen()) renderSuccess();
        else if (state.tab === "premium") renderPremium();
        toast("Status pembayaran diperbarui.", "ok");
      });

    if (state.user && state.user.role === "admin") {
      state.realtime.on("postgres_changes", {
        event: "*", schema: "public", table: "payment_confirmations"
      }, async () => {
        state.adminLoadedFor = null;
        if (state.tab === "admin") {
          await loadAdminData();
          if (state.tab === "admin") renderApp();
        }
      });
    }
    state.realtime.subscribe();
  }

  function renderChat() {
    const threads = state.chat.threads;
    let active = threads.find(t => t.key === state.chat.active) || threads[0] || null;
    state.chat.active = active ? active.key : null;
    if (active && active.unread) { markRead(active.key); active.unread = 0; }
    updateNavBadges();

    const list = threads.length
      ? threads.map(t => {
          const name = chatName(t.userId, t.jobId);
          const job = DATA.jobs.find(j => j.id === t.jobId);
          const body = (t.last && t.last.body) || "Mulai percakapan";
          return '<button class="thread-item' + (t.key === state.chat.active ? " active" : "") +
            '" data-thread="' + esc(t.key) + '">' +
            '<span class="thread-avatar">' + esc(initials(name)) + "</span>" +
            '<span class="thread-info"><b>' + esc(name) +
              (t.priority ? ' <span class="thread-priority">Prioritas</span>' : "") + "</b>" +
            '<span class="thread-job">' + esc(job ? job.title : "Lowongan Sifela") + "</span>" +
            '<span class="thread-preview">' + esc(body.length > 58 ? body.slice(0, 58) + "…" : body) + "</span></span>" +
            '<span class="thread-side"><small>' + esc(t.last ? timeAgo(t.last.created_at) : "") + "</small>" +
            (t.unread ? '<span class="thread-unread">' + t.unread + "</span>" : "") + "</span>" +
            "</button>";
        }).join("")
      : '<div class="thread-empty">Belum ada percakapan.<br>Buka lowongan lalu pilih <b>Kontak</b> untuk mulai.</div>';

    let panel;
    if (!active) {
      panel = '<div class="empty"><div class="e-ico">💬</div><h3>Ruang pesan Anda</h3>' +
        '<p>Percakapan dengan mitra dan pencari kerja tampil di sini.</p></div>';
    } else {
      const uid = currentUid();
      const name = chatName(active.userId, active.jobId);
      const job = DATA.jobs.find(j => j.id === active.jobId);
      const bubbles = state.chat.messages
        .filter(m => threadKey(m.sender_id === uid ? m.recipient_id : m.sender_id, m.job_id) === active.key)
        .map(m => '<div class="bubble-row' + (m.sender_id === uid ? " mine" : "") + '">' +
          '<div class="bubble">' + esc(m.body) + '<small>' + esc(timeAgo(m.created_at)) + "</small></div></div>")
        .join("");
      panel =
        '<div class="chat-head"><span class="thread-avatar">' + esc(initials(name)) + "</span>" +
          '<div><b>' + esc(name) + "</b><small>" + esc(job ? job.title : "Lowongan Sifela") + "</small></div>" +
          (job ? '<button class="btn btn-outline btn-sm" data-job="' + esc(job.id) + '">Lihat lowongan</button>' : "") +
        "</div>" +
        '<div class="chat-log" id="chat-log">' +
          (bubbles || '<p class="chat-hint">Tulis pesan pertama untuk memulai percakapan.</p>') +
        "</div>" +
        '<form id="chat-form" class="chat-form">' +
          '<textarea id="chat-input" rows="2" maxlength="2000" placeholder="Tulis pesan Anda…" required></textarea>' +
          '<button class="btn btn-primary" type="submit">Kirim</button>' +
        "</form>";
    }

    $("#app-main").innerHTML =
      '<div class="page-head"><h2>Pesan</h2>' +
        "<p>Komunikasi langsung dengan mitra pemilik lowongan tetap berada di Sifela.</p></div>" +
      '<div class="chat-layout"><aside class="thread-list">' + list + "</aside>" +
      '<section class="chat-panel">' + panel + "</section></div>";

    const log = $("#chat-log");
    if (log) log.scrollTop = log.scrollHeight;
  }

  function renderNotifikasi() {
    const items = state.notifications;
    const body = items.length
      ? items.map(n => {
          const href = n.href && n.href.indexOf("#") === 0 ? n.href.slice(1) : "";
          const known = ["lamaran", "pesan", "cari", "profil", "premium"].indexOf(href) >= 0 ||
            /^lowongan\/[0-9a-f-]{36}$/i.test(href);
          const icon = /Pesan/.test(n.title) ? "💬"
            : n.title === "Lamaran masuk" ? "📥"
            : n.title === "Lowongan sesuai minat" ? "🔎"
            : /Pembayaran/.test(n.title) ? "🧾" : "🔔";
          return '<div class="notif-item' + (n.read ? "" : " unread") + '">' +
            '<span class="notif-ico">' + icon + "</span>" +
            '<div class="notif-body"><b>' + esc(n.title) + "</b><p>" + esc(n.body) + "</p>" +
            '<small>' + esc(timeAgo(n.created_at)) + "</small></div>" +
            (known ? '<button class="btn btn-outline btn-sm" data-notif-href="' + esc(href) + '">Buka</button>' : "") +
            '<span class="notif-dot"></span></div>';
        }).join("")
      : '<div class="empty"><div class="e-ico">🔔</div><h3>Belum ada notifikasi</h3>' +
        '<p>Pembaruan lamaran dan pesan baru akan muncul di sini.</p></div>';

    $("#app-main").innerHTML =
      '<div class="page-head page-head-row"><div><h2>Notifikasi</h2>' +
        "<p>Pembaruan penting tentang lamaran dan pesan Anda.</p></div>" +
        (items.some(n => !n.read) ? '<button class="btn btn-outline btn-sm" id="notif-read-all">Tandai semua dibaca</button>' : "") +
        "</div>" +
      '<div class="notif-list">' + body + "</div>";
  }

  async function openChatWith(userId, jobId) {
    if (!userId) { toast("Mitra belum tersedia untuk pesan.", "warn"); return; }
    const key = threadKey(userId, jobId);
    closeModal();
    state.tab = "pesan";
    state.chat.active = key;
    await loadMessages();
    markRead(key);
    buildThreads();
    renderApp();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function sendMessage(body) {
    const key = state.chat.active;
    if (!key) return;
    const parts = key.split("|");
    if (parts.length !== 2) return;
    const text = String(body || "").trim();
    if (!text) return;
    if (text.length > 2000) { toast("Pesan terlalu panjang (maks. 2000 karakter).", "warn"); return; }
    const { error } = await supabase.from("messages").insert({
      job_id: parts[1],
      sender_id: currentUid(),
      recipient_id: parts[0],
      body: text
    });
    if (error) { toast("Gagal mengirim pesan: " + error.message, "warn"); return; }
    trackEvent("message_sent", { has_job_context: !!parts[1] });
    markRead(key);
    await loadMessages();
    renderChat();
  }

  /* ---------------- premium ---------------- */
  function isPremium() {
    const p = state.user && state.user.plan;
    return !!(p && p.type === "plus" && p.until > Date.now());
  }

  function premiumUntilText() {
    if (!isPremium()) return "";
    return new Date(state.user.plan.until).toLocaleDateString("id-ID", {
      day: "numeric", month: "long", year: "numeric"
    });
  }

  function isMitraPro() {
    const p = state.user && state.user.partnerPlan;
    return !!(p && p.type === "pro" && p.until > Date.now());
  }

  function mitraUntilText() {
    if (!isMitraPro()) return "";
    return new Date(state.user.partnerPlan.until).toLocaleDateString("id-ID", {
      day: "numeric", month: "long", year: "numeric"
    });
  }

  function activePlans() {
    return state.checkout.product === "mitra" ? PARTNER_PLANS : PLANS;
  }

  function appliesThisMonth() {
    const cutoff = Date.now() - 30 * 864e5;
    return (state.user.applications || []).filter(a => a.at > cutoff).length;
  }

  function canApplyMore() {
    return isPremium() || appliesThisMonth() < FREE.applies;
  }

  /* ---------------- scoring ---------------- */
  function scoreJob(job) {
    const p = state.user.profile;
    const parts = {};

    const jobSkills = job.skills || [];
    const mine = p.skills || [];
    const overlap = jobSkills.filter(s => mine.includes(s)).length;
    parts.skill = jobSkills.length
      ? (overlap / jobSkills.length) * 40
      : (mine.length ? 20 : 14);
    parts.skillWhy = jobSkills.length ? overlap + "/" + jobSkills.length + " skill cocok" : "Tanpa syarat skill khusus";

    parts.category = (p.interests || []).includes(job.cat) ? 20 : 6;
    parts.categoryWhy = (p.interests || []).includes(job.cat) ? "Sesuai minat" : "Di luar minat utama";

    if (!job.days || !job.days.length) {
      parts.schedule = 16;
      parts.scheduleWhy = "Jadwal bebas";
    } else if (!(p.days || []).length) {
      parts.schedule = 12;
      parts.scheduleWhy = "Jadwal belum diisi";
    } else {
      const fit = job.days.filter(d => p.days.includes(d)).length;
      parts.schedule = (fit / job.days.length) * 20;
      parts.scheduleWhy = fit + "/" + job.days.length + " hari cocok";
    }

    const d = distanceTo(job);
    const maxR = Math.max(p.radius || 10, 1);
    parts.distance = job.remote ? 20 : Math.max(0, 20 * (1 - d / (maxR * 1.6)));
    parts.distanceWhy = job.remote ? "Bisa remote" : km(d) + " dari pusat kota";

    const total = Math.round(parts.skill + parts.category + parts.schedule + parts.distance);
    return { total: Math.max(0, Math.min(100, total)), parts, distance: d };
  }

  function isConflict(job) {
    const p = state.user.profile;
    if (!job.days || !job.days.length) return false;
    if (!(p.days || []).length) return false;
    return job.days.some(d => !p.days.includes(d));
  }

  /* ---------------- filtering ---------------- */
  function normalize(s) { return String(s || "").toLowerCase(); }

  function getFiltered() {
    const f = state.filters;
    let list = publicJobs();

    if (f.city !== "semua") list = list.filter(j => j.remote ? true : j.city === f.city);
    if (f.city !== "semua") list = list.filter(j => j.remote || distanceTo(j) <= f.radius);

    if (f.q.trim()) {
      const q = normalize(f.q);
      list = list.filter(j =>
        normalize(j.title).includes(q) ||
        normalize(j.org).includes(q) ||
        normalize(j.area).includes(q) ||
        normalize(CAT_LABEL[j.cat]).includes(q) ||
        (j.skills || []).some(s => normalize(s).includes(q)) ||
        (j.desc || "").toLowerCase().includes(q)
      );
    }

    if (f.cats.length) list = list.filter(j => f.cats.includes(j.cat));
    if (f.types.length) list = list.filter(j => f.types.includes(j.type));
    if (f.days.length) list = list.filter(j => !j.days.length || j.days.some(d => f.days.includes(d)));

    if (f.minPay > 0) {
      list = list.filter(j => {
        const h = hourly(j);
        return h == null ? true : h >= f.minPay;
      });
    }

    if (f.scheduleOnly) list = list.filter(j => !isConflict(j));

    let withScore = list.map(j => ({ job: j, s: scoreJob(j) }));
    if (f.matchOnly) withScore = withScore.filter(e => e.s.total >= MATCH_MIN);

    const sorters = {
      relevance: (a, b) => b.s.total - a.s.total,
      pay: (a, b) => (hourly(b.job) || 0) - (hourly(a.job) || 0),
      newest: (a, b) => a.job.posted - b.job.posted,
      distance: (a, b) => a.s.distance - b.s.distance
    };
    const base = sorters[f.sort] || sorters.relevance;
    withScore.sort((a, b) => (b.job.boosted ? 1 : 0) - (a.job.boosted ? 1 : 0) || base(a, b));
    return withScore;
  }

  /* ============================================================
     RENDER — sidebar
     ============================================================ */
  function renderSidebar() {
    if (!state.user) return;
    const f = state.filters;

    const citySel = $("#filter-city");
    citySel.innerHTML = '<option value="semua"' + (f.city === "semua" ? " selected" : "") + ">Semua kota</option>" +
      DATA.cities.map(c =>
        '<option value="' + c.id + '"' + (c.id === f.city ? " selected" : "") + '>' + c.name + "</option>"
      ).join("");
    citySel.value = f.city;

    const radiusInput = $("#filter-radius");
    radiusInput.max = isPremium() ? MAX_RADIUS : FREE.maxRadius;
    if (f.radius > Number(radiusInput.max)) f.radius = Number(radiusInput.max);
    radiusInput.value = f.radius;
    $("#radius-label").textContent = f.radius + " km";
    if (isPremium()) {
      $("#radius-hint").innerHTML = "Jangkauan penuh aktif (maks. " + MAX_RADIUS + " km).";
    } else {
      const beyond = f.city === "semua" ? 0 : publicJobs().filter(j =>
        !j.remote && j.city === f.city && distanceTo(j) > f.radius).length;
      $("#radius-hint").innerHTML = beyond
        ? '<b>' + beyond + " lowongan</b> di luar " + f.radius +
          ' km. <a href="#" data-open-premium="radius">Buka dengan Plus →</a>'
        : 'Gratis maks. ' + FREE.maxRadius +
          ' km. <a href="#" data-open-premium="radius">Perluas jangkauan →</a>';
    }

    $("#filter-cats").innerHTML = DATA.categories.map(c => {
      const on = f.cats.includes(c.id);
      return '<button class="chip' + (on ? " active" : "") + '" data-cat="' + c.id + '">' +
        c.icon + " " + c.label + "</button>";
    }).join("");

    $("#filter-types").innerHTML = DATA.types.map(t =>
      '<button class="chip' + (f.types.includes(t.id) ? " active" : "") + '" data-type="' + t.id + '">' +
      t.label + "</button>"
    ).join("");

    $("#filter-days").innerHTML = DATA.days.map(d =>
      '<button class="chip' + (f.days.includes(d.id) ? " active" : "") + '" data-day="' + d.id + '">' +
      d.label + "</button>"
    ).join("");

    $("#filter-pay").value = f.minPay;
    $("#pay-label").textContent = f.minPay > 0 ? fmtRp(f.minPay) + "/jam" : "Bebas";
    $("#filter-schedule").checked = f.scheduleOnly;
    $("#filter-match").checked = f.matchOnly;

    renderReachBars();
  }

  function renderReachBars() {
    const f = state.filters;
    const cityJobs = publicJobs().filter(j => j.city === f.city);
    const bands = [
      { label: "<2 km", max: 2 },
      { label: "2–5", max: 5 },
      { label: "5–10", max: 10 },
      { label: "10–25", max: 25 },
      { label: "25+", max: 999 }
    ];
    const counts = bands.map(b => ({
      label: b.label,
      max: b.max,
      n: cityJobs.filter(j => {
        if (j.remote) return false;
        const d = distanceTo(j);
        const prev = bands[bands.indexOf(b) - 1];
        return d <= b.max && (!prev || d > prev.max);
      }).length
    }));
    const max = Math.max(1, ...counts.map(c => c.n));

    $("#reach-bars").innerHTML = counts.map(c => {
      const inRadius = c.max <= f.radius;
      const w = Math.round((c.n / max) * 100);
      return '<div class="reach-bar"><span>' + c.label + "</span>" +
        '<div class="track"><div class="fill' + (inRadius ? "" : " dim") + '" style="width:' + w + '%"></div></div>' +
        "<span>" + c.n + "</span></div>";
    }).join("");
  }

  /* ============================================================
     RENDER — job card
     ============================================================ */
  function jobCard(entry, opts) {
    const o = opts || {};
    const job = entry.job;
    const s = entry.s;
    const premium = isPremium();
    const showScore = premium || o.forceScore;
    const badgeType = '<span class="badge badge-type">' + TYPE_LABEL[job.type] + "</span>";
    const badges = [];
    if (job.urgent) badges.push('<span class="badge badge-urgent">Butuh cepat</span>');
    if (job.remote) badges.push('<span class="badge badge-remote">Remote</span>');
    if (job.boosted) badges.push('<span class="badge badge-boost">Ditonjolkan</span>');
    if (job.owner === state.user.email) badges.push('<span class="badge badge-mine">Lowonganmu</span>');

    const scoreHtml = showScore
      ? '<span class="match-pill' + (s.total < 55 ? " low" : "") + '">' + s.total + "% cocok</span>"
      : '<span class="match-pill locked">🔒 Skor</span>';

    const locked = o.locked;

    return '<article class="job-card' + (locked ? " locked" : "") + '" data-job="' + job.id + '">' +
      (locked ? '<div class="lock-overlay"><div class="lock-overlay-inner"><span class="ico">🔒</span> Buka dengan Sifela Plus</div></div>' : "") +
      '<div class="job-logo">' + ICONS[job.cat] + "</div>" +
      '<div class="job-main">' +
        '<div class="job-title-row">' +
          '<span class="job-title">' + esc(job.title) + "</span>" +
          badgeType + badges.join("") +
        "</div>" +
        '<div class="job-org">' + esc(job.org) + " · " + esc(areaText(job)) + "</div>" +
        '<div class="job-meta">' +
          "<span>🗓 " + daysText(job) + "</span>" +
          (timeText(job) ? "<span>⏰ " + timeText(job) + "</span>" : "") +
          (job.hours ? "<span>⏱ " + job.hours + " jam</span>" : "") +
          (job.reviews > 0 ? "<span>⭐ " + job.rating + "</span>" : "") +
          (job.slots > 1 ? "<span>👥 " + job.slots + " slot</span>" : "") +
        "</div>" +
        '<div class="job-tags">' + (job.skills || []).slice(0, 4).map(t => '<span class="tag">' + esc(t) + "</span>").join("") + "</div>" +
      "</div>" +
      '<div class="job-side">' +
        '<div class="job-pay">' + payLabel(job) + "</div>" +
        scoreHtml +
      "</div>" +
    "</article>";
  }

  /* ============================================================
     RENDER — pages
     ============================================================ */
  function renderApp() {
    if (state.tab === "cari") renderCari();
    else if (state.tab === "rekomendasi") renderRekomendasi();
    else if (state.tab === "lamaran") renderLamaran();
    else if (state.tab === "pesan") renderChat();
    else if (state.tab === "notifikasi") renderNotifikasi();
    else if (state.tab === "profil") renderProfil();
    else if (state.tab === "premium") renderPremium();
    else if (state.tab === "mitra") renderMitra();
    else if (state.tab === "admin") renderAdmin();
    else if (state.tab === "checkout") renderCheckout();
    else if (state.tab === "sukses") renderSuccess();

    $$(".appnav-item").forEach(b => {
      b.classList.toggle("active", b.dataset.appNav === state.tab);
    });
    const adminNav = $("#admin-nav");
    if (adminNav) adminNav.classList.toggle("hidden", !state.user || state.user.role !== "admin");
    $("#sidebar").style.display = (state.tab === "cari") ? "" : "none";
    $(".app-body").style.gridTemplateColumns = (state.tab === "cari") ? "" : "minmax(0,1fr)";

    const badge = $("#plan-badge");
    badge.textContent = isMitraPro() ? "Mitra Pro" : (isPremium() ? "Plus" : "Gratis");
    badge.className = "plan-badge" + (isPremium() || isMitraPro() ? " plus" : "");
    $("#avatar-btn").textContent = initials(state.user.name);
  }

  function renderCari() {
    const results = getFiltered();
    const premium = isPremium();
    const visible = premium ? results.length : Math.min(results.length, FREE.visibleJobs);

    const head = '<div class="page-head">' +
      "<h2>Cari Lowongan di " +
        esc(state.filters.city === "semua" ? "Semua Kota" : cityOf(state.filters.city).name) + "</h2>" +
      "<p>Pekerjaan paruh waktu berbasis shift, proyek freelance kecil, dan pekerjaan harian di sekitar Anda.</p>" +
      "</div>";

    const banner = premium ? "" :
      '<div class="banner">🔒 <span><strong>' + Math.max(0, results.length - FREE.visibleJobs) +
      " lowongan terkunci.</strong> Buka semua akses dan skor kecocokan dengan Plus.</span>" +
      '<button class="btn btn-gold btn-sm" data-open-premium>Buka</button></div>';

    const bar = '<div class="result-bar">' +
      '<span class="result-count"><b>' + results.length + "</b> lowongan ditemukan</span>" +
      (premium ? "" : '<span class="badge badge-type">Menampilkan ' + visible + " dari " + results.length + "</span>") +
      '<select class="sort-select" id="sort-select">' +
        '<option value="relevance"' + (state.filters.sort === "relevance" ? " selected" : "") + ">Paling cocok</option>" +
        '<option value="newest"' + (state.filters.sort === "newest" ? " selected" : "") + ">Terbaru</option>" +
        '<option value="pay"' + (state.filters.sort === "pay" ? " selected" : "") + ">Upah tertinggi</option>" +
        '<option value="distance"' + (state.filters.sort === "distance" ? " selected" : "") + ">Terdekat</option>" +
      "</select></div>";

    let body;
    if (!results.length) {
      body = emptyState("Tidak ada lowongan yang cocok",
        "Coba perluas radius, kurangi filter, atau matikan opsi “hanya yang cocok jadwal”.",
        '<button class="btn btn-outline btn-sm" id="empty-reset">Reset filter</button>');
    } else {
      body = '<div class="job-list">' + results.map((r, i) => {
        if (!premium && i >= FREE.visibleJobs) return jobCard(r, { locked: true });
        return jobCard(r, {});
      }).join("") + "</div>";
    }

    $("#app-main").innerHTML = head + banner + bar + body;
  }

  function renderRekomendasi() {
    const p = state.user.profile;
    const premium = isPremium();
    const scored = publicJobs()
      .filter(j => j.remote || j.city === p.city)
      .map(j => ({ job: j, s: scoreJob(j) }))
      .sort((a, b) => b.s.total - a.s.total);

    const shown = premium ? scored : scored.slice(0, 3);

    const hero = '<div class="rec-hero">' +
      "<h2>Rekomendasi untuk " + esc(state.user.name.split(" ")[0]) + "</h2>" +
      "<p>Skor dihitung dari 4 faktor: skill (40%), minat kategori (20%), kecocokan jadwal (20%), dan jarak (20%).</p>" +
      '<div class="rec-hero-actions">' +
        '<button class="btn btn-outline btn-sm" data-app-nav="profil">Perbarui profil</button>' +
        (premium ? '<span class="badge badge-verified">Plus aktif</span>'
                 : '<button class="btn btn-gold btn-sm" data-open-premium>Buka skor detail</button>') +
      "</div></div>";

    let body;
    if (!shown.length) {
      body = emptyState("Belum ada rekomendasi", "Lengkapi profil minat dan skill dulu supaya sistem bisa mencocokkan.", "");
    } else {
      body = '<div class="job-list">' + shown.map(r => {
        const card = jobCard(r, {});
        if (premium) {
          const pts = r.s.parts;
          return card +
            '<div class="rec-factor"><span>Skill</span><div class="bar"><div style="width:' +
              Math.round(pts.skill / 40 * 100) + '%"></div></div><b>' + Math.round(pts.skill) + '/40</b></div>' +
            '<div class="rec-factor"><span>Minat</span><div class="bar"><div style="width:' +
              Math.round(pts.category / 20 * 100) + '%"></div></div><b>' + Math.round(pts.category) + '/20</b></div>' +
            '<div class="rec-factor"><span>Jadwal</span><div class="bar"><div style="width:' +
              Math.round(pts.schedule / 20 * 100) + '%"></div></div><b>' + Math.round(pts.schedule) + '/20</b></div>' +
            '<div class="rec-factor"><span>Jarak</span><div class="bar"><div style="width:' +
              Math.round(pts.distance / 20 * 100) + '%"></div></div><b>' + Math.round(pts.distance) + '/20</b></div>';
        }
        return card;
      }).join("") + "</div>";

      if (!premium) {
        body += '<div class="banner" style="margin-top:14px">🔒 <span><strong>Alasan di balik skor masih terkunci.</strong>' +
          " Plus menampilkan rincian per faktor dan seluruh rekomendasi.</span>" +
          '<button class="btn btn-gold btn-sm" data-open-premium>Buka</button></div>';
      }
    }

    $("#app-main").innerHTML = hero + body;
  }

  function renderLamaran() {
    const apps = (state.user.applications || []).slice().sort((a, b) => b.at - a.at);
    const used = appliesThisMonth();
    const limit = isPremium() ? "∞" : FREE.applies;

    const head = '<div class="page-head page-head-row">' +
      "<div><h2>Lamaran saya</h2><p>" + apps.length + " lamaran terkirim · " +
      used + " dari " + limit + " kuota bulan ini</p></div>" +
      (isPremium() ? "" : '<button class="btn btn-gold btn-sm" data-open-premium>Tambah kuota</button>') +
      "</div>";

    let body;
    if (!apps.length) {
      body = emptyState("Belum ada lamaran", "Mulai cari kerja dan kirim lamaran pertamamu.",
        '<button class="btn btn-primary btn-sm" data-app-nav="cari">Cari kerja</button>');
    } else {
      body = '<div class="app-list">' + apps.map(a => {
        const job = DATA.jobs.find(j => j.id === a.jobId);
        if (!job) return "";
        const statusTxt = ({ sent: "Terkirim", review: "Ditinjau", accepted: "Diterima", rejected: "Ditolak" })[a.status] || a.status;
        const statusCls = a.status === "review" || a.status === "accepted" ? "review" : "sent";
        return '<div class="app-row" data-job="' + job.id + '">' +
          '<div class="job-logo">' + ICONS[job.cat] + "</div>" +
          "<div><strong>" + esc(job.title) + "</strong>" +
          '<div class="job-org">' + esc(job.org) + " · dikirim " +
            new Date(a.at).toLocaleDateString("id-ID", { day: "numeric", month: "short" }) + "</div></div>" +
          '<span class="app-status ' + statusCls + '">' + statusTxt + "</span>" +
        "</div>";
      }).join("") + "</div>";
    }

    const savedJobs = (state.user.saved || [])
      .map(id => DATA.jobs.find(j => j.id === id))
      .filter(Boolean);

    const savedBlock = savedJobs.length
      ? '<div class="panel" style="margin-top:14px"><h3>Lowongan tersimpan</h3>' +
        '<p class="panel-sub">' + savedJobs.length + " lowongan kamu tandai. Klik untuk membuka detail.</p>" +
        '<div class="app-list">' + savedJobs.map(job =>
          '<div class="app-row" data-job="' + job.id + '">' +
            '<div class="job-logo">' + ICONS[job.cat] + "</div>" +
            "<div><strong>" + esc(job.title) + "</strong>" +
            '<div class="job-org">' + esc(job.org) + " · " + esc(areaText(job)) + " · " +
              payLabel(job) + "</div></div>" +
            '<span class="app-status">Tersimpan</span>' +
          "</div>").join("") + "</div></div>"
      : "";

    $("#app-main").innerHTML = head + body + savedBlock;
  }

  function renderProfil() {
    const u = state.user;
    const p = ensureProfile(u).profile;

    const head = '<div class="page-head"><h2>Akun &amp; Profil</h2>' +
      "<p>Lengkapi data kerja Anda agar rekomendasi lowongan lebih tepat.</p></div>";

    const availabilityOptions = [
      ["sesuai-jadwal", "Sesuai jadwal kuliah"],
      ["setiap-hari", "Setiap hari"],
      ["akhir-pekan", "Akhir pekan"],
      ["pagi", "Shift pagi"],
      ["sore", "Shift sore"],
      ["remote", "Remote saja"]
    ];
    const availabilityLabel = (availabilityOptions.find(o => o[0] === p.availability) || ["", "Sesuai jadwal kuliah"])[1];

    const cvInfo = p.cvName
      ? '<span class="muted-text">' + esc(p.cvName) + " · tersimpan di Supabase Storage</span>"
      : '<span class="muted-text">Belum ada CV</span>';

    const card = '<div class="panel">' +
      '<div class="profile-head">' +
        '<div class="profile-avatar">' + initials(u.name) + "</div>" +
        "<div><h2>" + esc(u.name) + "</h2><p>" + esc(u.email) + "</p></div>" +
      "</div>" +
      '<div class="form-grid">' +
        '<label class="field"><span>Nama lengkap</span><input id="pf-name" value="' + esc(u.name) + '"></label>' +
        '<label class="field"><span>Nomor telepon / WhatsApp</span><input id="pf-phone" type="tel" placeholder="Misal: 0812-3456-7890" value="' + esc(p.phone || "") + '"></label>' +
        '<label class="field"><span>Alamat lengkap</span><input id="pf-address" placeholder="Jalan, nomor, kecamatan, kota" value="' + esc(p.address || "") + '"></label>' +
        '<label class="field"><span>Bio singkat</span><input id="pf-headline" placeholder="Misal: mahasiswa desain yang cari freelance" value="' + esc(p.headline || "") + '"></label>' +
        '<label class="field"><span>Kampus / institusi</span><input id="pf-campus" placeholder="Nama kampus atau usaha" value="' + esc(p.campus || "") + '"></label>' +
        '<label class="field"><span>Pendidikan terakhir</span><input id="pf-education" placeholder="Misal: S1 Manajemen, semester 6" value="' + esc(p.education || "") + '"></label>' +
        '<label class="field"><span>Kota</span><select id="pf-city">' +
          DATA.cities.map(c => '<option value="' + c.id + '"' + (c.id === p.city ? " selected" : "") + ">" + c.name + "</option>").join("") +
        "</select></label>" +
        '<label class="field"><span>Ketersediaan</span><select id="pf-availability">' +
          availabilityOptions.map(o => '<option value="' + o[0] + '"' + (o[0] === p.availability ? " selected" : "") + ">" + o[1] + "</option>").join("") +
        "</select></label>" +
        '<label class="field"><span>Jenis pekerjaan yang dicari</span><select id="pf-worktype">' +
          '<option value="">Belum ditentukan</option>' +
          DATA.types.map(t => '<option value="' + t.id + '"' + (p.workType === t.id ? " selected" : "") + ">" + esc(t.label) + "</option>").join("") +
        "</select></label>" +
        '<label class="field"><span>Target upah per jam (Rp)</span><input id="pf-pay" type="number" min="0" step="1000" placeholder="Misal: 25000" value="' + (p.expectedPay || "") + '"></label>' +
        '<label class="field"><span>Portofolio / profil profesional</span><input id="pf-portfolio" type="url" placeholder="Tautan portfolio, LinkedIn, atau GitHub" value="' + esc(p.portfolio || "") + '"></label>' +
        '<label class="field"><span>Radius jangkauan (' + p.radius + " km)</span>" +
          '<input type="range" id="pf-radius" min="1" max="' + (isPremium() ? MAX_RADIUS : FREE.maxRadius) +
          '" value="' + p.radius + '">' +
        "</label>" +
      "</div>" +
      '<div class="cv-block">' +
        '<div><strong>Berkas CV</strong><p class="panel-sub">' +
          (p.cvName ? "Tersimpan: " + esc(p.cvName) + " · " + cvInfo : "Unggah PDF atau DOC/DOCX (maksimal 5 MB).") +
        "</p></div>" +
        '<div class="cv-actions"><input type="file" id="pf-cv-file" accept=".pdf,.doc,.docx,image/*">' +
          (p.cvName || p.cvData ? '<button class="btn btn-ghost btn-sm" id="pf-cv-clear">Hapus berkas</button>' : "") +
        "</div>" +
      "</div>" +
      '<button class="btn btn-primary" id="pf-save">Simpan perubahan</button>' +
    "</div>";

    const baris = (label, value) => '<div class="summary-row"><span>' + label + "</span><b>" + value + "</b></div>";
    const ringkasan = '<div class="panel"><h3>Ringkasan data kerja</h3>' +
      '<p class="panel-sub">Data tersimpan berikut ikut dipertimbangkan saat mencari lowongan.</p>' +
      '<div class="summary-grid">' +
        baris("Telepon", esc(p.phone || "Belum diisi")) +
        baris("Alamat", esc(p.address || "Belum diisi")) +
        baris("Lokasi", esc(cityOf(p.city).name) + " · radius " + p.radius + " km") +
        baris("Pendidikan", esc(p.education || p.campus || "Belum diisi")) +
        baris("Target upah", p.expectedPay ? fmtRpFull(p.expectedPay) + "/jam" : "Belum diisi") +
        baris("Ketersediaan", esc(availabilityLabel)) +
        baris("CV", cvInfo) +
        baris("Pengalaman", (p.experiences || []).length + " entri") +
      "</div></div>";

    const pengalamanRows = (p.experiences || []).map((e, i) =>
      '<div class="exp-row">' +
        '<div class="exp-row-head"><strong>Pengalaman ' + (i + 1) + "</strong>" +
          '<button class="btn btn-ghost btn-sm" data-exp-remove="' + i + '">Hapus</button></div>' +
        '<div class="form-grid">' +
          '<label class="field"><span>Jabatan</span><input data-exp-index="' + i + '" data-exp-field="role" placeholder="Misal: Barista" value="' + esc(e.role || "") + '"></label>' +
          '<label class="field"><span>Nama usaha / organisasi</span><input data-exp-index="' + i + '" data-exp-field="org" placeholder="Nama tempat kerja" value="' + esc(e.org || "") + '"></label>' +
          '<label class="field"><span>Periode</span><input data-exp-index="' + i + '" data-exp-field="period" placeholder="Jan 2025 – Jun 2025" value="' + esc(e.period || "") + '"></label>' +
          '<label class="field"><span>Jenis pekerjaan</span><select data-exp-index="' + i + '" data-exp-field="type">' +
            '<option value="">Lainnya</option>' +
            DATA.types.map(t => '<option value="' + t.id + '"' + (e.type === t.id ? " selected" : "") + ">" + esc(t.label) + "</option>").join("") +
          "</select></label>" +
        "</div>" +
        '<label class="field"><span>Rincian tugas dan capaian</span><textarea rows="2" data-exp-index="' + i + '" data-exp-field="desc" placeholder="Jelaskan pekerjaan dan hasilnya">' + esc(e.desc || "") + "</textarea></label>" +
      "</div>").join("");

    const pengalaman = '<div class="panel"><h3>Pengalaman kerja</h3>' +
      '<p class="panel-sub">Tambahkan riwayat pekerjaan, magang, atau proyek freelance yang pernah Anda jalani.</p>' +
      (pengalamanRows || '<p class="muted-text">Belum ada pengalaman yang dicantumkan.</p>') +
      '<button class="btn btn-outline btn-sm" id="pf-add-exp" style="margin-top:8px">+ Tambah pengalaman</button>' +
      "</div>";

    const minat = '<div class="panel"><h3>Minat kategori</h3>' +
      '<p class="panel-sub">Pilih yang Anda minati. Memengaruhi 20% skor.</p>' +
      '<div class="skill-grid">' + DATA.categories.map(c =>
        '<button class="chip' + (p.interests.includes(c.id) ? " active" : "") + '" data-pf-cat="' + c.id + '">' +
        c.icon + " " + c.label + "</button>").join("") + "</div></div>";

    const skill = '<div class="panel"><h3>Skill</h3>' +
      '<p class="panel-sub">Memengaruhi 40% skor kecocokan.</p>' +
      '<div class="skill-grid">' + DATA.skills.map(s =>
        '<button class="chip' + (p.skills.includes(s) ? " active" : "") + '" data-pf-skill="' + esc(s) + '">' +
        esc(s) + "</button>").join("") + "</div></div>";

    const jadwal = '<div class="panel"><h3>Hari tersedia</h3>' +
      '<p class="panel-sub">Shift yang bentrok dengan hari di luar pilihan ini akan ditandai.</p>' +
      '<div class="day-grid">' + DATA.days.map(d =>
        '<button class="day-btn' + (p.days.includes(d.id) ? " active" : "") + '" data-pf-day="' + d.id + '">' +
        d.label + "</button>").join("") + "</div></div>";

    const akun = '<div class="panel"><h3>Akun</h3>' +
      '<p class="panel-sub">Peran: <b>' + (u.role === "mitra" ? "Pemilik usaha" : "Pencari kerja") +
        "</b> · Paket: <b>" + (isPremium() ? "Plus hingga " + premiumUntilText() : "Gratis") +
        "</b> · Mitra: <b>" + (isMitraPro() ? "Pro hingga " + mitraUntilText() : "Gratis") + "</b></p>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button class="btn btn-outline btn-sm" data-app-nav="mitra">' +
          (u.role === "mitra" ? "Kelola lowongan" : "Mode mitra") + "</button>" +
        (isPremium() ? '<button class="btn btn-outline btn-sm" id="pf-cancel">Jeda Plus</button>' :
          '<button class="btn btn-gold btn-sm" data-open-premium>Upgrade ke Plus</button>') +
      "</div></div>";

    const keluar = '<div class="panel signout-panel">' +
      "<div><h3>Keluar dari akun</h3>" +
      '<p class="panel-sub">Anda perlu masuk kembali untuk mengakses profil dan lamaran.</p></div>' +
      '<button class="btn btn-outline" id="pf-logout">Keluar dari Akun</button>' +
      "</div>";

    $("#app-main").innerHTML = head + card + ringkasan + pengalaman + minat + skill + jadwal + akun + keluar;
  }

  function renderPremium() {
    const premium = isPremium();

    const hero = '<div class="premium-hero">' +
      "<h2>Sifela Plus</h2>" +
      "<p>" + (premium
        ? "Plus aktif hingga " + premiumUntilText() + ". Semua fitur terbuka."
        : "Buka semua lowongan, skor kecocokan detail, radius penuh, dan lamaran tanpa batas.") +
      "</p></div>";

    const plans = '<div class="panel"><h3>Pilih paket</h3>' +
      '<p class="panel-sub">Pilih paket yang sesuai dengan kebutuhan Anda.</p>' +
      '<div class="plan-grid">' + PLANS.map((pl, i) =>
        '<button class="plan-card' + (i === 0 ? " selected" : "") + '" data-plan="' + pl.id + '">' +
          "<h4>" + pl.label + "</h4>" +
          '<div class="plan-price">' + fmtRpFull(pl.price) + " <small>/ " + pl.label.toLowerCase() + "</small></div>" +
          '<div class="plan-note">' + pl.note + "</div>" +
        "</button>").join("") + "</div>" +
      '<button class="btn btn-gold btn-block" data-open-checkout="plus" style="margin-top:16px">' +
        (premium ? "Perpanjang Plus" : "Lanjut ke pembayaran") + "</button>" +
      '<p class="panel-sub" style="margin:12px 0 0;text-align:center">Punya usaha? <button class="link" data-app-nav="mitra">Lihat paket Mitra Pro →</button></p>' +
      "</div>";

    const features = [
      ["Semua lowongan terbuka", premium, "6 pertama saja"],
      ["Skor kecocokan + rincian faktor", premium, "Terkunci"],
      ["Radius hingga 50 km", premium, "Maks. 10 km"],
      ["Lamaran tanpa batas", premium, FREE.applies + "/bulan"],
      ["Prioritas balasan dari mitra", premium, "Standar"],
      ["Notifikasi lowongan sesuai minat", premium, "Notifikasi lamaran & pesan"]
    ];

    const status = '<div class="panel"><h3>Status fitur</h3>' +
      '<p class="panel-sub">Perbandingan paket Gratis dan Plus.</p>' +
      '<div class="feature-status">' + features.map(f =>
        '<div class="fs-row' + (f[1] ? "" : " locked") + '">' +
          "<span>" + (f[1] ? "✅" : "🔒") + " " + f[0] + "</span>" +
          '<span class="fs-state ' + (f[1] ? "on" : "off") + '">' + (f[1] ? "Aktif" : f[2]) + "</span>" +
        "</div>").join("") + "</div></div>";

    const note = '<div class="panel"><h3>Kenapa berbayar?</h3>' +
      '<p class="panel-sub">Fitur gratis tetap berguna. Plus menutup biaya kurasi lowongan, verifikasi mitra, dan pengembangan pencocokan.</p>' +
      '<ul class="check-list" style="margin:0">' +
        "<li>Kurasi & verifikasi lowongan setiap hari</li>" +
        "<li>Pencocokan berbasis skill dan jadwal</li>" +
        "<li>Tanpa biaya komisi dari mahasiswa</li>" +
      "</ul></div>";

    const allPlans = PLANS.concat(PARTNER_PLANS);
    const historyRows = state.payments.length
      ? '<div class="app-list">' + state.payments.map(p => {
          const pl = allPlans.find(x => x.id === p.plan_id);
          const when = p.created_at
            ? new Date(p.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
            : "";
          return '<div class="app-row"><div><strong>' +
            esc((p.product === "mitra" ? "Mitra Pro" : "Sifela Plus") + " · " + (pl ? pl.label : p.plan_id)) +
            "</strong><div class=\"job-org\">" + esc(when) + " · " + fmtRpFull(p.amount) +
            " · " + esc(p.method === "qris" ? "QRIS" : p.method === "ewallet" ? "E-wallet" : "Transfer") + "</div>" +
            (p.status === "rejected" && p.note
              ? '<p class="panel-sub">' + esc(p.note) + "</p>" : "") +
            "</div>" + paymentStatusBadge(p.status) + "</div>";
        }).join("") + "</div>"
      : '<p class="panel-sub">Belum ada pembayaran. Pilih paket di atas untuk memulai.</p>';
    const history = '<div class="panel"><h3>Riwayat pembayaran</h3>' +
      '<p class="panel-sub">Setiap pembayaran diperiksa admin sebelum paket diaktifkan.</p>' +
      historyRows + "</div>";

    $("#app-main").innerHTML = hero + plans + status + history + note;
  }

  /* ============================================================
     MITRA / PEMILIK USAHA
     ============================================================ */
  function renderMitra() {
    if (!currentUid() || !state.user || state.user.role !== "mitra") {
      $("#app-main").innerHTML = '<div class="page-head"><h2>Ruang Mitra</h2></div>' +
        emptyState("Masuk sebagai mitra",
          "Daftar sebagai pemilik usaha, unggah legalitas, lalu tunggu verifikasi admin sebelum memasang lowongan.",
          '<button class="btn btn-primary btn-sm" data-go="auth" data-mode="login">Masuk / Daftar</button>');
      return;
    }

    if (state.employerLoadedFor !== currentUid()) {
      state.employerLoadedFor = currentUid();
      loadEmployerApplications().then(() => { if (state.tab === "mitra") renderApp(); });
    }

    const jobs = myPostedJobs();
    const approved = jobs.filter(j => j.status === "approved").length;
    const pending = jobs.filter(j => j.status === "pending").length;
    const lamaran = (state.employerApplications || []).length;
    const verified = !!state.user.isVerified;
    const c = state.user.company || {};

    const head = '<div class="page-head page-head-row">' +
      "<div><h2>Ruang Mitra</h2><p>Lowongan ditinjau admin sebelum tayang. Lamaran masuk langsung ke dashboard ini.</p></div>" +
      '<div class="hero-cta" style="margin:0">' +
        '<button class="btn btn-outline" data-partner-profile>Profil Usaha</button>' +
        '<button class="btn btn-primary" data-post-job>+ Pasang lowongan</button>' +
      "</div></div>";

    const banner = verified
      ? '<div class="banner banner-ok">✓ <span><strong>Profil usaha aktif.</strong> Lowongan yang Anda pasang ditinjau sebelum tayang.</span></div>'
      : '<div class="banner">⏳ <span><strong>Menunggu verifikasi admin.</strong> Lengkapi profil usaha dan dokumen legalitas agar dapat memasang lowongan.</span>' +
        '<button class="btn btn-outline btn-sm" data-partner-profile>Lengkapi</button></div>';

    const company = '<div class="panel"><h3>Profil usaha</h3>' +
      '<p class="panel-sub">' + (c.name ? esc(c.name) + " · " + esc(c.contact || "-") : "Belum ada data perusahaan.") + "</p>" +
      '<p class="panel-sub">Dokumen legalitas: ' + ((c.documents || []).length) + " berkas</p>" +
      '<button class="btn btn-outline btn-sm" data-partner-profile>Ubah profil &amp; dokumen</button></div>';

    const stats = '<div class="mitra-stats">' +
      '<div class="m-stat"><span>Lowongan tayang</span><b>' + approved + "</b></div>" +
      '<div class="m-stat"><span>Menunggu moderasi</span><b>' + pending + "</b></div>" +
      '<div class="m-stat"><span>Lamaran masuk</span><b>' + lamaran + "</b></div>" +
      "</div>";

    const statusBadge = j => j.status === "approved"
      ? '<span class="badge badge-verified">Tayang</span>'
      : j.status === "rejected"
        ? '<span class="badge badge-urgent">Ditolak</span>'
        : '<span class="badge badge-type">Menunggu</span>';

    const list = !jobs.length
      ? emptyState("Belum ada lowongan", "Pasang shift part-time, freelance kecil, atau gig harian pertama Anda.",
          '<button class="btn btn-primary btn-sm" data-post-job>Pasang lowongan</button>')
      : '<div class="owner-list">' + jobs.map(j =>
          '<div class="owner-row">' +
            '<div class="job-logo">' + ICONS[j.cat] + "</div>" +
            "<div><strong>" + esc(j.title) + "</strong>" +
              '<div class="job-org">' + esc(j.area || j.city) + " · " + payLabel(j) + "</div>" +
              '<div class="owner-tags">' + statusBadge(j) +
                '<span class="badge badge-type">' + TYPE_LABEL[j.type] + "</span>" +
                (j.boosted ? '<span class="badge badge-boost">Ditonjolkan</span>' : "") +
              "</div></div>" +
            '<div class="owner-actions">' +
              '<button class="btn btn-outline btn-sm" data-job="' + j.id + '">Lihat</button>' +
              '<button class="btn btn-ghost btn-sm" data-del-job="' + j.id + '">Hapus</button>' +
            "</div>" +
          "</div>").join("") + "</div>";

    const applicants = !lamaran
      ? '<div class="panel"><h3>Pelamar masuk</h3><p class="panel-sub">Belum ada lamaran untuk lowongan Anda.</p></div>'
      : '<div class="panel"><h3>Pelamar masuk</h3><p class="panel-sub">CV dibuka lewat tautan bertanda tangan yang berlaku 1 jam.</p>' +
        '<div class="app-list">' + state.employerApplications.map(a =>
          '<div class="app-row">' +
            "<div><strong>" + esc(a.applicantName) + "</strong>" +
              '<div class="job-org">' + esc(a.jobTitle) + " · " +
                new Date(a.at).toLocaleDateString("id-ID", { day: "numeric", month: "short" }) + "</div></div>" +
            '<span class="app-status">' + esc(a.status) + "</span>" +
            '<button class="btn btn-outline btn-sm" data-cv="' + esc(a.cvUrl) + '" data-cv-bucket="cvs">Lihat CV</button>' +
          "</div>").join("") + "</div></div>";

    $("#app-main").innerHTML = head + banner + stats + company + list + applicants;
  }

  function openPostJob() {
    if (!state.user || state.user.role !== "mitra" || !currentUid()) {
      toast("Masuk sebagai mitra terlebih dahulu.", "warn");
      showView("auth"); setAuthTab("login");
      return;
    }
    if (!state.user.isVerified) {
      toast("Akun belum diverifikasi admin. Lengkapi legalitas di Profil Usaha.", "warn");
      return;
    }

    const catOpts = DATA.categories.map(c =>
      '<option value="' + c.id + '">' + c.icon + " " + c.label + "</option>").join("");
    const typeOpts = DATA.types.map(t =>
      '<option value="' + t.id + '">' + t.label + "</option>").join("");
    const cityOpts = DATA.cities.map(c =>
      '<option value="' + c.id + '"' + (c.id === state.user.profile.city ? " selected" : "") + ">" + c.name + "</option>").join("");
    const dayBtns = DATA.days.map(d =>
      '<button type="button" class="day-btn" data-pick-day="' + d.id + '">' + d.label + "</button>").join("");

    openModal(
      '<h3 style="font-size:19px;font-weight:800;margin-bottom:4px">Pasang lowongan</h3>' +
      '<p class="panel-sub">Lowongan akan berstatus <b>pending</b> dan tayang setelah disetujui admin.</p>' +
      '<form id="post-job-form">' +
        '<label class="field"><span>Nama lowongan</span><input name="title" placeholder="Contoh: Barista Shift Pagi" required></label>' +
        '<label class="field"><span>Nama usaha</span><input name="org" value="' + esc(state.user.name) + '" required></label>' +
        '<div class="field-row">' +
          '<label class="field"><span>Kategori</span><select name="cat">' + catOpts + "</select></label>" +
          '<label class="field"><span>Tipe kerja</span><select name="type">' + typeOpts + "</select></label>" +
        "</div>" +
        '<div class="field-row">' +
          '<label class="field"><span>Kota / wilayah</span><select name="city">' + cityOpts + "</select></label>" +
          '<label class="field"><span>Area, mis. Dago</span><input name="area" placeholder="Nama area" required></label>' +
        "</div>" +
        '<div class="field-row">' +
          '<label class="field"><span>Upah (Rp)</span><input name="pay" type="number" min="1000" step="1000" value="20000" required></label>' +
          '<label class="field"><span>Satuan upah</span><select name="unit">' +
            '<option value="jam">per jam</option><option value="hari">per hari</option>' +
            '<option value="proyek">per proyek</option><option value="paket">per paket</option>' +
          "</select></label>" +
        "</div>" +
        '<div class="field-row">' +
          '<label class="field"><span>Mulai</span><input name="start" type="time"></label>' +
          '<label class="field"><span>Selesai</span><input name="end" type="time"></label>' +
        "</div>" +
        '<label class="field"><span>Hari kerja</span></label>' +
        '<div class="day-grid" id="post-days">' + dayBtns + "</div>" +
        '<label class="field" style="margin-top:16px"><span>Skill (pisahkan dengan koma)</span>' +
          '<input name="skills" placeholder="Komunikasi, Barista"></label>' +
        '<label class="field"><span>Deskripsi singkat</span>' +
          '<textarea name="desc" rows="3" placeholder="Apa yang akan dikerjakan?" required style="width:100%;padding:11px 14px;border:1px solid var(--line);border-radius:var(--radius-sm);font-family:inherit;font-size:14px"></textarea></label>' +
        '<div class="ob-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>' +
        '<button type="submit" class="btn btn-primary">Terbitkan lowongan</button></div>' +
      "</form>",
      { name: "post", wide: true }
    );

    $$("#modal-sheet [data-pick-day]").forEach(b => b.addEventListener("click", () => {
      b.classList.toggle("active");
    }));

    $("#post-job-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const city = cityOf(fd.get("city"));
      const days = $$("#modal-sheet [data-pick-day].active").map(b => b.dataset.pickDay);
      const skills = String(fd.get("skills") || "").split(",").map(s => s.trim()).filter(Boolean).slice(0, 6);
      const unit = fd.get("unit");
      const start = fd.get("start"), end = fd.get("end");
      const hours = (unit === "jam" && start && end)
        ? Math.max(1, Math.round((Number(end.slice(0, 2)) * 60 + Number(end.slice(3))) -
            (Number(start.slice(0, 2)) * 60 + Number(start.slice(3)))) / 60)
        : 0;
      const pay = Number(fd.get("pay"));

      const payload = {
        employer_id: currentUid(),
        title: String(fd.get("title")).trim(),
        description: String(fd.get("desc")).trim(),
        category: fd.get("cat"),
        employment_type: fd.get("type"),
        status: "pending",
        city: fd.get("city"),
        area: String(fd.get("area")).trim(),
        location: String(fd.get("area")).trim(),
        lat: city.lat,
        lng: city.lng,
        pay: pay,
        salary_min: pay,
        unit: unit,
        hours: hours,
        work_days: days,
        start_time: start,
        end_time: end,
        slots: 1,
        skills: skills,
        rating: 0,
        reviews: 0,
        remote: false,
        views: 0,
        boosted: false
      };

      const { error } = await supabase.from("jobs").insert(payload);
      if (error) { toast("Gagal memasang lowongan: " + error.message, "warn"); return; }
      trackEvent("job_posted", {
        category: payload.category,
        city: payload.city,
        employment_type: payload.employment_type
      });
      closeModal();
      await loadJobs();
      state.tab = "mitra";
      renderApp();
      toast("Lowongan terkirim. Menunggu persetujuan admin.", "ok");
    });
  }

  async function toggleBoost(jobId) {
    if (!isMitraPro()) { openPaywall("boost"); return; }
    const job = DATA.jobs.find(j => j.id === jobId);
    if (!job) return;
    const { error } = await supabase.from("jobs").update({ boosted: !job.boosted }).eq("id", jobId);
    if (error) { toast("Gagal mengubah penonjolan: " + error.message, "warn"); return; }
    job.boosted = !job.boosted;
    renderApp();
    toast(job.boosted ? "Lowongan ditonjolkan" : "Penonjolan dimatikan", "ok");
  }

  async function deleteJob(jobId) {
    if (!window.confirm("Hapus lowongan ini?")) return;
    const { error } = await supabase.from("jobs").delete().eq("id", jobId);
    if (error) { toast("Gagal menghapus: " + error.message, "warn"); return; }
    await loadJobs();
    renderApp();
    toast("Lowongan dihapus");
  }

  /* Profil usaha + unggah dokumen legalitas ke bucket company_docs. */
  function openPartnerProfile() {
    const c = state.user.company || {};
    const docs = (c.documents || []).map((d, i) =>
      "<li>" + esc(d.name) + ' <button class="link" data-doc-index="' + i + '">hapus</button></li>').join("") || "<li>Belum ada dokumen.</li>";
    openModal(
      '<h3 style="font-size:19px;font-weight:800;margin-bottom:4px">Profil usaha</h3>' +
      '<p class="panel-sub">Dokumen legalitas/NIB tersimpan privat dan hanya bisa dilihat admin.</p>' +
      '<form id="partner-form">' +
        '<label class="field"><span>Nama perusahaan / usaha</span><input name="company_name" value="' + esc(c.name || "") + '" required></label>' +
        '<label class="field"><span>Deskripsi usaha</span><textarea name="company_description" rows="3" style="width:100%;padding:11px 14px;border:1px solid var(--line);border-radius:var(--radius-sm);font-family:inherit;font-size:14px">' + esc(c.description || "") + '</textarea></label>' +
        '<div class="field-row">' +
          '<label class="field"><span>Website</span><input name="website" value="' + esc(c.website || "") + '" placeholder="https://..."></label>' +
          '<label class="field"><span>Kontak (email/telepon)</span><input name="contact" value="' + esc(c.contact || "") + '" required></label>' +
        "</div>" +
        '<label class="field"><span>Dokumen legalitas / NIB (PDF, JPG, PNG — maks. 10 MB)</span>' +
          '<input type="file" name="legal" accept=".pdf,.jpg,.jpeg,.png"></label>' +
        '<ul class="check-list">' + docs + "</ul>" +
        '<div class="ob-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>' +
        '<button type="submit" class="btn btn-primary">Simpan profil usaha</button></div>' +
      "</form>",
      { name: "partner", wide: true }
    );

    $$("#modal-sheet [data-doc-index]").forEach(btn => btn.addEventListener("click", async () => {
      const index = Number(btn.dataset.docIndex);
      const doc = state.user.company.documents[index];
      if (!doc) return;
      await supabase.storage.from("company_docs").remove([doc.path]);
      const next = state.user.company.documents.filter((_, i) => i !== index);
      await supabase.from("profiles").update({ company_documents: next }).eq("id", currentUid());
      state.user.company.documents = next;
      openPartnerProfile();
    }));

    $("#partner-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      let documents = (state.user.company.documents || []).slice();
      const file = fd.get("legal");
      if (file && file.size) {
        if (file.size > 10 * 1024 * 1024) { toast("Dokumen terlalu besar (maks. 10 MB).", "warn"); return; }
        const path = currentUid() + "/" + Date.now() + "-" + file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const up = await supabase.storage.from("company_docs").upload(path, file, { upsert: true });
        if (up.error) { toast("Gagal unggah dokumen: " + up.error.message, "warn"); return; }
        documents.push({ name: file.name, path: path });
      }
      const { error } = await supabase.from("profiles").update({
        company_name: String(fd.get("company_name")).trim(),
        company_description: String(fd.get("company_description")).trim(),
        website: String(fd.get("website")).trim(),
        contact: String(fd.get("contact")).trim(),
        company_documents: documents
      }).eq("id", currentUid());
      if (error) { toast("Gagal menyimpan profil usaha: " + error.message, "warn"); return; }
      trackEvent("partner_profile_saved", { has_legal_document: !!file && file.size > 0 });
      state.user.company = {
        name: String(fd.get("company_name")).trim(),
        description: String(fd.get("company_description")).trim(),
        website: String(fd.get("website")).trim(),
        contact: String(fd.get("contact")).trim(),
        documents: documents
      };
      closeModal();
      renderApp();
      toast("Profil usaha disimpan. Menunggu verifikasi admin.", "ok");
    });
  }

  /* ============================================================
     DASHBOARD ADMIN
     ============================================================ */
  function adminPlanName(product, planId) {
    const list = product === "mitra" ? PARTNER_PLANS : PLANS;
    const found = list.find(x => x.id === planId);
    return found ? found.label : String(planId || "-");
  }

  function adminMethodLabel(method) {
    return method === "qris" ? "QRIS"
      : method === "ewallet" ? "E-Wallet"
      : method === "transfer" ? "Transfer Bank"
      : String(method || "-");
  }

  function adminDate(value, withTime) {
    if (!value) return "-";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "-";
    const opts = { day: "numeric", month: "short", year: "numeric" };
    if (withTime) { opts.hour = "2-digit"; opts.minute = "2-digit"; }
    return d.toLocaleString("id-ID", opts);
  }

  function adminDayKey(value) {
    const d = value instanceof Date ? value : new Date(value);
    if (isNaN(d.getTime())) return "";
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function adminMonthKey(value) {
    const d = value instanceof Date ? value : new Date(value);
    if (isNaN(d.getTime())) return "";
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  }

  function fmtNumber(n) {
    return Number(n || 0).toLocaleString("id-ID");
  }

  function renderAdmin() {
    if (!currentUid() || !state.user || state.user.role !== "admin") {
      $("#app-main").innerHTML = '<div class="page-head"><h2>Dashboard Admin</h2></div>' +
        emptyState("Akses khusus admin", "Hanya akun dengan role admin yang dapat membuka dashboard ini.", "");
      return;
    }

    if (state.adminLoadedFor !== currentUid()) {
      if (!state.adminLoading) {
        state.adminLoading = true;
        loadAdminData()
          .catch(() => { state.adminLoading = false; })
          .then(() => { if (state.tab === "admin") renderApp(); });
      }
      $("#app-main").innerHTML =
        '<div class="page-head"><h2>Dashboard Admin</h2><p>Memuat ringkasan pendapatan, kunjungan, dan moderasi...</p></div>' +
        '<div class="panel adm-loading">Menyiapkan data dashboard...</div>';
      return;
    }

    const admin = state.admin || {};
    const counts = admin.counts || {};
    const payments = admin.payments || [];
    const now = new Date();

    const sumAmount = list => list.reduce((a, p) => a + (Number(p.amount) || 0), 0);
    const approved = payments.filter(p => p.status === "approved");
    const pending = payments.filter(p => p.status === "pending");
    const rejected = payments.filter(p => p.status === "rejected");
    const plusApproved = approved.filter(p => p.product !== "mitra");
    const mitraApproved = approved.filter(p => p.product === "mitra");
    const totalRevenue = sumAmount(approved);
    const plusRevenue = sumAmount(plusApproved);
    const mitraRevenue = sumAmount(mitraApproved);
    const thisMonth = adminMonthKey(now);
    const approvedThisMonth = approved.filter(p => adminMonthKey(p.reviewed_at || p.created_at) === thisMonth);
    const revenueThisMonth = sumAmount(approvedThisMonth);
    const plusThisMonth = sumAmount(approvedThisMonth.filter(p => p.product !== "mitra"));
    const mitraThisMonth = sumAmount(approvedThisMonth.filter(p => p.product === "mitra"));
    const pendingTotal = sumAmount(pending);

    /* pendapatan 6 bulan terakhir */
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: adminMonthKey(d),
        label: d.toLocaleDateString("id-ID", { month: "short" }),
        year: d.getFullYear(),
        plus: 0,
        mitra: 0
      });
    }
    approved.forEach(p => {
      const d = new Date(p.reviewed_at || p.created_at);
      if (isNaN(d.getTime())) return;
      const bucket = months.find(m => m.key === adminMonthKey(d));
      if (!bucket) return;
      if (p.product === "mitra") bucket.mitra += Number(p.amount) || 0;
      else bucket.plus += Number(p.amount) || 0;
    });
    const maxMonth = Math.max(1, ...months.map(m => m.plus + m.mitra));
    const monthChart = months.map(m => {
      const total = m.plus + m.mitra;
      const h = total > 0 ? Math.max(8, Math.round(total / maxMonth * 124)) : 0;
      const title = m.label + " " + m.year + ": " + fmtRpFull(total) +
        " (Plus " + fmtRpFull(m.plus) + ", Mitra Pro " + fmtRpFull(m.mitra) + ")";
      return '<div class="adm-col" title="' + esc(title) + '">' +
        '<span class="adm-col-val">' + (total > 0 ? esc(fmtRp(total)) : "&nbsp;") + '</span>' +
        '<div class="adm-track"><div class="adm-stack" style="height:' + h + 'px">' +
          '<span class="adm-seg plus" style="flex:' + (m.plus || 0) + ' 1 0"></span>' +
          '<span class="adm-seg mitra" style="flex:' + (m.mitra || 0) + ' 1 0"></span>' +
        '</div></div>' +
        '<span class="adm-col-label">' + esc(m.label) + '</span>' +
      '</div>';
    }).join("");

    const planCatalog = PLANS.map(p => ({ product: "plus", id: p.id, label: p.label }))
      .concat(PARTNER_PLANS.map(p => ({ product: "mitra", id: p.id, label: p.label })));
    const planRowsHtml = planCatalog.map(pl => {
      const rows = approved.filter(p =>
        (p.product === "mitra" ? "mitra" : "plus") === pl.product && p.plan_id === pl.id);
      return '<tr><td><span class="adm-pill' + (pl.product === "mitra" ? " gold" : "") + '">' +
          (pl.product === "mitra" ? "Mitra Pro" : "Sifela Plus") + '</span></td>' +
        '<td>' + esc(pl.label) + '</td>' +
        '<td class="num">' + rows.length + '</td>' +
        '<td class="num"><b>' + fmtRpFull(sumAmount(rows)) + '</b></td></tr>';
    }).join("");

    /* kunjungan */
    const visits = admin.visits || [];
    const visitsAvailable = !!admin.visitsAvailable;
    const uniqueVisitors = new Set(visits.map(v => v.visitor_id)).size;
    const todayKey = adminDayKey(now);
    const weekAgo = Date.now() - 7 * 86400000;
    const visitsToday = visits.filter(v => adminDayKey(v.created_at) === todayKey).length;
    const visits7 = visits.filter(v => {
      const t = new Date(v.created_at).getTime();
      return !isNaN(t) && t >= weekAgo;
    }).length;
    const visits30 = visits.length;
    const pageCounts = {};
    visits.forEach(v => {
      const p = v.path || "/";
      pageCounts[p] = (pageCounts[p] || 0) + 1;
    });
    const topPages = Object.keys(pageCounts)
      .map(p => ({ path: p, count: pageCounts[p] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const dayBuckets = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      dayBuckets.push({
        key: adminDayKey(d),
        label: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
        count: 0
      });
    }
    visits.forEach(v => {
      const bucket = dayBuckets.find(x => x.key === adminDayKey(v.created_at));
      if (bucket) bucket.count += 1;
    });
    const maxDay = Math.max(1, ...dayBuckets.map(d => d.count));
    const visitChart = dayBuckets.map(d => {
      const h = d.count > 0 ? Math.max(4, Math.round(d.count / maxDay * 104)) : 0;
      return '<div class="adm-col" title="' + esc(d.label + ": " + d.count + " kunjungan") + '">' +
        '<span class="adm-col-val">' + (d.count > 0 ? d.count : "&nbsp;") + '</span>' +
        '<div class="adm-track adm-track-sm"><div class="adm-visit-bar" style="height:' + h + 'px"></div></div>' +
        '<span class="adm-col-label">' + esc(d.label) + '</span>' +
      '</div>';
    }).join("");

    /* pembayaran */
    const payFilter = admin.payFilter || "pending";
    const filterCounts = {
      all: payments.length,
      pending: pending.length,
      approved: approved.length,
      rejected: rejected.length
    };
    const filteredPayments = payFilter === "all" ? payments : payments.filter(p => p.status === payFilter);
    const payTabs = [["pending", "Menunggu"], ["approved", "Disetujui"], ["rejected", "Ditolak"], ["all", "Semua"]]
      .map(pair =>
        '<button type="button" class="adm-filter' + (payFilter === pair[0] ? " active" : "") +
        '" data-admin-pay-filter="' + pair[0] + '">' + pair[1] + ' <b>' + filterCounts[pair[0]] + '</b></button>'
      ).join("");
    const payRows = filteredPayments.length
      ? '<div class="app-list">' + filteredPayments.map(p => {
          const who = rowObject(p.profiles).full_name || "Pengguna Sifela";
          const product = p.product === "mitra" ? "Mitra Pro" : "Sifela Plus";
          const plan = adminPlanName(p.product, p.plan_id);
          const badge = p.status === "approved"
            ? '<span class="badge badge-verified">Disetujui</span>'
            : p.status === "pending"
              ? '<span class="badge badge-urgent">Menunggu</span>'
              : '<span class="badge badge-type">Ditolak</span>';
          const actions = '<div class="owner-actions">' +
            '<button class="btn btn-outline btn-sm" data-pay-proof="' + esc(p.proof_path) + '">Lihat bukti</button>' +
            (p.status === "pending"
              ? '<button class="btn btn-primary btn-sm" data-pay-decision="approved" data-pay-id="' + esc(p.id) + '">Setujui</button>' +
                '<button class="btn btn-ghost btn-sm" data-pay-decision="rejected" data-pay-id="' + esc(p.id) + '">Tolak</button>'
              : "") +
            '</div>';
          return '<div class="app-row"><div>' +
            '<strong>' + esc(who) + '</strong> ' + badge +
            '<div class="adm-payrow-meta">' +
              '<span class="adm-pill' + (p.product === "mitra" ? " gold" : "") + '">' + product + '</span>' +
              '<span>' + esc(plan) + '</span><span>&bull;</span>' +
              '<b>' + fmtRpFull(p.amount) + '</b><span>&bull;</span>' +
              '<span>' + esc(adminMethodLabel(p.method)) + '</span><span>&bull;</span>' +
              '<span>' + esc(adminDate(p.created_at, true)) + '</span>' +
              (p.reviewed_at ? '<span>&bull; diproses ' + esc(adminDate(p.reviewed_at, true)) + '</span>' : "") +
            '</div>' +
            (p.status !== "pending" && p.note ? '<p class="panel-sub">Catatan: ' + esc(p.note) + '</p>' : "") +
            '</div>' + actions + '</div>';
        }).join("") + '</div>'
      : emptyState(
          payFilter === "pending" ? "Tidak ada pembayaran menunggu" : "Belum ada data pembayaran",
          payFilter === "pending"
            ? "Bukti pembayaran baru dari pengguna akan muncul di sini untuk diverifikasi."
            : "Transaksi yang sesuai filter akan tampil di sini.",
          ""
        );

    /* mitra */
    const mitra = (admin.mitra || []).slice().sort((a, b) => Number(!!a.is_verified) - Number(!!b.is_verified));
    const mitraRows = mitra.length
      ? '<div class="app-list">' + mitra.map(p => {
          const docs = p.company_documents || [];
          return '<div class="app-row">' +
            "<div><strong>" + esc(p.company_name || p.full_name || "Mitra") + "</strong>" +
              '<div class="job-org">' + esc(p.contact || "-") + " &middot; " + docs.length + " dokumen</div>" +
              '<div class="job-tags">' + docs.map(d =>
                '<button class="tag link" data-doc="' + esc(d.path) + '" data-doc-bucket="company_docs">' + esc(d.name) + "</button>").join("") + "</div>" +
            "</div>" +
            (p.is_verified
              ? '<span class="app-status">Disetujui</span>'
              : '<button class="btn btn-primary btn-sm" data-verify-mitra="' + esc(p.id) + '">Verifikasi Mitra</button>') +
            "</div>";
        }).join("") + "</div>"
      : emptyState("Belum ada mitra mendaftar", "Mitra baru akan muncul di sini setelah mendaftar.", "");

    /* lowongan */
    const jobRows = (admin.jobs || []).length
      ? '<div class="app-list">' + admin.jobs.map(j =>
          '<div class="app-row">' +
            "<div><strong>" + esc(j.title) + "</strong>" +
              '<div class="job-org">' + esc(j.org) + " &middot; " + esc(j.area || j.city) + " &middot; " + payLabel(j) + "</div>" +
              '<p class="panel-sub">' + esc((j.desc || "").slice(0, 160)) + "</p></div>" +
            '<div class="owner-actions">' +
              '<button class="btn btn-outline btn-sm" data-job="' + esc(j.id) + '">Lihat</button>' +
              '<button class="btn btn-primary btn-sm" data-moderate-job="' + esc(j.id) + '" data-status="approved">Setujui</button>' +
              '<button class="btn btn-ghost btn-sm" data-moderate-job="' + esc(j.id) + '" data-status="rejected">Tolak</button>' +
            "</div></div>").join("") + "</div>"
      : emptyState("Tidak ada lowongan menunggu", "Lowongan baru dari mitra masuk ke sini dengan status pending.", "");

    /* pengaturan pembayaran */
    const s = state.paymentSettings;
    const qris = qrisUrl();
    const paySettings =
      '<div class="panel adm-section"><h3>Pengaturan pembayaran</h3>' +
      '<p class="panel-sub">QRIS berlaku sekali pakai. Unggah QRIS baru untuk setiap transaksi.</p>' +
      (qris ? '<img class="qris-img admin-qris" src="' + esc(qris) + '" alt="QRIS aktif">' : "") +
      '<div class="field-row">' +
        '<label class="field"><span>Rekening SeaBank</span><input id="set-bank" value="' + esc(s.bank_account) + '"></label>' +
        '<label class="field"><span>Nomor e-wallet</span><input id="set-ewallet" value="' + esc(s.ewallet_number) + '"></label>' +
      "</div>" +
      '<label class="field"><span>Catatan untuk pembeli</span><input id="set-note" value="' + esc(s.note) + '"></label>' +
      '<label class="field"><span>QRIS baru (JPG/PNG)</span><input type="file" id="qris-file" accept="image/jpeg,image/png"></label>' +
      '<button class="btn btn-primary btn-sm" id="qris-upload">Simpan pengaturan</button></div>';

    const kpi = (label, value, sub, cls) =>
      '<div class="adm-kpi' + (cls ? " " + cls : "") + '"><span>' + label + '</span>' +
      '<strong>' + value + '</strong>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';

    const head =
      '<div class="page-head adm-head"><div><h2>Dashboard Admin</h2>' +
      '<p>Ringkasan pendapatan, kunjungan, pengguna, dan moderasi Sifela.id.</p></div>' +
      '<button type="button" class="btn btn-outline btn-sm" data-admin-refresh>Muat ulang</button></div>';

    const kpis =
      kpi("Total pendapatan disetujui", fmtRpFull(totalRevenue),
        "Sifela Plus " + fmtRpFull(plusRevenue) + " &middot; Mitra Pro " + fmtRpFull(mitraRevenue), "accent") +
      kpi("Pendapatan bulan ini", fmtRpFull(revenueThisMonth),
        approvedThisMonth.length + " transaksi disetujui") +
      kpi("Menunggu verifikasi", String(pending.length),
        "Potensi " + fmtRpFull(pendingTotal), pending.length ? "gold" : "") +
      kpi("Pengguna terdaftar", fmtNumber(counts.users || 0),
        (counts.pelamar || 0) + " pelamar &middot; " + (counts.mitra || 0) + " mitra (" + (counts.mitraVerified || 0) + " terverifikasi)") +
      kpi("Lowongan tayang", fmtNumber(counts.jobsApproved || 0),
        (counts.jobsPending || 0) + " menunggu &middot; " + (counts.jobsRejected || 0) + " ditolak") +
      kpi("Lamaran masuk", fmtNumber(counts.applications || 0), "total lamaran tersimpan") +
      kpi("Kunjungan 30 hari", visitsAvailable ? fmtNumber(visits30) : "&mdash;",
        visitsAvailable
          ? fmtNumber(uniqueVisitors) + " pengunjung unik &middot; total " + fmtNumber(admin.visitsTotal || 0)
          : "Tabel kunjungan belum aktif");

    const revenuePanel =
      '<div class="panel adm-section">' +
        '<div class="adm-panel-head"><div><h3>Pendapatan Sifela Plus &amp; Mitra Pro</h3>' +
        '<p class="panel-sub">Hanya transaksi berstatus disetujui yang dihitung sebagai pendapatan.</p></div>' +
        '<span class="adm-pill ok">Total ' + fmtRpFull(totalRevenue) + '</span></div>' +
        '<div class="adm-substats">' +
          '<span class="adm-pill">Sifela Plus: ' + fmtRpFull(plusRevenue) + '</span>' +
          '<span class="adm-pill">Plus bulan ini: ' + fmtRpFull(plusThisMonth) + '</span>' +
          '<span class="adm-pill gold">Mitra Pro: ' + fmtRpFull(mitraRevenue) + '</span>' +
          '<span class="adm-pill gold">Mitra bulan ini: ' + fmtRpFull(mitraThisMonth) + '</span>' +
        '</div>' +
        '<div class="adm-chart" aria-label="Grafik pendapatan 6 bulan">' + monthChart + '</div>' +
        '<div class="adm-legend"><span><i class="adm-dot plus"></i>Sifela Plus</span>' +
          '<span><i class="adm-dot mitra"></i>Mitra Pro</span>' +
          '<span class="adm-legend-note">Angka di atas batang dalam ringkasan rupiah</span></div>' +
        '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
          '<th>Produk</th><th>Paket</th><th class="num">Transaksi</th><th class="num">Pendapatan</th>' +
        '</tr></thead><tbody>' + planRowsHtml + '</tbody></table></div>' +
      '</div>';

    const visitsPanel =
      '<div class="panel adm-section">' +
        '<div class="adm-panel-head"><div><h3>Kunjungan Website</h3>' +
        '<p class="panel-sub">Dihitung otomatis dari kunjungan halaman di situs, tanpa menyimpan data pribadi.</p></div>' +
        (visitsAvailable ? '<span class="adm-pill">14 hari terakhir</span>' : "") + '</div>' +
        (visitsAvailable
          ? '<div class="adm-substats">' +
              '<span class="adm-pill">Hari ini: <b>' + fmtNumber(visitsToday) + '</b></span>' +
              '<span class="adm-pill">7 hari: <b>' + fmtNumber(visits7) + '</b></span>' +
              '<span class="adm-pill">30 hari: <b>' + fmtNumber(visits30) + '</b></span>' +
              '<span class="adm-pill">Pengunjung unik 30 hari: <b>' + fmtNumber(uniqueVisitors) + '</b></span>' +
              '<span class="adm-pill ok">Total kunjungan: <b>' + fmtNumber(admin.visitsTotal || 0) + '</b></span>' +
            '</div>' +
            '<div class="adm-chart cols-14" aria-label="Grafik kunjungan 14 hari">' + visitChart + '</div>' +
            (topPages.length
              ? '<div class="adm-pages">' + topPages.map(p =>
                  '<div class="adm-page-item"><span>' + esc(p.path) + '</span><b>' + fmtNumber(p.count) + '</b></div>'
                ).join("") + '</div>'
              : "")
          : '<div class="adm-note"><b>Pelacakan kunjungan belum aktif.</b> Jalankan berkas migrasi ' +
            '<code>supabase/migrations/20261218090000_admin_dashboard_visits.sql</code> di Supabase SQL Editor, ' +
            'lalu muat ulang dashboard ini. Setelah itu kunjungan akan tercatat otomatis.</div>') +
      '</div>';

    const paymentsPanel =
      '<div class="panel adm-section">' +
        '<div class="adm-panel-head"><div><h3>Permintaan akses berbayar &amp; riwayat pembayaran</h3>' +
        '<p class="panel-sub">Bukti pembayaran Sifela Plus dan Mitra Pro yang masuk dari pengguna.</p></div>' +
        '<span class="adm-pill warn">' + pending.length + ' menunggu</span></div>' +
        '<div class="adm-filters">' + payTabs + '</div>' + payRows +
      '</div>';

    const mitraPanel =
      '<div class="panel adm-section">' +
        '<div class="adm-panel-head"><div><h3>Mitra &amp; verifikasi</h3>' +
        '<p class="panel-sub">Mitra baru perlu diverifikasi sebelum bisa memasang lowongan.</p></div>' +
        '<span class="adm-pill">' + (counts.mitraVerified || 0) + ' / ' + (counts.mitra || 0) + ' terverifikasi</span></div>' +
        mitraRows +
      '</div>';

    const jobsPanel =
      '<div class="panel adm-section">' +
        '<div class="adm-panel-head"><div><h3>Lowongan menunggu moderasi</h3>' +
        '<p class="panel-sub">Lowongan baru dari mitra masuk dengan status pending dan wajib disetujui admin.</p></div>' +
        '<span class="adm-pill">' + (counts.jobsPending || 0) + ' menunggu</span></div>' +
        jobRows +
      '</div>';

    $("#app-main").innerHTML =
      head +
      '<div class="adm-kpis">' + kpis + '</div>' +
      revenuePanel +
      visitsPanel +
      paymentsPanel +
      mitraPanel +
      jobsPanel +
      paySettings;
  }

  async function verifyMitra(id) {
    const { error } = await supabase.from("profiles").update({ is_verified: true }).eq("id", id);
    if (error) { toast("Gagal memverifikasi: " + error.message, "warn"); return; }
    state.adminLoadedFor = null;
    await loadJobs();
    await loadAdminData();
    renderApp();
    toast("Mitra disetujui", "ok");
  }

  async function moderateJob(id, status) {
    const { error } = await supabase.from("jobs").update({ status: status }).eq("id", id);
    if (error) { toast("Gagal memperbarui lowongan: " + error.message, "warn"); return; }
    state.adminLoadedFor = null;
    await loadJobs();
    await loadAdminData();
    renderApp();
    toast(status === "approved" ? "Lowongan disetujui dan tayang" : "Lowongan ditolak", "ok");
  }

  async function openSignedDoc(bucket, path) {
    if (!path) return;
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
    if (error || !data) { toast("Gagal membuka berkas: " + (error ? error.message : "tidak tersedia"), "warn"); return; }
    window.open(data.signedUrl, "_blank", "noopener");
  }

  /* ============================================================
     HALAMAN PEMBAYARAN
     ============================================================ */
  function renderCheckout() {
    const product = state.checkout.product;
    const mitra = product === "mitra";
    const plans = activePlans();
    const plan = plans.find(p => p.id === state.checkout.planId) || plans[0];
    const method = state.checkout.method;
    const title = mitra ? "Mitra Pro" : "Sifela Plus";
    const s = state.paymentSettings;

    const back = paymentViewOpen()
      ? '<button class="link" data-go="landing">← Kembali ke Beranda</button>'
      : '<button class="link" data-app-nav="' + (mitra ? "mitra" : "premium") + '">← Kembali</button>';
    const head = '<div class="page-head">' + back +
      '<h2 style="margin-top:10px">Pembayaran ' + title + "</h2>" +
      "<p>Pilih paket, lakukan pembayaran, lalu kirim bukti. Paket aktif setelah admin memverifikasi.</p></div>";

    const step1 = '<div class="panel"><div class="checkout-step"><b>1</b><h3>Pilih paket</h3></div>' +
      '<div class="plan-grid">' + plans.map(p =>
        '<button class="plan-card' + (p.id === plan.id ? " selected" : "") + '" data-checkout-plan="' + p.id + '">' +
          "<h4>" + p.label + "</h4>" +
          '<div class="plan-price">' + fmtRpFull(p.price) + "</div>" +
          '<div class="plan-note">' + p.note + "</div>" +
        "</button>").join("") + "</div></div>";

    let instruction;
    if (method === "qris") {
      instruction = qrisUrl()
        ? '<div class="pay-instruction"><img class="qris-img" src="' + esc(qrisUrl()) +
          '" alt="QRIS Sifela"><p>Scan QRIS ini dengan aplikasi pembayaran mana pun, lalu simpan bukti transaksi.</p></div>'
        : '<div class="pay-instruction"><div class="qris-box">QRIS<br><small>belum tersedia</small></div>' +
          "<p>QRIS sedang disiapkan. Untuk sementara gunakan e-wallet atau transfer, lalu kirim buktinya.</p></div>";
    } else if (method === "ewallet") {
      instruction = '<div class="pay-instruction"><div class="pay-code">' + esc(s.ewallet_number) + "</div>" +
        "<p>Kirim pembayaran dari SPay, DANA, atau GoPay ke nomor tersebut, lalu simpan bukti transaksi.</p></div>";
    } else {
      instruction = '<div class="pay-instruction"><div class="pay-code">' +
        esc(s.bank_name) + " · " + esc(s.bank_account) + "</div>" +
        "<p>Transfer ke rekening tersebut, lalu simpan bukti transfer.</p></div>";
    }
    if (s.note) instruction += '<p class="panel-sub">' + esc(s.note) + "</p>";

    const step2 = '<div class="panel"><div class="checkout-step"><b>2</b><h3>Metode pembayaran</h3></div>' +
      '<div class="pay-methods">' +
        '<button class="pay-method' + (method === "qris" ? " selected" : "") + '" data-checkout-method="qris">' +
          '<span class="pm-ico">📱</span> QRIS</button>' +
        '<button class="pay-method' + (method === "ewallet" ? " selected" : "") + '" data-checkout-method="ewallet">' +
          '<span class="pm-ico">💳</span> E-wallet</button>' +
        '<button class="pay-method' + (method === "transfer" ? " selected" : "") + '" data-checkout-method="transfer">' +
          '<span class="pm-ico">🏦</span> Transfer</button>' +
      "</div>" + instruction + "</div>";

    const pending = state.payments.filter(p => p.status === "pending" && p.product === product);
    const pendingNote = pending.length
      ? '<div class="check-note">Masih ada pembayaran ' + title +
        " yang menunggu verifikasi admin. Anda tetap bisa mengirim bukti untuk transaksi baru.</div>"
      : "";
    const step3 = '<div class="panel"><div class="checkout-step"><b>3</b><h3>Kirim bukti pembayaran</h3></div>' +
      '<p class="panel-sub">Unggah bukti scan/transfer (JPG, PNG, atau PDF, maks. 5 MB). Paket aktif setelah bukti diperiksa admin.</p>' +
      '<label class="field"><span>Bukti pembayaran</span>' +
        '<input type="file" id="pay-proof" accept="image/jpeg,image/png,application/pdf"></label>' +
      pendingNote + "</div>";

    const summary = '<div class="checkout-side"><div class="panel">' +
      "<h3>Ringkasan pesanan</h3>" +
      '<div class="checkout-summary">' +
        '<div class="checkout-row"><span>' + title + " · " + plan.label + "</span><span>" + fmtRpFull(plan.price) + "</span></div>" +
        '<div class="checkout-row"><span>Biaya layanan</span><span>Rp0</span></div>' +
        '<div class="checkout-row total"><span>Total bayar</span><span>' + fmtRpFull(plan.price) + "</span></div>" +
      "</div>" +
      '<div class="check-note">Pembayaran diverifikasi manual oleh admin. Jangan kirim bukti sebelum pembayaran berhasil.</div>' +
      '<button class="btn btn-gold btn-block" data-pay>Kirim bukti pembayaran</button>' +
      '<p class="paywall-foot">Dengan melanjutkan, Anda menyetujui ketentuan langganan sifela.id.</p>' +
      "</div></div>";

    checkoutTarget().innerHTML =
      head + '<div class="checkout-grid"><div>' + step1 + step2 + step3 + "</div>" + summary + "</div>";
  }

  function renderSuccess() {
    const mitra = state.checkout.product === "mitra";
    const title = mitra ? "Mitra Pro" : "Sifela Plus";
    const inPayment = paymentViewOpen();
    const pending = state.checkout.status === "pending";
    const primary = inPayment
      ? (mitra
          ? '<button class="btn btn-primary" data-go="cari">Kelola Lowongan</button>'
          : '<button class="btn btn-primary" data-go="cari">Mulai Cari Lowongan</button>')
      : (mitra
          ? '<button class="btn btn-primary" data-app-nav="mitra">Kelola lowongan</button>'
          : '<button class="btn btn-primary" data-app-nav="cari">Mulai cari kerja</button>');
    const secondary = inPayment
      ? '<button class="btn btn-outline" data-go="landing">Kembali ke Beranda</button>'
      : '<button class="btn btn-outline" data-app-nav="premium">Lihat paket</button>';

    checkoutTarget().innerHTML =
      '<div class="success-card"><div class="success-ico">' + (pending ? "⏳" : "🎉") + "</div>" +
      "<h2>" + (pending ? "Bukti pembayaran terkirim" : "Pembayaran berhasil") + "</h2>" +
      "<p>" + (pending
        ? "Admin sedang memeriksa bukti pembayaran Anda. " + title +
          " akan aktif otomatis setelah disetujui."
        : title + " aktif pada akun ini. Seluruh fitur berbayar langsung dapat digunakan.") + "</p>" +
      '<div class="success-chip">' + (pending ? "Menunggu verifikasi admin" : title + " aktif") + "</div>" +
      '<div class="success-actions">' + primary + secondary + "</div>" +
      '<p class="paywall-foot">' + (pending
        ? "Cek status pembayaran kapan saja di halaman paket Anda."
        : "Terima kasih telah menggunakan sifela.id.") + "</p>" +
      "</div>";
  }

  function emptyState(title, sub, actionHtml) {
    return '<div class="empty"><div class="e-ico">🔍</div><h3>' + esc(title) + "</h3><p>" + esc(sub) + "</p>" +
      (actionHtml || "") + "</div>";
  }

  /* ============================================================
     MODAL
     ============================================================ */
  function openModal(html, opts) {
    const o = opts || {};
    const root = $("#modal-root");
    const sheet = $("#modal-sheet");
    sheet.className = "modal-sheet" + (o.wide ? " wide" : "");
    sheet.innerHTML = '<button class="modal-close" data-close-modal aria-label="Tutup">✕</button>' + html;
    root.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    state.modal = o.name || "generic";
  }

  function closeModal() {
    const wasJob = state.modal === "job";
    $("#modal-root").classList.add("hidden");
    $("#modal-sheet").innerHTML = "";
    document.body.style.overflow = "";
    state.modal = null;
    if (wasJob) {
      state.detailId = null;
      resetJobMeta();
      if (detailIdFromHash()) {
        history.replaceState(null, "", location.pathname + location.search);
      }
    }
  }

  function openLegal(kind) {
    const privacy = kind === "privacy";
    const copy = privacy
      ? "<p>Sifela.id menyimpan data akun, profil, dan berkas yang Anda unggah untuk keperluan pencarian kerja dan proses lamaran.</p>" +
        "<p>CV Anda tersimpan di penyimpanan privat dan hanya dapat diakses oleh Anda, tim Sifela, serta mitra pemilik lowongan yang Anda lamar. Dokumen legalitas usaha tersimpan terpisah dan hanya ditinjau tim moderator.</p>" +
        "<p>Kami tidak menjual data pribadi. Anda dapat menghapus berkas yang tersimpan melalui halaman Akun & Profil kapan saja.</p>"
      : "<p>Dengan menggunakan Sifela.id, Anda menyetujui penggunaan layanan ini untuk mencari atau memasang lowongan kerja sesuai ketentuan yang berlaku.</p>" +
        "<p>Informasi lowongan ditampilkan apa adanya. Pencari kerja bertanggung jawab atas kebenaran data profil dan berkas lamaran yang dikirim. Pemilik usaha bertanggung jawab atas kebenaran informasi lowongan dan legalitas usahanya.</p>" +
        "<p>Tim Sifela dapat menolak atau menghentikan tayangan lowongan yang tidak sesuai ketentuan.</p>";
    openModal(
      '<div class="legal-sheet"><h3>' + (privacy ? "Kebijakan Privasi" : "Syarat & Ketentuan") + "</h3>" +
        '<div class="legal-copy">' + copy + "</div>" +
        '<button class="btn btn-primary btn-block" data-close-modal>Mengerti</button></div>',
      { name: "legal", wide: true }
    );
  }

  async function resetPassword() {
    const email = String($("#form-login input[name=email]")?.value || "").trim();
    if (!email) { toast("Isi email terlebih dahulu.", "warn"); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast("Format email belum benar.", "warn");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/"
    });
    toast(error
      ? "Gagal mengirim tautan: " + error.message
      : "Tautan atur ulang sandi dikirim ke email Anda. Buka tautan tersebut untuk membuat kata sandi baru.", error ? "warn" : "ok");
  }

  /* ---------------- paywall ---------------- */
  function openPaywall(reason) {
    const reasons = {
      jobs: ["Buka semua lowongan", "Kamu sudah melihat 6 lowongan gratis. Plus membuka seluruh daftar tanpa batas."],
      score: ["Lihat skor kecocokan", "Plus menampilkan persentase kecocokan dan rincian per faktor untuk setiap lowongan."],
      radius: ["Perluas jangkauan", "Paket Gratis dibatasi 10 km. Plus membuka radius hingga 50 km."],
      apply: ["Kuota lamaran habis", "Paket Gratis memberi 3 lamaran per bulan. Plus tidak membatasi jumlah lamaran."],
      contact: ["Prioritas balasan", "Plus memberi prioritas balasan dari mitra. Pesan ke mitra tetap bisa dikirim langsung di Sifela."],
      alert: ["Notifikasi lowongan baru", "Dapatkan pemberitahuan lowongan baru sesuai minat Anda — fitur Plus."],
      boost: ["Tonjolkan lowonganmu", "Mitra Pro menaruh lowonganmu di urutan teratas, menampilkan badge “Ditonjolkan”, dan membuka statistik lamaran."],
      partnerQuota: ["Pasang lebih banyak lowongan", "Gratis maksimal " + FREE_PARTNER_JOBS + " lowongan aktif. Mitra Pro membuka hingga 10 lowongan sekaligus."],
      partnerStats: ["Statistik calon pekerja", "Lihat jumlah pembuka dan lamaran masuk untuk setiap lowonganmu dengan Mitra Pro."]
    };
    const r = reasons[reason] || reasons.jobs;
    const forPartner = !!reasons[reason] && /^(boost|partnerQuota|partnerStats)$/.test(reason);
    trackEvent("paywall_view", { reason, audience: forPartner ? "mitra" : "pelamar" });

    openModal(
      '<div class="paywall-head">' +
        '<div class="paywall-ico">✨</div>' +
        "<h3>" + esc(r[0]) + "</h3>" +
        "<p>" + esc(r[1]) + "</p>" +
      "</div>" +
      '<ul class="paywall-list">' +
        (forPartner
          ? "<li>Hingga 10 lowongan aktif sekaligus</li>" +
            "<li>Badge “Ditonjolkan” di pencarian</li>" +
            "<li>Statistik pembuka & lamaran masuk</li>" +
            "<li>Verifikasi mitra diprioritaskan</li>"
          : "<li>Semua lowongan tanpa batas</li>" +
            "<li>Skor kecocokan + rincian faktor</li>" +
            "<li>Radius hingga 50 km</li>" +
            "<li>Lamaran tanpa batas</li>" +
            "<li>Prioritas balasan & notifikasi lowongan baru</li>") +
      "</ul>" +
      '<button class="btn btn-gold btn-block" id="pw-cta">' +
        (forPartner ? "Lihat paket Mitra Pro — mulai Rp49.000" : "Lihat paket Plus — mulai Rp29.000") +
      "</button>" +
      '<p class="paywall-foot">Paket aktif langsung setelah pembayaran dikonfirmasi.</p>',
      { name: "paywall" }
    );

    $("#pw-cta").addEventListener("click", () => {
      closeModal();
      if (forPartner) goCheckout("mitra");
      else { state.tab = "premium"; renderApp(); }
    });
  }

  /* ---------------- checkout ---------------- */
  function goCheckout(product, planId) {
    const plans = product === "mitra" ? PARTNER_PLANS : PLANS;
    state.checkout.product = product;
    state.checkout.planId = planId || plans[0].id;
    const picked = plans.find(p => p.id === state.checkout.planId) || plans[0];
    trackEvent("begin_checkout", {
      product: product,
      plan_id: picked.id,
      value: picked.price,
      currency: "IDR"
    });
    state.tab = "checkout";
    renderApp();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitPayment() {
    if (!currentUid()) {
      state.checkout.afterLogin = true;
      toast("Masuk atau daftar untuk mengirim bukti pembayaran.", "warn");
      showView("auth");
      setAuthTab("login");
      return;
    }
    const plans = activePlans();
    const plan = plans.find(p => p.id === state.checkout.planId) || plans[0];
    const input = $("#pay-proof");
    const proof = input && input.files && input.files[0];
    if (!proof) { toast("Pilih bukti pembayaran terlebih dahulu.", "warn"); return; }
    if (proof.size > 5 * 1024 * 1024) { toast("Bukti terlalu besar (maks. 5 MB).", "warn"); return; }

    const safe = String(proof.name || "bukti.png").replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = "proofs/" + currentUid() + "/" + Date.now() + "-" + safe;
    const up = await supabase.storage.from("payment_proofs").upload(path, proof, {
      contentType: proof.type || "image/png",
      upsert: true
    });
    if (up.error) { toast("Gagal mengunggah bukti: " + up.error.message, "warn"); return; }

    const { error } = await supabase.from("payment_confirmations").insert({
      user_id: currentUid(),
      product: state.checkout.product,
      plan_id: plan.id,
      amount: plan.price,
      method: state.checkout.method,
      proof_path: path,
      status: "pending"
    });
    if (error) {
      await supabase.storage.from("payment_proofs").remove([path]);
      toast("Gagal mengirim bukti: " + error.message, "warn");
      return;
    }

    trackEvent("payment_proof_submitted", {
      product: state.checkout.product,
      plan_id: plan.id,
      method: state.checkout.method,
      value: plan.price,
      currency: "IDR"
    });
    state.checkout.status = "pending";
    await loadPaymentData();
    renderSuccess();
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast("Bukti pembayaran terkirim. Menunggu verifikasi admin.", "ok");
  }

  async function decidePayment(id, status) {
    let note = "";
    if (status === "rejected") {
      note = window.prompt("Alasan penolakan (dikirim ke pengguna):", "") || "";
      if (!note.trim()) { toast("Alasan penolakan wajib diisi.", "warn"); return; }
    }
    const { error } = await supabase.from("payment_confirmations").update({
      status: status,
      note: note.trim(),
      reviewed_by: currentUid(),
      reviewed_at: new Date().toISOString()
    }).eq("id", id);
    if (error) { toast("Gagal memperbarui pembayaran: " + error.message, "warn"); return; }
    trackEvent("admin_payment_decision", { decision: status });
    state.adminLoadedFor = null;
    await loadAdminData();
    await loadPaymentData();
    renderApp();
    toast(status === "approved" ? "Pembayaran disetujui dan paket aktif" : "Pembayaran ditolak", "ok");
  }

  async function savePaymentSettings() {
    const file = $("#qris-file") && $("#qris-file").files && $("#qris-file").files[0];
    let version = Number(state.paymentSettings.qris_version) || 0;
    if (file) {
      if (file.size > 5 * 1024 * 1024) { toast("QRIS terlalu besar (maks. 5 MB).", "warn"); return; }
      const up = await supabase.storage.from("payment_qris").upload("qris.png", file, {
        contentType: file.type || "image/png",
        upsert: true
      });
      if (up.error) { toast("Gagal mengunggah QRIS: " + up.error.message, "warn"); return; }
      version = Date.now();
    }
    const { error } = await supabase.from("payment_settings").update({
      bank_account: String($("#set-bank") ? $("#set-bank").value : state.paymentSettings.bank_account).trim(),
      ewallet_number: String($("#set-ewallet") ? $("#set-ewallet").value : state.paymentSettings.ewallet_number).trim(),
      note: String($("#set-note") ? $("#set-note").value : "").trim(),
      qris_version: version
    }).eq("id", 1);
    if (error) { toast("Gagal menyimpan pengaturan: " + error.message, "warn"); return; }
    await loadPaymentData();
    renderApp();
    toast("Pengaturan pembayaran disimpan.", "ok");
  }

  /* ---------------- job detail ---------------- */
  function openJob(jobId) {
    const job = DATA.jobs.find(j => j.id === jobId);
    if (!job) return;
    trackEvent("view_item", {
      item_id: job.id,
      item_category: job.cat || job.category || "lainnya",
      item_location: job.city || job.area || "",
      item_type: job.type || job.employment_type || "gig"
    });
    if (!state.user) state.user = guestUser();
    const s = scoreJob(job);
    const premium = isPremium();
    const applied = (state.user.applications || []).some(a => a.jobId === job.id);
    const saved = (state.user.saved || []).includes(job.id);

    const scoreBlock = premium
      ? '<div class="fs-row" style="margin-bottom:14px"><span>Skor kecocokan</span>' +
        '<b style="margin-left:auto">' + s.total + "%</b></div>" +
        '<div class="rec-factor"><span>Skill</span><div class="bar"><div style="width:' + Math.round(s.parts.skill / 40 * 100) + '%"></div></div><b>' + Math.round(s.parts.skill) + "/40</b></div>" +
        '<div class="rec-factor"><span>Minat</span><div class="bar"><div style="width:' + Math.round(s.parts.category / 20 * 100) + '%"></div></div><b>' + Math.round(s.parts.category) + "/20</b></div>" +
        '<div class="rec-factor"><span>Jadwal</span><div class="bar"><div style="width:' + Math.round(s.parts.schedule / 20 * 100) + '%"></div></div><b>' + Math.round(s.parts.schedule) + "/20</b></div>" +
        '<div class="rec-factor"><span>Jarak</span><div class="bar"><div style="width:' + Math.round(s.parts.distance / 20 * 100) + '%"></div></div><b>' + Math.round(s.parts.distance) + "/20</b></div>"
      : '<button class="btn btn-outline btn-block btn-sm" data-open-premium="score" style="margin-bottom:14px">🔒 Lihat skor kecocokan (Plus)</button>';

    openModal(
      '<div class="jd-head">' +
        '<div class="job-logo">' + ICONS[job.cat] + "</div>" +
        '<div><h3>' + esc(job.title) + "</h3>" +
        "<p>" + esc(job.org) + " · " + esc(areaText(job)) + "</p></div>" +
      "</div>" +
      '<div class="jd-grid">' +
        '<div class="jd-cell"><span>Upah</span><b>' + payLabel(job) + "</b></div>" +
        '<div class="jd-cell"><span>Hari</span><b>' + daysText(job) + "</b></div>" +
        (timeText(job) ? '<div class="jd-cell"><span>Jam</span><b>' + timeText(job) + "</b></div>" : "") +
        '<div class="jd-cell"><span>Durasi</span><b>' + (job.hours ? job.hours + " jam/shift" : "Per proyek") + "</b></div>" +
        '<div class="jd-cell"><span>Slot tersedia</span><b>' + job.slots + " orang</b></div>" +
        (job.reviews > 0
          ? '<div class="jd-cell"><span>Rating mitra</span><b>⭐ ' + job.rating + " (" + job.reviews + " ulasan)</b></div>"
          : "") +
      "</div>" +
      '<p class="jd-desc">' + esc(job.desc) + "</p>" +
      (isConflict(job) && !isPremium()
        ? '<div class="check-note">⚠️ Shift ini kemungkinan bentrok dengan hari tersediamu. Atur ulang di Profil.</div>'
        : "") +
      scoreBlock +
      '<div class="jd-actions">' +
        '<button class="btn btn-primary" id="jd-apply"' + (applied ? " disabled" : "") + ">" +
          (applied ? "Sudah dilamar" : "Lamar sekarang") + "</button>" +
        '<button class="btn btn-outline" id="jd-save">' + (saved ? "★ Tersimpan" : "☆ Simpan") + "</button>" +
        '<button class="btn btn-outline" id="jd-contact">💬 Kontak</button>' +
        '<button class="btn btn-outline" id="jd-copy">🔗 Salin tautan</button>' +
      "</div>" +
      '<p class="paywall-foot">Seluruh proses lamaran dilakukan langsung di Sifela.</p>',
      { name: "job", wide: true }
    );

    state.detailId = job.id;
    setJobMeta(job);
    history.replaceState(null, "", location.pathname + location.search + "#lowongan/" + job.id);

    $("#jd-apply").addEventListener("click", () => {
      if (!currentUid()) { closeModal(); showView("auth"); setAuthTab("login"); return; }
      if (!canApplyMore()) { closeModal(); openPaywall("apply"); return; }
      if (applied) return;
      openApplyForm(job);
    });

    $("#jd-save").addEventListener("click", () => {
      state.user.saved = state.user.saved || [];
      const i = state.user.saved.indexOf(job.id);
      if (i >= 0) { state.user.saved.splice(i, 1); toast("Dihapus dari simpanan"); }
      else { state.user.saved.push(job.id); toast("Disimpan", "ok"); }
      persistUser();
      $("#jd-save").textContent = state.user.saved.includes(job.id) ? "★ Tersimpan" : "☆ Simpan";
    });

    $("#jd-contact").addEventListener("click", () => {
      if (!currentUid()) { closeModal(); showView("auth"); setAuthTab("login"); return; }
      if (job.owner === currentUid()) {
        toast("Ini lowongan Anda. Balas pesan melalui menu Pesan.");
        return;
      }
      openChatWith(job.owner, job.id);
    });

    $("#jd-copy").addEventListener("click", async () => {
      const url = jobUrl(job.id);
      try {
        await navigator.clipboard.writeText(url);
        toast("Tautan lowongan disalin.", "ok");
      } catch (_) {
        window.prompt("Salin tautan lowongan:", url);
      }
    });

    const scoreBtn = $("#modal-sheet [data-open-premium]");
    if (scoreBtn) scoreBtn.addEventListener("click", () => { closeModal(); openPaywall("score"); });
  }

  /* Lamaran nyata: unggah CV ke bucket cvs lalu simpan baris applications. */
  function openApplyForm(job) {
    openModal(
      '<h3 style="font-size:19px;font-weight:800;margin-bottom:4px">Lamar: ' + esc(job.title) + "</h3>" +
      '<p class="panel-sub">CV dikirim langsung ke mitra pemilik lowongan.</p>' +
      '<form id="apply-form">' +
        '<label class="field"><span>CV (PDF/DOC/DOCX, maks. 5 MB)</span>' +
          '<input type="file" name="cv" accept=".pdf,.doc,.docx,application/pdf" required></label>' +
        '<label class="field"><span>Surat singkat / pesan (opsional)</span>' +
          '<textarea name="cover" rows="4" style="width:100%;padding:11px 14px;border:1px solid var(--line);border-radius:var(--radius-sm);font-family:inherit;font-size:14px" placeholder="Ceritakan singkat mengapa Anda cocok"></textarea></label>' +
        '<div class="ob-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>' +
        '<button type="submit" class="btn btn-primary">Kirim lamaran</button></div>' +
      "</form>",
      { name: "apply", wide: true }
    );

    $("#apply-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const file = fd.get("cv");
      if (!file || !file.size) { toast("Pilih berkas CV terlebih dahulu.", "warn"); return; }
      if (file.size > 5 * 1024 * 1024) { toast("CV terlalu besar (maks. 5 MB).", "warn"); return; }
      const path = currentUid() + "/" + Date.now() + "-" + file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const up = await supabase.storage.from("cvs").upload(path, file, { upsert: true });
      if (up.error) { toast("Gagal unggah CV: " + up.error.message, "warn"); return; }

      const { error } = await supabase.from("applications").insert({
        job_id: job.id,
        applicant_id: currentUid(),
        cv_url: path,
        cv_file_name: file.name,
        cover_letter: String(fd.get("cover") || "").trim(),
        status: "pending"
      });
      if (error) {
        await supabase.storage.from("cvs").remove([path]);
        toast("Gagal mengirim lamaran: " + error.message, "warn");
        return;
      }
      trackEvent("submit_application", {
        job_category: job.cat || job.category || "lainnya",
        city: job.city || job.area || ""
      });
      closeModal();
      await loadMyApplications();
      renderApp();
      toast("Lamaran terkirim ke " + job.org, "ok");
    });
  }

  /* ---------------- onboarding ---------------- */
  function startOnboarding() {
    let step = 0;
    const draft = {
      interests: state.user.profile.interests.slice(),
      skills: state.user.profile.skills.slice(),
      days: state.user.profile.days.slice(),
      radius: state.user.profile.radius
    };

    function draw() {
      const dots = '<div class="ob-steps">' +
        [0, 1, 2].map(i => '<div class="ob-step' + (i <= step ? " done" : "") + '"></div>').join("") +
        "</div>";

      let body = "";
      if (step === 0) {
        body = '<div class="ob-title">Apa yang kamu minati?</div>' +
          '<div class="ob-sub">Pilih satu atau lebih. Dipakai untuk mencocokkan lowongan.</div>' +
          '<div class="skill-grid">' + DATA.categories.map(c =>
            '<button class="chip' + (draft.interests.includes(c.id) ? " active" : "") + '" data-ob-cat="' + c.id + '">' +
            c.icon + " " + c.label + "</button>").join("") + "</div>";
      } else if (step === 1) {
        body = '<div class="ob-title">Skill yang kamu punya</div>' +
          '<div class="ob-sub">Tidak harus mahir — pilih yang kamu nyaman kerjakan.</div>' +
          '<div class="skill-grid">' + DATA.skills.map(s =>
            '<button class="chip' + (draft.skills.includes(s) ? " active" : "") + '" data-ob-skill="' + esc(s) + '">' +
            esc(s) + "</button>").join("") + "</div>";
      } else {
        body = '<div class="ob-title">Jadwal & jangkauan</div>' +
          '<div class="ob-sub">Kami akan menyembunyikan shift yang bentrok.</div>' +
          '<div class="day-grid" style="margin-bottom:18px">' + DATA.days.map(d =>
            '<button class="day-btn' + (draft.days.includes(d.id) ? " active" : "") + '" data-ob-day="' + d.id + '">' +
            d.label + "</button>").join("") + "</div>" +
          '<label class="field"><span>Radius: <b id="ob-r-label">' + draft.radius + " km</b></span>" +
            '<input type="range" id="ob-radius" min="1" max="' + MAX_RADIUS + '" value="' + draft.radius + '"></label>' +
          '<div class="check-note">Radius di atas 10 km hanya aktif setelah Plus.</div>';
      }

      const actions = '<div class="ob-actions">' +
        (step > 0 ? '<button class="btn btn-outline" data-ob-back>Kembali</button>' : "") +
        '<button class="btn btn-primary" data-ob-next>' + (step === 2 ? "Selesai" : "Lanjut") + "</button>" +
        "</div>";

      openModal(dots + body + actions, { name: "onboarding", wide: true });

      $$("#modal-sheet [data-ob-cat]").forEach(b => b.addEventListener("click", () => {
        const v = b.dataset.obCat;
        const i = draft.interests.indexOf(v);
        if (i >= 0) draft.interests.splice(i, 1); else draft.interests.push(v);
        b.classList.toggle("active");
      }));
      $$("#modal-sheet [data-ob-skill]").forEach(b => b.addEventListener("click", () => {
        const v = b.dataset.obSkill;
        const i = draft.skills.indexOf(v);
        if (i >= 0) draft.skills.splice(i, 1); else draft.skills.push(v);
        b.classList.toggle("active");
      }));
      $$("#modal-sheet [data-ob-day]").forEach(b => b.addEventListener("click", () => {
        const v = b.dataset.obDay;
        const i = draft.days.indexOf(v);
        if (i >= 0) draft.days.splice(i, 1); else draft.days.push(v);
        b.classList.toggle("active");
      }));

      const rSlider = $("#ob-radius");
      if (rSlider) rSlider.addEventListener("input", () => {
        draft.radius = Number(rSlider.value);
        $("#ob-r-label").textContent = draft.radius + " km";
      });

      const backBtn = $("#modal-sheet [data-ob-back]");
      if (backBtn) backBtn.addEventListener("click", () => { step--; draw(); });

      $("#modal-sheet [data-ob-next]").addEventListener("click", () => {
        if (step < 2) { step++; draw(); return; }
        state.user.profile.interests = draft.interests;
        state.user.profile.skills = draft.skills;
        state.user.profile.days = draft.days;
        state.user.profile.radius = Math.min(draft.radius, FREE.maxRadius);
        state.user.profile.onboarded = true;
        persistUser();
        closeModal();
        state.filters.city = state.user.profile.city;
        state.filters.radius = state.user.profile.radius;
        renderSidebar();
        state.tab = "rekomendasi";
        renderApp();
        toast("Profil siap. Ini rekomendasi pertamamu ✨", "ok");
      });
    }

    draw();
  }

  /* ============================================================
     AUTH
     ============================================================ */
  function showView(name) {
    ["landing", "auth", "app", "payment"].forEach(v => {
      $("#view-" + v).classList.toggle("hidden", v !== name);
    });
    trackPageView({ view: name });
    trackVisit(name);
    window.scrollTo(0, 0);
  }

  /* halaman pembayaran bisa dibuka tanpa masuk lebih dulu */
  function paymentViewOpen() {
    return !$("#view-payment").classList.contains("hidden");
  }

  function checkoutTarget() {
    return paymentViewOpen() ? $("#payment-main") : $("#app-main");
  }

  function guestUser() {
    return {
      name: "Pengguna Tamu",
      email: "",
      role: "pencari",
      profile: defaultProfile("bandung"),
      plan: { type: "free", until: 0 },
      partnerPlan: { type: "free", until: 0 },
      saved: [],
      applications: []
    };
  }

  /* Membuka hasil pencarian, dengan-filter awal dari beranda bila diberikan. */
  function openSearch(opts) {
    const o = opts || {};
    if (!state.user) state.user = guestUser();
    state.tab = "cari";
    state.filters.q = o.q || "";
    state.filters.city = o.city || state.user.profile.city;
    state.filters.cats = o.cat ? [o.cat] : [];
    const globalSearch = $("#global-search");
    if (globalSearch) globalSearch.value = state.filters.q;
    state.filters.radius = Math.min(state.user.profile.radius, isPremium() ? MAX_RADIUS : FREE.maxRadius);
    trackEvent("search", {
      source: o.source || "app",
      city: state.filters.city,
      category: o.cat || "semua",
      has_query: !!state.filters.q
    });
    showView("app");
    renderSidebar();
    renderApp();
    window.scrollTo(0, 0);
  }

  /* Menu "Akun & Profil": pengguna yang sudah masuk langsung ke profil.
     Pengguna tanpa sesi tetap diarahkan ke halaman masuk/daftar. */
  function openAccount() {
    if (sessionEmail() && state.user) {
      state.tab = "profil";
      showView("app");
      renderSidebar();
      renderApp();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    showView("auth");
    setAuthTab("register");
  }

  /* Tombol Sifela Plus di homepage langsung menuju pembayaran */
  function openGuestCheckout() {
    if (!state.user) state.user = guestUser();
    state.checkout.product = "plus";
    state.checkout.planId = PLANS[0].id;
    trackEvent("begin_checkout", {
      product: "plus",
      plan_id: PLANS[0].id,
      value: PLANS[0].price,
      currency: "IDR"
    });
    showView("payment");
    renderCheckout();
    window.scrollTo(0, 0);
  }

  function setAuthTab(mode) {
    const isReset = mode === "reset";
    const tabs = $(".auth-tabs");
    if (tabs) tabs.classList.toggle("hidden", isReset);
    $$(".auth-tab").forEach(t => t.classList.toggle("active", t.dataset.authTab === mode));
    $("#form-login").classList.toggle("hidden", mode !== "login");
    $("#form-register").classList.toggle("hidden", mode !== "register");
    const resetForm = $("#form-reset");
    if (resetForm) resetForm.classList.toggle("hidden", !isReset);
    if (!isReset) state.recovering = false;
    $$(".form-error").forEach(e => e.textContent = "");
  }

  function showResetForm(message) {
    state.recovering = true;
    showView("auth");
    setAuthTab("reset");
    state.recovering = true;
    if (message) {
      const errEl = $('[data-error-for="reset"]');
      if (errEl) errEl.textContent = message;
    }
  }

  function enterApp() {
    state.filters.city = state.user.profile.city;
    state.filters.radius = Math.min(state.user.profile.radius, isPremium() ? MAX_RADIUS : FREE.maxRadius);
    state.tab = state.user.role === "admin"
      ? "admin"
      : (state.user.role === "mitra"
        ? "mitra"
        : (state.user.profile.onboarded ? "cari" : "rekomendasi"));
    showView("app");
    renderSidebar();
    renderApp();
  }

  function finishRegistration(fresh) {
    enterApp();
    if (fresh && state.user.role !== "mitra") startOnboarding();
    else if (fresh) toast("Akun mitra siap. Pasang lowongan pertama Anda 🏪", "ok");
  }

  async function login(email, password) {
    const { error } = await supabase.auth.signInWithPassword({
      email: String(email || "").trim().toLowerCase(),
      password: String(password || "")
    });
    if (error) {
      if (error.message === "Invalid login credentials") {
        return "Email atau kata sandi salah. Periksa huruf besar/kecil dan spasi.";
      }
      if (/email not confirmed/i.test(error.message)) {
        return "Email belum dikonfirmasi. Cek kotak masuk untuk tautan konfirmasi.";
      }
      return error.message;
    }
    return null;
  }

  async function register(data) {
    const email = String(data.email || "").toLowerCase().trim();
    const { data: result, error } = await supabase.auth.signUp({
      email,
      password: String(data.password || ""),
      options: {
        data: {
          full_name: String(data.name || "").trim(),
          role: data.role === "mitra" ? "mitra" : "pelamar"
        }
      }
    });
    if (error) return error.message;
    if (!result.session) return "Akun dibuat. Silakan masuk (konfirmasi email mungkin diperlukan).";

    const { error: upErr } = await supabase.from("profiles").update({
      full_name: String(data.name || "").trim(),
      city: data.city
    }).eq("id", result.user.id);
    if (upErr) return upErr.message;
    return null;
  }

  async function logout() {
    trackEvent("logout");
    const { error } = await supabase.auth.signOut();
    if (error) toast("Gagal keluar: " + error.message, "warn");
    state.session = null;
    state.user = null;
    state.applications = [];
    state.chat.messages = [];
    state.chat.threads = [];
    state.chat.active = null;
    state.notifications = [];
    if (state.realtime) { supabase.removeChannel(state.realtime); state.realtime = null; }
    DATA.jobs = [];
    updateNavBadges();
    closeModal();
    showView("landing");
  }

  /* ============================================================
     EVENTS
     ============================================================ */
  function bindEvents() {
    document.addEventListener("click", (ev) => {
      const t = ev.target;

      const closeBtn = t.closest("[data-close-modal]");
      if (closeBtn) { closeModal(); return; }

      const goBtn = t.closest("[data-go]");
      if (goBtn) {
        ev.preventDefault();
        const dest = goBtn.dataset.go;
        if (dest === "auth") { showView("auth"); setAuthTab(goBtn.dataset.mode || "login"); }
        else if (dest === "akun") openAccount();
        else if (dest === "cari") openSearch({ source: "nav" });
        else if (dest === "payment") openGuestCheckout();
        else showView(dest);
        return;
      }

      const authTab = t.closest("[data-auth-tab]");
      if (authTab) { ev.preventDefault(); setAuthTab(authTab.dataset.authTab); return; }

      const pwToggle = t.closest("[data-toggle-password]");
      if (pwToggle) {
        ev.preventDefault();
        const input = document.getElementById(pwToggle.dataset.togglePassword);
        if (input) {
          const show = input.type === "password";
          input.type = show ? "text" : "password";
          pwToggle.textContent = show ? "Sembunyikan" : "Lihat";
          pwToggle.setAttribute("aria-label", show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
          pwToggle.setAttribute("aria-pressed", String(show));
          input.focus();
        }
        return;
      }

      const resetBtn = t.closest("[data-reset-password]");
      if (resetBtn) { ev.preventDefault(); resetPassword(); return; }

      const legal = t.closest("[data-legal]");
      if (legal) { ev.preventDefault(); openLegal(legal.dataset.legal); return; }

      const navBtn = t.closest("[data-app-nav]");
      if (navBtn) {
        ev.preventDefault();
        if (!state.user) { showView("auth"); setAuthTab("login"); return; }
        state.tab = navBtn.dataset.appNav;
        if (state.tab === "cari") { $("#sidebar").style.display = ""; }
        renderApp();
        if (state.tab === "pesan") loadMessages().then(renderChat);
        if (state.tab === "notifikasi") markNotificationsRead();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const premiumBtn = t.closest("[data-open-premium]");
      if (premiumBtn) { ev.preventDefault(); openPaywall(premiumBtn.dataset.openPremium || "jobs"); return; }

      const checkoutBtn = t.closest("[data-open-checkout]");
      if (checkoutBtn) {
        ev.preventDefault();
        goCheckout(checkoutBtn.dataset.openCheckout || "plus");
        return;
      }

      const retryJobs = t.closest("[data-retry-jobs]");
      if (retryJobs) { ev.preventDefault(); loadJobs(); return; }

      const landingCat = t.closest("[data-landing-cat]");
      if (landingCat) {
        openSearch({ cat: landingCat.dataset.landingCat, source: "kategori" });
        return;
      }

      const jobEl = t.closest("[data-job]");
      if (jobEl) {
        if (jobEl.classList.contains("locked")) { openPaywall("jobs"); return; }
        openJob(jobEl.dataset.job);
        return;
      }

      const avatar = t.closest("#avatar-btn");
      if (avatar) { state.tab = "profil"; renderApp(); return; }
    });

    const updateCapsHint = (ev) => {
      const input = ev.target && ev.target.closest && ev.target.closest("[data-password-input]");
      if (!input) return;
      const field = input.closest(".field");
      const hint = field && field.querySelector("[data-caps-hint]");
      if (!hint) return;
      const caps = typeof ev.getModifierState === "function" && ev.getModifierState("CapsLock");
      hint.hidden = !caps;
    };
    document.addEventListener("keydown", updateCapsHint);
    document.addEventListener("keyup", updateCapsHint);
    document.addEventListener("focusout", (ev) => {
      const input = ev.target && ev.target.closest && ev.target.closest("[data-password-input]");
      if (!input) return;
      const field = input.closest(".field");
      const hint = field && field.querySelector("[data-caps-hint]");
      if (hint) hint.hidden = true;
    });

    const heroForm = $("#hero-search");
    if (heroForm) heroForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      openSearch({ q: $("#hero-q").value.trim(), city: $("#hero-city").value, source: "hero" });
    });

    // filter chips (delegated)
    $("#sidebar").addEventListener("click", (ev) => {
      const t = ev.target;
      const cat = t.closest("[data-cat]");
      if (cat) { toggleIn(state.filters.cats, cat.dataset.cat); renderSidebar(); renderApp(); return; }
      const typ = t.closest("[data-type]");
      if (typ) { toggleIn(state.filters.types, typ.dataset.type); renderSidebar(); renderApp(); return; }
      const day = t.closest("[data-day]");
      if (day) { toggleIn(state.filters.days, day.dataset.day); renderSidebar(); renderApp(); return; }
    });

    $("#filter-city").addEventListener("change", (e) => {
      state.filters.city = e.target.value;
      renderSidebar(); renderApp();
    });

    $("#filter-radius").addEventListener("input", (e) => {
      state.filters.radius = Number(e.target.value);
      $("#radius-label").textContent = state.filters.radius + " km";
      renderReachBars();
      renderApp();
    });

    $("#filter-pay").addEventListener("input", (e) => {
      state.filters.minPay = Number(e.target.value);
      $("#pay-label").textContent = state.filters.minPay > 0 ? fmtRp(state.filters.minPay) + "/jam" : "Bebas";
      renderApp();
    });

    $("#filter-schedule").addEventListener("change", (e) => {
      state.filters.scheduleOnly = e.target.checked;
      renderApp();
    });

    $("#filter-match").addEventListener("change", (e) => {
      state.filters.matchOnly = e.target.checked;
      renderApp();
    });

    $("#reset-filters").addEventListener("click", () => {
      state.filters.cats = []; state.filters.types = []; state.filters.days = [];
      state.filters.minPay = 0; state.filters.scheduleOnly = false; state.filters.matchOnly = false;
      state.filters.q = ""; $("#global-search").value = "";
      state.filters.radius = state.user.profile.radius;
      state.filters.sort = "relevance";
      renderSidebar(); renderApp();
    });

    // global search
    let searchTimer = null;
    $("#global-search").addEventListener("input", (e) => {
      clearTimeout(searchTimer);
      const val = e.target.value;
      searchTimer = setTimeout(() => {
        state.filters.q = val;
        if (state.tab !== "cari") state.tab = "cari";
        trackEvent("search", {
          source: "header",
          city: state.filters.city,
          has_query: !!val
        });
        renderApp();
      }, 180);
    });

    // klik di area aplikasi dan halaman pembayaran memakai penangan yang sama
    function handleMainClick(ev) {
      const t = ev.target;

      const adminRefresh = t.closest("[data-admin-refresh]");
      if (adminRefresh) {
        state.adminLoadedFor = null;
        renderApp();
        return;
      }

      const adminPayFilter = t.closest("[data-admin-pay-filter]");
      if (adminPayFilter) {
        state.admin.payFilter = adminPayFilter.dataset.adminPayFilter;
        renderApp();
        return;
      }

      const ckPlan = t.closest("[data-checkout-plan]");
      if (ckPlan) { state.checkout.planId = ckPlan.dataset.checkoutPlan; renderCheckout(); return; }

      const ckMethod = t.closest("[data-checkout-method]");
      if (ckMethod) {
        state.checkout.method = ckMethod.dataset.checkoutMethod;
        trackEvent("select_payment_method", { method: state.checkout.method });
        renderCheckout();
        return;
      }

      if (t.closest("[data-pay]")) { submitPayment(); return; }

      const proofBtn = t.closest("[data-pay-proof]");
      if (proofBtn) { openSignedDoc("payment_proofs", proofBtn.dataset.payProof); return; }

      const decideBtn = t.closest("[data-pay-decision]");
      if (decideBtn) { decidePayment(decideBtn.dataset.payId, decideBtn.dataset.payDecision); return; }

      if (t.closest("#qris-upload")) { savePaymentSettings(); return; }

      const threadBtn = t.closest("[data-thread]");
      if (threadBtn) {
        state.chat.active = threadBtn.dataset.thread;
        markRead(state.chat.active);
        const thread = state.chat.threads.find(x => x.key === state.chat.active);
        if (thread) thread.unread = 0;
        renderChat();
        return;
      }

      if (t.closest("#notif-read-all")) { markNotificationsRead(); return; }

      const notifBtn = t.closest("[data-notif-href]");
      if (notifBtn) {
        const target = notifBtn.dataset.notifHref;
        trackEvent("notification_open", { target: target.indexOf("lowongan/") === 0 ? "job" : target });
        if (target.indexOf("lowongan/") === 0) {
          location.hash = "#" + target;
          openDetailFromHash();
          return;
        }
        state.tab = target;
        if (target === "pesan") loadMessages().then(renderChat);
        if (target === "premium") loadPaymentData().then(renderApp);
        renderApp();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const postBtn = t.closest("[data-post-job]");
      if (postBtn) { openPostJob(); return; }

      const boostBtn = t.closest("[data-boost]");
      if (boostBtn) { ev.stopPropagation(); toggleBoost(boostBtn.dataset.boost); return; }

      const delBtn = t.closest("[data-del-job]");
      if (delBtn) { ev.stopPropagation(); deleteJob(delBtn.dataset.delJob); return; }

      const partnerBtn = t.closest("[data-partner-profile]");
      if (partnerBtn) { openPartnerProfile(); return; }

      const verifyBtn = t.closest("[data-verify-mitra]");
      if (verifyBtn) { verifyMitra(verifyBtn.dataset.verifyMitra); return; }

      const modBtn = t.closest("[data-moderate-job]");
      if (modBtn) { moderateJob(modBtn.dataset.moderateJob, modBtn.dataset.status); return; }

      const docBtn = t.closest("[data-doc]");
      if (docBtn) { openSignedDoc(docBtn.dataset.docBucket || "company_docs", docBtn.dataset.doc); return; }

      const cvBtn = t.closest("[data-cv]");
      if (cvBtn) { openSignedDoc(cvBtn.dataset.cvBucket || "cvs", cvBtn.dataset.cv); return; }

      const sortSel = t.closest("#sort-select");
      if (sortSel) return;

      const reset = t.closest("#empty-reset");
      if (reset) {
        state.filters.cats = []; state.filters.types = []; state.filters.days = [];
        state.filters.minPay = 0; state.filters.scheduleOnly = false; state.filters.q = "";
        state.filters.sort = "relevance";
        renderSidebar(); renderApp();
        return;
      }

      const pfCat = t.closest("[data-pf-cat]");
      if (pfCat) {
        toggleIn(state.user.profile.interests, pfCat.dataset.pfCat);
        persistUser(); renderProfil(); return;
      }
      const pfSkill = t.closest("[data-pf-skill]");
      if (pfSkill) {
        toggleIn(state.user.profile.skills, pfSkill.dataset.pfSkill);
        persistUser(); renderProfil(); return;
      }
      const pfDay = t.closest("[data-pf-day]");
      if (pfDay) {
        toggleIn(state.user.profile.days, pfDay.dataset.pfDay);
        persistUser(); renderProfil(); return;
      }

      const addExp = t.closest("#pf-add-exp");
      if (addExp) {
        state.user.profile.experiences.push({ role: "", org: "", period: "", type: "", desc: "" });
        persistUser(); renderProfil(); return;
      }

      const removeExp = t.closest("[data-exp-remove]");
      if (removeExp) {
        state.user.profile.experiences.splice(Number(removeExp.dataset.expRemove), 1);
        persistUser(); renderProfil(); toast("Pengalaman dihapus.");
        return;
      }

      if (t.closest("#pf-cv-clear")) {
        const oldPath = state.user.profile.cvUrl;
        state.user.profile.cvName = "";
        state.user.profile.cvUrl = "";
        state.user.profile.cvData = "";
        (async () => {
          if (oldPath) await supabase.storage.from("cvs").remove([oldPath]);
          await persistUser();
          renderProfil();
          toast("Berkas CV dihapus.");
        })();
        return;
      }

      if (t.closest("#pf-save")) {
        const val = (id) => $("#" + id) ? $("#" + id).value.trim() : "";
        const name = val("pf-name");
        if (name) state.user.name = name;
        const p = state.user.profile;
        p.phone = val("pf-phone");
        p.address = val("pf-address");
        p.headline = val("pf-headline");
        p.campus = val("pf-campus");
        p.education = val("pf-education");
        p.city = val("pf-city");
        p.availability = val("pf-availability") || "sesuai-jadwal";
        p.workType = val("pf-worktype");
        p.expectedPay = Number(val("pf-pay")) || 0;
        p.portfolio = val("pf-portfolio");
        p.radius = Number(val("pf-radius")) || p.radius;
        persistUser();
        state.filters.city = p.city;
        state.filters.radius = Math.min(p.radius, isPremium() ? MAX_RADIUS : FREE.maxRadius);
        renderSidebar(); renderApp();
        toast("Data profil berhasil disimpan.", "ok");
        return;
      }

      if (t.closest("#pf-logout")) { logout(); return; }

      if (t.closest("#pf-cancel")) {
        state.user.plan = { type: "free", until: 0 };
        persistUser(); renderSidebar(); renderApp();
        toast("Plus dijeda.");
        return;
      }
    }

    $("#app-main").addEventListener("click", handleMainClick);
    $("#payment-main").addEventListener("click", handleMainClick);

    $("#app-main").addEventListener("change", (ev) => {
      const t = ev.target;
      if (t.id === "sort-select") {
        state.filters.sort = t.value;
        renderApp();
        return;
      }

      if (t.dataset && t.dataset.expField) {
        updateExperienceField(t);
        return;
      }

      if (t.id === "pf-cv-file") {
        const file = t.files && t.files[0];
        if (!file) return;
        if (!currentUid()) { toast("Masuk terlebih dahulu untuk menyimpan CV.", "warn"); return; }
        if (file.size > 5 * 1024 * 1024) {
          toast("Berkas terlalu besar. Gunakan file di bawah 5 MB.", "warn");
          return;
        }
        (async () => {
          const path = currentUid() + "/profil-" + Date.now() + "-" + file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
          const up = await supabase.storage.from("cvs").upload(path, file, { upsert: true });
          if (up.error) { toast("Gagal unggah CV: " + up.error.message, "warn"); return; }
          state.user.profile.cvName = file.name;
          state.user.profile.cvUrl = path;
          state.user.profile.cvData = "";
          await persistUser();
          renderProfil();
          toast("CV berhasil disimpan di Supabase Storage.", "ok");
        })();
      }
    });

    $("#app-main").addEventListener("submit", (ev) => {
      if (ev.target.id !== "chat-form") return;
      ev.preventDefault();
      const input = $("#chat-input");
      const text = input ? input.value : "";
      if (!text.trim()) return;
      if (input) input.value = "";
      sendMessage(text);
    });

    $("#app-main").addEventListener("input", (ev) => {
      const t = ev.target;
      if (t.id === "pf-radius") {
        const label = t.parentElement.querySelector("span");
        if (label) label.textContent = "Radius jangkauan (" + t.value + " km)";
        return;
      }
      if (t.dataset && t.dataset.expField) updateExperienceField(t);
    });

    // forms
    $("#form-login").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const errEl = $('[data-error-for="login"]');
      errEl.textContent = "Memeriksa akun…";
      const err = await login(fd.get("email"), fd.get("password"));
      errEl.textContent = err || "";
      if (!err) {
        trackEvent("login", { method: "email" });
        await restoreSession();
        if (state.checkout.afterLogin) {
          state.checkout.afterLogin = false;
          showView("payment");
          renderCheckout();
          return;
        }
        enterApp();
      }
    });

    $("#form-register").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const errEl = $('[data-error-for="register"]');
      errEl.textContent = "Membuat akun…";
      const err = await register({
        name: fd.get("name"),
        email: fd.get("email"),
        password: fd.get("password"),
        city: fd.get("city"),
        role: fd.get("role")
      });
      errEl.textContent = err || "";
      if (!err) {
        trackEvent("sign_up", { method: "email", role: fd.get("role") });
        await restoreSession();
        if (state.checkout.afterLogin) {
          state.checkout.afterLogin = false;
          showView("payment");
          renderCheckout();
          return;
        }
        finishRegistration(true);
      }
    });

    $("#form-reset").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const pw = String(fd.get("password") || "");
      const pw2 = String(fd.get("password2") || "");
      const errEl = $('[data-error-for="reset"]');
      if (pw.length < 8) {
        errEl.textContent = "Kata sandi minimal 8 karakter.";
        return;
      }
      if (pw !== pw2) {
        errEl.textContent = "Ulangi kata sandi dengan sama.";
        return;
      }
      errEl.textContent = "Menyimpan kata sandi baru...";
      const { error } = await supabase.auth.updateUser({ password: pw });
      if (error) {
        const msg = String(error.message || "");
        errEl.textContent = /session/i.test(msg)
          ? "Sesi reset tidak ditemukan atau sudah kedaluwarsa. Minta tautan baru dari halaman Masuk."
          : msg;
        return;
      }
      state.recovering = false;
      try { history.replaceState(null, "", window.location.pathname); } catch (_) {}
      trackEvent("password_reset_complete", {});
      toast("Kata sandi berhasil diperbarui.", "ok");
      const user = await restoreSession();
      if (user) enterApp();
      else { setAuthTab("login"); showView("auth"); }
    });

    // modal backdrop close
    $("#modal-root").addEventListener("click", (ev) => {
      if (ev.target.dataset.closeModal !== undefined) closeModal();
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && state.modal) closeModal();
    });

    window.addEventListener("hashchange", () => {
      if (detailIdFromHash()) openDetailFromHash();
      else if (state.modal === "job") closeModal();
    });
  }

  function toggleIn(arr, val) {
    const i = arr.indexOf(val);
    if (i >= 0) arr.splice(i, 1); else arr.push(val);
  }

  /* Input pengalaman langsung tersimpan supaya tidak hilang
     ketika panel profil dirender ulang. */
  function updateExperienceField(el) {
    const index = Number(el.dataset.expIndex);
    const item = state.user.profile.experiences[index];
    if (!item) return;
    item[el.dataset.expField] = el.value;
    persistUser();
  }

  /* ============================================================
     INIT
     ============================================================ */
  async function restoreSession() {
    const { data } = await supabase.auth.getSession();
    state.session = data.session || null;
    if (!state.session) {
      state.user = null;
      state.applications = [];
      state.chat.messages = [];
      state.chat.threads = [];
      state.chat.active = null;
      state.notifications = [];
      if (state.realtime) { supabase.removeChannel(state.realtime); state.realtime = null; }
      updateNavBadges();
      return null;
    }

    const uid = state.session.user.id;
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", uid)
      .maybeSingle();
    if (error || !profile) {
      toast("Profil belum tersedia: " + (error ? error.message : "data kosong"), "warn");
      return null;
    }

    state.user = mapProfile(profile, state.session.user);
    state.employerLoadedFor = null;
    state.adminLoadedFor = null;
    await loadJobs();
    await loadMyApplications();
    await loadMessages();
    await loadNotifications();
    await loadPaymentData();
    subscribeRealtime();
    return state.user;
  }

  async function init() {
    if (!dataOk()) {
      document.body.innerHTML =
        '<div style="padding:40px;font-family:sans-serif">' +
        "<h2>Data dasar gagal dimuat</h2><p>Pastikan <code>assets/data.js</code> ada dan tidak rusak.</p></div>";
      return;
    }

    const cityOptions = DATA.cities.map(c =>
      '<option value="' + c.id + '">' + c.name + "</option>").join("");
    $("#reg-city").innerHTML = cityOptions;
    if ($("#hero-city")) $("#hero-city").innerHTML =
      '<option value="semua">Semua kota</option>' + cityOptions;
    if ($("#stat-cities")) $("#stat-cities").textContent = DATA.cities.length;
    if ($("#stat-types")) $("#stat-types").textContent = DATA.types.length;

    initAnalytics();
    initScrollEffects();
    bindEvents();
    renderLanding(); /* kategori tampil lebih dulu, tidak menunggu data lowongan */
    setAuthTab("login");
    supabase.auth.onAuthStateChange((event, session) => {
      state.session = session || null;
      if (event === "PASSWORD_RECOVERY") {
        showResetForm();
        return;
      }
      if (event === "SIGNED_OUT") {
        state.user = null;
        state.applications = [];
        state.chat.messages = [];
        state.chat.threads = [];
        state.chat.active = null;
        state.notifications = [];
        if (state.realtime) { supabase.removeChannel(state.realtime); state.realtime = null; }
        updateNavBadges();
      }
    });

    if (authLinkError) {
      showView("auth");
      setAuthTab("login");
      const errEl = $('[data-error-for="login"]');
      if (errEl) errEl.textContent = authLinkError;
      try { history.replaceState(null, "", window.location.pathname); } catch (_) {}
    }

    await restoreSession();
    await loadPaymentData();
    await loadJobs();
    if (state.recovering || passwordRecoveryLink) {
      showResetForm();
      return;
    }
    openDetailFromHash();
    if (state.user) { enterApp(); return; }
    showView("landing");
  }

  function dataOk() {
    return DATA && Array.isArray(DATA.jobs) &&
      Array.isArray(DATA.cities) && Array.isArray(DATA.categories);
  }

  /* ============================================================
     SCROLL EFFECTS — progress bar, nav bayang, dan reveal halus
     ============================================================ */
  const REVEAL_SELECTOR = [
    ".hero-copy", ".hero-card", ".section", ".feature", ".steps li",
    ".cat-tile", ".lj-card", ".price-card", ".mitra-copy", ".mitra-preview",
    ".job-card", ".panel", ".plan-card", ".page-head"
  ].join(",");

  let revealObserver = null;

  function upgradeReveals(root) {
    const nodes = [];
    if (root && root.nodeType === 1 && root.matches && root.matches(REVEAL_SELECTOR)) nodes.push(root);
    if (root && root.querySelectorAll) nodes.push.apply(nodes, Array.from(root.querySelectorAll(REVEAL_SELECTOR)));

    nodes.forEach((el, i) => {
      if (!el || el.dataset.revealReady) return;
      el.dataset.revealReady = "1";
      el.classList.add("reveal");
      el.style.setProperty("--reveal-delay", (Math.min(i, 5) * 55) + "ms");
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add("is-visible");
    });
    revealInViewport();
  }

  function revealInViewport() {
    const h = window.innerHeight || document.documentElement.clientHeight;
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => {
      const box = el.getBoundingClientRect();
      if (box.top < h * .94 && box.bottom > -40) el.classList.add("is-visible");
    });
  }

  function initScrollEffects() {
    const update = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const scale = Math.min(1, Math.max(0, window.scrollY / max));
      doc.style.setProperty("--scroll-scale", scale.toFixed(4));
      doc.style.setProperty("--scroll-shift", Math.round(-window.scrollY * .02) + "px");
      document.body.classList.toggle("is-scrolled", window.scrollY > 8);
      revealInViewport();
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();

    if ("IntersectionObserver" in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: .06 });
    }

    upgradeReveals(document);
    if ("MutationObserver" in window) {
      new MutationObserver((mutations) => {
        mutations.forEach((m) => {
          Array.from(m.addedNodes).forEach((node) => {
            if (node.nodeType === 1) upgradeReveals(node);
          });
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
