import { useEffect, useState } from "react";
import { adminApi, formatDate } from "../api/client";
import ToastBanner from "../components/ToastBanner";

const EVENT_TYPES = [
  "",
  "register",
  "login",
  "logout",
  "failed_login",
  "upload",
  "download",
  "delete",
  "share",
  "revoke",
  "integrity_failure",
  "admin_action",
  "admin_seed",
];

const EVENT_BADGE = {
  integrity_failure: "bg-rose-500/20 text-rose-200 border-rose-500/40",
  failed_login: "bg-amber-500/20 text-amber-200 border-amber-500/40",
  revoke: "bg-amber-500/20 text-amber-200 border-amber-500/40",
  delete: "bg-rose-500/15 text-rose-200 border-rose-500/35",
  admin_action: "bg-purple-500/20 text-purple-200 border-purple-500/40",
  login: "bg-emerald-500/15 text-emerald-200 border-emerald-500/35",
  upload: "bg-indigo-500/15 text-indigo-200 border-indigo-500/35",
  download: "bg-cyan-500/15 text-cyan-200 border-cyan-500/35",
  share: "bg-sky-500/15 text-sky-200 border-sky-500/35",
};

export default function AdminDashboard({ user, onSessionExpired }) {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [chainStatus, setChainStatus] = useState(null);
  const [eventFilter, setEventFilter] = useState("");
  const [actorFilter, setActorFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [notice, setNotice] = useState(null);

  const handleAuthErr = (err) => {
    if (err.status === 401) {
      onSessionExpired();
      return true;
    }
    setNotice({ type: "error", message: err.message });
    return false;
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await adminApi.listUsers();
      setUsers(data);
    } catch (err) {
      handleAuthErr(err);
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async (eType = eventFilter, actor = actorFilter) => {
    setLoading(true);
    try {
      const [logRows, verification] = await Promise.all([
        adminApi.listAuditLogs({ eventType: eType, actorUsername: actor }),
        adminApi.verifyAuditChain(),
      ]);
      setLogs(logRows);
      setChainStatus(verification);
    } catch (err) {
      handleAuthErr(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "users") {
      loadUsers();
    } else {
      loadLogs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleRoleChange = async (target, newRole) => {
    setBusyId(target.id);
    setNotice(null);
    try {
      const updated = await adminApi.updateRole(target.id, newRole);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setNotice({
        type: "success",
        message: `Updated '${updated.username}' role to '${updated.role}'.`,
      });
    } catch (err) {
      handleAuthErr(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStatus = async (target) => {
    setBusyId(target.id);
    setNotice(null);
    try {
      const updated = await adminApi.updateStatus(target.id, !target.is_active);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setNotice({
        type: "info",
        message: updated.is_active
          ? `Enabled account '${updated.username}'.`
          : `Disabled account '${updated.username}' and evicted active sessions.`,
      });
    } catch (err) {
      handleAuthErr(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleUnlock = async (target) => {
    setBusyId(target.id);
    setNotice(null);
    try {
      const updated = await adminApi.unlockUser(target.id);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setNotice({ type: "success", message: `Unlocked account '${updated.username}'.` });
    } catch (err) {
      handleAuthErr(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleVerifyChain = async () => {
    setVerifying(true);
    setNotice(null);
    try {
      const result = await adminApi.verifyAuditChain();
      setChainStatus(result);
    } catch (err) {
      handleAuthErr(err);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <section className="glass-tint-amber mb-6 rounded-2xl p-4 text-sm text-amber-100">
        <strong>Admin Least-Privilege Boundary:</strong> Admins manage user roles, lockouts, and
        hash-chained audit logs. Admins cannot upload, receive, or decrypt user file contents.
      </section>

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="seg" role="tablist" aria-label="Admin sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "users"}
            onClick={() => setActiveTab("users")}
            className="seg-btn"
          >
            User Management
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "audit"}
            onClick={() => setActiveTab("audit")}
            className="seg-btn"
          >
            Hash-Chained Audit Log
          </button>
        </div>

        <button
          type="button"
          onClick={() => (activeTab === "users" ? loadUsers() : loadLogs())}
          disabled={loading}
          className="btn btn-ghost btn-sm"
        >
          <svg
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <span>Refresh</span>
        </button>
      </div>

      {activeTab === "users" ? (
        <section className="glass overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
              <span
                className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-400/30 border-t-indigo-400"
                aria-hidden="true"
              />
              <p className="text-sm text-slate-300">Loading users...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-glass text-sm">
                <thead>
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Lockout / Fails</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf = u.id === user.id;
                    const isBusy = busyId === u.id;
                    const isLocked =
                      u.locked_until && new Date(u.locked_until).getTime() > Date.now();

                    return (
                      <tr key={u.id}>
                        <td className="px-5 py-4">
                          <div className="font-medium text-white">
                            {u.username}{" "}
                            {isSelf && (
                              <span className="ml-1 text-xs font-normal text-slate-400">(you)</span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400">{u.email}</div>
                        </td>
                        <td className="px-5 py-4">
                          <select
                            disabled={isSelf || isBusy}
                            value={u.role}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            className="input !h-9 w-auto text-xs font-medium"
                          >
                            <option value="admin">admin</option>
                            <option value="user">user</option>
                            <option value="viewer">viewer</option>
                          </select>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`badge ${
                              u.is_active
                                ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-200"
                                : "border-rose-500/35 bg-rose-500/15 text-rose-200"
                            }`}
                          >
                            {u.is_active ? "Active" : "Disabled"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-300">
                          {isLocked ? (
                            <span className="font-medium text-rose-300">
                              Locked until {formatDate(u.locked_until)}
                            </span>
                          ) : (
                            <span>{u.failed_login_attempts} failed attempts</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            {(isLocked || u.failed_login_attempts > 0) && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleUnlock(u)}
                                className="btn btn-sm btn-warning"
                              >
                                Unlock
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isSelf || isBusy}
                              onClick={() => handleToggleStatus(u)}
                              className={`btn btn-sm ${
                                u.is_active ? "btn-danger" : "btn-success"
                              }`}
                            >
                              {u.is_active ? "Disable" : "Enable"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-5">
          {chainStatus && (
            <section
              className={`flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center ${
                chainStatus.valid
                  ? "glass-tint-emerald text-emerald-100"
                  : "glass-tint-rose text-rose-100"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    chainStatus.valid
                      ? "border-emerald-400/35 bg-emerald-500/20 text-emerald-300"
                      : "border-rose-400/35 bg-rose-500/20 text-rose-300"
                  }`}
                  aria-hidden="true"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider">
                    {chainStatus.valid ? "Hash Chain Verified Intact" : "Tampering Detected!"}
                  </h3>
                  <p className="mt-1 text-sm opacity-90">
                    {chainStatus.message} ({chainStatus.total_entries} total entries)
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={verifying}
                onClick={handleVerifyChain}
                className="btn btn-ghost btn-sm shrink-0"
              >
                {verifying ? (
                  <>
                    <span
                      className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                      aria-hidden="true"
                    />
                    <span>Verifying...</span>
                  </>
                ) : (
                  "Re-Verify Chain"
                )}
              </button>
            </section>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadLogs(eventFilter, actorFilter);
            }}
            className="glass flex flex-wrap items-center gap-3 rounded-2xl p-4"
          >
            <select
              value={eventFilter}
              onChange={(e) => {
                setEventFilter(e.target.value);
                loadLogs(e.target.value, actorFilter);
              }}
              className="input !h-10 w-auto"
            >
              {EVENT_TYPES.map((t) => (
                <option key={t || "all"} value={t}>
                  {t ? `Event: ${t}` : "All Events"}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
              placeholder="Filter by username..."
              className="input !h-10 flex-1 min-w-[12rem]"
            />
            <button type="submit" className="btn btn-primary">
              Filter
            </button>
          </form>

          <section className="glass overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
                <span
                  className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-400/30 border-t-indigo-400"
                  aria-hidden="true"
                />
                <p className="text-sm text-slate-300">Loading audit logs...</p>
              </div>
            ) : logs.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-400">No matching audit entries.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="table-glass text-xs">
                  <thead>
                    <tr>
                      <th className="px-4 py-3.5">#</th>
                      <th className="px-4 py-3.5">Timestamp</th>
                      <th className="px-4 py-3.5">Event</th>
                      <th className="px-4 py-3.5">Actor</th>
                      <th className="px-4 py-3.5">IP</th>
                      <th className="px-4 py-3.5">Details</th>
                      <th className="px-4 py-3.5">Entry Hash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((entry) => {
                      const badge =
                        EVENT_BADGE[entry.event_type] ||
                        "bg-white/10 text-slate-200 border-white/15";
                      return (
                        <tr key={entry.id}>
                          <td className="px-4 py-3.5 font-mono text-slate-400">{entry.id}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-400">
                            {formatDate(entry.timestamp)}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`badge ${badge}`}>{entry.event_type}</span>
                          </td>
                          <td className="px-4 py-3.5 font-medium text-white">
                            {entry.actor_username || "—"}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-slate-400">
                            {entry.ip_address || "—"}
                          </td>
                          <td className="px-4 py-3.5 text-slate-300">{entry.details || "—"}</td>
                          <td
                            className="px-4 py-3.5 font-mono text-slate-400"
                            title={`prev: ${entry.prev_hash}\nhash: ${entry.entry_hash}`}
                          >
                            {entry.entry_hash.slice(0, 14)}…
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
