import { Aptos, AptosConfig, Network } from "@aptos-labs/ts-sdk";
import type { InputTransactionData } from "@aptos-labs/wallet-adapter-react";
import type { Issue, Store } from "./types";

export const MODULE_ADDRESS = process.env.NEXT_PUBLIC_MODULE_ADDRESS ?? "";
export const API_KEY = process.env.NEXT_PUBLIC_APTOS_API_KEY || undefined;
export const NETWORK =
    ({ mainnet: Network.MAINNET, devnet: Network.DEVNET } as Record<string, Network>)[
        process.env.NEXT_PUBLIC_APTOS_NETWORK ?? ""
    ] ?? Network.TESTNET;

type RawIssue = Record<"id" | "reporter" | "category" | "description" | "location" | "image_url" | "votes" | "timestamp", string> & { status: number };
type Submit = (transaction: InputTransactionData) => Promise<{ hash: string }>;

// Abort codes from move/sources/crowdfix.move
const ERRORS: [RegExp, string][] = [
    [/E_NOT_AUTHORIZED/, "Only the reviewer account can do this."],
    [/E_ALREADY_REVIEWED/, "This issue has already been reviewed."],
    [/E_ALREADY_VOTED/, "You already supported this issue."],
    [/E_FIELD_TOO_LONG/, "One of the fields is too long."],
    [/user (has )?reject|denied|cancell?ed/i, "The transaction was cancelled in your wallet."],
    [/module_not_found|can't be found/i, "The CrowdFix contract was not found on this network."],
];

const friendly = (error: unknown) => {
    const text = error instanceof Error ? error.message : String(error);
    return new Error(ERRORS.find(([pattern]) => pattern.test(text))?.[1] ?? "The Aptos network request failed. Please try again.");
};

export function createChainStore(submit: Submit): Store {
    const aptos = new Aptos(new AptosConfig({ network: NETWORK, clientConfig: { API_KEY } }));
    const fn = (name: string) => `${MODULE_ADDRESS}::crowdfix_core::${name}` as const;

    const view = async (name: string, functionArguments: string[] = []) => {
        try {
            return await aptos.view({ payload: { function: fn(name), functionArguments } });
        } catch (e) {
            throw friendly(e);
        }
    };
    const send = async (name: string, functionArguments: (string | number)[]) => {
        try {
            const { hash } = await submit({ data: { function: fn(name), functionArguments } });
            await aptos.waitForTransaction({ transactionHash: hash });
        } catch (e) {
            throw friendly(e);
        }
    };

    return {
        async listIssues() {
            const [issues] = await view("get_all_issues");
            return (issues as RawIssue[]).map((i): Issue => ({
                id: Number(i.id),
                reporter: i.reporter,
                category: i.category,
                description: i.description,
                location: i.location,
                imageUrl: i.image_url,
                status: i.status,
                votes: Number(i.votes),
                timestamp: Number(i.timestamp),
            }));
        },
        async getProfile(address) {
            const [total, resolved, points, streak] = (await view("get_user_profile", [address])).map(Number);
            return { total, resolved, points, streak };
        },
        getAdmin: async () => String((await view("get_admin"))[0]),
        report: (i) => send("report_issue", [i.category, i.description, i.location, i.imageUrl]),
        vote: (id) => send("vote_issue", [id]),
        resolve: (id) => send("resolve_issue", [id]),
        reject: (id) => send("reject_issue", [id]),
    };
}
