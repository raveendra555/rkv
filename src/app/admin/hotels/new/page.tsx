"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { SafeUser } from "@/types";

const schema = z.object({
  name: z.string().min(3),
  description: z.string().min(20),
  address: z.string().min(5),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().min(2),
  zipCode: z.string().min(3),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
  checkInTime: z.string().default("14:00"),
  checkOutTime: z.string().default("12:00"),
});
type FormData = z.infer<typeof schema>;

// This component is used client-side but needs user
// In a real app, we'd fetch user or pass via context
export default function NewHotelPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { checkInTime: "14:00", checkOutTime: "12:00" },
  });

  async function onSubmit(data: FormData) {
    setServerError("");
    try {
      const res = await fetch("/api/hotels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) { setServerError(json.message || "Failed to create hotel"); return; }
      router.push("/admin/hotels");
      router.refresh();
    } catch {
      setServerError("Network error. Please try again.");
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mx-auto max-w-2xl">
          <Link href="/admin/hotels" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
            <ArrowLeft className="h-4 w-4" /> Back to Hotels
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">Add New Hotel</h1>
          <p className="text-gray-500 mb-8">Your listing will be reviewed before going live.</p>

          {serverError && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="rounded-2xl bg-white border border-gray-100 shadow-card p-6 space-y-4">
              <h2 className="font-semibold text-gray-900">Basic Information</h2>
              <Input label="Hotel Name" placeholder="Grand Luxury Hotel" error={errors.name?.message} {...register("name")} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:border-luxury-red-700 focus:ring-luxury-red-200 min-h-[120px]"
                  placeholder="Describe your hotel, its atmosphere, and unique features..."
                  {...register("description")}
                />
                {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-gray-100 shadow-card p-6 space-y-4">
              <h2 className="font-semibold text-gray-900">Location</h2>
              <Input label="Street Address" placeholder="123 Main Street" error={errors.address?.message} {...register("address")} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="City" placeholder="Paris" error={errors.city?.message} {...register("city")} />
                <Input label="State / Region" placeholder="Île-de-France" error={errors.state?.message} {...register("state")} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Country" placeholder="France" error={errors.country?.message} {...register("country")} />
                <Input label="ZIP / Postal Code" placeholder="75001" error={errors.zipCode?.message} {...register("zipCode")} />
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-gray-100 shadow-card p-6 space-y-4">
              <h2 className="font-semibold text-gray-900">Contact & Policies</h2>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Phone" type="tel" placeholder="+1 234 567 8900" {...register("phone")} />
                <Input label="Email" type="email" placeholder="hotel@example.com" {...register("email")} />
              </div>
              <Input label="Website" type="url" placeholder="https://yourhotel.com" {...register("website")} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Check-in Time" type="time" {...register("checkInTime")} />
                <Input label="Check-out Time" type="time" {...register("checkOutTime")} />
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
              Submit for Review
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
