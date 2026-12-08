#!/usr/bin/env bash
# Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
# mydesignnexus
# Default-deny outbound egress firewall for a physical Gudu Box using UFW.
# Allows LAN clients on 443/tcp and optionally blocks all WAN egress in air-gapped mode.

set -euo pipefail

LAN_CIDR="${GUDU_LAN_CIDR:-192.168.0.0/16}"
ALLOW_CONSOLE_IP="${GUDU_CONSOLE_IP:-}"

if ! command -v ufw >/dev/null 2>&1; then
  echo "ufw not installed; skipping automatic firewall rules. Configure your perimeter firewall to block WAN egress."
  exit 0
fi

ufw --force reset
ufw default deny incoming
ufw default deny outgoing

# Allow loopback and local LAN HTTPS access to Gudu Box
ufw allow in on lo
ufw allow out on lo
ufw allow from "${LAN_CIDR}" to any port 443 proto tcp comment "Gudu LAN HTTPS"
ufw allow out to "${LAN_CIDR}" comment "Gudu LAN reply"

# Optional: allow outbound HTTPS ONLY to the verified Gudu Fleet Console IP (allowlisted heartbeats + signed updates)
if [[ -n "${ALLOW_CONSOLE_IP}" ]]; then
  ufw allow out to "${ALLOW_CONSOLE_IP}" port 443 proto tcp comment "Gudu Fleet Console (allowlisted telemetry only)"
  echo "Mode: Connected (outbound HTTPS restricted strictly to ${ALLOW_CONSOLE_IP})"
else
  echo "Mode: Air-gapped (ZERO outbound WAN traffic permitted)"
fi

ufw --force enable
ufw status verbose
