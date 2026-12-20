"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useState } from "react";
import { shortAddress } from "@/lib/format";

export function WalletConnect() {
    const { account, connected, wallets, connect, disconnect } = useWallet();
    const [isOpen, setIsOpen] = useState(false);
    const [error, setError] = useState("");

    if (connected && account) {
        return (
            <div className="flex items-center gap-3 text-sm">
                <span className="font-mono text-slate-700">{shortAddress(account.address.toString())}</span>
                <button onClick={() => disconnect()} className="font-semibold text-slate-600 hover:text-slate-900">
                    Disconnect
                </button>
            </div>
        );
    }

    const choose = async (name: string) => {
        try {
            await connect(name);
            setIsOpen(false);
        } catch {
            setError("The wallet did not connect. Please try again.");
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
                Connect wallet
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                    {wallets.length === 0 && (
                        <p className="p-3 text-sm text-slate-600">No Aptos wallet found. Install one, such as Petra, then reload.</p>
                    )}
                    {wallets.map((wallet) => (
                        <button
                            key={wallet.name}
                            onClick={() => choose(wallet.name)}
                            className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100"
                        >
                            {wallet.name}
                        </button>
                    ))}
                    {error && <p role="alert" className="p-3 text-sm text-red-700">{error}</p>}
                </div>
            )}
        </div>
    );
}
