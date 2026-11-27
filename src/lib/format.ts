export const DIVISIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
] as const;

export function formatBDT(amount?: number): string {
  if (amount === undefined || amount === null || Number.isNaN(amount)) return "৳0";
  return `৳${Math.round(amount).toLocaleString("en-BD")}`;
}

/** 01XXXXXXXXX -> +880 1XXX-XXXXXX */
export function formatBDPhone(phone?: string): string {
  if (!phone) return "—";
  const digits = phone.replace(/\D/g, "");
  let local = digits;
  if (local.startsWith("880")) local = local.slice(3);
  if (local.startsWith("0")) local = local.slice(1);
  if (/^1\d{9}$/.test(local)) {
    return `+880 ${local.slice(0, 4)}-${local.slice(4)}`;
  }
  return phone;
}

export function timeAgo(date: string | Date): string {
  const d = new Date(date).getTime();
  const diff = Date.now() - d;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
