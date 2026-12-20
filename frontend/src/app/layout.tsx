import type { Metadata } from "next";
import { CrowdFixProvider } from "@/components/CrowdFixProvider";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
    title: "CrowdFix",
    description: "Report civic issues in public and follow them until they are fixed.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body>
                <CrowdFixProvider>
                    <Navbar />
                    <main className="container mx-auto px-4 py-10">{children}</main>
                </CrowdFixProvider>
            </body>
        </html>
    );
}
