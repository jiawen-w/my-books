import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";
export default defineConfig({
  server: { host: "127.0.0.1" },
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
      inspectorPort: false,
      config: {
        name: "my-books",
        main: "./worker.ts",
        compatibility_flags: ["nodejs_compat"],
        r2_buckets: [{ binding: "BUCKET", bucket_name: "my-books-local" }],
      },
    }),
  ],
});
