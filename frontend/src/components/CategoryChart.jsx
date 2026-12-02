const CATEGORY_COLORS = {
  food: "#10b981",
  entertainment: "#8b5cf6",
  utilities: "#06b6d4",
  transport: "#f59e0b",
  shopping: "#ec4899",
  health: "#ef4444",
  others: "#64748b",
};

function formatCategoryLabel(category) {
  const clean = String(category || "others").trim();
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

export default function CategoryChart({ categoryStats = [], totalAmount = 0 }) {
  const items = categoryStats
    .map((stat) => {
      const key = String(stat.category || "others").toLowerCase();
      const amount = Number(stat.total_amount ?? stat.amount ?? 0);
      return {
        category: key,
        label: formatCategoryLabel(stat.category),
        amount,
        count: stat.count !== undefined && stat.count !== null ? Number(stat.count) : null,
        color: CATEGORY_COLORS[key] || CATEGORY_COLORS.others,
      };
    })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const computedTotal =
    totalAmount > 0 ? totalAmount : items.reduce((sum, item) => sum + item.amount, 0);

  if (items.length === 0 || computedTotal <= 0) {
    return (
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-6">
        <h2 className="text-base font-semibold text-white">Spending by Category</h2>
        <p className="mt-1 text-xs text-slate-400">
          Your category breakdown will appear here once you add expenses.
        </p>
        <div className="mt-6 flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-800 text-xs text-slate-500">
          No category spending recorded yet
        </div>
      </div>
    );
  }

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Spending by Category</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Distribution across {items.length}{" "}
            {items.length === 1 ? "active category" : "active categories"}
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-8 md:flex-row">
        <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
          <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="transparent"
              stroke="#1e293b"
              strokeWidth="16"
            />
            {items.map((item) => {
              const fraction = item.amount / computedTotal;
              const dashLength = fraction * circumference;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += dashLength;

              return (
                <circle
                  key={item.category}
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth="16"
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Total
            </span>
            <span className="mt-0.5 text-lg font-bold tabular-nums text-white">
              {computedTotal.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-3.5">
          {items.map((item) => {
            const pct = Math.round((item.amount / computedTotal) * 100);
            return (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium text-slate-200">{item.label}</span>
                    {item.count !== null && (
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                        {item.count}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="font-semibold text-white">
                      {item.amount.toLocaleString()}
                    </span>
                    <span className="w-9 text-right text-slate-400">{pct}%</span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(pct, 2)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
