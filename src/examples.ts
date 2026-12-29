export type Report = {
  id: string;
  question: string;
  date: string;
  findings: { text: string; title: string; url: string; excerpt?: string }[];
  note: string;
  synthesis?: string;
};
export function examples(es: boolean): Report[] {
  const t = (en: string, sp: string) => (es ? sp : en);
  const repo = "https://github.com/djimenezcr07/nexo-frio/blob/main/";
  return [
    {
      id: "tides-" + (es ? "es" : "en"),
      date: "2026-12-22",
      question: t(
        "How does the Moon shape the tides?",
        "¿Cómo influye la Luna en las mareas?",
      ),
      findings: [
        {
          title: "NASA · Tides",
          url: "https://science.nasa.gov/moon/tides/",
          text: t(
            "The Moon pulls more strongly on the near side of Earth than on the far side. That difference helps create two tidal bulges on opposite sides of our planet.",
            "La Luna atrae con más fuerza el lado cercano de la Tierra que el lado opuesto. Esa diferencia contribuye a formar dos abultamientos de agua en lados opuestos del planeta.",
          ),
        },
        {
          title: "NOAA · Spring and neap tides",
          url: "https://oceanservice.noaa.gov/facts/springtide.html",
          text: t(
            "Around a new or full moon, solar and lunar tides reinforce each other. Around the quarter moons they partly offset each other, narrowing the gap between high and low water.",
            "En luna nueva y llena, los efectos del Sol y la Luna se refuerzan. En los cuartos se compensan en parte y disminuye la diferencia de altura entre pleamar y bajamar.",
          ),
        },
      ],
      note: t(
        "NASA explains the mechanism. NOAA shows how the tidal range changes during a lunar month. Local forecasts still require data for the coast in question.",
        "NASA explica el mecanismo y NOAA describe el ciclo mensual. Para predecir la marea en una playa concreta hacen falta datos locales.",
      ),
    },
    {
      id: "cold-" + (es ? "es" : "en"),
      date: "2026-12-22",
      question: t(
        "Which 12 shipments should we inspect today?",
        "¿Qué 12 lotes conviene inspeccionar hoy?",
      ),
      findings: [
        {
          title: "Nexo Frío · 2.0",
          url: repo + "README.md",
          text: t(
            "In a fictional distribution business, each policy gets 12 daily inspections for 79 days. The baseline combines accumulated heat exposure with the value of each lot.",
            "En una distribuidora ficticia, cada estrategia recibe 12 inspecciones diarias durante 79 días. La regla base combina la exposición térmica acumulada con el valor del lote.",
          ),
        },
        {
          title: "Nexo Frío · v2.json",
          url: repo + "outputs/v2.json",
          text: t(
            "In the simulated operational shift, the tree model found 496 rejected lots compared with 328 for the baseline, with 948 inspections each.",
            "En el escenario simulado de cambio operativo, el modelo de árboles detectó 496 lotes rechazados frente a 328 de la regla base, con 948 inspecciones por estrategia.",
          ),
        },
      ],
      note: t(
        "Both links describe the same simulation. The gain of 168 detections needs validation on real shipments.",
        "Ambos enlaces describen la misma simulación. La mejora de 168 detecciones requiere validación con datos reales.",
      ),
    },
  ];
}
