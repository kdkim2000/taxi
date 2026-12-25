// 로컬 확인용 서버: node scripts/serve.js [--lan] [--port=8080]
// --lan 을 붙이면 같은 와이파이의 휴대폰에서도 접속할 수 있다
"use strict";

const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");

const root = path.join(__dirname, "..", "public");
const lan = process.argv.includes("--lan");
const portArg = process.argv.find((a) => a.startsWith("--port="));
const port = portArg ? Number(portArg.slice(7)) : 8080;

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
};

function send(response, status, type, body) {
  response.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  response.end(body);
}

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    return send(response, 400, "text/plain", "400");
  }
  const file = path.join(root, pathname.endsWith("/") ? pathname + "index.html" : pathname);
  if (!file.startsWith(root + path.sep)) return send(response, 403, "text/plain", "403");
  fs.readFile(file, (error, body) => {
    if (error) return send(response, 404, "text/plain", "404");
    send(response, 200, types[path.extname(file)] || "application/octet-stream", body);
  });
});

server.on("error", (error) => {
  console.error(error.code === "EADDRINUSE" ? `포트 ${port}이 사용 중입니다. --port=8081 처럼 바꿔 실행하세요.` : error.message);
  process.exit(1);
});

server.listen(port, lan ? "0.0.0.0" : "127.0.0.1", () => {
  console.log(`PC:     http://localhost:${port}`);
  if (lan) {
    for (const addresses of Object.values(os.networkInterfaces())) {
      for (const a of addresses) {
        if (a.family === "IPv4" && !a.internal) console.log(`휴대폰: http://${a.address}:${port}`);
      }
    }
  }
  console.log("끝내려면 Ctrl+C");
});
