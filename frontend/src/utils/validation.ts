import { z } from "zod";
import { getTodayISO } from "./pricing";

export const bookingSchema = z
  .object({
    vehicle: z.coerce.number().int().positive("Please select a vehicle."),
    customer_name: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(120, "Name is too long."),
    mobile_number: z
      .string()
      .trim()
      .refine((v) => {
        const digits = v.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 13;
      }, "Enter a valid 10-digit mobile number."),
    email: z.string().trim().email("Enter a valid email address."),
    pickup_location: z
      .string()
      .trim()
      .min(3, "Enter a pickup location.")
      .max(200),
    dropoff_location: z
      .string()
      .trim()
      .min(3, "Enter a drop-off location.")
      .max(200),
    pickup_date: z.string().min(1, "Select a pickup date."),
    pickup_time: z.string().min(1, "Select a pickup time."),
    return_date: z.string().min(1, "Select a return date."),
    return_time: z.string().min(1, "Select a return time."),
    additional_requirements: z.string().max(600).optional().default(""),
  })
  .superRefine((data, ctx) => {
    const today = getTodayISO();
    if (data.pickup_date < today) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pickup_date"],
        message: "Pickup date cannot be in the past.",
      });
    }
    if (data.return_date < data.pickup_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["return_date"],
        message: "Return date cannot be earlier than pickup date.",
      });
    } else if (data.pickup_date && data.return_date) {
      const p = new Date(`${data.pickup_date}T${data.pickup_time}:00`);
      const r = new Date(`${data.return_date}T${data.return_time}:00`);
      if (r.getTime() <= p.getTime()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["return_time"],
          message: "Return date & time must be after pickup.",
        });
      }
    }
  });

export type BookingFormValues = z.infer<typeof bookingSchema>;

export const contactSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your name.").max(120),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a valid phone number."),
  email: z.string().trim().email("Enter a valid email.").or(z.literal("")).optional(),
  subject: z.string().trim().max(160).optional(),
  message: z.string().trim().min(8, "Please write a brief message.").max(1000),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
