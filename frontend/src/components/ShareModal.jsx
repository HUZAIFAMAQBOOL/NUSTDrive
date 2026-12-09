import { useEffect, useState } from "react";
import { filesApi, formatDate } from "../api/client";
import ToastBanner from "./ToastBanner";

export default function ShareModal({ file, onClose, onSessionExpired }) {
  const [shares, setShares] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [recipientInput, setRecipientInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [shareRows, userRows] = await Promise.all([
        filesApi.listShares(file.id),
        filesApi.listShareableUsers(),
      ]);
      setShares(shareRows);
      setCandidates(userRows);
    } catch (err) {
      if (err.status === 401) {
        onSessionExpired();
        return;
      }
      setNotice({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file.id]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const sharedIds = new Set(shares.map((s) => s.user_id));
  const availableUsers = candidates.filter((u) => !sharedIds.has(u.id));

  const handleShare = async (e) => {
    e.preventDefault();
    if (!recipientInput.trim()) return;
    setBusy(true);
    setNotice(null);
    try {
      const added = await filesApi.shareFile(file.id, recipientInput.trim());
      setRecipientInput("");
      setNotice({
        type: "success",
        message: `Shared with ${added.username} (AES key re-wrapped with their RSA-2048 public key).`,
      });
      await loadData();
    } catch (err) {
      if (err.status === 401) {
        onSessionExpired();
        return;
      }
      setNotice({ type: "error", message: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async (recipient) => {
    setBusy(true);
    setNotice(null);
    try {
      await filesApi.revokeShare(file.id, recipient.user_id);
      setNotice({
        type: "info",
        message: `Revoked access for ${recipient.username} (wrapped AES key deleted).`,
      });
      await loadData();
    } catch (err) {
      if (err.status === 401) {
        onSessionExpired();
        return;
      }
      setNotice({ type: "error", message: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
    >
      <div className="glass-strong animate-modal w-full max-w-lg rounded-3xl p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="share-modal-title" className="text-lg font-semibold text-white">
              Share Encrypted File
            </h2>
            <p className="mt-0.5 truncate text-sm text-slate-400" title={file.original_filename}>
              {file.original_filename}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn btn-icon shrink-0"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mt-4">
          <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />
        </div>

        <form onSubmit={handleShare} className="mt-2 space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Grant access to a User or Viewer
          </label>
          <div className="flex items-center gap-2.5">
            {availableUsers.length > 0 ? (
              <select
                value={recipientInput}
                onChange={(e) => setRecipientInput(e.target.value)}
                className="input !h-10 flex-1"
              >
                <option value="">Select a user...</option>
                {availableUsers.map((u) => (
                  <option key={u.id} value={u.username}>
                    {u.username} ({u.role})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={recipientInput}
                onChange={(e) => setRecipientInput(e.target.value)}
                placeholder="Enter username or email"
                className="input !h-10 flex-1"
              />
            )}
            <button
              type="submit"
              disabled={busy || !recipientInput.trim()}
              className="btn btn-primary"
            >
              Share
            </button>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Your session unwraps the file&apos;s AES-256 key and re-wraps it with the recipient&apos;s
            RSA-2048 public key. Admin accounts cannot receive file keys.
          </p>
        </form>

        <div className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Active Recipients ({shares.length})
          </h3>
          {loading ? (
            <p className="mt-3 text-sm text-slate-400">Loading recipients...</p>
          ) : shares.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-slate-400">
              Not shared with anyone yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-white/8 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
              {shares.map((s) => (
                <li
                  key={s.user_id}
                  className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-white/[0.04]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-white">{s.username}</span>
                      <span className="badge border-white/15 bg-white/8 text-slate-200">
                        {s.role}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">Shared {formatDate(s.shared_at)}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRevoke(s)}
                    className="btn btn-sm btn-danger"
                  >
                    Revoke
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
