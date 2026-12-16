"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useWalletAction } from "@/hooks/useWalletAction";
import { apiPost, ApiRequestError } from "@/lib/api";
import { generateIdempotencyKey } from "@/lib/utils";
import type { Bounty } from "@/types";

export function FundBountyButton({
  bounty,
  onDone,
}: {
  bounty: Bounty;
  onDone?: (notice: string) => void;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { runWithWallet, connecting } = useWalletAction();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fundKey, setFundKey] = useState(() => generateIdempotencyKey());

  async function handleFund() {
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      const result = await runWithWallet(async (walletAddress) => {
        await apiPost(`/bounties/${bounty.id}/fund`, {
          funderAddress: walletAddress,
          idempotencyKey: fundKey,
        });
      }, "Connect a Stellar wallet to continue.");
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const msg = "Escrow funded on-chain. This bounty is now open for claims.";
      setNotice(msg);
      toast("success", msg);
      setFundKey(generateIdempotencyKey());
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
      <Button size="lg" onClick={handleFund} loading={pending || connecting}>
        {pending || connecting ? "Submitting..." : "Fund this bounty"}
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
