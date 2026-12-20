"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCrowdFix } from "./CrowdFixProvider";
import { WalletConnect } from "./WalletConnect";

const LINKS = [
    ["/", "Reports"],
    ["/report", "Report an issue"],
    ["/profile", "Profile"],
    ["/admin", "Review"],
];

export function Navbar() {
    const { isDemo } = useCrowdFix();
    const path = usePathname();
    return (
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
            {isDemo && (
                <p className="bg-indigo-50 px-4 py-2 text-center text-sm text-indigo-900">
                    Demo mode: sample data, saved only in this browser. Nothing is written to a blockchain.
                </p>
            )}
            <div className="container mx-auto flex flex-wrap items-center gap-x-8 gap-y-2 px-4 py-4">
                <Link href="/" className="text-xl font-extrabold tracking-tight text-primary">CrowdFix</Link>
                <nav className="order-last flex w-full flex-wrap gap-x-6 gap-y-1 text-sm font-medium sm:order-none sm:w-auto">
                    {LINKS.map(([href, label]) => (
                        <Link
                            key={href}
                            href={href}
                            aria-current={path === href ? "page" : undefined}
                            className={path === href ? "text-primary" : "text-slate-600 hover:text-slate-900"}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
                {!isDemo && <div className="ml-auto"><WalletConnect /></div>}
            </div>
        </header>
    );
}
