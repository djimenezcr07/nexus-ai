import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  Bookmark,
  Check,
  History,
  Languages,
  Orbit,
  Waves,
  Boxes,
  X,
  LogOut,
  Search,
} from "lucide-react";
import { examples, type Report } from "./examples";
import { auth, live, lookup, request } from "./client";
import "./style.css";
import { reports, providers } from "./client";
import { Synthesis } from "./Synthesis";

function App() {
  const [es, setEs] = useState(localStorage.getItem("language") === "es");
  const t = (en: string, sp: string) => (es ? sp : en);
  const [question, setQuestion] = useState("");
  const [report, setReport] = useState<Report | null>(() =>
    JSON.parse(sessionStorage.getItem("pending") || "null"),
  );
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState("");
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState<Report[]>([]);
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [email, setEmail] = useState("");
  const [message, msg] = useState("");
  const [panel, setPanel] = useState("");
  const [local, setLocal] = useState<Report[]>(() =>
    JSON.parse(localStorage.getItem("library") || "[]"),
  );
  const library = user ? history : local;
  const saved = library.some((x) => x.id === report?.id);
  useEffect(() => {
    document.documentElement.lang = es ? "es" : "en";
    localStorage.setItem("language", es ? "es" : "en");
  }, [es]);
  useEffect(() => {
    providers()
      .then(setEnabled)
      .catch(() => msg(t("Sign-in unavailable", "Acceso no disponible")));
    const listener = auth?.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user.id || "");
      if (_event === "SIGNED_IN") {
        setPanel((p) => (p === "auth" || p === "login" ? "" : p));
        msg("");
      }
      if (_event === "SIGNED_OUT") {
        setHistory([]);
        setReport(null);
        setPanel("");
      }
    });
    return () => listener?.data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    let active = true;
    async function load() {
      try {
        const pending = sessionStorage.getItem("pending");
        const rows = await reports(
          user,
          pending ? JSON.parse(pending) : undefined,
        );
        if (active && pending) sessionStorage.removeItem("pending");
        if (active) setHistory(rows);
      } catch {
        if (active)
          setNotice(
            t(
              "Could not sync your library. Try saving again.",
              "No se pudo sincronizar el historial. Intenta guardar de nuevo.",
            ),
          );
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user, panel === "history"]);
  function open(item: Report) {
    sessionStorage.removeItem("pending");
    setReport(item);
    setPanel("");
    setNotice("");
    window.scrollTo(0, 0);
  }
  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || busy) return;
    setBusy(true);
    setNotice("");
    try {
      open(
        live
          ? await request("research", {
              question: question.trim(),
              language: es ? "es" : "en",
            })
          : await lookup(question.trim(), es),
      );
    } catch (error) {
      const code = (error as Error).message;
      setNotice(
        code === "429"
          ? t(
              "Daily limit reached. Try after 00:00 UTC or explore a sample.",
              "Límite diario alcanzado. Vuelve después de las 00:00 UTC o abre un ejemplo.",
            )
          : code === "404"
            ? t(
                "No reliable results. Try a shorter topic.",
                "Sin resultados suficientes. Prueba con un tema más breve.",
              )
            : t(
                "Search is unavailable. You can still read the examples below.",
                "La búsqueda no está disponible. Puedes abrir los ejemplos de abajo.",
              ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function save(device = false) {
    if (!report || (saved && (user || device))) return;
    setNotice("");
    if (!device && !user) {
      setPanel("auth");
      return;
    }
    setSaving(true);
    try {
      if (user) {
        setHistory(await reports(user, report));
        sessionStorage.removeItem("pending");
      } else {
        const items = [report, ...local];
        localStorage.setItem("library", JSON.stringify(items));
        setLocal(items);
      }
    } catch {
      setNotice(
        t("Could not save this report.", "No se pudo guardar el informe."),
      );
    } finally {
      setSaving(false);
    }
  }
  async function remove(x: Report) {
    if (
      !confirm(
        t("Delete this saved report?", "¿Eliminar este informe guardado?"),
      )
    )
      return;
    if (user) {
      const { error } = await auth
        .from("reports")
        .delete()
        .eq("owner", user)
        .eq("id", x.id);
      if (error) {
        alert(t("Deletion failed", "No se pudo eliminar"));
        return;
      }
      setHistory((items) => items.filter((item) => item.id !== x.id));
    } else {
      const items = local.filter((item) => item.id !== x.id);
      localStorage.setItem("library", JSON.stringify(items));
      setLocal(items);
    }
  }
  async function login(provider: "google" | "github") {
    sessionStorage.removeItem("pending");
    if (report && panel === "auth")
      sessionStorage.setItem("pending", JSON.stringify(report));
    const result = await auth?.auth.signInWithOAuth({
      provider,
      options: { redirectTo: location.origin + location.pathname },
    });
    if (result?.error) {
      sessionStorage.removeItem("pending");
      setPanel("");
      setNotice(t("Sign-in failed.", "Falló el inicio de sesión."));
    }
  }
  return (
    <>
      <header>
        <nav>
          <button
            className="logo"
            onClick={() => {
              setReport(null);
              setNotice("");
              setQuestion("");
            }}
          >
            <Orbit />
            Nexus AI
          </button>
          <button onClick={() => setPanel("history")}>
            <History />
            {t("Library", "Historial")}
          </button>
          <button onClick={() => setEs(!es)}>
            <Languages />
            {es ? "EN" : "ES"}
          </button>
          {user ? (
            <button
              aria-label={t("Sign out", "Salir")}
              onClick={async () => {
                await auth?.auth.signOut();
                setReport(null);
                setNotice("");
              }}
            >
              <LogOut />
            </button>
          ) : (
            <button
              onClick={() => {
                sessionStorage.removeItem("pending");
                setPanel("login");
              }}
            >
              {t("Sign in", "Entrar")}
            </button>
          )}
        </nav>
      </header>
      <main>
        {!report ? (
          <>
            <section className="hero">
              <span className="tag">
                {live
                  ? t("WEB RESEARCH", "INVESTIGACIÓN WEB")
                  : t("LOCAL AI · WIKIPEDIA", "IA LOCAL · WIKIPEDIA")}
              </span>
              <h1>
                {t("What will you", "¿Qué quieres")}{" "}
                <em>{t("explore?", "explorar?")}</em>
              </h1>
              <form onSubmit={search}>
                <Search />
                <input
                  required
                  maxLength={320}
                  aria-label={t("Research topic", "Tema")}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={
                    live
                      ? t("Ask a research question…", "Escribe tu pregunta…")
                      : t(
                          "Try coral reefs or machine learning…",
                          "Prueba arrecifes de coral o robótica…",
                        )
                  }
                />
                <button
                  disabled={busy || !question.trim()}
                  aria-label={t("Search", "Buscar")}
                >
                  <ArrowRight />
                </button>
              </form>
              <p role="status">
                {busy
                  ? t("Looking for sources…", "Buscando fuentes…")
                  : live
                    ? t(
                        "Compare sources and follow the evidence.",
                        "Compara fuentes y revisa la evidencia.",
                      )
                    : t(
                        "Find cited passages, then use MiniLM to select the best evidence.",
                        "Encuentra citas y usa MiniLM para elegir la más relevante.",
                      )}
              </p>
            </section>
            {notice && <p role="alert">{notice}</p>}
            <h2>{t("Sample reports", "Informes de ejemplo")}</h2>
            <section className="cards">
              {examples(es).map((x, i) => (
                <button disabled={busy} key={x.id} onClick={() => open(x)}>
                  <span>
                    {i ? <Boxes /> : <Waves />}
                    {i
                      ? t("Data science", "Ciencia de datos")
                      : t("Earth science", "Ciencias de la Tierra")}
                    <ArrowUpRight />
                  </span>
                  <strong>{x.question}</strong>
                </button>
              ))}
            </section>
          </>
        ) : (
          <article>
            <button
              onClick={() => {
                setReport(null);
                setNotice("");
                setQuestion("");
              }}
            >
              ← {t("New search", "Nueva búsqueda")}
            </button>
            <h1>{report.question}</h1>
            <div className="bar">
              <time>{report.date}</time>
              <button
                disabled={saving || (saved && !!user)}
                onClick={() => save()}
              >
                {saved && user ? <Check /> : <Bookmark />}
                {saved && user
                  ? t("Saved", "Guardado")
                  : t("Save report", "Guardar informe")}
              </button>
            </div>
            {notice && <p role="alert">{notice}</p>}
            <Synthesis
              onAnswer={(synthesis) =>
                setReport((current) =>
                  current?.id === report.id
                    ? { ...current, id: crypto.randomUUID(), synthesis }
                    : current,
                )
              }
              key={report.id}
              report={report}
              es={es}
            />
            {report.findings
              .filter((x) => x.text !== report.synthesis)
              .map((x, i) => (
                <section key={i}>
                  <p>{x.text}</p>
                  {x.excerpt && <blockquote>{x.excerpt}</blockquote>}
                  <a
                    href={/^https:\/\//.test(x.url) ? x.url : undefined}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {x.title}
                    <ArrowUpRight />
                  </a>
                </section>
              ))}
            <aside>
              {report.note}{" "}
              {report.findings.some((f) =>
                f.url.includes(".wikipedia.org/"),
              ) && (
                <a href="https://creativecommons.org/licenses/by-sa/4.0/">
                  CC BY-SA
                </a>
              )}
            </aside>
          </article>
        )}
        <footer>
          Danny Jiménez Palma · Heredia, CR{" "}
          <a href="https://github.com/djimenezcr07/nexus-ai">
            GitHub <ArrowUpRight />
          </a>
        </footer>
      </main>
      {panel && (
        <dialog
          open
          onKeyDown={(e) => {
            if (e.key === "Escape") setPanel("");
          }}
        >
          <button
            autoFocus
            className="close"
            aria-label={t("Close", "Cerrar")}
            onClick={() => setPanel("")}
          >
            <X />
          </button>
          {panel === "history" ? (
            <>
              <h2>
                {user
                  ? t("My reports", "Mis informes")
                  : t("Saved in this browser", "En este navegador")}
              </h2>
              {!library.length && (
                <p>
                  {t(
                    "Your saved reports will appear here.",
                    "Aquí aparecerán tus informes guardados.",
                  )}
                </p>
              )}
              {library.map((x) => (
                <div key={x.id} className="bar">
                  <button onClick={() => open(x)}>
                    {x.question}
                    {x.synthesis ? " · IA" : ""}
                    <ArrowRight />
                  </button>
                  <button
                    aria-label={t("Delete", "Eliminar")}
                    onClick={() => remove(x)}
                  >
                    <X />
                  </button>
                </div>
              ))}
            </>
          ) : (
            <>
              <h2>{t("Sign in", "Inicia sesión")}</h2>
              {panel === "auth" && (
                <button
                  disabled={saved}
                  onClick={() => {
                    setPanel("");
                    save(true);
                  }}
                >
                  {saved
                    ? t("Saved locally", "Guardado localmente")
                    : t("Save in this browser", "Guardar en este navegador")}
                </button>
              )}
              <p>
                {t(
                  "Sync only the reports you save.",
                  "Sincroniza solo los informes que guardes.",
                )}
              </p>
              {["google", "github"]
                .filter((p) => enabled[p])
                .map((provider) => (
                  <button
                    key={provider}
                    onClick={() => login(provider as "google" | "github")}
                  >
                    {provider === "google" ? "Google" : "GitHub"} <ArrowRight />
                  </button>
                ))}
              {enabled.email && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    sessionStorage.removeItem("pending");
                    if (report && panel === "auth")
                      sessionStorage.setItem("pending", JSON.stringify(report));
                    msg("…");
                    const { error } = await auth.auth.signInWithOtp({
                      email: email.trim(),
                      options: {
                        emailRedirectTo: location.origin + location.pathname,
                      },
                    });
                    msg(
                      error
                        ? t(
                            "Email unavailable. Try later.",
                            "Correo no disponible. Inténtalo después.",
                          )
                        : t(
                            "Open the link in this browser.",
                            "Abre el enlace en este navegador.",
                          ),
                    );
                  }}
                >
                  <input
                    type="email"
                    required
                    placeholder="Email"
                    aria-label="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <button aria-label={t("Send link", "Enviar enlace")}>
                    <ArrowRight />
                  </button>
                </form>
              )}
              <p role="status">{message}</p>
            </>
          )}
        </dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
