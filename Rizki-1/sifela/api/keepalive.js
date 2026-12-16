// Vercel Cron: menjaga project Supabase tetap aktif agar tidak di-pause
// otomatis oleh Free Plan karena kurang aktivitas.
// Dipanggil sekali sehari lewat konfigurasi "crons" di vercel.json.
const SUPABASE_URL =
  process.env.SUPABASE_URL || "https://ymqqxgubfyzpsguextco.supabase.co";
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltcXF4Z3ViZnl6cHNndWV4dGNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4Njc3MDUsImV4cCI6MjExMTQ0MzcwNX0.DuTRf3CXpDEaGWdp8X5nvssbFBNog2zOZVWQUFqCz_A";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  // Bila CRON_SECRET diisi di Vercel, hanya request cron yang membawa
  // header Authorization yang sesuai yang diizinkan.
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/jobs?select=id&limit=1`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );
    const body = await response.text();
    return res.status(response.ok ? 200 : 502).json({
      ok: response.ok,
      status: response.status,
      sample: body.slice(0, 300),
    });
  } catch (error) {
    return res.status(502).json({
      ok: false,
      error: String((error && error.message) || error),
    });
  }
}
