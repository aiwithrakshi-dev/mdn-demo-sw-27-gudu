#!/usr/bin/env bash
# Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
# mydesignnexus
# Offline-capable Ubuntu 24.04 LTS installer for a physical Gudu AI Box.

set -euo pipefail

BUNDLE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALL_DIR="/opt/gudu"

echo "================================================================="
echo "  Gudu (ಗೂಡು) — Private On-Premises AI Box Installer"
echo "  Design & developed by mydesignnexus — https://www.mydesignnexus.in/"
echo "================================================================="

if [[ $EUID -ne 0 ]]; then
  echo "ERROR: Please run as root (sudo ./install.sh)." >&2
  exit 1
fi

echo "[1/5] Checking Docker & Docker Compose..."
if ! command -v docker >/dev/null 2>&1; then
  echo "ERROR: Docker is not installed. Load offline Docker .deb packages or install docker.io first." >&2
  exit 1
fi

echo "[2/5] Preparing ${INSTALL_DIR}..."
mkdir -p "${INSTALL_DIR}"
cp -f "${BUNDLE_DIR}/docker-compose.yml" "${INSTALL_DIR}/docker-compose.yml"
cp -f "${BUNDLE_DIR}/Caddyfile" "${INSTALL_DIR}/Caddyfile"
cp -f "${BUNDLE_DIR}/CREDITS.txt" "${INSTALL_DIR}/CREDITS.txt"

if [[ ! -f "${INSTALL_DIR}/.env" ]]; then
  cp -f "${BUNDLE_DIR}/.env.example" "${INSTALL_DIR}/.env"
  DB_PASS="$(openssl rand -hex 20)"
  ROOT_PASS="$(openssl rand -hex 20)"
  SESS_SEC="$(openssl rand -hex 32)"
  sed -i "s/CHANGE_ME_DB_PASSWORD/${DB_PASS}/g" "${INSTALL_DIR}/.env"
  sed -i "s/CHANGE_ME_DB_ROOT_PASSWORD/${ROOT_PASS}/g" "${INSTALL_DIR}/.env"
  sed -i "s/CHANGE_ME_SESSION_SECRET/${SESS_SEC}/g" "${INSTALL_DIR}/.env"
  chmod 600 "${INSTALL_DIR}/.env"
  echo "Generated fresh secrets in ${INSTALL_DIR}/.env"
fi

echo "[3/5] Loading offline container images if present in ${BUNDLE_DIR}/images/..."
if [[ -d "${BUNDLE_DIR}/images" ]]; then
  for tarfile in "${BUNDLE_DIR}"/images/*.tar; do
    [[ -e "$tarfile" ]] || continue
    echo "  Loading ${tarfile}..."
    docker load -i "$tarfile"
  done
fi

echo "[4/5] Applying default-deny egress firewall rules (optional: pass --skip-firewall)..."
if [[ "${1:-}" != "--skip-firewall" ]]; then
  bash "${BUNDLE_DIR}/firewall.sh"
fi

echo "[5/5] Starting Gudu Box stack..."
cd "${INSTALL_DIR}"
docker compose up -d

echo ""
echo "Gudu Box is now running on your LAN."
echo "Open https://$(hostname -I | awk '{print $1}') in a local browser."
echo "No documents, prompts, or answers ever leave this building."
