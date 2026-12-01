export const money = (v) => `₹${Number(v).toLocaleString("en-IN")}`;

export const pretty = (value) => {
  const text = value.toLowerCase().replace("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const formatDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const nightsBetween = (from, to) =>
  Math.round((new Date(to) - new Date(from)) / 86400000);

export const todayString = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split("T")[0];
};

export const displayStatus = (booking, today) => {
  if (booking.status === "CONFIRMED" && booking.checkOutDate <= today) {
    return { label: "Completed", tone: "slate" };
  }
  const tones = { CONFIRMED: "blue", CHECKED_IN: "green", CHECKED_OUT: "slate", CANCELLED: "red" };
  return { label: pretty(booking.status), tone: tones[booking.status] || "slate" };
};