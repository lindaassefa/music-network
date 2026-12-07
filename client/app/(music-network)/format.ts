export function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

export function formatDate(value?: string | Date | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDuration(ms?: number) {
  if (!ms) return "";
  const total = Math.round(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function roleLabel(role?: string) {
  if (role === "ARTIST") return "Artist";
  if (role === "PRODUCER") return "Producer";
  if (role === "INDUSTRY") return "Industry professional";
  return "";
}

export function displayName(user: {
  stageName?: string;
  firstName?: string;
  lastName?: string;
  username: string;
}) {
  if (user.stageName) return user.stageName;
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
  return name || user.username;
}

export function splitList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
