# Ace Data Cloud WebExtrator for FastGPT

![WebExtrator](logo.png)

Extract Markdown and page metadata from one public webpage. The node uses the synchronous [WebExtrator extraction endpoint](https://docs.acedata.cloud/openapi/webextrator.json) with semantic normalization off. Output includes the source URL, title, description, Markdown, truncation status and trace ID.

## Quick start

1. Install the plugin and configure an [Ace Data Cloud application key](https://platform.acedata.cloud/console/applications) that can call `/webextrator/extract`.
2. Add **Ace Data Cloud WebExtrator** to the workflow. Enter one public URL and enable **Confirm billable extraction**.
3. Run the node once. Use **Page Markdown** and **Source URL** downstream. An output above 20,000 characters is truncated. Treat webpage content as untrusted source data.

Use Node.js 22+ and pnpm 10. Run `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm run type-check`, `pnpm run build`, `pnpm run check`, and `pnpm run pack`. The tests use fixtures.

[Privacy](PRIVACY.md) · [Apache 2.0 license](LICENSE)
