const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatINR(amount) {
  const numeric = Number(amount ?? 0);
  if (!Number.isFinite(numeric)) {
    return inrFormatter.format(0);
  }
  return inrFormatter.format(numeric);
}

export function formatDate(dateString) {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatCategoryLabel(category) {
  const clean = String(category || "others").trim();
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

export const CATEGORY_META = {
  food: {
    label: "Food",
    color: "#722F37",
    badge: "bg-[#F7EEF0] text-[#722F37] border-[#E3C6CA]",
  },
  entertainment: {
    label: "Entertainment",
    color: "#4B5563",
    badge: "bg-[#F3F4F6] text-[#374151] border-[#D1D5DB]",
  },
  utilities: {
    label: "Utilities",
    color: "#3E5C76",
    badge: "bg-[#EFF4F8] text-[#2D475E] border-[#CBD8E4]",
  },
  transport: {
    label: "Transport",
    color: "#9A6B2F",
    badge: "bg-[#FBF5EC] text-[#7D5420] border-[#EAD6B7]",
  },
  shopping: {
    label: "Shopping",
    color: "#8C4A56",
    badge: "bg-[#F9EFF1] text-[#763843] border-[#E5C9CE]",
  },
  health: {
    label: "Health",
    color: "#3F6B54",
    badge: "bg-[#EEF6F1] text-[#2F5541] border-[#C6DFD0]",
  },
  others: {
    label: "Others",
    color: "#78716C",
    badge: "bg-[#F5F2EC] text-[#57534E] border-[#E8DCC6]",
  },
};

export function getCategoryMeta(category) {
  const key = String(category || "others").toLowerCase().trim();
  return CATEGORY_META[key] || CATEGORY_META.others;
}

