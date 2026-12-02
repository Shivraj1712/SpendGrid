import { useMemo, useState } from "react";
import {
  Calculator,
  Calendar,
  KeyRound,
  Layers,
  Pencil,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import CategoryChart from "../components/CategoryChart";
import ChangePasswordModal from "../components/ChangePasswordModal";
import EditProfileModal from "../components/EditProfileModal";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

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
  const { user, profile, updateProfileDetails, changePassword } = useAuth();
  const { toast } = useToast();

  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const totalAmount = Number(profile?.total_stats?.total_amount ?? 0);
  const totalCount = Number(profile?.total_stats?.no_of_expenses ?? 0);
  const averageAmount = totalCount > 0 ? Math.round(totalAmount / totalCount) : 0;

  const topCategory = useMemo(() => {
    const stats = profile?.category_stats || [];
    if (stats.length === 0) return null;
    return [...stats].sort(
      (a, b) => Number(b.total_amount ?? b.amount ?? 0) - Number(a.total_amount ?? a.amount ?? 0)
    )[0];
  }, [profile]);

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  function handleDetailsClose(message) {
    setDetailsModalOpen(false);
    if (typeof message === "string" && message) {
      toast.success(message);
    }
  }

  function handlePasswordClose(message) {
    setPasswordModalOpen(false);
    if (typeof message === "string" && message) {
      toast.success(message);
    }
  }

  return (
    <>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Profile &amp; Insights</h1>
            <p className="mt-0.5 text-sm text-slate-400">
              Your lifetime spending summary, category breakdown, and account settings.
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-xl font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                {initial}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-white">
                  {user?.name || "—"}
                </h2>
                <p className="truncate text-sm text-slate-400">{user?.email || "—"}</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Member since {formatTimestamp(user?.created_at)}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setDetailsModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Details</span>
              </button>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:border-slate-600 hover:bg-slate-800"
              >
                <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
                <span>Change Password</span>
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Spend</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                <Wallet className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-white">
              {totalAmount.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">Lifetime tracked total</p>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Expenses</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                <Layers className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-white">
              {totalCount.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">Recorded entries</p>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Average Expense</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
                <Calculator className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-white">
              {averageAmount.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">Per recorded entry</p>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Top Category</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold capitalize text-white">
              {topCategory ? topCategory.category : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {topCategory
                ? `${Number(topCategory.total_amount ?? topCategory.amount ?? 0).toLocaleString()} spent`
                : "No expenses yet"}
            </p>
          </div>
        </section>

        <section>
          <CategoryChart
            categoryStats={profile?.category_stats || []}
            totalAmount={totalAmount}
          />
        </section>

        <section className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-emerald-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Account Security</h2>
                <p className="text-xs text-slate-400">
                  Keep your account protected by updating your password regularly.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:border-slate-600 hover:bg-slate-800"
            >
              <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
              <span>Update Password</span>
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
