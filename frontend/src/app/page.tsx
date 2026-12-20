"use client";

import { ThumbsUp } from "lucide-react";
import { useState } from "react";
import { useCrowdFix, useLoad } from "@/components/CrowdFixProvider";
import { IssueCard, Message, PageTitle } from "@/components/IssueCard";
import { STATUS } from "@/lib/types";

export default function ReportsPage() {
    const { store, address } = useCrowdFix();
    const { data: issues, error, reload } = useLoad(store.listIssues);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [voteError, setVoteError] = useState("");

    const vote = async (id: number) => {
        setBusyId(id);
        setVoteError("");
        try {
            await store.vote(id);
            await reload();
        } catch (e) {
            setVoteError((e as Error).message);
        } finally {
            setBusyId(null);
        }
    };

    return (
        <>
            <PageTitle title="Problems in your city, in public">
                Report an issue, support the ones that matter to you, and see whether they get fixed.
            </PageTitle>
            {voteError && <div className="mb-6"><Message isError>{voteError}</Message></div>}
            {error ? (
                <Message isError>{error}</Message>
            ) : !issues ? (
                <Message>Loading reports…</Message>
            ) : issues.length === 0 ? (
                <Message>No reports yet.</Message>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {[...issues].reverse().map((issue) => (
                        <IssueCard key={issue.id} issue={issue}>
                            <button
                                onClick={() => vote(issue.id)}
                                disabled={!address || busyId !== null || issue.status !== STATUS.pending}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                            >
                                <ThumbsUp className="h-4 w-4" aria-hidden />
                                {issue.status === STATUS.pending ? "Support" : "Supported by"} {issue.votes}
                            </button>
                        </IssueCard>
                    ))}
                </div>
            )}
        </>
    );
}
