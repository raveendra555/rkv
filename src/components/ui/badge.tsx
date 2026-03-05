import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "outline";

const variantClasses: Record<BadgeVariant, string> = {
  default:  "bg-gray-100 text-gray-800",
  success:  "bg-green-50 text-green-700 border border-green-200",
  warning:  "bg-amber-50 text-amber-700 border border-amber-200",
  danger:   "bg-red-50 text-red-700 border border-red-200",
  info:     "bg-blue-50 text-blue-700 border border-blue-200",
  outline:  "border border-gray-300 text-gray-700",
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

// Booking status badge helper
export function BookingStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    PENDING: "warning",
    CONFIRMED: "success",
    CHECKED_IN: "info",
    CHECKED_OUT: "default",
    CANCELLED: "danger",
    REFUNDED: "outline",
  };
  return <Badge variant={map[status] || "default"}>{status.replace("_", " ")}</Badge>;
}

export function HotelStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    PENDING_APPROVAL: "warning",
    ACTIVE: "success",
    SUSPENDED: "danger",
    INACTIVE: "outline",
  };
  return <Badge variant={map[status] || "default"}>{status.replace("_", " ")}</Badge>;
}
