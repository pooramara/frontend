"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { apiPost, ApiRequestError } from "@/lib/api";
import { ClaimButton } from "@/components/bounty/ClaimButton";
import type { Bounty } from "@/types";

export function ClaimBountySection({
  bounty,
  onDone,
}: {
  bounty: Bounty;
  onDone?: (notice: string) => void;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);

  const handleClaimSuccess = () => {
    const msg = "You've claimed this issue. Open a pull request to get started.";
    toast("success", msg);
    onDone?.(msg);
    router.refresh();
  };

  return (
    <div>
      <ClaimButton
        bountyId={bounty.id}
        fallbackBounty={bounty}
        onClaimSuccess={handleClaimSuccess}
      />
      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
