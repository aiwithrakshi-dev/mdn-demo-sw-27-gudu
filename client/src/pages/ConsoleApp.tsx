/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { Credit } from "@/components/gudu/Credit";
import {
  EmptyState,
  HealthBar,
  PageHeader,
  StatusPill,
  ThemeToggle,
} from "@/components/gudu/GuduPrimitives";
import { NestLogo } from "@/components/gudu/NestLogo";
import { apiFetch, ApiError, formatIndianDate } from "@/lib/api";
import { CREDIT } from "@shared/credits";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  Bell,
  Building2,
  CheckCircle2,
  Cpu,
  Download,
  FileKey2,
  GitBranch,
  HardDrive,
  Info,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  PackageCheck,
  Palette,
  RefreshCw,
  Settings,
} from "lucide-react";
import { useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import DesignSystemPage from "./DesignSystemPage";

interface ConsoleUser {
  id: number;
  email: string;
  name: string;
  role: "gudu_admin" | "gudu_support" | "customer_it_admin" | "customer_viewer";
  orgId: number | null;
}

const SIDEBAR_ITEMS = [
  { to: "/console", label: "Fleet", icon: LayoutDashboard, exact: true },
  { to: "/console/devices", label: "Devices", icon: HardDrive },
  { to: "/console/releases", label: "Releases", icon: PackageCheck },
  { to: "/console/rollouts", label: "Rollouts", icon: GitBranch },
  { to: "/console/licences", label: "Licences", icon: FileKey2 },
  { to: "/console/tickets", label: "Tickets", icon: LifeBuoy },
  { to: "/console/alerts", label: "Alerts", icon: Bell },
  { to: "/console/catalog", label: "Catalogue", icon: Cpu },
  { to: "/console/keys", label: "Signing keys", icon: KeyRound, adminOnly: true },
  { to: "/console/activity", label: "Activity", icon: Activity },
  { to: "/console/design-system", label: "Style guide", icon: Palette },
  { to: "/console/settings", label: "Settings", icon: Settings },
  { to: "/console/about", label: "About", icon: Info },
];

export default function ConsoleApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [demoBannerDismissed, setDemoBannerDismissed] = useState(false);

  const { data: meData, isLoading } = useQuery({
    queryKey: ["console-me"],
    queryFn: () => apiFetch<{ user: ConsoleUser | null }>("/api/v1/auth/me"),
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <div className="type-body-sm text-[var(--ink-2)]">Loading Gudu Fleet Console…</div>
      </div>
    );
  }

  const user = meData?.user;
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  async function handleLogout() {
    await apiFetch("/api/v1/auth/logout", { method: "POST" });
    qc.clear();
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--line)] bg-[var(--surface)] lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-[var(--line)] px-4">
          <Link to="/console">
            <NestLogo size={28} />
          </Link>
          <span className="rounded-[6px] bg-[var(--surface-2)] px-2 py-0.5 type-label text-[var(--ink-2)]">
            Console
          </span>
        </div>

        <nav aria-label="Console navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
          {SIDEBAR_ITEMS.filter(i => !i.adminOnly || user.role === "gudu_admin").map(item => {
            const active = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2.5 rounded-[10px] px-3 py-2 type-body-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--primary)] text-[var(--on-primary)]"
                    : "text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--line)] p-3 space-y-3">
          <div className="rounded-[10px] bg-[var(--bg)] p-2.5">
            <div className="type-body-sm font-semibold truncate">{user.name}</div>
            <div className="type-mono text-[11px] text-[var(--ink-2)] truncate">{user.email}</div>
            <div className="mt-1.5 flex items-center justify-between">
              <StatusPill kind="info" label={user.role.replace(/_/g, " ")} />
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1 type-label text-[var(--ink-2)] hover:text-[var(--danger)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Out
              </button>
            </div>
          </div>
          <Credit compact />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
        {!demoBannerDismissed && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--cite-soft)] px-4 py-2 type-body-sm">
            <span>
              <strong>Zero-content fleet console (demo):</strong> Fictional organisations &amp; allowlisted metrics only.{" "}
              <Link to="/box/hdccb-hq/login" className="font-semibold text-[var(--primary)] underline">
                Open Hassan Bank demo box →
              </Link>
            </span>
            <button
              type="button"
              onClick={() => setDemoBannerDismissed(true)}
              className="type-label text-[var(--ink-2)] hover:text-[var(--ink)]"
            >
              Dismiss
            </button>
          </div>
        )}

        <header className="flex h-14 items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/console" className="lg:hidden">
              <NestLogo size={26} />
            </Link>
            <StatusPill kind="ok" label="Zero-content boundary enforced" />
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              to="/what-we-see"
              className="hidden sm:inline-flex type-body-sm text-[var(--ink-2)] hover:text-[var(--primary)]"
            >
              Telemetry allowlist
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 p-4 sm:p-6">
          <Routes>
            <Route index element={<FleetOverviewView user={user} />} />
            <Route path="devices" element={<FleetOverviewView user={user} devicesOnly />} />
            <Route path="devices/:id" element={<DeviceDetailView user={user} />} />
            <Route path="releases" element={<ReleasesView user={user} />} />
            <Route path="rollouts" element={<RolloutsView user={user} />} />
            <Route path="licences" element={<LicencesView user={user} />} />
            <Route path="tickets" element={<TicketsView user={user} />} />
            <Route path="alerts" element={<AlertsView />} />
            <Route path="catalog" element={<CatalogView />} />
            <Route path="keys" element={<KeysView user={user} />} />
            <Route path="activity" element={<ActivityView />} />
            <Route path="design-system" element={<DesignSystemPage embedded />} />
            <Route path="settings" element={<SettingsView user={user} />} />
            <Route path="about" element={<AboutConsoleView />} />
          </Routes>
        </main>
      </div>

      {/* Phone Bottom Nav */}
      <nav
        aria-label="Mobile console navigation"
        className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[var(--line)] bg-[var(--surface)] py-2 lg:hidden"
      >
        {[
          { to: "/console", label: "Fleet", icon: LayoutDashboard },
          { to: "/console/releases", label: "Releases", icon: PackageCheck },
          { to: "/console/rollouts", label: "Rollouts", icon: GitBranch },
          { to: "/console/licences", label: "Licences", icon: FileKey2 },
          { to: "/console/tickets", label: "Tickets", icon: LifeBuoy },
        ].map(item => (
          <Link
            key={item.to}
            to={item.to}
            className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[var(--ink-2)]"
          >
            <item.icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

/* ==================== SUB-VIEWS ==================== */

function FleetOverviewView({ user, devicesOnly = false }: { user: ConsoleUser; devicesOnly?: boolean }) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["console-overview"],
    queryFn: () =>
      apiFetch<{
        kpis: {
          totalBoxes: number;
          healthyBoxes: number;
          airGappedBoxes: number;
          updatesPending: number;
          licencesExpiring: number;
        };
        devices: Array<{
          id: number;
          serial: string;
          label: string;
          orgName: string;
          boxSlug: string | null;
          hardwareSizeCode: string;
          mode: "connected" | "air_gapped";
          version: string;
          ring: string;
          healthState: "healthy" | "degraded" | "silent" | "air_gapped";
          lastSeenAt: string | null;
          licence: { licenceId: string; tier: string; seats: number; validUntil: string } | null;
        }>;
        alerts: Array<{
          id: number;
          severity: "info" | "warn" | "danger";
          code: string;
          message: string;
          acknowledgedAt: string | null;
        }>;
      }>("/api/v1/overview"),
  });

  if (isLoading || !data) {
    return <div className="h-64 animate-pulse rounded-[10px] bg-[var(--surface-2)]" />;
  }

  async function ackAlert(id: number) {
    await apiFetch(`/api/v1/alerts/${id}/ack`, { method: "POST" });
    qc.invalidateQueries({ queryKey: ["console-overview"] });
    toast.success("Alert acknowledged");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={devicesOnly ? "Fleet Devices" : "Fleet Overview"}
        subtitle={`Scoped to ${user.orgId ? "your organisation" : "all organisations"} · Allowlisted health numbers & versions only`}
      />

      {!devicesOnly && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Total boxes", val: data.kpis.totalBoxes },
            { label: "Healthy (online)", val: data.kpis.healthyBoxes },
            { label: "Air-gapped vaults", val: data.kpis.airGappedBoxes },
            { label: "Updates pending", val: data.kpis.updatesPending },
            { label: "Licences expiring", val: data.kpis.licencesExpiring },
          ].map(k => (
            <div key={k.label} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-4">
              <div className="type-label text-[var(--ink-2)]">{k.label}</div>
              <div className="type-figure-xl mt-1 text-[var(--ink)]">{k.val}</div>
            </div>
          ))}
        </div>
      )}

      {/* Device Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.devices.map(d => (
          <div key={d.id} className="flex flex-col justify-between rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="type-mono text-[12px] text-[var(--ink-2)]">{d.serial}</span>
                  <h3 className="type-h3 text-[var(--ink)]">{d.label}</h3>
                  <p className="type-body-sm text-[var(--ink-2)]">{d.orgName}</p>
                </div>
                <StatusPill
                  kind={
                    d.healthState === "healthy"
                      ? "ok"
                      : d.healthState === "degraded"
                        ? "warn"
                        : "offline"
                  }
                  label={d.healthState.replace("_", "-")}
                />
              </div>

              <div className="mt-4">
                <div className="mb-1 flex justify-between type-label text-[var(--ink-2)]">
                  <span>90-day health</span>
                  <span className="type-mono">v{d.version} · {d.ring}</span>
                </div>
                <HealthBar days={24} degradedIndices={d.healthState === "degraded" ? [18, 19, 23] : []} />
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--line)] pt-3 type-body-sm">
                <div>
                  <dt className="text-[var(--ink-2)]">Mode</dt>
                  <dd className="font-medium">{d.mode === "air_gapped" ? "Air-gapped (USB)" : "Connected"}</dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-2)]">Hardware</dt>
                  <dd className="type-mono">{d.hardwareSizeCode}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
              <Link
                to={`/console/devices/${d.id}`}
                className="type-body-sm font-semibold text-[var(--primary)] hover:underline"
              >
                Inspect health &amp; updates →
              </Link>
              {d.boxSlug && (
                <Link
                  to={`/box/${d.boxSlug}/login`}
                  className="rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 type-label text-[var(--ink)] hover:border-[var(--primary)]"
                >
                  Open demo box
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Active Alerts */}
      {!devicesOnly && data.alerts.length > 0 && (
        <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="type-h2 mb-3 text-[var(--ink)]">Recent fleet alerts</h2>
          <div className="divide-y divide-[var(--line)]">
            {data.alerts.map(a => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex items-start gap-3">
                  <StatusPill kind={a.severity === "danger" ? "danger" : a.severity === "warn" ? "warn" : "info"} label={a.code} />
                  <p className="type-body-sm text-[var(--ink)]">{a.message}</p>
                </div>
                {!a.acknowledgedAt && (
                  <button
                    type="button"
                    onClick={() => ackAlert(a.id)}
                    className="rounded-[6px] border border-[var(--line)] px-3 py-1 type-label text-[var(--ink)] hover:bg-[var(--surface-2)]"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DeviceDetailView({ user }: { user: ConsoleUser }) {
  const { id } = useParams();
  const qc = useQueryClient();
  const [statusJson, setStatusJson] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["console-device", id],
    queryFn: () =>
      apiFetch<{
        device: { id: number; serial: string; label: string; version: string; mode: string; healthState: string; hardwareSizeCode: string; ring: string; lastSeenAt: string | null };
        org: { name: string; city: string };
        site: { name: string; connectivity: string };
        licence: { licenceId: string; tier: string; seats: number; validUntil: string; signedFile: string } | null;
        heartbeats: Array<{ id: number; receivedAt: string; source: string; payload: Record<string, number | string> }>;
      }>(`/api/v1/devices/${id}`),
  });

  if (isLoading || !data) return <div className="h-64 animate-pulse rounded-[10px] bg-[var(--surface-2)]" />;

  const chartData = data.heartbeats.map((hb, i) => ({
    label: `T-${data.heartbeats.length - i}`,
    cpu: Number(hb.payload.cpu_pct || 0),
    memory: Number(hb.payload.memory_pct || 0),
    disk: Number(hb.payload.disk_pct || 0),
  }));

  async function importStatusFile() {
    try {
      const parsed = JSON.parse(statusJson);
      await apiFetch(`/api/v1/devices/${id}/status-file`, {
        method: "POST",
        body: JSON.stringify(parsed),
      });
      toast.success("Air-gapped status file verified against allowlist and imported.");
      setStatusJson("");
      qc.invalidateQueries({ queryKey: ["console-device", id] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Invalid status file JSON.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={data.device.label}
        subtitle={`${data.device.serial} · ${data.org.name} · ${data.site.name}`}
        action={<StatusPill kind={data.device.healthState === "healthy" ? "ok" : data.device.healthState === "degraded" ? "warn" : "offline"} label={`version ${data.device.version}`} />}
      />

      <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
        <h2 className="type-h3 mb-4 text-[var(--ink)]">Allowlisted resource utilisation (CPU / RAM / Disk %)</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
              <XAxis dataKey="label" stroke="var(--ink-2)" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="var(--ink-2)" fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="cpu" name="CPU %" stroke="#2B4C9B" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="memory" name="Memory %" stroke="#8A5A1F" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="disk" name="Disk %" stroke="#1E7A4C" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {user.role !== "customer_viewer" && (
        <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="type-h3 text-[var(--ink)]">Import air-gapped status file</h2>
          <p className="type-body-sm mt-1 text-[var(--ink-2)]">
            Paste a signed JSON status file exported from an air-gapped box. Any field outside the 16-field allowlist is rejected.
          </p>
          <textarea
            rows={4}
            value={statusJson}
            onChange={e => setStatusJson(e.target.value)}
            placeholder='{"payload": {"schema_version": 1, "box_serial": "...", ...}, "signature": "..."}'
            className="mt-3 w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] p-3 type-mono text-[12px]"
          />
          <button
            type="button"
            onClick={importStatusFile}
            className="mt-3 h-10 rounded-[10px] bg-[var(--primary)] px-4 text-[14px] font-semibold text-[var(--on-primary)]"
          >
            Validate &amp; import status file
          </button>
        </div>
      )}
    </div>
  );
}

function ReleasesView({ user }: { user: ConsoleUser }) {
  const qc = useQueryClient();
  const [version, setVersion] = useState("1.6.4");
  const [minFrom, setMinFrom] = useState("1.6.2");
  const [notes, setNotes] = useState("Improved Kannada circular table OCR and faster cold start.");
  const [creating, setCreating] = useState(false);

  const { data } = useQuery({
    queryKey: ["console-releases"],
    queryFn: () =>
      apiFetch<{
        releases: Array<{
          id: number;
          version: string;
          minFromVersion: string;
          notesMd: string;
          keyId: string;
          signature: string;
          createdAt: string;
        }>;
      }>("/api/v1/releases"),
  });

  async function createRelease(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      await apiFetch("/api/v1/releases", {
        method: "POST",
        body: JSON.stringify({ version, minFromVersion: minFrom, notesMd: notes }),
      });
      toast.success(`Release ${version} signed with active Ed25519 key.`);
      qc.invalidateQueries({ queryKey: ["console-releases"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to sign release.");
    } finally {
      setCreating(false);
    }
  }

  async function downloadBundle(id: number, ver: string) {
    const bundle = await apiFetch(`/api/v1/releases/${id}/bundle`);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gudu-release-${ver}.gudu.json`;
    a.click();
    toast.success(`Downloaded signed bundle for version ${ver}`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Signed Releases"
        subtitle="Every release manifest is SHA-256 hashed and signed with Ed25519 before reaching any box."
      />

      {user.role === "gudu_admin" && (
        <form onSubmit={createRelease} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
          <h2 className="type-h3 text-[var(--ink)]">Build &amp; sign new release</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="type-label block mb-1">Version (semver)</label>
              <input value={version} onChange={e => setVersion(e.target.value)} className="h-10 w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3 type-mono" />
            </div>
            <div>
              <label className="type-label block mb-1">Minimum version to upgrade from</label>
              <input value={minFrom} onChange={e => setMinFrom(e.target.value)} className="h-10 w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3 type-mono" />
            </div>
          </div>
          <div>
            <label className="type-label block mb-1">Release notes</label>
            <textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} className="w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] p-3 type-body-sm" />
          </div>
          <button type="submit" disabled={creating} className="h-10 rounded-[10px] bg-[var(--primary)] px-5 text-[14px] font-semibold text-[var(--on-primary)]">
            {creating ? "Signing…" : "Build & Ed25519 sign release"}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {(data?.releases || []).map(r => (
          <div key={r.id} className="flex flex-col justify-between gap-4 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="type-h3">version {r.version}</span>
                <StatusPill kind="ok" label={`Signed · ${r.keyId}`} />
                <span className="type-mono text-[12px] text-[var(--ink-2)]">min from {r.minFromVersion}</span>
              </div>
              <p className="type-body-sm text-[var(--ink-2)]">{r.notesMd}</p>
              <p className="type-mono text-[11px] text-[var(--ink-2)]">Sig: {r.signature.slice(0, 32)}… · {formatIndianDate(r.createdAt)}</p>
            </div>
            <button
              type="button"
              onClick={() => downloadBundle(r.id, r.version)}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--bg)] px-4 type-body-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
            >
              <Download className="h-4 w-4" />
              Download .gudu bundle
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function RolloutsView({ user }: { user: ConsoleUser }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["console-rollouts"],
    queryFn: () =>
      apiFetch<{
        rollouts: Array<{
          id: number;
          ring: string;
          status: string;
          release: { id: number; version: string; notesMd: string } | null;
          targets: Array<{
            id: number;
            status: string;
            approvedByEmail: string | null;
            resultMessage: string | null;
            device: { id: number; serial: string; label: string; version: string; mode: string };
          }>;
        }>;
        installCodes: Array<{ id: number; codeDisplay: string; deviceSerial: string; releaseVersion: string; expiresAt: string }>;
      }>("/api/v1/rollouts"),
  });

  async function approveTarget(targetId: number) {
    try {
      await apiFetch(`/api/v1/rollouts/targets/${targetId}/approve`, { method: "POST" });
      toast.success("Maintenance window approved.");
      qc.invalidateQueries({ queryKey: ["console-rollouts"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Approval failed.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rollout Rings & Approvals"
        subtitle="Boxes never update silently. Customer IT admins approve maintenance windows; failed health checks roll back automatically."
      />

      {(data?.rollouts || []).map(ro => (
        <div key={ro.id} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="type-h2">Release {ro.release?.version} · {ro.ring} ring</h2>
              <p className="type-body-sm text-[var(--ink-2)]">{ro.release?.notesMd}</p>
            </div>
            <StatusPill kind="info" label={ro.status} />
          </div>

          <div className="divide-y divide-[var(--line)]">
            {ro.targets.map(t => (
              <div key={t.id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{t.device.label}</span>
                    <span className="type-mono text-[12px] text-[var(--ink-2)]">{t.device.serial}</span>
                    <StatusPill
                      kind={
                        t.status === "applied"
                          ? "ok"
                          : t.status === "rolled_back" || t.status === "failed"
                            ? "danger"
                            : "warn"
                      }
                      label={t.status.replace(/_/g, " ")}
                    />
                  </div>
                  <p className="type-body-sm mt-1 text-[var(--ink-2)]">{t.resultMessage}</p>
                </div>
                {t.status === "pending_approval" && user.role === "customer_it_admin" && (
                  <button
                    type="button"
                    onClick={() => approveTarget(t.id)}
                    className="h-9 shrink-0 rounded-[10px] bg-[var(--primary)] px-4 type-label text-[var(--on-primary)]"
                  >
                    Approve window
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
        <h2 className="type-h3 mb-2 text-[var(--ink)]">Air-gapped one-time USB install codes</h2>
        <div className="divide-y divide-[var(--line)]">
          {(data?.installCodes || []).map(c => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 type-body-sm">
              <span className="type-mono font-semibold text-[var(--primary)]">{c.codeDisplay}</span>
              <span>{c.deviceSerial} → v{c.releaseVersion}</span>
              <span className="text-[var(--ink-2)]">Expires {formatIndianDate(c.expiresAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LicencesView({ user }: { user: ConsoleUser }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["console-licences"],
    queryFn: () =>
      apiFetch<{
        licences: Array<{
          id: number;
          licenceId: string;
          orgName: string;
          deviceSerial: string;
          tier: string;
          seats: number;
          validUntil: string;
          keyId: string;
          signedFile: string;
        }>;
      }>("/api/v1/licences"),
  });

  function downloadLicence(l: { licenceId: string; signedFile: string }) {
    const blob = new Blob([l.signedFile], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${l.licenceId}.licence.json`;
    a.click();
    toast.success(`Downloaded offline Ed25519 licence ${l.licenceId}`);
  }

  async function renewUdupiDemo() {
    await apiFetch("/api/v1/licences", {
      method: "POST",
      body: JSON.stringify({ deviceId: 6, tier: "branch", seats: 40, validDays: 365 }),
    });
    toast.success("Renewed offline licence issued & signed.");
    qc.invalidateQueries({ queryKey: ["console-licences"] });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Offline Ed25519 Licences"
        subtitle="Demo licences, no billing · Expired licences never delete or lock staff out of their documents."
        action={
          user.role === "gudu_admin" ? (
            <button
              type="button"
              onClick={renewUdupiDemo}
              className="h-10 rounded-[10px] bg-[var(--primary)] px-4 text-[14px] font-semibold text-[var(--on-primary)]"
            >
              Issue renewed licence (Udupi)
            </button>
          ) : undefined
        }
      />

      <div className="overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--surface)]">
        <table className="w-full text-left type-body-sm">
          <thead className="border-b border-[var(--line)] bg-[var(--surface-2)]">
            <tr>
              <th className="px-4 py-3 font-semibold">Licence ID</th>
              <th className="px-4 py-3 font-semibold">Organisation / Box</th>
              <th className="px-4 py-3 font-semibold">Tier</th>
              <th className="px-4 py-3 text-right font-semibold">Seats</th>
              <th className="px-4 py-3 font-semibold">Valid until</th>
              <th className="px-4 py-3 text-right font-semibold">Offline file</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {(data?.licences || []).map(l => {
              const daysLeft = Math.ceil((new Date(l.validUntil).getTime() - Date.now()) / (86400 * 1000));
              return (
                <tr key={l.id}>
                  <td className="px-4 py-3 type-mono font-semibold text-[var(--primary)]">{l.licenceId}</td>
                  <td className="px-4 py-3">
                    <div>{l.orgName}</div>
                    <div className="type-mono text-[11px] text-[var(--ink-2)]">{l.deviceSerial}</div>
                  </td>
                  <td className="px-4 py-3 capitalize">{l.tier}</td>
                  <td className="px-4 py-3 text-right type-mono">{l.seats}</td>
                  <td className="px-4 py-3">
                    <StatusPill
                      kind={daysLeft <= 30 ? "warn" : "ok"}
                      label={daysLeft <= 30 ? `Expiring in ${daysLeft}d` : formatIndianDate(l.validUntil)}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => downloadLicence(l)}
                      className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--line)] px-2.5 py-1 type-label hover:border-[var(--primary)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TicketsView({ user }: { user: ConsoleUser }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const { data } = useQuery({
    queryKey: ["console-tickets"],
    queryFn: () =>
      apiFetch<{
        tickets: Array<{
          id: number;
          title: string;
          description: string;
          status: string;
          priority: string;
          createdByEmail: string;
          diagnosticPayload: Record<string, unknown> | null;
          createdAt: string;
        }>;
      }>("/api/v1/tickets"),
  });

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/api/v1/tickets", {
      method: "POST",
      body: JSON.stringify({ title, description, priority: "normal" }),
    });
    setTitle("");
    setDescription("");
    toast.success("Support ticket created.");
    qc.invalidateQueries({ queryKey: ["console-tickets"] });
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Support Tickets & Scrubbed Diagnostics" subtitle="Diagnostic attachments contain versions and error codes only—never document content." />

      {user.role !== "customer_viewer" && (
        <form onSubmit={submitTicket} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
          <h2 className="type-h3">Open a support ticket</h2>
          <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="Subject" className="h-10 w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3" />
          <textarea required rows={2} value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the box version, error code, or request..." className="w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] p-3 type-body-sm" />
          <button type="submit" className="h-10 rounded-[10px] bg-[var(--primary)] px-4 text-[14px] font-semibold text-[var(--on-primary)]">
            Submit ticket
          </button>
        </form>
      )}

      <div className="space-y-4">
        {(data?.tickets || []).map(t => (
          <div key={t.id} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="type-h3">{t.title}</h3>
              <StatusPill kind={t.status === "resolved" ? "ok" : "info"} label={`${t.status} · ${t.priority}`} />
            </div>
            <p className="type-body-sm text-[var(--ink-2)]">{t.description}</p>
            {t.diagnosticPayload && (
              <details className="mt-2 rounded-[6px] border border-[var(--line)] bg-[var(--bg)] p-3">
                <summary className="cursor-pointer type-label text-[var(--primary)]">
                  Inspect attached scrubbed diagnostic JSON
                </summary>
                <pre className="mt-2 overflow-x-auto type-mono text-[12px]">{JSON.stringify(t.diagnosticPayload, null, 2)}</pre>
              </details>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AlertsView() {
  const { data } = useQuery({
    queryKey: ["console-alerts"],
    queryFn: () => apiFetch<{ alerts: Array<{ id: number; severity: "info" | "warn" | "danger"; code: string; message: string; createdAt: string }> }>("/api/v1/alerts"),
  });
  return (
    <div className="space-y-4">
      <PageHeader title="Fleet Alerts" subtitle="Automated alerts generated from allowlisted heartbeats and licence expiry checks." />
      {(data?.alerts || []).length === 0 ? (
        <EmptyState title="No active alerts" description="All reporting boxes are healthy and within licence validity." />
      ) : (
        <div className="space-y-3">
          {(data?.alerts || []).map(a => (
            <div key={a.id} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <StatusPill kind={a.severity === "danger" ? "danger" : a.severity === "warn" ? "warn" : "info"} label={a.code} />
                <span className="type-body-sm">{a.message}</span>
              </div>
              <span className="type-mono text-[11px] text-[var(--ink-2)]">{formatIndianDate(a.createdAt)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CatalogView() {
  const { data } = useQuery({
    queryKey: ["public-catalog"],
    queryFn: () => apiFetch<{ models: Array<{ id: number; name: string; maker: string; licenceName: string; minVramGb: number; servingNotes: string }> }>("/api/v1/public/catalog"),
  });
  return (
    <div className="space-y-4">
      <PageHeader title="Open-Weight Model Catalogue" subtitle="Published to boxes in signed updates. Box admins accept each model's licence locally." />
      <div className="grid gap-4 md:grid-cols-2">
        {(data?.models || []).map(m => (
          <div key={m.id} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
            <div className="flex justify-between">
              <h3 className="type-h3">{m.name}</h3>
              <span className="type-mono text-[12px] text-[var(--cite)]">{m.minVramGb} GB VRAM</span>
            </div>
            <p className="type-body-sm text-[var(--ink-2)]">{m.maker} · {m.licenceName}</p>
            <p className="type-body-sm mt-2">{m.servingNotes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function KeysView({ user }: { user: ConsoleUser }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["console-keys"],
    enabled: user.role === "gudu_admin",
    queryFn: () => apiFetch<{ keys: Array<{ id: number; keyId: string; purpose: string; status: string; publicKeyPem: string }> }>("/api/v1/keys"),
  });

  if (user.role !== "gudu_admin") {
    return <EmptyState title="Restricted to Gudu Admin" description="Only Gudu administrators can inspect or rotate Ed25519 release signing keys." />;
  }

  async function rotate(purpose: "release" | "licence") {
    await apiFetch("/api/v1/keys/rotate", { method: "POST", body: JSON.stringify({ purpose }) });
    toast.success(`Rotated active ${purpose} Ed25519 signing key.`);
    qc.invalidateQueries({ queryKey: ["console-keys"] });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ed25519 Signing Keys"
        subtitle="Private keys are encrypted at rest under MASTER_KEY. Public keys are pinned into box builds."
        action={
          <div className="flex gap-2">
            <button type="button" onClick={() => rotate("release")} className="h-9 rounded-[10px] bg-[var(--primary)] px-3.5 type-label text-[var(--on-primary)]">
              Rotate release key
            </button>
            <button type="button" onClick={() => rotate("licence")} className="h-9 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] px-3.5 type-label">
              Rotate licence key
            </button>
          </div>
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        {(data?.keys || []).map(k => (
          <div key={k.id} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between">
              <span className="type-mono font-semibold text-[var(--primary)]">{k.keyId}</span>
              <StatusPill kind={k.status === "active" ? "ok" : "offline"} label={`${k.purpose} · ${k.status}`} />
            </div>
            <pre className="mt-3 overflow-x-auto rounded bg-[var(--bg)] p-3 type-mono text-[11px]">{k.publicKeyPem}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivityView() {
  const { data } = useQuery({
    queryKey: ["console-activity"],
    queryFn: () =>
      apiFetch<{
        activity: Array<{ id: number; actorEmail: string; action: string; target: string; createdAt: string }>;
        outbox: Array<{ id: number; toEmail: string; subject: string; actionLink: string | null; createdAt: string }>;
      }>("/api/v1/activity"),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Console Activity & Simulated Email Outbox" subtitle="Append-only log of console administrative actions." />
      <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="divide-y divide-[var(--line)]">
          {(data?.activity || []).map(a => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 type-body-sm">
              <div>
                <span className="font-semibold">{a.actorEmail}</span>{" "}
                <span className="type-mono text-[var(--primary)]">{a.action}</span>{" "}
                <span className="text-[var(--ink-2)]">→ {a.target}</span>
              </div>
              <span className="type-mono text-[11px] text-[var(--ink-2)]">{formatIndianDate(a.createdAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsView({ user }: { user: ConsoleUser }) {
  const qc = useQueryClient();
  const [resetting, setResetting] = useState(false);

  async function handleReset() {
    setResetting(true);
    try {
      await apiFetch("/api/v1/admin/reset-demo", { method: "POST" });
      toast.success("Demo fleet and virtual boxes reset to fresh seed state.");
      qc.invalidateQueries();
    } catch {
      toast.error("Reset failed.");
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Console Settings" subtitle="System controls and demo workspace management." />
      <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6 space-y-4">
        <div className="flex items-center gap-2 text-[var(--ok)]">
          <CheckCircle2 className="h-5 w-5" />
          <h2 className="type-h3 text-[var(--ink)]">Environment &amp; Database Status</h2>
        </div>
        <p className="type-body-sm text-[var(--ink-2)]">
          Running in <code>APP_MODE=hosted</code> backed by Manus Managed MySQL with Drizzle ORM. Zero external database services or payment gateways are connected.
        </p>
        {user.role === "gudu_admin" && (
          <div className="border-t border-[var(--line)] pt-4">
            <button
              type="button"
              disabled={resetting}
              onClick={handleReset}
              className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--danger)] px-4 type-body-sm font-semibold text-[var(--danger)] hover:bg-[var(--danger-tint)]"
            >
              <RefreshCw className={`h-4 w-4 ${resetting ? "animate-spin" : ""}`} />
              {resetting ? "Resetting demo data…" : "Reset demo data"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function AboutConsoleView() {
  return (
    <div className="space-y-6">
      <PageHeader title="About Gudu" subtitle="Version 1.6.3 · Private AI Box & Zero-Content Fleet Console" />
      <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6 space-y-4">
        <NestLogo size={40} showKannada />
        <p className="type-body text-[var(--ink-2)]">
          Gudu (ಗೂಡು, &ldquo;nest&rdquo;) enables co-operative banks, hospitals, law chambers, and defence manufacturers to run open-weight AI over confidential documents entirely inside their own walls.
        </p>
        <div className="rounded-[10px] border border-[var(--line)] bg-[var(--bg)] p-4">
          <p className="type-body font-semibold text-[var(--ink)]">{CREDIT.line}</p>
          <p className="type-body-sm mt-1 text-[var(--ink-2)]">
            {CREDIT.contact.label}: {CREDIT.contact.whatsapp}
          </p>
        </div>
      </div>
    </div>
  );
}
