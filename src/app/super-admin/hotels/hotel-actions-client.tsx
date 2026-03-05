"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { HotelStatus } from "@/types";

interface Props {
  hotelId: string;
  status: HotelStatus;
}

export function HotelActionsClient({ hotelId, status }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleAction(action: "approve" | "suspend") {
    setLoading(action);
    try {
      await fetch(`/api/hotels/${hotelId}/${action}`, { method: "POST" });
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      {status === "PENDING_APPROVAL" && (
        <Button
          size="sm"
          onClick={() => handleAction("approve")}
          loading={loading === "approve"}
        >
          Approve
        </Button>
      )}
      {status === "ACTIVE" && (
        <Button
          size="sm"
          variant="danger"
          onClick={() => handleAction("suspend")}
          loading={loading === "suspend"}
        >
          Suspend
        </Button>
      )}
      {status === "SUSPENDED" && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleAction("approve")}
          loading={loading === "approve"}
        >
          Reactivate
        </Button>
      )}
    </div>
  );
}
