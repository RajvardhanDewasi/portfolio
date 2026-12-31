// Previews and production should point at the same public origin.
const url = new URL(process.env.SITE_URL || "https://rajvardhandewasi.vercel.app");
if (
  url.protocol !== "https:" ||
  url.href !== url.origin + "/" ||
  ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
) {
  throw new Error("Use a public HTTPS origin without a path, credentials or query for SITE_URL.");
}
export const origin = url.origin;
