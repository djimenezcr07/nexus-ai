import { useEffect, useState, useRef } from "react";
import { Sparkles } from "lucide-react";
import type { Report } from "./examples";
export function Synthesis({
  report,
  es,
  onAnswer,
}: {
  onAnswer: (text: string) => void;
  report: Report;
  es: boolean;
}) {
  const [status, set] = useState("");
  const answer = typeof report.synthesis === "string" ? report.synthesis : "";
  const worker = useRef<Worker | null>(null);
  function stop() {
    worker.current?.terminate();
    worker.current = null;
    set("");
  }
  useEffect(() => () => worker.current?.terminate(), []);
  function start() {
    set("…");
    const w = new Worker(new URL("./ai.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.current = w;
    function fail() {
      stop();
      set("error");
    }
    w.onerror = fail;
    w.onmessage = ({ data }) => {
      if (data.tokens) {
        set((es ? "Redactando" : "Writing") + " · " + data.tokens);
        return;
      }
      if (data.error) return fail();
      if (data.text) {
        onAnswer(data.text);
        stop();
        return;
      }
      set(
        data.progress >= 100
          ? es
            ? "Redactando…"
            : "Writing…"
          : data.progress + "%",
      );
    };
    w.postMessage({
      question: report.question,
      es,
      evidence: report.findings
        .map((x, i) => "[" + (i + 1) + "] " + x.title + " — " + x.text)
        .join("\n"),
    });
  }
  const busy = status && status !== "error";
  return (
    <section className="synthesis">
      {answer ? (
        <>
          <strong>Qwen 2.5 · {es ? "Síntesis con IA" : "AI synthesis"}</strong>
          <p>{answer}</p>
          <small>
            {es
              ? "El modelo puede equivocarse. Contrasta la respuesta con las citas."
              : "The model may make mistakes. Check against the evidence."}
          </small>
        </>
      ) : (
        <>
          <button onClick={busy ? stop : start}>
            <Sparkles />
            {busy
              ? (es ? "Cancelar · " : "Cancel · ") + status
              : es
                ? "Generar respuesta con IA"
                : "Generate AI answer"}
          </button>
          <small>
            {status === "error"
              ? es
                ? "No se pudo ejecutar el modelo. Las citas siguen disponibles."
                : "Could not run the model. Evidence is still available."
              : es
                ? "Qwen 2.5 en tu dispositivo · descarga inicial de unos 500 MB. Puede tardar varios minutos."
                : "Qwen 2.5 on this device · initial download around 500 MB. May take several minutes."}
          </small>
        </>
      )}
    </section>
  );
}
