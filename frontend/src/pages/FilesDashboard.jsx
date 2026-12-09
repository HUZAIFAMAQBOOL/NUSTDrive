import { useEffect, useRef, useState } from "react";
import { filesApi, formatBytes, formatDate } from "../api/client";
import ShareModal from "../components/ShareModal";
import ToastBanner from "../components/ToastBanner";

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

export default function FilesDashboard({ user, onSessionExpired }) {
  const isUser = user.role === "user";
  const [activeTab, setActiveTab] = useState(isUser ? "owned" : "shared");
  const [ownedFiles, setOwnedFiles] = useState([]);
  const [sharedFiles, setSharedFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [busyFileId, setBusyFileId] = useState(null);
  const [shareTarget, setShareTarget] = useState(null);
  const [notice, setNotice] = useState(null);
  const fileInputRef = useRef(null);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const [owned, shared] = await Promise.all([
        isUser ? filesApi.listOwned() : Promise.resolve([]),
        filesApi.listSharedWithMe(),
      ]);
      setOwnedFiles(owned);
      setSharedFiles(shared);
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
    loadFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, user.role]);

  const handleUploadChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    if (file.size > MAX_UPLOAD_BYTES) {
      setNotice({ type: "error", message: "File exceeds the 50 MB maximum upload limit." });
      return;
    }

    setUploading(true);
    setNotice(null);
    try {
      const created = await filesApi.upload(file);
      setNotice({
        type: "success",
        message: `Encrypted and uploaded '${created.original_filename}' (AES-256-GCM + RSA-PSS signed, SHA-256: ${created.plaintext_sha256.slice(0, 12)}...).`,
      });
      setActiveTab("owned");
      await loadFiles();
    } catch (err) {
      if (err.status === 401) {
        onSessionExpired();
        return;
      }
      setNotice({ type: "error", message: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (file) => {
    setBusyFileId(file.id);
    setNotice(null);
    try {
      const { sha256, sigVerified } = await filesApi.downloadFile(file.id, file.original_filename);
      setNotice({
        type: "success",
        message: `Decrypted '${file.original_filename}' — integrity & RSA-PSS signature verified (${
          sigVerified ? "VALID" : "UNVERIFIED"
        }, SHA-256: ${(sha256 || file.plaintext_sha256).slice(0, 12)}...).`,
      });
    } catch (err) {
      if (err.status === 401) {
        onSessionExpired();
        return;
      }
      setNotice({ type: "error", message: err.message });
    } finally {
      setBusyFileId(null);
    }
  };

  const handleDelete = async (file) => {
    if (!window.confirm(`Permanently delete '${file.original_filename}' and revoke all shares?`)) {
      return;
    }
    setBusyFileId(file.id);
    setNotice(null);
    try {
      await filesApi.deleteFile(file.id);
      setNotice({ type: "info", message: `Deleted '${file.original_filename}' and removed encrypted blob.` });
      await loadFiles();
    } catch (err) {
      if (err.status === 401) {
        onSessionExpired();
        return;
      }
      setNotice({ type: "error", message: err.message });
    } finally {
      setBusyFileId(null);
    }
  };

  const displayedFiles = activeTab === "owned" ? ownedFiles : sharedFiles;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {isUser ? (
        <section className="glass card-hover mb-8 p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/25 to-violet-500/25 border border-indigo-400/30 text-indigo-300"
                aria-hidden="true"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Upload Encrypted File</h2>
                <p className="mt-1 text-sm text-slate-300/80">
                  Encrypted in memory with a random 256-bit AES-GCM key, wrapped with your RSA-2048
                  public key, and signed with RSA-PSS. Max size: 50 MB.
                </p>
              </div>
            </div>
            <div className="shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleUploadChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-primary btn-lg"
              >
                {uploading ? (
                  <>
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                      aria-hidden="true"
                    />
                    <span>Encrypting...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" />
                    </svg>
                    <span>Choose File to Upload</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="glass-tint-cyan mb-6 rounded-2xl p-4 text-sm text-cyan-100">
          <strong>Viewer Role:</strong> You can view and download files explicitly shared with your
          account. Uploading, sharing, and deleting files require the <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">User</code> role.
        </section>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="seg" role="tablist" aria-label="File views">
          {isUser && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "owned"}
              onClick={() => setActiveTab("owned")}
              className="seg-btn"
            >
              My Files ({ownedFiles.length})
            </button>
          )}
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "shared"}
            onClick={() => setActiveTab("shared")}
            className="seg-btn"
          >
            Shared with Me ({sharedFiles.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => loadFiles()}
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

      <section className="glass overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
            <span
              className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-400/30 border-t-indigo-400"
              aria-hidden="true"
            />
            <p className="text-sm text-slate-300">Loading encrypted vault...</p>
          </div>
        ) : displayedFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-slate-400"
              aria-hidden="true"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 7.5A2.25 2.25 0 015.25 5.25h4.379a2.25 2.25 0 011.59.659l1.122 1.122a2.25 2.25 0 001.59.659h4.819A2.25 2.25 0 0121 9.94v7.81A2.25 2.25 0 0118.75 20H5.25A2.25 2.25 0 013 17.75V7.5z"
                />
              </svg>
            </div>
            <p className="text-sm text-slate-300">
              {activeTab === "owned"
                ? "No files uploaded yet. Upload your first encrypted file above."
                : "No files have been shared with you yet."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-glass text-sm">
              <thead>
                <tr>
                  <th className="px-5 py-3.5">File Name</th>
                  {activeTab === "shared" && <th className="px-5 py-3.5">Shared By</th>}
                  <th className="px-5 py-3.5">Size</th>
                  <th className="px-5 py-3.5">SHA-256 Digest</th>
                  <th className="px-5 py-3.5">{activeTab === "owned" ? "Uploaded" : "Shared"}</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedFiles.map((file) => {
                  const isBusy = busyFileId === file.id;
                  return (
                    <tr key={file.id}>
                      <td className="px-5 py-4 font-medium text-white">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 border border-indigo-400/25 text-indigo-300"
                            aria-hidden="true"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                              />
                            </svg>
                          </span>
                          <span className="truncate max-w-[16rem] sm:max-w-xs" title={file.original_filename}>
                            {file.original_filename}
                          </span>
                        </div>
                      </td>
                      {activeTab === "shared" && (
                        <td className="px-5 py-4 text-slate-300">
                          {file.shared_by_username || file.owner_username}
                        </td>
                      )}
                      <td className="px-5 py-4 whitespace-nowrap text-slate-300">
                        {formatBytes(file.size_bytes)}
                      </td>
                      <td className="px-5 py-4" title={file.plaintext_sha256}>
                        <span className="badge border-white/12 bg-white/5 font-mono text-[11px] font-medium normal-case tracking-normal text-slate-300">
                          {file.plaintext_sha256.slice(0, 14)}…
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-400">
                        {formatDate(activeTab === "owned" ? file.created_at : file.shared_at)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDownload(file)}
                            className="btn btn-sm btn-success"
                          >
                            {isBusy ? (
                              <>
                                <span
                                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-emerald-300/30 border-t-emerald-200"
                                  aria-hidden="true"
                                />
                                <span>Working</span>
                              </>
                            ) : (
                              "Download"
                            )}
                          </button>
                          {activeTab === "owned" && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setShareTarget(file)}
                                className="btn btn-sm btn-info"
                              >
                                Share
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDelete(file)}
                                className="btn btn-sm btn-danger"
                              >
                                Delete
                              </button>
                            </>
                          )}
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

      {shareTarget && (
        <ShareModal
          file={shareTarget}
          onClose={() => setShareTarget(null)}
          onSessionExpired={onSessionExpired}
        />
      )}
    </main>
  );
}
