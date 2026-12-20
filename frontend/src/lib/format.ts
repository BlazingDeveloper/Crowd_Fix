export const shortAddress = (address: string) =>
    address.length > 12 ? `${address.slice(0, 6)}…${address.slice(-4)}` : address;

export const formatDate = (seconds: number) =>
    new Date(seconds * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** Addresses can differ in leading zeros and letter case. */
export const sameAddress = (a: string, b: string) => {
    const normal = (value: string) => value.toLowerCase().replace(/^0x0*/, "");
    return normal(a) === normal(b);
};

export const isWebLink = (url: string) => /^https:\/\//i.test(url);
