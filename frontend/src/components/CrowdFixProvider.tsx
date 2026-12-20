"use client";

import { AptosWalletAdapterProvider, useWallet } from "@aptos-labs/wallet-adapter-react";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { API_KEY, createChainStore, MODULE_ADDRESS, NETWORK } from "@/lib/chainStore";
import { createDemoStore, DEMO_ADDRESS } from "@/lib/demoStore";
import type { Store } from "@/lib/types";

type CrowdFix = { store: Store; address: string | null; isDemo: boolean };

const Context = createContext<CrowdFix | null>(null);

export function useCrowdFix() {
    const value = useContext(Context);
    if (!value) throw new Error("useCrowdFix needs CrowdFixProvider");
    return value;
}

function ChainProvider({ children }: { children: ReactNode }) {
    const { account, signAndSubmitTransaction } = useWallet();
    const address = account?.address.toString() ?? null;
    const store = useMemo(() => createChainStore(signAndSubmitTransaction), [signAndSubmitTransaction]);
    const value = useMemo(() => ({ store, address, isDemo: false }), [store, address]);
    return <Context.Provider value={value}>{children}</Context.Provider>;
}

const demo: CrowdFix = {
    store: createDemoStore({
        getItem: (key) => localStorage.getItem(key),
        setItem: (key, value) => localStorage.setItem(key, value),
    }),
    address: DEMO_ADDRESS,
    isDemo: true,
};

export function CrowdFixProvider({ children }: { children: ReactNode }) {
    if (!MODULE_ADDRESS) return <Context.Provider value={demo}>{children}</Context.Provider>;
    return (
        <AptosWalletAdapterProvider
            autoConnect
            dappConfig={{ network: NETWORK, aptosApiKeys: API_KEY ? { [NETWORK]: API_KEY } : undefined }}
        >
            <ChainProvider>{children}</ChainProvider>
        </AptosWalletAdapterProvider>
    );
}

/** Loads data and exposes the error, so a failed request never looks like an empty list. */
export function useLoad<T>(load: () => Promise<T>) {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState("");
    const reload = useCallback(async () => {
        try {
            setData(await load());
            setError("");
        } catch (e) {
            setError((e as Error).message);
        }
    }, [load]);
    useEffect(() => {
        reload();
    }, [reload]);
    return { data, error, reload };
}
