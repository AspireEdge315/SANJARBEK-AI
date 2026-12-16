
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
import urllib.request

API_KEY = os.environ.get("GEMINI_API_KEY")

class Server(BaseHTTPRequestHandler):

    def do_POST(self):
        if self.path != "/chat":
            self.send_error(404)
            return

        length = int(self.headers["Content-Length"])
        data = json.loads(self.rfile.read(length))
        question = data.get("message", "")

        url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"

        payload = {
            "contents": [{
                "parts": [{"text": question}]
            }]
        }

        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode(),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": API_KEY
            }
        )

        try:
            with urllib.request.urlopen(req) as response:
                result = json.loads(response.read())
            answer = result["candidates"][0]["content"]["parts"][0]["text"]
            output = {"answer": answer}
            status = 200
        except Exception as e:
            output = {"answer": "AI bilan bog'lanishda xatolik yuz berdi."}
            status = 500

        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(output).encode("utf-8"))

    def do_GET(self):
        if self.path == "/":
            self.path = "/index.html"
        return super().do_GET()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.end_headers()

    def log_message(self, *args):
        pass

server = HTTPServer(("127.0.0.1", 8000), Server)
print("SANJARBEK AI ishga tushdi!")
print("Brauzer: http://127.0.0.1:8000")
server.serve_forever()

