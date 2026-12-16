
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.GEMINI_API_KEY) {
          return Response.json(
            { error: "API key sozlanmagan" },
            { status: 500, headers: cors }
          );
        }

        const body = await request.json();
        const message = String(body.message || "").slice(0, 4000);

        const result = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(env.GEMINI_API_KEY),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: message }] }]
            })
          }
        );

        const data = await result.json();

        if (!result.ok) {
          return Response.json(
            { error: "Gemini API xatosi" },
            { status: 502, headers: cors }
          );
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Javob topilmadi.";

        return Response.json({ reply }, { headers: cors });
      } catch {
        return Response.json(
          { error: "Server xatosi" },
          { status: 500, headers: cors }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};

