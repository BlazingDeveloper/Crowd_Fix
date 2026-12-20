"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useCrowdFix } from "@/components/CrowdFixProvider";
import { Message, PageTitle } from "@/components/IssueCard";
import { isWebLink } from "@/lib/format";
import { CATEGORIES } from "@/lib/types";

// Leaflet needs the browser, so it can't render on the server.
const LocationPicker = dynamic(() => import("@/components/LocationPicker"), {
    ssr: false,
    loading: () => <div className="h-[320px] rounded-xl bg-slate-100" />,
});

const inputClass = "mt-1 block w-full rounded-lg border border-slate-300 bg-white p-3 font-normal text-slate-900";

export default function ReportPage() {
    const { store, address, isDemo } = useCrowdFix();
    const router = useRouter();
    const [location, setLocation] = useState("");
    const [error, setError] = useState("");
    const [isSending, setIsSending] = useState(false);

    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const field = (name: string) => String(form.get(name) ?? "").trim();
        const imageUrl = field("imageUrl");
        if (!field("description")) return setError("Describe the problem.");
        if (!location) return setError("Choose the location on the map.");
        if (imageUrl && !isWebLink(imageUrl)) return setError("The photo link must start with https://");

        setError("");
        setIsSending(true);
        try {
            await store.report({ category: field("category"), description: field("description"), location, imageUrl });
            router.push("/");
        } catch (err) {
            setError((err as Error).message);
            setIsSending(false);
        }
    };

    return (
        <div className="mx-auto max-w-2xl">
            <PageTitle title="Report an issue">
                {isDemo
                    ? "In the demo, your report stays in this browser."
                    : "Your report, its location and your wallet address are stored on a public blockchain and can't be deleted."}
            </PageTitle>
            <form onSubmit={submit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
                <label className="block text-sm font-semibold text-slate-800">
                    Category
                    <select name="category" className={inputClass}>
                        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                </label>
                <label className="block text-sm font-semibold text-slate-800">
                    What is wrong?
                    <textarea name="description" required maxLength={300} rows={3} className={inputClass} />
                </label>
                <LocationPicker value={location} onChange={setLocation} />
                <label className="block text-sm font-semibold text-slate-800">
                    Photo link (optional)
                    <input name="imageUrl" type="url" maxLength={500} placeholder="https://" className={inputClass} />
                </label>
                {error && <Message isError>{error}</Message>}
                <button
                    disabled={!address || isSending}
                    className="w-full rounded-lg bg-primary px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                    {!address ? "Connect your wallet to submit" : isSending ? "Submitting…" : "Submit report"}
                </button>
            </form>
        </div>
    );
}
