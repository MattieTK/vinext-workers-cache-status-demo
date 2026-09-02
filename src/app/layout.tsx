import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "vinext Workers Cache status demo",
    description: "See Cloudflare Workers Cache HIT, MISS, purge, and stale revalidation behavior live.",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
