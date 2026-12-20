"use client";

import { useState } from "react";
import { useCrowdFix, useLoad } from "@/components/CrowdFixProvider";
import { IssueCard, Message, PageTitle } from "@/components/IssueCard";
import { sameAddress } from "@/lib/format";
import { POINTS_PER_FIX, STATUS } from "@/lib/types";

export default function ReviewPage() {
    const { store, address } = useCrowdFix();
    const { data: issues, error, reload } = useLoad(store.listIssues);
    const { data: admin } = useLoad(store.getAdmin);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [reviewError, setReviewError] = useState("");

    const isAdmin = Boolean(address && admin && sameAddress(address, admin));
    const pending = issues?.filter((i) => i.status === STATUS.pending).sort((a, b) => b.votes - a.votes);

    const review = async (action: "resolve" | "reject", id: number) => {
        setBusyId(id);
        setReviewError("");
        try {
            await store[action](id);
            await reload();
        } catch (e) {
            setReviewError((e as Error).message);
        } finally {
            setBusyId(null);
        }
    };

    return (
        <>
            <PageTitle title="Review reports">
                Pending reports, most supported first. Resolving one gives its reporter {POINTS_PER_FIX} points.
            </PageTitle>
            <div className="space-y-6">
                {reviewError && <Message isError>{reviewError}</Message>}
                {admin && !isAdmin && <Message>Connect the reviewer account to resolve or reject reports.</Message>}
                {error ? (
                    <Message isError>{error}</Message>
                ) : !pending ? (
                    <Message>Loading reports…</Message>
                ) : pending.length === 0 ? (
                    <Message>Nothing to review.</Message>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                        {pending.map((issue) => (
                            <IssueCard key={issue.id} issue={issue}>
                                <p className="mb-3 text-sm font-medium text-slate-700">Supported by {issue.votes}</p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => review("resolve", issue.id)}
                                        disabled={!isAdmin || busyId !== null}
                                        className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                                    >
                                        Mark as resolved
                                    </button>
                                    <button
                                        onClick={() => review("reject", issue.id)}
                                        disabled={!isAdmin || busyId !== null}
                                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                                    >
                                        Reject
                                    </button>
                                </div>
                            </IssueCard>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
