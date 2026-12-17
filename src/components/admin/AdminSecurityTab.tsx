import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import { useTrojax } from '../../context/TrojaxContext';
import type { AdminRole, AdminUserRecord, AuditLogItem } from '../../shared/types';
import { ConfirmDialog } from '../ConfirmDialog';

interface ServerSecurityStatus {
  firebaseConfigured: boolean;
  totpEncryptionConfigured: boolean;
  rateLimitingActive: boolean;
  cspActive: boolean;
  csrfOriginCheckActive: boolean;
  bootstrapAdminEmail: string;
}

export function AdminSecurityTab() {
  const {
    firebaseUser,
    isAdmin,
    getIdToken,
    fetchAuditLogs,
    fetchAdminUsers,
    saveAdminUserRole,
    removeAdminUser,
    exportBackupJson,
    restoreFromBackupJson,
    logAuditAction,
  } = useTrojax();

  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [secStatus, setSecStatus] = useState<ServerSecurityStatus | null>(null);

  // TOTP 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [manualSecret, setManualSecret] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [totpMsg, setTotpMsg] = useState<string | null>(null);
  const [totpErr, setTotpErr] = useState<string | null>(null);

  // Backup restore feedback
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [backupErr, setBackupErr] = useState<string | null>(null);

  // Add role form
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<AdminRole>('editor');
  const [roleError, setRoleError] = useState<string | null>(null);
  const [pendingRevoke, setPendingRevoke] = useState<AdminUserRecord | null>(null);

  const loadAll = async () => {
    const [logs, users, statusResp] = await Promise.all([
      fetchAuditLogs(),
      isAdmin ? fetchAdminUsers() : Promise.resolve([]),
      fetch('/api/security/status').then((r) => r.json() as Promise<ServerSecurityStatus>),
    ]);
    setAuditLogs(logs);
    setAdminUsers(users);
    setSecStatus(statusResp);

    const token = await getIdToken();
    if (token) {
      const twoFaResp = await fetch('/api/2fa/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (twoFaResp.ok) {
        const data = (await twoFaResp.json()) as { enabled: boolean };
        setTwoFactorEnabled(data.enabled);
      }
    }
  };

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const handleStartTotp = async () => {
    setTotpErr(null);
    setTotpMsg(null);
    const token = await getIdToken();
    if (!token) return;
    const resp = await fetch('/api/2fa/setup', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'X-Requested-With': 'XMLHttpRequest' },
    });
    const data = (await resp.json()) as { qrDataUrl?: string; manualSecret?: string; error?: string };
    if (!resp.ok) {
      setTotpErr(data.error ?? 'Could not initialize 2FA setup.');
      return;
    }
    setQrDataUrl(data.qrDataUrl ?? null);
    setManualSecret(data.manualSecret ?? null);
  };

  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setTotpErr(null);
    setTotpMsg(null);
    const token = await getIdToken();
    if (!token) return;
    const resp = await fetch('/api/2fa/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({ code: totpCode }),
    });
    const data = (await resp.json()) as { enabled?: boolean; error?: string };
    if (!resp.ok) {
      setTotpErr(data.error ?? 'Verification failed.');
      return;
    }
    setTwoFactorEnabled(true);
    setQrDataUrl(null);
    setManualSecret(null);
    setTotpCode('');
    setTotpMsg('Two-factor authentication is active for your account.');
    await logAuditAction('enable_2fa', 'security', firebaseUser?.uid ?? 'self', 'Enabled TOTP 2FA');
    await loadAll();
  };

  const handleDisableTotp = async () => {
    const token = await getIdToken();
    if (!token) return;
    await fetch('/api/2fa/disable', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'X-Requested-With': 'XMLHttpRequest' },
    });
    setTwoFactorEnabled(false);
    setTotpMsg('Two-factor authentication disabled.');
    await logAuditAction('disable_2fa', 'security', firebaseUser?.uid ?? 'self', 'Disabled TOTP 2FA');
    await loadAll();
  };

  const handleAddRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoleError(null);
    if (!newUid.trim() || !newEmail.trim()) {
      setRoleError('Both Firebase UID and verified email are required.');
      return;
    }
    try {
      await saveAdminUserRole(newUid, newEmail, newRole);
      setNewUid('');
      setNewEmail('');
      await loadAll();
    } catch (err) {
      setRoleError(err instanceof Error ? err.message : 'Failed to assign role.');
    }
  };

  const handleDownloadBackup = () => {
    const data = exportBackupJson();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trojax-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupMsg('JSON backup archive downloaded.');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupErr(null);
    setBackupMsg(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      await restoreFromBackupJson(parsed);
      setBackupMsg('Database restored successfully from backup archive.');
      await loadAll();
    } catch (err) {
      setBackupErr(err instanceof Error ? err.message : 'Failed to restore JSON backup.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Database JSON Backup Export & Restore */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A] font-display">
              Database Backup Export &amp; Restore
            </h2>
            <p className="text-sm text-[#64748B]">
              Download a full JSON snapshot of site settings, services, projects, pricing plans, calculator modules, team, testimonials, and FAQs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON Backup</span>
            </button>
            {isAdmin && (
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] hover:border-[#38BDF8] text-[#0F172A] text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4 text-[#0EA5E9]" />
                <span>Restore JSON</span>
                <input type="file" accept=".json,application/json" onChange={handleRestoreFile} className="sr-only" />
              </label>
            )}
          </div>
        </div>
        {backupMsg && <p className="text-xs text-emerald-700 font-medium">{backupMsg}</p>}
        {backupErr && <p className="text-xs text-rose-700 font-medium">{backupErr}</p>}
      </section>

      {/* Two-Factor Authentication */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#0F172A] font-display flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
              <span>Two-Factor Authentication (TOTP)</span>
            </h2>
            <p className="text-sm text-[#64748B]">
              Protect your admin session with an authenticator app (RFC 6238).
            </p>
          </div>
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-lg ${
              twoFactorEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-[#F8FAFC] text-[#64748B]'
            }`}
          >
            {twoFactorEnabled ? '2FA Enabled' : '2FA Optional · Not Configured'}
          </span>
        </div>

        {!twoFactorEnabled && !qrDataUrl && (
          <button
            type="button"
            onClick={handleStartTotp}
            className="px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
          >
            Set Up Authenticator App
          </button>
        )}

        {qrDataUrl && (
          <div className="rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] p-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 flex justify-center">
              <img src={qrDataUrl} alt="Authenticator QR code" className="w-44 h-44 rounded-lg bg-white p-2 border border-[#DCEAF5]" />
            </div>
            <form onSubmit={handleVerifyTotp} className="md:col-span-8 space-y-3">
              <p className="text-sm text-[#475569]">Scan with Google Authenticator, 1Password, or Authy, or enter manually:</p>
              <p className="font-mono text-xs bg-white border border-[#DCEAF5] rounded-lg px-3 py-2 text-[#0F172A] break-all">
                {manualSecret}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="6-digit code"
                  className="px-3.5 py-2 rounded-xl border border-[#DCEAF5] bg-white text-sm font-mono tabular-nums"
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#0EA5E9] text-white text-sm font-semibold">
                  Verify &amp; Enable
                </button>
              </div>
            </form>
          </div>
        )}

        {twoFactorEnabled && (
          <button
            type="button"
            onClick={handleDisableTotp}
            className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
          >
            Disable 2FA
          </button>
        )}

        {totpMsg && <p className="text-xs text-emerald-700">{totpMsg}</p>}
        {totpErr && <p className="text-xs text-rose-700">{totpErr}</p>}
      </section>

      {/* Team Roles */}
      {isAdmin && (
        <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A] font-display flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
              <span>Team Roles (Admin &amp; Editor RBAC)</span>
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Editors manage services, projects, pricing, and pages. Admins manage roles, inquiries, backups, and security.
            </p>
          </div>

          <form onSubmit={handleAddRole} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              value={newUid}
              onChange={(e) => setNewUid(e.target.value)}
              placeholder="Firebase User UID"
              className="md:col-span-4 px-3 py-2 rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] text-sm font-mono"
            />
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Verified email address"
              className="md:col-span-4 px-3 py-2 rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as AdminRole)}
              className="md:col-span-2 px-3 py-2 rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            >
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>
            <button type="submit" className="md:col-span-2 px-4 py-2 rounded-xl bg-[#0EA5E9] text-white text-sm font-semibold">
              Assign Role
            </button>
          </form>

          {roleError && <p className="text-xs text-rose-600">{roleError}</p>}

          <div className="divide-y divide-[#DCEAF5] border-t border-[#DCEAF5]">
            {adminUsers.map((u) => (
              <div key={u.uid} className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold text-[#0F172A]">{u.email}</p>
                  <p className="text-xs font-mono text-[#64748B]">
                    {u.uid} · Role: {u.role}
                  </p>
                </div>
                {u.uid !== firebaseUser?.uid && (
                  <button
                    type="button"
                    onClick={() => setPendingRevoke(u)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Revoke</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Runtime Security Posture */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#0F172A] font-display flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
          <span>Runtime Security &amp; Production Checklist</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] p-4 space-y-2">
            <p className="font-semibold text-[#0F172A] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>Active Safeguards</span>
            </p>
            <ul className="space-y-1.5 text-xs text-[#475569]">
              <li>CSP &amp; Security Headers: {secStatus?.cspActive ? 'Active' : 'Checking'}</li>
              <li>Inquiry, Newsletter &amp; Auth Rate Limiting: {secStatus?.rateLimitingActive ? 'Active' : 'Checking'}</li>
              <li>Same-origin CSRF Guard: {secStatus?.csrfOriginCheckActive ? 'Active' : 'Checking'}</li>
              <li>Magic-byte upload &amp; path confinement: Active</li>
              <li>Hidden admin portal excluded from nav, footer, sitemap &amp; robots.txt</li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] p-4 space-y-2">
            <p className="font-semibold text-[#0F172A] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <span>Production Recommendations</span>
            </p>
            <ul className="space-y-1.5 text-xs text-[#475569]">
              <li>
                TOTP encryption key:{' '}
                {secStatus?.totpEncryptionConfigured ? 'Configured' : 'Set TOTP_ENCRYPTION_KEY in production secrets'}
              </li>
              <li>Configure `VITE_ADMIN_PATH` environment variable for custom private dashboard URL.</li>
              <li>Enable Firebase App Check before public marketing campaigns.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Immutable Audit Log */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#0F172A] font-display">Administrator Audit Log</h2>
        {auditLogs.length === 0 ? (
          <p className="text-sm text-[#64748B]">No audit events recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCEAF5] text-[#64748B]">
                  <th className="py-2 pr-4 font-semibold">Action</th>
                  <th className="py-2 pr-4 font-semibold">Actor</th>
                  <th className="py-2 pr-4 font-semibold">Target</th>
                  <th className="py-2 font-semibold">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCEAF5]/60">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 font-mono text-[#0369A1]">{log.action}</td>
                    <td className="py-2.5 pr-4 text-[#0F172A]">
                      {log.actorEmail} ({log.actorRole})
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[#64748B]">
                      {log.targetType}/{log.targetId}
                    </td>
                    <td className="py-2.5 text-[#475569]">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingRevoke)}
        title="Revoke Studio Access?"
        description={`Remove ${pendingRevoke?.email ?? ''} from the admins/editors registry?`}
        confirmLabel="Revoke Access"
        onCancel={() => setPendingRevoke(null)}
        onConfirm={async () => {
          if (pendingRevoke) {
            await removeAdminUser(pendingRevoke.uid, pendingRevoke.email);
            setPendingRevoke(null);
            await loadAll();
          }
        }}
      />
    </div>
  );
}
