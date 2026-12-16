// SANJARBEK AI — secure Netlify serverless chat function.
// Keep GEMINI_API_KEY in Netlify environment variables only.
const MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY = 10;

const SYSTEM_PROMPT =
  "Sen SANJARBEK AI — do'stona va foydali sun'iy intellekt yordamchisisan. " +
  "Foydalanuvchi qaysi tilda yozsa, o'sha tilda javob ber (odatda o'zbek tilida). " +
  "Javoblaringni aniq, qisqa va tushunarli qil.";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });

export default async (req) => {
  if (req.method !== "POST") return json({ error: "So'rov noto'g'ri yuborildi." }, 405);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: "So'rov noto'g'ri yuborildi." }, 400);
  }

  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) return json({ error: "Iltimos, savolingizni yozing." }, 400);
  if (message.length > MAX_MESSAGE_LENGTH) {
    return json({ error: `Savol ${MAX_MESSAGE_LENGTH} belgidan qisqa bo'lishi kerak.` }, 400);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not set");
    return json({ error: "AI xizmati sozlanmagan. Netlify sozlamalarini tekshiring." }, 500);
  }

  const history = Array.isArray(body.history) ? body.history.slice(-MAX_HISTORY) : [];
  const contents = history
    .filter(m => m && (m.role === "user" || m.role === "model") &&
      typeof m.text === "string" && m.text.trim())
    .map(m => ({ role: m.role, parts: [{ text: m.text.slice(0, MAX_MESSAGE_LENGTH) }] }));
  contents.push({ role: "user", parts: [{ text: message }] });

  try {
    const res = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 }
      }),
      signal: AbortSignal.timeout(25000)
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`Gemini API error ${res.status}: ${detail.slice(0, 500)}`);
      if (res.status === 429) return json({ error: "So'rovlar ko'p. Birozdan keyin qayta urinib ko'ring." }, 429);
      if ([400, 401, 403, 404].includes(res.status)) {
        return json({ error: "Gemini sozlamasida xatolik. Netlify Function loglarini tekshiring." }, 502);
      }
      return json({ error: "Kechirasiz, hozir javob bera olmayapman." }, 502);
    }

    const data = await res.json();
    const reply = (data?.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "").join("").trim();
    if (!reply) {
      console.error("Gemini returned no text", JSON.stringify(data?.promptFeedback || {}));
      return json({ error: "Gemini javob qaytarmadi. Qayta urinib ko'ring." }, 502);
    }
    return json({ reply });
  } catch (err) {
    console.error("Gemini request failed:", err?.name, err?.message);
    return json({ error: "Gemini bilan bog'lanib bo'lmadi. Keyinroq urinib ko'ring." }, 502);
  }
};

export const config = { path: "/api/chat" };
