import { useState } from "react";
import { PieChart } from "lucide-react";
import { formatINR, getCategoryMeta } from "../utils/formatters";

export default function CategoryChart({
  categoryStats = [],
  totalAmount = 0,
  compact = false,
}) {
  const [hoveredCategory, setHoveredCategory] = useState(null);

  const items = categoryStats
    .map((stat) => {
      const key = String(stat.category || "others").toLowerCase();
      const amount = Number(stat.total_amount ?? stat.amount ?? 0);
      const meta = getCategoryMeta(key);
      return {
        category: key,
        label: meta.label,
        amount,
        count: stat.count !== undefined && stat.count !== null ? Number(stat.count) : null,
        color: meta.color,
      };
    })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const computedTotal =
    totalAmount > 0 ? totalAmount : items.reduce((sum, item) => sum + item.amount, 0);

  if (items.length === 0 || computedTotal <= 0) {
    return (
      <div className="sg-card flex h-full flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#292524]">Spending by Category</h2>
            <p className="mt-0.5 text-xs text-[#6B625B]">
              Distribution appears once expenses are recorded.
            </p>
          </div>
          <PieChart className="h-4 w-4 text-[#B7A89A]" strokeWidth={1.75} />
        </div>
        <div className="mt-5 flex min-h-40 flex-1 items-center justify-center rounded-md border border-dashed border-[#E8DCC6] bg-[#FAF7F1] text-xs text-[#6B625B]">
          No category spending recorded yet
        </div>
      </div>
    );
  }

  const activeItem = items.find((item) => item.category === hoveredCategory) || null;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="sg-card flex h-full flex-col p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[#292524]">Spending by Category</h2>
          <p className="mt-0.5 text-xs text-[#6B625B]">
            {items.length} {items.length === 1 ? "active category" : "active categories"}
          </p>
        </div>
        <PieChart className="h-4 w-4 shrink-0 text-[#722F37]" strokeWidth={1.75} />
      </div>

      <div
        className={`flex flex-col items-center gap-6 ${
          compact ? "" : "md:flex-row md:gap-8"
        }`}
      >
        <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 150 150"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label="Category spending distribution chart"
          >
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="transparent"
              stroke="#FAF7F1"
              strokeWidth="16"
            />
            {items.map((item) => {
              const fraction = item.amount / computedTotal;
              const dashLength = fraction * circumference;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += dashLength;
              const isDimmed = hoveredCategory && hoveredCategory !== item.category;

              return (
                <circle
                  key={item.category}
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth={hoveredCategory === item.category ? "19" : "16"}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  opacity={isDimmed ? 0.35 : 1}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setHoveredCategory(item.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B625B]">
              {activeItem ? activeItem.label : "Total"}
            </span>
            <span className="mt-0.5 text-sm font-bold tabular-nums text-[#292524]">
              {formatINR(activeItem ? activeItem.amount : computedTotal)}
            </span>
            {activeItem && (
              <span className="text-[10px] font-medium text-[#722F37]">
                {Math.round((activeItem.amount / computedTotal) * 100)}%
              </span>
            )}
          </div>
        </div>

        <div className="w-full flex-1 space-y-3">
          {items.map((item) => {
            const pct = Math.round((item.amount / computedTotal) * 100);
            const isHovered = hoveredCategory === item.category;

            return (
              <div
                key={item.category}
                onMouseEnter={() => setHoveredCategory(item.category)}
                onMouseLeave={() => setHoveredCategory(null)}
                className={`space-y-1.5 rounded-md px-2 py-1 transition-colors ${
                  isHovered ? "bg-[#FAF7F1]" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-[#292524]">{item.label}</span>
                    {item.count !== null && (
                      <span className="rounded border border-[#E8DCC6] bg-[#FAF7F1] px-1.5 py-0.5 text-[10px] text-[#6B625B]">
                        {item.count}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
                    <span className="font-semibold text-[#292524]">
                      {formatINR(item.amount)}
                    </span>
                    <span className="w-8 text-right text-[#6B625B]">{pct}%</span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFE7D6]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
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
