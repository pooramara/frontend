"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { useWalletAction } from "@/hooks/useWalletAction";

/**
 * Wallet-gated action button: connect/check wallet → run action → surface
 * success or error. Wraps the pattern previously duplicated across fund,
 * refund, and deposit actions.
 */
export function WalletActionButton({
  onAction,
  connectError,
  onSuccess,
  children,
  pendingLabel = "Submitting...",
  size = "lg",
  variant = "primary",
  className,
}: {
  onAction: (walletAddress: string) => Promise<void>;
  connectError: string;
  onSuccess?: (notice: string) => void;
  successNotice?: string;
  children: ReactNode;
  pendingLabel?: string;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "ghost" | "outline";
  className?: string;
}) {
  const { runWithWallet, connecting } = useWalletAction();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleClick() {
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      const result = await runWithWallet(async (walletAddress) => {
        await onAction(walletAddress);
      }, connectError);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const msg = "Action completed.";
      setNotice(msg);
      onSuccess?.(msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setError(msg);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={className}>
      <Button
        size={size}
        variant={variant}
        onClick={handleClick}
        loading={pending || connecting}
      >
        {pending || connecting ? pendingLabel : children}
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
