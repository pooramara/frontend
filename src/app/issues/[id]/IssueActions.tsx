"use client";

import { useAuth } from "@/context/AuthContext";
import type { Bounty } from "@/types";
import { FundBountyButton } from "./FundBountyButton";
import { ClaimBountySection } from "./ClaimBountySection";
import { RefundBountyButton } from "./RefundBountyButton";

/**
 * Composes fund / claim / refund for a bounty. Each action lives in its own
 * component; this file only decides which ones render for the viewer.
 */
export function IssueActions({ bounty }: { bounty: Bounty }) {
  const { user } = useAuth();

  // Fail closed: signed out, or no sponsorId to compare against.
  const isSponsor = !!user && !!bounty.sponsorId && user.id === bounty.sponsorId;

  return (
    <div className="mt-10">
      <div className="flex flex-wrap gap-3">
        {bounty.status === "open" && isSponsor && <FundBountyButton bounty={bounty} />}
        {bounty.status === "open" && !isSponsor && (
          <button
            type="button"
            disabled
            className="inline-flex items-center justify-center gap-2 rounded-full font-medium px-6 py-3 text-base bg-white border border-slate-200 text-slate-800 shadow-sm dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Awaiting sponsor funding
          </button>
        )}
        {bounty.status === "funded" && <ClaimBountySection bounty={bounty} />}
        {isSponsor &&
          (bounty.status === "funded" || bounty.status === "claimed") && (
            <RefundBountyButton bounty={bounty} />
          )}
        {isSponsor && bounty.status === "expired" && (
          <RefundBountyButton bounty={bounty} />
        )}
        {[
          "in_review",
          "merged",
          "release_failed",
          "paid",
          "refunded",
          "expired",
          "unknown",
        ].includes(bounty.status) && (
          <button
            type="button"
            disabled
            className="inline-flex items-center justify-center gap-2 rounded-full font-medium px-6 py-3 text-base bg-white border border-slate-200 text-slate-800 shadow-sm dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {bounty.status === "paid"
              ? "Payout complete"
              : bounty.status === "in_review"
                ? "Awaiting PR merge"
                : bounty.status === "merged"
                  ? "Payout pending"
                  : bounty.status === "release_failed"
                    ? "Payout failed — contact support"
                    : "No action available"}
          </button>
        )}
        {bounty.status === "expired" && !isSponsor && (
          <button
            type="button"
            disabled
            className="inline-flex items-center justify-center gap-2 rounded-full font-medium px-6 py-3 text-base bg-white border border-slate-200 text-slate-800 shadow-sm dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Deadline passed
          </button>
        )}
      </div>
      <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
        Funding and claiming write to the live mergefi-backend API. Merge
        detection and payout release happen automatically via GitHub webhooks
        once a linked pull request is merged.
      </p>
    </div>
  );
}
