import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "vinext-workers-cache-status-demo",
		compatibilityDate: "2025-12-01",
		compatibilityFlags: [
			"nodejs_compat",
			"global_fetch_strictly_public",
		],
		entrypoint: "vinext/server/app-router-entry",
		cache: {
			enabled: true,
		},
		observability: {
			enabled: true,
		},
		env: {
			ASSETS: bindings.assets(),
		},
	},
});
