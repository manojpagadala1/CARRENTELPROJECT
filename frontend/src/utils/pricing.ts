export function formatINR(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (!Number.isFinite(num)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function calculateRentalEstimate(
  dailyPrice: number | string,
  pickupDate: string,
  pickupTime: string,
  returnDate: string,
  returnTime: string
): { valid: boolean; days: number; hours: number; amount: number; error?: string } {
  const rate = typeof dailyPrice === "string" ? parseFloat(dailyPrice) : dailyPrice;
  if (!pickupDate || !pickupTime || !returnDate || !returnTime) {
    return { valid: false, days: 0, hours: 0, amount: 0 };
  }

  const pickup = new Date(`${pickupDate}T${pickupTime}:00`);
  const ret = new Date(`${returnDate}T${returnTime}:00`);

  if (Number.isNaN(pickup.getTime()) || Number.isNaN(ret.getTime())) {
    return { valid: false, days: 0, hours: 0, amount: 0, error: "Invalid date or time." };
  }

  if (returnDate < pickupDate) {
    return {
      valid: false,
      days: 0,
      hours: 0,
      amount: 0,
      error: "Return date cannot be earlier than pickup date.",
    };
  }

  const diffMs = ret.getTime() - pickup.getTime();
  if (diffMs <= 0) {
    return {
      valid: false,
      days: 0,
      hours: 0,
      amount: 0,
      error: "Return date & time must be after pickup date & time.",
    };
  }

  const hours = Math.round(diffMs / (1000 * 60 * 60));
  const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  const amount = Number.isFinite(rate) ? days * rate : 0;
  return { valid: true, days, hours, amount };
}

export function getTodayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function addDaysISO(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
