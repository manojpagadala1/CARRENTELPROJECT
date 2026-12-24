import type {
  AdminStats,
  AdminUser,
  Booking,
  BookingCreatePayload,
  BookingLookupResult,
  BookingStatus,
  ContactMessage,
  CustomerReview,
  PromoBanner,
  Vehicle,
} from "../types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");
const TOKEN_KEY = "tn_admin_access_token";
const REFRESH_KEY = "tn_admin_refresh_token";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredTokens(access: string, refresh?: string) {
  localStorage.setItem(TOKEN_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearStoredTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

interface PaginatedResponse<T> {
  count: number;
  results: T[];
}

function unwrapList<T>(data: T[] | PaginatedResponse<T>): T[] {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

export class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  authRequired = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  const token = getStoredToken();
  if (token && (authRequired || headers.has("X-Use-Auth"))) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  headers.delete("X-Use-Auth");

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as unknown as T;
  }

  let data: any = null;
  const contentType = res.headers.get("content-type") || "";
  const text = await res.text();
  if (text) {
    if (contentType.includes("application/json")) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    } else if (!text.trimStart().startsWith("<")) {
      data = { detail: text.slice(0, 220) };
    }
  }

  if (!res.ok) {
    let msg = `Request failed (${res.status}).`;
    if (res.status === 404) {
      msg = "Requested API endpoint or record was not found (404). Verify the TN Self Drives backend is running.";
    } else if (res.status >= 500) {
      msg = "Server error occurred. Please check the backend logs or try again shortly.";
    }
    if (data?.detail) {
      msg = String(data.detail);
    } else if (data && typeof data === "object") {
      const firstKey = Object.keys(data)[0];
      const firstVal = data[firstKey];
      if (Array.isArray(firstVal) && firstVal.length > 0) {
        msg = `${firstKey}: ${firstVal[0]}`;
      } else if (typeof firstVal === "string") {
        msg = `${firstKey}: ${firstVal}`;
      }
    }
    throw new ApiError(msg, res.status, data);
  }

  return data as T;
}

// Public endpoints
export async function fetchVehicles(params?: Record<string, string>): Promise<Vehicle[]> {
  const query = params ? `?${new URLSearchParams(params).toString()}` : "";
  const data = await request<Vehicle[] | PaginatedResponse<Vehicle>>(`/vehicles/${query}`);
  return unwrapList(data);
}

export async function fetchVehicleBySlug(slug: string): Promise<Vehicle> {
  return request<Vehicle>(`/vehicles/${encodeURIComponent(slug)}/`);
}

export async function fetchActiveBanner(): Promise<PromoBanner | null> {
  return request<PromoBanner | null>("/banners/active/");
}

export async function fetchPublishedReviews(): Promise<CustomerReview[]> {
  const data = await request<CustomerReview[] | PaginatedResponse<CustomerReview>>("/reviews/");
  return unwrapList(data);
}

export async function submitBooking(payload: BookingCreatePayload): Promise<Booking> {
  return request<Booking>("/bookings/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function lookupBooking(
  ref: string,
  mobile: string
): Promise<BookingLookupResult> {
  const qs = new URLSearchParams({ ref: ref.trim().toUpperCase(), mobile: mobile.trim() });
  return request<BookingLookupResult>(`/bookings/lookup/?${qs.toString()}`);
}

export async function submitContactMessage(payload: {
  full_name: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
}): Promise<ContactMessage> {
  return request<ContactMessage>("/contact/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Admin Auth
export async function adminLogin(username: string, password: string): Promise<{
  access: string;
  refresh: string;
  user: AdminUser;
}> {
  const res = await request<{ access: string; refresh: string; user: AdminUser }>(
    "/auth/login/",
    {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }
  );
  setStoredTokens(res.access, res.refresh);
  return res;
}

export async function fetchAdminMe(): Promise<AdminUser> {
  return request<AdminUser>("/auth/me/", {}, true);
}

export async function fetchAdminStats(): Promise<AdminStats> {
  return request<AdminStats>("/auth/stats/", {}, true);
}

// Admin Vehicles
export async function fetchAdminVehicles(): Promise<Vehicle[]> {
  const data = await request<Vehicle[] | PaginatedResponse<Vehicle>>(
    "/vehicles/",
    {},
    true
  );
  return unwrapList(data);
}

export async function createVehicle(payload: Partial<Vehicle>): Promise<Vehicle> {
  return request<Vehicle>(
    "/vehicles/",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    true
  );
}

export async function updateVehicle(
  idOrSlug: number | string,
  payload: Partial<Vehicle>
): Promise<Vehicle> {
  return request<Vehicle>(
    `/vehicles/${idOrSlug}/`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
    true
  );
}

export async function deleteVehicle(idOrSlug: number | string): Promise<void> {
  return request<void>(`/vehicles/${idOrSlug}/`, { method: "DELETE" }, true);
}

// Admin Bookings
export async function fetchAdminBookings(): Promise<Booking[]> {
  const data = await request<Booking[] | PaginatedResponse<Booking>>(
    "/bookings/",
    {},
    true
  );
  return unwrapList(data);
}

export async function updateBookingStatus(
  id: number,
  status: BookingStatus,
  admin_notes?: string
): Promise<Booking> {
  return request<Booking>(
    `/bookings/${id}/update_status/`,
    {
      method: "PATCH",
      body: JSON.stringify({ status, admin_notes }),
    },
    true
  );
}

// Admin Banners
export async function fetchAdminBanners(): Promise<PromoBanner[]> {
  const data = await request<PromoBanner[] | PaginatedResponse<PromoBanner>>(
    "/banners/",
    {},
    true
  );
  return unwrapList(data);
}

export async function createBanner(payload: Partial<PromoBanner>): Promise<PromoBanner> {
  return request<PromoBanner>(
    "/banners/",
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}

export async function updateBanner(
  id: number,
  payload: Partial<PromoBanner>
): Promise<PromoBanner> {
  return request<PromoBanner>(
    `/banners/${id}/`,
    { method: "PATCH", body: JSON.stringify(payload) },
    true
  );
}

export async function deleteBanner(id: number): Promise<void> {
  return request<void>(`/banners/${id}/`, { method: "DELETE" }, true);
}

// Admin Reviews
export async function fetchAdminReviews(): Promise<CustomerReview[]> {
  const data = await request<CustomerReview[] | PaginatedResponse<CustomerReview>>(
    "/reviews/",
    {},
    true
  );
  return unwrapList(data);
}

export async function createReview(payload: Partial<CustomerReview>): Promise<CustomerReview> {
  return request<CustomerReview>(
    "/reviews/",
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}

export async function updateReview(
  id: number,
  payload: Partial<CustomerReview>
): Promise<CustomerReview> {
  return request<CustomerReview>(
    `/reviews/${id}/`,
    { method: "PATCH", body: JSON.stringify(payload) },
    true
  );
}

export async function deleteReview(id: number): Promise<void> {
  return request<void>(`/reviews/${id}/`, { method: "DELETE" }, true);
}

// Admin Contact Messages
export async function fetchAdminMessages(): Promise<ContactMessage[]> {
  const data = await request<ContactMessage[] | PaginatedResponse<ContactMessage>>(
    "/contact/",
    {},
    true
  );
  return unwrapList(data);
}

export async function markMessageRead(id: number, is_read: boolean): Promise<ContactMessage> {
  return request<ContactMessage>(
    `/contact/${id}/mark_read/`,
    { method: "PATCH", body: JSON.stringify({ is_read }) },
    true
  );
}
