# Gudu (ಗೂಡು) — Physical Box Installation Guide

> Design & developed by **mydesignnexus** — https://www.mydesignnexus.in/  
> WhatsApp Contact: **+91 8861 241984**

This guide explains how to deploy a physical **Gudu AI Box** on Ubuntu 24.04 LTS inside a regulated institution's LAN (co-operative bank, hospital, law firm, or defence supplier) with **zero cloud dependencies**.

---

## 1. Hardware Sizing Tiers

| Tier | Recommended Hardware | Simultaneous Staff | Recommended Local Models |
| :--- | :--- | :--- | :--- |
| **Gudu S** (Branch) | 1× NVIDIA RTX 4090 (24 GB VRAM), 64 GB RAM, 2 TB NVMe | Up to 15 | Gemma 3 12B, Qwen 2.5 14B, BGE-M3 |
| **Gudu M** (Head Office) | 2× NVIDIA L40S / RTX 6000 Ada (96 GB VRAM), 128 GB RAM, 4 TB NVMe RAID-1 | Up to 80 | Gemma 3 27B, Sarvam-30B, Qwen 2.5 32B, BGE-M3 |
| **Gudu L** (Institution) | 4× NVIDIA H100 / A100 (320 GB VRAM), 256 GB RAM, 8 TB NVMe RAID-10 | 250+ | Llama 3.3 70B, Sarvam-105B, BGE-M3 |

---

## 2. Offline Installation Steps

1. Copy the `bundle/` directory (plus optional `bundle/images/*.tar` container archives and `licence.gudu.json`) onto a clean Ubuntu 24.04 LTS machine via USB or internal file share.
2. Review `bundle/.env.example` and adjust `GUDU_ORG_NAME`, `GUDU_SITE_NAME`, and `MODEL_NAME`.
3. Run the installer as root:
   ```bash
   cd bundle
   sudo chmod +x install.sh firewall.sh
   sudo ./install.sh
   ```
4. The installer automatically:
   - Generates unique 256-bit database and session secrets in `/opt/gudu/.env`.
   - Loads any offline Docker image tarballs from `bundle/images/`.
   - Applies the default-deny outbound UFW firewall (`firewall.sh`), blocking all WAN egress unless `GUDU_CONSOLE_IP` is explicitly configured.
   - Starts `gudu-db`, `gudu-model`, `gudu-box`, and `gudu-proxy` on an internal-only Docker bridge network (`internal: true`).

---

## 3. Verifying Local Model Connectivity (`MODEL_BASE_URL`)

Gudu talks to any local OpenAI-compatible `/v1/chat/completions` server (Ollama, vLLM, llama.cpp, or `examples/fake-model` for CI/hardware-free validation):

```bash
# Test without a GPU using the included fake model server:
node examples/fake-model/server.mjs --port 11434
# Then point MODEL_BASE_URL=http://127.0.0.1:11434/v1
```

If the local model server is offline or stopped, Gudu automatically falls back to **Extractive Mode**—returning exact verbatim passages with page citations—so staff can always search and verify documents.

---

## 4. Offline Updates & Licences

- **Signed Updates:** Download the `.gudu-release.json` manifest and image archive from the Fleet Console on an internet-connected workstation, transfer via USB, and upload under **Box Admin → Updates**. The box verifies the **Ed25519 signature** against its pinned public key before applying; any tampered manifest is refused and logged to the hash-chained audit trail.
- **Offline Licences:** Upload `licence.gudu.json` under **Box Admin → Licence**. If a licence ever expires, **your documents, search, and audit export are NEVER locked out**—the box shows a calm renewal notice and preserves full read and export access.
