export const STATUS = { pending: 0, resolved: 1, rejected: 2 } as const;
export const POINTS_PER_FIX = 10;
export const CATEGORIES = ["Pothole", "Garbage dump", "Broken streetlight", "Wrong parking", "Water leakage", "Other"];

export type Issue = {
    id: number;
    reporter: string;
    category: string;
    description: string;
    location: string;
    imageUrl: string;
    status: number;
    votes: number;
    timestamp: number; // seconds
};

export type NewIssue = Pick<Issue, "category" | "description" | "location" | "imageUrl">;
export type Profile = { total: number; resolved: number; points: number; streak: number };

/** The contract and the browser demo both implement this. */
export type Store = {
    listIssues(): Promise<Issue[]>;
    getProfile(address: string): Promise<Profile>;
    getAdmin(): Promise<string>;
    report(issue: NewIssue): Promise<void>;
    vote(id: number): Promise<void>;
    resolve(id: number): Promise<void>;
    reject(id: number): Promise<void>;
};
