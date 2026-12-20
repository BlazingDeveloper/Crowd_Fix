"use client";

import { useCallback } from "react";
import { useCrowdFix, useLoad } from "@/components/CrowdFixProvider";
import { Message, PageTitle } from "@/components/IssueCard";
import { POINTS_PER_FIX } from "@/lib/types";

export default function ProfilePage() {
    const { store, address } = useCrowdFix();
    const load = useCallback(async () => (address ? store.getProfile(address) : null), [store, address]);
    const { data: profile, error } = useLoad(load);

    return (
        <>
            <PageTitle title="Your reports">You earn {POINTS_PER_FIX} points each time an issue you reported gets resolved.</PageTitle>
            {!address ? (
                <Message>Connect your wallet to see your profile.</Message>
            ) : error ? (
                <Message isError>{error}</Message>
            ) : !profile ? (
                <Message>Loading your profile…</Message>
            ) : (
                <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {[
                        ["Reported", profile.total],
                        ["Resolved", profile.resolved],
                        ["Points", profile.points],
                        ["Day streak", profile.streak],
                    ].map(([label, value]) => (
                        <div key={label} className="flex flex-col-reverse rounded-2xl border border-slate-200 bg-white p-6">
                            <dt className="mt-1 text-sm text-slate-600">{label}</dt>
                            <dd className="text-3xl font-bold text-slate-900">{value}</dd>
                        </div>
                    ))}
                </dl>
            )}
        </>
    );
}
