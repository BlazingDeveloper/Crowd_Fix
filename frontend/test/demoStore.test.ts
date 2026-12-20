import assert from "node:assert/strict";
import { test } from "node:test";
import { createDemoStore, DEMO_ADDRESS } from "../src/lib/demoStore.ts";

const DAY = 86400;
const issue = { category: "Pothole", description: "Deep hole", location: "1, 2", imageUrl: "" };

function setup(saved?: string) {
    const data = new Map<string, string>(saved ? [["crowdfix-demo", saved]] : []);
    const clock = { now: 20000 * DAY };
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
    return { clock, storage, store: createDemoStore(storage, () => clock.now) };
}

test("a resolved report earns points once", async () => {
    const { store } = setup();
    await store.report(issue);
    const { id } = (await store.listIssues()).at(-1)!;
    await store.resolve(id);
    await assert.rejects(store.resolve(id), /already been reviewed/);
    await assert.rejects(store.reject(id), /already been reviewed/);
    assert.deepEqual(await store.getProfile(DEMO_ADDRESS), { total: 1, resolved: 1, points: 10, streak: 1 });
});

test("a rejected report earns nothing", async () => {
    const { store } = setup();
    await store.report(issue);
    await store.reject((await store.listIssues()).at(-1)!.id);
    assert.equal((await store.getProfile(DEMO_ADDRESS)).points, 0);
});

test("each issue can be supported once", async () => {
    const { store } = setup();
    const before = (await store.listIssues())[0].votes;
    await store.vote(1);
    await assert.rejects(store.vote(1), /already supported/);
    assert.equal((await store.listIssues())[0].votes, before + 1);
    await assert.rejects(store.vote(99), /does not exist/);
});

test("the streak counts consecutive days", async () => {
    const { store, clock } = setup();
    const streak = async () => (await store.getProfile(DEMO_ADDRESS)).streak;
    await store.report(issue);
    await store.report(issue);
    assert.equal(await streak(), 1);
    clock.now += DAY;
    await store.report(issue);
    assert.equal(await streak(), 2);
    clock.now += 3 * DAY;
    await store.report(issue);
    assert.equal(await streak(), 1);
});

test("data survives a reload, and damaged data resets", async () => {
    const { store, storage } = setup();
    await store.report(issue);
    assert.equal((await createDemoStore(storage).listIssues()).length, 4);
    assert.equal((await setup("{broken").store.listIssues()).length, 3);
});
