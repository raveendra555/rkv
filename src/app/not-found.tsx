import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Hotel } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-luxury-red-50 mx-auto mb-6">
          <Hotel className="h-10 w-10 text-luxury-red-700" />
        </div>
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">Page not found</h2>
        <p className="text-gray-500 mb-8 max-w-md">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
          <Link href="/hotels">
            <Button variant="outline">Browse Hotels</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
