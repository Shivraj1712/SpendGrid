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
import { formatCategoryLabel, formatDate, formatINR, getCategoryMeta } from "../utils/formatters";

export default function Profile() {
  const { user, profile, updateProfileDetails, changePassword } = useAuth();
  const { toast } = useToast();

  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const totalAmount = Number(profile?.total_stats?.total_amount ?? 0);
  const totalCount = Number(profile?.total_stats?.no_of_expenses ?? 0);
  const averageAmount = totalCount > 0 ? Math.round(totalAmount / totalCount) : 0;

  const sortedCategories = useMemo(() => {
    const stats = profile?.category_stats || [];
    return [...stats]
      .map((item) => ({
        category: String(item.category || "others").toLowerCase(),
        amount: Number(item.total_amount ?? item.amount ?? 0),
        count: item.count !== undefined && item.count !== null ? Number(item.count) : null,
      }))
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [profile]);

  const topCategory = sortedCategories[0] || null;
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
      <main className="sg-page-enter mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#292524]">
            Profile &amp; Analytics
          </h1>
          <p className="mt-1 text-xs text-[#6B625B] sm:text-sm">
            Review your lifetime spending breakdown and manage your SpendGrid account.
          </p>
        </div>

        <section className="sg-card p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[#722F37] text-lg font-bold text-white">
                {initial}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-[#292524]">
                  {user?.name || "—"}
                </h2>
                <p className="truncate text-sm text-[#57534E]">{user?.email || "—"}</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#6B625B]">
                  <Calendar className="h-3.5 w-3.5 text-[#8C8177]" strokeWidth={1.75} />
                  <span>Member since {formatDate(user?.created_at)}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setDetailsModalOpen(true)}
                className="sg-btn-primary text-xs"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Edit Details</span>
              </button>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(true)}
                className="sg-btn-secondary text-xs"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#722F37]" strokeWidth={1.75} />
                <span>Change Password</span>
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B625B]">Total Spend</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
                <Wallet className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-[#292524]">
              {formatINR(totalAmount)}
            </p>
            <p className="mt-1 text-xs text-[#6B625B]">Lifetime tracked total</p>
          </div>

          <div className="sg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B625B]">Total Expenses</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
                <Layers className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-[#292524]">
              {totalCount.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs text-[#6B625B]">Recorded entries</p>
          </div>

          <div className="sg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B625B]">Average Expense</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
                <Calculator className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-[#292524]">
              {formatINR(averageAmount)}
            </p>
            <p className="mt-1 text-xs text-[#6B625B]">Per recorded entry</p>
          </div>

          <div className="sg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B625B]">Top Category</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
                <TrendingUp className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-[#292524]">
              {topCategory ? formatCategoryLabel(topCategory.category) : "—"}
            </p>
            <p className="mt-1 text-xs text-[#6B625B]">
              {topCategory ? `${formatINR(topCategory.amount)} spent` : "No expenses yet"}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CategoryChart
              categoryStats={profile?.category_stats || []}
              totalAmount={totalAmount}
            />
          </div>

          <div className="sg-card overflow-hidden lg:col-span-5">
            <div className="border-b border-[#E8DCC6] px-5 py-4">
              <h2 className="text-sm font-semibold text-[#292524]">Category Ledger Summary</h2>
              <p className="mt-0.5 text-xs text-[#6B625B]">
                Share of total spending per category
              </p>
            </div>

            {sortedCategories.length === 0 ? (
              <div className="px-5 py-12 text-center text-xs text-[#6B625B]">
                No category totals available yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8DCC6] bg-[#FAF7F1] text-[11px] font-semibold uppercase tracking-wider text-[#6B625B]">
                      <th className="px-5 py-2.5">Category</th>
                      <th className="px-4 py-2.5 text-right">Share</th>
                      <th className="px-5 py-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8DCC6]/80">
                    {sortedCategories.map((item) => {
                      const meta = getCategoryMeta(item.category);
                      const pct =
                        totalAmount > 0 ? Math.round((item.amount / totalAmount) * 100) : 0;

                      return (
                        <tr key={item.category} className="hover:bg-[#FAF7F1]/70">
                          <td className="px-5 py-3">
                            <span className="inline-flex items-center gap-2 font-medium text-[#292524]">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: meta.color }}
                              />
                              {meta.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums text-[#6B625B]">
                            {pct}%
                          </td>
                          <td className="px-5 py-3 text-right font-semibold tabular-nums text-[#292524]">
                            {formatINR(item.amount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section className="sg-card p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#292524]">Account Security</h2>
                <p className="text-xs text-[#6B625B]">
                  Maintain strong account protection by updating your password periodically.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="sg-btn-secondary text-xs"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#722F37]" strokeWidth={1.75} />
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
