import { MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { formatDate, isWebLink, shortAddress } from "@/lib/format";
import type { Issue } from "@/lib/types";

const STATUSES = [
    { label: "Pending", style: "bg-amber-100 text-amber-900" },
    { label: "Resolved", style: "bg-emerald-100 text-emerald-900" },
    { label: "Rejected", style: "bg-slate-200 text-slate-700" },
];

export function IssueCard({ issue, children }: { issue: Issue; children?: ReactNode }) {
    const status = STATUSES[issue.status] ?? { label: "Unknown", style: "bg-slate-200 text-slate-700" };
    return (
        <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900">{issue.category}</h2>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.style}`}>{status.label}</span>
            </div>
            <p className="mt-2 break-words text-slate-700">{issue.description}</p>
            {isWebLink(issue.imageUrl) && (
                <a href={issue.imageUrl} target="_blank" rel="noreferrer" className="mt-2 text-sm font-medium text-primary underline">
                    View photo
                </a>
            )}
            <p className="mt-4 flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="h-4 w-4 flex-shrink-0" aria-hidden /> {issue.location}
            </p>
            <p className="mt-1 text-sm text-slate-600">
                {formatDate(issue.timestamp)} by <span className="font-mono">{shortAddress(issue.reporter)}</span>
            </p>
            {children && <div className="mt-auto pt-5">{children}</div>}
        </article>
    );
}

export const Message = ({ children, isError = false }: { children: ReactNode; isError?: boolean }) => (
    <p
        role={isError ? "alert" : "status"}
        className={`rounded-xl border p-5 ${isError ? "border-red-200 bg-red-50 text-red-800" : "border-slate-200 bg-white text-slate-600"}`}
    >
        {children}
    </p>
);

export const PageTitle = ({ title, children }: { title: string; children: ReactNode }) => (
    <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 max-w-2xl text-slate-600">{children}</p>
    </div>
);
