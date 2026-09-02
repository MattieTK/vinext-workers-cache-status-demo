import { CacheDemo } from "@/components/cache-demo";
import { Timestamp } from "@/components/timestamp";

export default function ISRPage() {
    return (
        <main>
            <header className="hero">
                <div className="eyebrow">Live reference · vinext 1.0.0-beta.6 · Cloudflare Workers Cache</div>
                <h1>Workers Cache and vinext cache status</h1>
                <p className="lede">
                    A deployed test of ISR response headers when vinext uses <code>cdnAdapter()</code>.
                    It explains why <code>CF-Cache-Status: HIT</code> can appear beside{" "}
                    <code>X-Vinext-Cache: MISS</code>.
                </p>
            </header>

            <section className="render-card" aria-labelledby="render-heading">
                <div>
                    <p className="section-label">The HTML you are viewing</p>
                    <h2 id="render-heading">Server render identity</h2>
                </div>
                <Timestamp />
            </section>

            <section className="explanation" aria-labelledby="explanation-heading">
                <p className="section-label">How to read the response</p>
                <h2 id="explanation-heading">Request lifecycle</h2>
                <div className="layer-grid">
                    <article>
                        <span className="layer-number">1</span>
                        <h3>Worker render</h3>
                        <p>
                            On an edge miss, the Worker runs. The CDN adapter deliberately has no
                            origin page store, so vinext renders and emits <code>MISS</code>.
                        </p>
                    </article>
                    <article>
                        <span className="layer-number">2</span>
                        <h3>Workers Cache</h3>
                        <p>
                            Cloudflare stores the complete response, including vinext&apos;s
                            original <code>MISS</code> header, and serves later requests before the
                            Worker runs.
                        </p>
                    </article>
                    <article>
                        <span className="layer-number">3</span>
                        <h3>What is authoritative?</h3>
                        <p>
                            Use <code>CF-Cache-Status</code> and <code>Age</code> for the current
                            edge request. <code>X-Vinext-Cache</code> describes the stored
                            response&apos;s origin-side history.
                        </p>
                    </article>
                </div>
            </section>

            <CacheDemo />

            <section className="policy-card" aria-labelledby="policy-heading">
                <p className="section-label">Expected policy</p>
                <h2 id="policy-heading">Why the other headers look this way</h2>
                <dl>
                    <div>
                        <dt>Cache-Control</dt>
                        <dd><code>public, max-age=0, must-revalidate</code></dd>
                        <dd>The browser must consult the edge instead of serving its own stale copy.</dd>
                    </div>
                    <div>
                        <dt>CDN-Cache-Control</dt>
                        <dd><code>public, max-age=20, stale-while-revalidate=31535980</code></dd>
                        <dd>The edge serves fresh for 20 seconds, then may serve stale while refreshing.</dd>
                    </div>
                </dl>
            </section>
        </main>
    );
}

export const revalidate = 20;
