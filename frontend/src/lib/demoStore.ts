import type { Issue, Profile, Store } from "./types";

// Follows the same rules as move/sources/crowdfix.move, with one visitor
// who plays both the citizen and the reviewer.
export const DEMO_ADDRESS = "0xde30";
const KEY = "crowdfix-demo";
const DAY = 86400;
const POINTS_PER_FIX = 10;
const PENDING = 0;
const RESOLVED = 1;
const REJECTED = 2;

type Data = { issues: Issue[]; votes: number[]; streak: number; lastDay: number };
type Storage = { getItem(key: string): string | null; setItem(key: string, value: string): void };

function sample(now: number): Data {
    const issue = (id: number, category: string, description: string, location: string, status: number, votes: number, daysAgo: number): Issue => ({
        id, category, description, location, status, votes,
        reporter: `0x${String(id).repeat(8)}`,
        imageUrl: "",
        timestamp: now - daysAgo * DAY,
    });
    return {
        issues: [
            issue(1, "Broken streetlight", "Three streetlights are out on the main road, so the crossing is dark at night.", "12.97160, 77.59460", RESOLVED, 18, 9),
            issue(2, "Water leakage", "A pipe has been leaking onto the pavement since Monday.", "12.93520, 77.62450", PENDING, 11, 3),
            issue(3, "Pothole", "Deep pothole in the left lane just after the junction.", "12.99140, 77.55390", PENDING, 24, 1),
        ],
        votes: [],
        streak: 0,
        lastDay: 0,
    };
}

export function createDemoStore(storage: Storage, now = () => Math.floor(Date.now() / 1000)): Store {
    const load = (): Data => {
        try {
            const saved = JSON.parse(storage.getItem(KEY) ?? "");
            if (Array.isArray(saved?.issues)) return saved;
        } catch {
            // Nothing saved yet, or it is unreadable: start again from the samples.
        }
        return sample(now());
    };
    const save = (data: Data) => storage.setItem(KEY, JSON.stringify(data));

    const find = (data: Data, id: number) => {
        const issue = data.issues.find((i) => i.id === id);
        if (!issue) throw new Error("This issue does not exist.");
        return issue;
    };
    const review = async (id: number, status: number) => {
        const data = load();
        const issue = find(data, id);
        if (issue.status !== PENDING) throw new Error("This issue has already been reviewed.");
        issue.status = status;
        save(data);
    };

    return {
        listIssues: async () => load().issues,
        getAdmin: async () => DEMO_ADDRESS,

        async getProfile(address): Promise<Profile> {
            const data = load();
            const mine = data.issues.filter((i) => i.reporter === address);
            const resolved = mine.filter((i) => i.status === RESOLVED).length;
            return {
                total: mine.length,
                resolved,
                points: resolved * POINTS_PER_FIX,
                streak: address === DEMO_ADDRESS ? data.streak : 0,
            };
        },

        async report(issue) {
            const data = load();
            const today = Math.floor(now() / DAY);
            if (today === data.lastDay + 1) data.streak += 1;
            else if (today !== data.lastDay) data.streak = 1;
            data.lastDay = today;
            data.issues.push({
                ...issue,
                id: data.issues.length + 1,
                reporter: DEMO_ADDRESS,
                status: PENDING,
                votes: 0,
                timestamp: now(),
            });
            save(data);
        },

        async vote(id) {
            const data = load();
            const issue = find(data, id);
            if (data.votes.includes(id)) throw new Error("You already supported this issue.");
            data.votes.push(id);
            issue.votes += 1;
            save(data);
        },

        resolve: (id) => review(id, RESOLVED),
        reject: (id) => review(id, REJECTED),
    };
}
