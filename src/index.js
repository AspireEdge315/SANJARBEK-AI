
export default {
  export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...cors,
          "Content-Type": "application/json"
        }
      });

    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.GEMINI_API_KEY) {
          return json({ error: "GEMINI_API_KEY sozlanmagan" }, 500);
        }

        const body = await request.json();
        const message = String(body.message || "").slice(0, 4000);

        if (!message.trim()) {
          return json({ error: "Xabar bo‘sh" }, 400);
        }

        const history = Array.isArray(body.history)
          ? body.history.slice(-10).map(item => ({
              role: item.role === "model" ? "model" : "user",
              parts: [{ text: String(item.content || item.message || "").slice(0, 4000) }]
            })).filter(item => item.parts[0].text.trim())
          : [];

        const contents = [
          ...history,
          { role: "user", parts: [{ text: message }] }
        ];

        const result = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY
            },
            body: JSON.stringify({ contents })
          }
        );

        const data = await result.json();

        if (!result.ok) {
          console.error("Gemini error:", result.status, data);
          return json({
            error: "Gemini API xatosi",
            status: result.status,
            details: data.error?.message || "Noma’lum API xatosi"
          }, 502);
        }

        const reply =
          data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!reply) {
          return json({ error: "Gemini javob qaytarmadi" }, 502);
        }

        return json({ reply });

      } catch (error) {
        console.error("Server error:", error);
        return json({ error: "Server xatosi", details: error.message }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  }
};
