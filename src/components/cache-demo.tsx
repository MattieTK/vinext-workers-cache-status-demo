"use client";

import { useCallback, useEffect, useState } from "react";

type Probe = {
    id: number;
    label: string;
    observedAt: string;
    httpStatus: number;
    cfCacheStatus: string;
    age: string;
    vinextCache: string;
    nextjsCache: string;
    cacheControl: string;
    cdnCacheControl: string;
    renderedAt: string;
    renderId: string;
};

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function value(headers: Headers, name: string): string {
    return headers.get(name) ?? "—";
}

function badgeClass(status: string): string {
    switch (status.toUpperCase()) {
        case "HIT":
        case "REVALIDATED":
            return "status status-hit";
        case "UPDATING":
        case "STALE":
            return "status status-updating";
        case "MISS":
        case "EXPIRED":
            return "status status-miss";
        default:
            return "status";
    }
}

export function CacheDemo() {
    const [probes, setProbes] = useState<Probe[]>([]);
    const [busy, setBusy] = useState<string | null>(null);
    const [countdown, setCountdown] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    const probe = useCallback(async (label: string): Promise<Probe> => {
        const response = await fetch("/isr", {
            headers: { Accept: "text/html" },
        });
        const body = await response.text();
        const document = new DOMParser().parseFromString(body, "text/html");
        const render = document.querySelector<HTMLElement>("[data-render-id]");
        const result: Probe = {
            id: Date.now() + Math.random(),
            label,
            observedAt: new Date().toLocaleTimeString(),
            httpStatus: response.status,
            cfCacheStatus: value(response.headers, "cf-cache-status"),
            age: value(response.headers, "age"),
            vinextCache: value(response.headers, "x-vinext-cache"),
            nextjsCache: value(response.headers, "x-nextjs-cache"),
            cacheControl: value(response.headers, "cache-control"),
            cdnCacheControl: value(response.headers, "cdn-cache-control"),
            renderedAt: render?.dataset.renderedAt ?? "—",
            renderId: render?.dataset.renderId ?? "—",
        };
        setProbes((current) => [result, ...current].slice(0, 12));
        return result;
    }, []);

    const purge = useCallback(async () => {
        const response = await fetch("/api/revalidate-isr-cache", { method: "POST" });
        if (!response.ok) {
            throw new Error(`Purge returned HTTP ${response.status}`);
        }
    }, []);

    const run = useCallback(async (name: string, action: () => Promise<void>) => {
        setBusy(name);
        setError(null);
        try {
            await action();
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : String(cause));
        } finally {
            setCountdown(null);
            setBusy(null);
        }
    }, []);

    useEffect(() => {
        void probe("Page-load follow-up").catch((cause) => {
            setError(cause instanceof Error ? cause.message : String(cause));
        });
    }, [probe]);

    return (
        <section className="demo-card" aria-labelledby="demo-heading">
            <div className="demo-heading-row">
                <div>
                    <p className="section-label">Live edge experiment</p>
                    <h2 id="demo-heading">Live test</h2>
                    <p>
                        Every probe requests the same URL. Compare the Cloudflare verdict with the
                        cached vinext verdict and render ID.
                    </p>
                </div>
                {countdown !== null && (
                    <div className="countdown" aria-live="polite">
                        <strong>{countdown}s</strong>
                        <span>until stale probe</span>
                    </div>
                )}
            </div>

            <div className="controls">
                <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void run("probe", async () => { await probe("Manual probe"); })}
                >
                    {busy === "probe" ? "Probing…" : "Probe cache"}
                </button>
                <button
                    type="button"
                    className="button-accent"
                    disabled={busy !== null}
                    onClick={() => void run("purge", async () => {
                        await purge();
                        await probe("After purge · expect MISS");
                        await wait(350);
                        await probe("Second request · expect HIT");
                    })}
                >
                    {busy === "purge" ? "Running sequence…" : "Run purge → MISS → HIT"}
                </button>
                <button
                    type="button"
                    className="button-quiet"
                    disabled={busy !== null}
                    onClick={() => void run("expiry", async () => {
                        await purge();
                        await probe("Fresh fill before timer");
                        for (let remaining = 22; remaining > 0; remaining -= 1) {
                            setCountdown(remaining);
                            await wait(1_000);
                        }
                        setCountdown(0);
                        await probe("After 20s · expect UPDATING");
                        await wait(3_000);
                        await probe("Background refresh · expect HIT");
                    })}
                >
                    {busy === "expiry" ? "Waiting for expiry…" : "Watch stale revalidation (≈25s)"}
                </button>
            </div>

            {error && <p className="error" role="alert">{error}</p>}

            <div className="probe-list" aria-live="polite">
                {probes.length === 0 ? (
                    <p className="empty">Waiting for the first edge probe…</p>
                ) : probes.map((item) => (
                    <article className="probe" key={item.id}>
                        <div className="probe-title">
                            <div>
                                <span className={badgeClass(item.cfCacheStatus)}>{item.cfCacheStatus}</span>
                                <strong>{item.label}</strong>
                            </div>
                            <time>{item.observedAt}</time>
                        </div>
                        <dl className="probe-grid">
                            <div><dt>CF-Cache-Status</dt><dd>{item.cfCacheStatus}</dd></div>
                            <div><dt>Age</dt><dd>{item.age}</dd></div>
                            <div><dt>X-Vinext-Cache</dt><dd>{item.vinextCache}</dd></div>
                            <div><dt>x-nextjs-cache</dt><dd>{item.nextjsCache}</dd></div>
                            <div className="wide"><dt>Rendered at</dt><dd>{item.renderedAt}</dd></div>
                            <div className="wide"><dt>Render ID</dt><dd>{item.renderId}</dd></div>
                            <div className="wide"><dt>Cache-Control</dt><dd>{item.cacheControl}</dd></div>
                            <div className="wide"><dt>CDN-Cache-Control</dt><dd>{item.cdnCacheControl}</dd></div>
                        </dl>
                    </article>
                ))}
            </div>
        </section>
    );
}
