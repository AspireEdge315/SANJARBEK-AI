
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (new URL(request.url).pathname === "/api/chat") {
      if (request.method !== "POST") {
        return Response.json({ error: "POST required" }, { status: 405, headers: cors });
      }

      try {
        if (!env.GEMINI_API_KEY) {
          throw new Error("API key is not configured");
        }

        const body = await request.json();
        const message = String(body.message || "").slice(0, 4000);

        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + env.GEMINI_API_KEY,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: message }] }]
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          return Response.json({ error: "Gemini API error" }, { status: 502, headers: cors });
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Javob topilmadi.";

        return Response.json({ reply }, { headers: cors });
      } catch (error) {
        return Response.json({ error: "Server error" }, { status: 500, headers: cors });
      }
    }

    return new Response("SANJARBEK AI server ishlayapti!", { headers: cors });
  }
};

