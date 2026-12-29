# Nexus AI

[Open Nexus AI](https://djimenezcr07.github.io/nexus-ai/) · [Español](README.es.md)

Explore a question in English or Spanish. Try **How does the Moon shape the tides?** and follow a citation to check the context.

![Nexus AI against a landscape inspired by Heredia](preview.png)

## From question to evidence

1. Search Wikipedia in your selected language. Query-biased TextRank scores sentences across articles, penalizing repeated evidence. Open up to three cited passages.
2. Choose **Select best evidence with AI** to download [MiniLM](https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2) from Hugging Face. Transformers.js runs the quantized model inside a Web Worker. Allow around 130 MB and several minutes on CPU. If caching fails the next run downloads it again. MiniLM compares normalized embeddings to select the passage closest to the question. Only original source text is displayed. Check relevance against the linked article.
3. Save individual reports locally or sign in to sync them through Supabase. The library lists the latest 500 reports and supports deletion. Google and GitHub appear only when enabled in Supabase. Use the same email address to access the same library. [Privacy](https://djimenezcr07.github.io/nexus-ai/privacy.html#en).

Queries go to Wikipedia. Only reports selected for sync are sent to PostgreSQL, where row-level security isolates each account. Wikipedia excerpts are attributed to contributors under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Development

Use Node 24 and run `npm ci --ignore-scripts`, `npm test`, `npm run dev`. Build with `npm run build`. Pushing main deploys dist through GitHub Actions.

For a fork, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your own project URL and publishable key before building. Apply [schema.sql](server/schema.sql), set the site URL to your deployed app and configure [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) and [GitHub](https://supabase.com/docs/guides/auth/social-login/auth-github) in Auth. Keep provider secrets exclusively in Supabase.

The Pages deployment uses browser inference and Supabase Free. There is no metered inference API. [FastAPI](server/SETUP.md) is an optional separate experiment enabled by VITE_API_URL. It requires its own provider configuration and budget review.
