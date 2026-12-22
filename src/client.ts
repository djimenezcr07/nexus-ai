import { createClient } from "@supabase/supabase-js";
import type { Report } from "./examples";

const env = import.meta.env;
export const api = env.VITE_API_URL?.replace(/\/$/, "") || "";
export const live = Boolean(api) || env.DEV;
export const auth =
  env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY
    ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
    : null;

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

type Page = { title: string; pageid: number; extract?: string; index: number };
export async function lookup(question: string, es: boolean): Promise<Report> {
  const host = es ? "https://es.wikipedia.org" : "https://en.wikipedia.org";
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: question,
    gsrlimit: "5",
    prop: "extracts",
    exintro: "1",
    explaintext: "1",
    exchars: "460",
    exlimit: "5",
    format: "json",
    origin: "*",
  });
  const response = await fetch(host + "/w/api.php?" + params, {
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw Error("unavailable");
  const data = await response.json();
  if (data.error) throw Error("unavailable");
  const pages: Page[] = Object.values(data.query?.pages || {});
  const findings = pages
    .filter((p) => p.extract)
    .sort((a, b) => a.index - b.index)
    .slice(0, 3)
    .map((p) => ({
      text: p.extract!,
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
      ? "Extractos de Wikipedia • CC BY-SA 4.0. Abre cada artículo para consultar sus autores y referencias."
      : "Wikipedia excerpts • CC BY-SA 4.0. Open each article for contributors and references.",
  };
}
