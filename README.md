# Nexus AI

[Open the public preview](https://djimenezcr07.github.io/nexus-ai/) · [Español](README.es.md) · [API](server/main.py) · [Database](server/schema.sql)

Search a topic, follow the evidence and keep the reports you choose. Try **Moon** in English or **arrecifes de coral** in Spanish. Switch languages without changing the report you are reading.

![Nexus AI public preview with a landscape inspired by Heredia](preview.png)

## What runs today

The GitHub Pages preview searches Wikipedia directly from your browser. Open a result to see its source and contributors. Article extracts are attributed to Wikipedia contributors under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Your library stays in this browser. Two curated reports also work when search is unavailable.

The server edition adds multi-source research, AI synthesis and private history. Provider configuration and live verification are pending. The preview does not send searches to an AI provider.

## How a research request works

1. The React and TypeScript client sends a question and language to FastAPI. A guest gets a browser ID. Supabase verifies signed-in users.
2. A PostgreSQL function reserves one slot for both the visitor and the UTC day. The limits are five per visitor and ten overall. Failed calls consume a slot. Clearing browser data resets the guest ID, while the global cap holds.
3. One basic Tavily search returns snippets. The server removes near duplicates and sends up to five sources to Cloudflare Workers AI. It accepts only citations with a valid source index and a matching excerpt. Matching a quote alone cannot establish the accuracy of a paraphrase.
4. The visitor can select one report before Google or GitHub sign-in. PostgreSQL isolates saved reports by owner and rejects duplicate IDs for that owner.

## Run the public edition

Use Node 22.12+ and npm. Run `npm ci`, `npm run build` and `npx vite preview`. Publish the contents of `dist/` to GitHub Pages. [Server configuration and tests](server/SETUP.md).

Built by [Danny Jiménez Palma](https://github.com/djimenezcr07) in Heredia, Costa Rica.
