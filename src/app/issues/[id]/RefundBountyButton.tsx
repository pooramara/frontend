"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";
import { apiPost, ApiRequestError } from "@/lib/api";
import { formatCurrency, generateIdempotencyKey } from "@/lib/utils";
import type { Bounty } from "@/types";

export function RefundBountyButton({
  bounty,
  onDone,
}: {
  bounty: Bounty;
  onDone?: (notice: string) => void;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refundKey, setRefundKey] = useState(() => generateIdempotencyKey());

  async function handleRefund() {
    const confirmed = window.confirm(
      `Are you sure you want to refund this bounty? This will return ${formatCurrency(bounty.reward, bounty.asset)} to the sponsor and cannot be undone.`,
    );
    if (!confirmed) return;

    setError(null);
    setNotice(null);
    setPending(true);
    try {
      await apiPost(`/bounties/${bounty.id}/refund`, {
        idempotencyKey: refundKey,
      });
      const msg = "Escrowed funds were refunded to the sponsor.";
      setNotice(msg);
      toast("success", msg);
      setRefundKey(generateIdempotencyKey());
      onDone?.(msg);
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof ApiRequestError ? err.message : "Something went wrong.";
      setError(msg);
      toast("error", msg);
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <Button
        size="lg"
        variant="outline"
        onClick={handleRefund}
        loading={pending}
      >
        {bounty.status === "expired"
          ? "Refund sponsor (deadline passed)"
          : "Refund sponsor"}
      </Button>
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-sm text-emerald-600 dark:text-emerald-400"
        >
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
