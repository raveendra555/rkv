"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";

export function ReviewActionsClient({ reviewId }: { reviewId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleAction(action: "approve" | "reject") {
    setLoading(action);
    try {
      await fetch(`/api/reviews/${reviewId}/${action}`, { method: "POST" });
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex gap-2 shrink-0">
      <Button
        size="sm"
        variant="outline"
        onClick={() => handleAction("approve")}
        loading={loading === "approve"}
        className="border-green-300 text-green-700 hover:bg-green-50"
      >
        <Check className="h-4 w-4" /> Approve
      </Button>
      <Button
        size="sm"
        variant="danger"
        onClick={() => handleAction("reject")}
        loading={loading === "reject"}
      >
        <X className="h-4 w-4" /> Reject
      </Button>
    </div>
  );
}
