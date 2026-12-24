export type VehicleCategory = "Hatchback" | "Sedan" | "SUV" | "Family Car";
export type BodyType3D = "hatchback" | "sedan" | "suv" | "mpv";
export type AvailabilityStatus = "available" | "booked" | "maintenance";
export type BookingStatus = "pending" | "confirmed" | "rejected" | "completed" | "cancelled";

export interface Vehicle {
  id: number;
  name: string;
  slug: string;
  brand: string;
  category: VehicleCategory;
  body_type_3d: BodyType3D;
  daily_price: string;
  is_sample_price: boolean;
  transmission: "Manual" | "Automatic";
  fuel_type: "Petrol" | "Diesel" | "CNG" | "Hybrid" | "Electric";
  seating_capacity: number;
  air_conditioning: string;
  luggage_capacity: string;
  mileage_info: string;
  engine_info: string;
  color_name: string;
  color_hex: string;
  image_url: string;
  gallery_urls: string[];
  model_3d_url: string;
  features: string[];
  description: string;
  availability_status: AvailabilityStatus;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: number;
  reference_code: string;
  vehicle: number;
  vehicle_name: string;
  vehicle_category: string;
  vehicle_image_url: string;
  customer_name: string;
  mobile_number: string;
  email: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  return_date: string;
  return_time: string;
  additional_requirements: string;
  estimated_days: number;
  daily_rate_snapshot: string;
  estimated_amount: string;
  is_sample_estimate: boolean;
  status: BookingStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface BookingCreatePayload {
  vehicle: number;
  customer_name: string;
  mobile_number: string;
  email: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  return_date: string;
  return_time: string;
  additional_requirements?: string;
}

export interface BookingLookupResult {
  reference_code: string;
  vehicle_name: string;
  pickup_date: string;
  pickup_time: string;
  return_date: string;
  return_time: string;
  estimated_days: number;
  estimated_amount: string;
  is_sample_estimate: boolean;
  status: BookingStatus;
  created_at: string;
}

export interface PromoBanner {
  id: number;
  title: string;
  subtitle: string;
  badge_text: string;
  cta_text: string;
  cta_link: string;
  accent: "electric" | "red" | "yellow";
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  updated_at: string;
}

export interface CustomerReview {
  id: number;
  customer_name: string;
  vehicle: number | null;
  vehicle_name: string;
  rating: number;
  comment: string;
  trip_label: string;
  is_verified: boolean;
  is_published: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  full_name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  is_staff: boolean;
}

export interface AdminStats {
  total_vehicles: number;
  available_vehicles: number;
  total_bookings: number;
  pending_bookings: number;
  confirmed_bookings: number;
  completed_bookings: number;
  unread_messages: number;
  active_banners: number;
  published_reviews: number;
}
