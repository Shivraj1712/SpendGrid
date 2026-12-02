import { useState } from "react";
import { KeyRound, Pencil, ShieldCheck, User as UserIcon } from "lucide-react";
import ChangePasswordModal from "../components/ChangePasswordModal";
import EditProfileModal from "../components/EditProfileModal";
import { useAuth } from "../context/AuthContext";

function formatTimestamp(ts) {
  if (!ts) return "—";
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Profile() {
  const { user, updateProfileDetails, changePassword } = useAuth();

  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  function handleDetailsClose(message) {
    setDetailsModalOpen(false);
    if (typeof message === "string" && message) {
      setStatusMessage(message);
    }
  }

  function handlePasswordClose(message) {
    setPasswordModalOpen(false);
    if (typeof message === "string" && message) {
      setStatusMessage(message);
    }
  }

  return (
    <>
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Profile &amp; Account</h1>
          <p className="text-sm text-slate-400">
            View your account info and use the actions below to update your details or password.
          </p>
        </div>

        {statusMessage && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage("")}
              className="font-medium text-emerald-200 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <UserIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Account Details</h2>
                <p className="text-xs text-slate-400">Your identity on SpendGrid</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStatusMessage("");
                setDetailsModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Details</span>
            </button>
          </div>

          <dl className="mt-6 grid gap-4 border-t border-slate-800 pt-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-slate-400">Name</dt>
              <dd className="mt-1 text-sm font-semibold text-white">{user?.name || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400">Email</dt>
              <dd className="mt-1 truncate text-sm font-semibold text-white">
                {user?.email || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400">Member Since</dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                {formatTimestamp(user?.created_at)}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-emerald-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Security &amp; Password</h2>
                <p className="text-xs text-slate-400">
                  Update your account password whenever needed.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStatusMessage("");
                setPasswordModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:border-slate-600 hover:bg-slate-800"
            >
              <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
              <span>Change Password</span>
            </button>
          </div>
        </section>
      </main>

      <EditProfileModal
        isOpen={detailsModalOpen}
        initialName={user?.name || ""}
        initialEmail={user?.email || ""}
        onClose={handleDetailsClose}
        onSubmit={updateProfileDetails}
      />

      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={handlePasswordClose}
        onSubmit={changePassword}
      />
    </>
  );
}
