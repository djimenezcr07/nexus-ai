import { createClient } from "@supabase/supabase-js";
import type { Report } from "./examples";

const env = import.meta.env;
export const api = env.VITE_API_URL?.replace(/\/$/, "") || "";
export const live = Boolean(api);
import { rank, keywords, type Page } from "./rank";
const url = env.VITE_SUPABASE_URL || "https://hefivijzmtbcmdphgjkd.supabase.co";
const key =
  env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_u08x1sSSFNeUaZnZ7EyvNQ_26xQyEr-";
export const auth = createClient(url, key, {
  auth: { flowType: "pkce", storageKey: "nexus-v1" },
});
export async function providers() {
  const r = await fetch(url + "/auth/v1/settings", {
    headers: { apikey: key },
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw Error();
  return (await r.json()).external;
}
export async function reports(owner: string, item?: Report) {
  const table = auth.from("reports");
  if (item) {
    const { error } = await table.insert({ owner, id: item.id, report: item });
    if (error && error.code !== "23505") throw error;
  }
  const { data, error } = await table
    .select("report")
    .eq("owner", owner)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  return data
    .map((row) => row.report as Report)
    .filter(
      (r) =>
        typeof r?.question === "string" &&
        typeof r.date === "string" &&
        typeof r.note === "string" &&
        Array.isArray(r.findings) &&
        r.findings.every(
          (f) =>
            typeof f?.text === "string" &&
            typeof f.title === "string" &&
            /^https:\/\//.test(f.url) &&
            (!f.excerpt || typeof f.excerpt === "string"),
        ),
    );
}

export async function request(path: string, body?: unknown) {
  const session = await auth?.auth.getSession();
  let visitor = localStorage.getItem("visitor");
  if (!visitor) {
    visitor = crypto.randomUUID();
    localStorage.setItem("visitor", visitor);
  }
  const token = session?.data.session?.access_token;
  const response = await fetch(api + "/api/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      "X-Visitor": visitor,
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(65000),
  });
  if (!response.ok) throw Error(String(response.status));
  return response.json();
}

export async function lookup(question: string, es: boolean): Promise<Report> {
  const host = es ? "https://es.wikipedia.org" : "https://en.wikipedia.org";
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: keywords(question).slice(0, 8).join(" ") || question,
    gsrlimit: "5",
    prop: "extracts",
    exintro: "1",
    explaintext: "1",
    exchars: "3000",
    exlimit: "5",
    format: "json",
    origin: "*",
  });
  async function fetchPages(): Promise<Page[]> {
    const response = await fetch(host + "/w/api.php?" + params, {
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw Error("unavailable");
    const data = await response.json();
    if (data.error) throw Error("unavailable");
    return Object.values(data.query?.pages || {});
  }
  let pages = await fetchPages();
  if (!pages.length && keywords(question).length > 2) {
    params.set("gsrsearch", keywords(question).slice(-2).join(" "));
    pages = await fetchPages();
  }
  const findings = rank(question, pages, es).map(({ text, page: p }) => ({
    text,
    title: p.title,
    url: host + "/?curid=" + p.pageid,
  }));
  if (!findings.length) throw Error("404");
  return {
    id: crypto.randomUUID(),
    question,
    date: new Date().toISOString().slice(0, 10),
    findings,
    note: es
      ? "TextRank · Extractos de Wikipedia • CC BY-SA 4.0. Abre cada artículo para consultar sus autores y referencias."
      : "TextRank · Wikipedia excerpts • CC BY-SA 4.0. Open each article for contributors and references.",
  };
}
