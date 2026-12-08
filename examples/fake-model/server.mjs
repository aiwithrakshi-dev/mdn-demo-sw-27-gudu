#!/usr/bin/env node
/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 * Deterministic OpenAI-compatible local model server for testing Gudu's MODEL_BASE_URL
 * integration without requiring a GPU or external API key.
 */
import http from "node:http";

const portArgIdx = process.argv.indexOf("--port");
const PORT = Number(
  (portArgIdx !== -1 ? process.argv[portArgIdx + 1] : process.env.PORT) || 11434
);

const MODELS = [
  { id: "gemma-3-27b-it", object: "model", owned_by: "local-gudu-fake" },
  { id: "sarvam-30b", object: "model", owned_by: "local-gudu-fake" },
  { id: "qwen-2.5-32b-instruct", object: "model", owned_by: "local-gudu-fake" },
];

const server = http.createServer((req, res) => {
  res.setHeader("X-Built-By", "mydesignnexus");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "GET" && (req.url === "/v1/models" || req.url === "/health")) {
    res.writeHead(200);
    res.end(JSON.stringify({ object: "list", data: MODELS, status: "ok" }));
    return;
  }

  if (req.method === "POST" && req.url === "/v1/chat/completions") {
    let body = "";
    req.on("data", chunk => (body += chunk));
    req.on("end", () => {
      try {
        const parsed = JSON.parse(body || "{}");
        const messages = Array.isArray(parsed.messages) ? parsed.messages : [];
        const lastUser = [...messages].reverse().find(m => m.role === "user");
        const prompt = String(lastUser?.content || "");
        const model = String(parsed.model || "gemma-3-27b-it");

        // Extract first grounded snippet from context if provided
        const snippetMatch = prompt.match(/\[1\][^\n]*\n([^\n]{20,260})/);
        const groundedLine = snippetMatch
          ? `Based on the local box documents [1]: ${snippetMatch[1].trim()}`
          : "Based on the verified local passages provided in this box [1], the policy details are cited below.";

        const answer = `${groundedLine}\n\n(Generated locally by ${model} via MODEL_BASE_URL fake-model server.)`;

        res.writeHead(200);
        res.end(
          JSON.stringify({
            id: `chatcmpl-gudu-local-${Date.now()}`,
            object: "chat.completion",
            created: Math.floor(Date.now() / 1000),
            model,
            choices: [
              {
                index: 0,
                message: { role: "assistant", content: answer },
                finish_reason: "stop",
              },
            ],
            usage: { prompt_tokens: 120, completion_tokens: 48, total_tokens: 168 },
          })
        );
      } catch (err) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: { message: String(err) } }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: { message: "Not found" } }));
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(
    `Gudu fake-model OpenAI-compatible server listening on http://127.0.0.1:${PORT}/v1`
  );
  console.log("Design & developed by mydesignnexus — https://www.mydesignnexus.in/");
});
