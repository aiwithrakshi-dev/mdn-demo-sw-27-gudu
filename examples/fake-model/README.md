# Gudu Fake Local Model Server

> Design & developed by **mydesignnexus** — https://www.mydesignnexus.in/

A zero-dependency, deterministic OpenAI-compatible HTTP server (`GET /v1/models`, `POST /v1/chat/completions`) for testing Gudu's **Local Model Mode** (`MODEL_BASE_URL`) without a GPU.

## Usage

```bash
node examples/fake-model/server.mjs --port 11434
```

Then set `MODEL_BASE_URL=http://127.0.0.1:11434/v1` in your Gudu box environment. Every question will be answered locally with `[1]` grounding citations and zero external network calls.
