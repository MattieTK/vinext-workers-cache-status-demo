# vinext Workers Cache status demo

A minimal, interactive demonstration of ISR with `vinext@1.0.0-beta.6` and
Cloudflare Workers Cache.

Live demo: https://vinext-workers-cache-status-demo.tk.workers.dev/isr

## What it demonstrates

The page displays the cache headers returned by repeated requests to the same
ISR route. In particular, it explains why these two headers can appear together:

```text
CF-Cache-Status: HIT
X-Vinext-Cache: MISS
```

They describe different layers. `CF-Cache-Status` is Cloudflare's verdict for
the current edge request. `X-Vinext-Cache` was written when vinext rendered the
response and is then stored as part of that response by Workers Cache.

The interactive controls demonstrate:

- a normal cache probe;
- on-demand invalidation followed by `MISS → HIT`;
- expiry and background revalidation through `HIT → UPDATING → HIT`.

The ISR lifetime is intentionally 20 seconds so the complete stale-revalidation
test takes about 25 seconds.

## Relevant configuration

The CDN adapter is configured in `vite.config.ts`:

```ts
vinext({
  cache: { cdn: cdnAdapter() },
})
```

Workers Cache is enabled in `cloudflare.config.ts`:

```ts
cache: {
  enabled: true,
},
```

No KV namespace or other storage binding is required for this demo.

## Run locally

```bash
npm ci
npm run dev:vinext
```

Open http://localhost:3001/isr.

Workers Cache headers and edge cache states are only observable after deploying
to Cloudflare.

## Deploy

Sign in to the Cloudflare CLI (`npx cf auth login`) with the account you want to
use, then run:

```bash
npm run deploy
```

`npm run deploy` runs `cf deploy`, which builds the app with Vite and deploys it
to the authenticated account; the repository does not contain an account ID or
credentials.

## License

MIT
