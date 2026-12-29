# Nexus AI

[Abrir Nexus AI](https://djimenezcr07.github.io/nexus-ai/) · [English](README.md)

Investiga en inglés o español. Prueba **¿Cómo influye la Luna en las mareas?** y abre cada cita para revisar el contexto.

![Nexus AI con un paisaje inspirado en Heredia](preview.png)

## Cómo funciona

1. El navegador consulta Wikipedia en el idioma elegido. TextRank puntúa oraciones según la pregunta y su relación con el resto del texto. Se muestran hasta tres pasajes de artículos distintos.
2. **Elegir la mejor cita con IA** descarga MiniLM desde Hugging Face y selecciona una cita por similitud semántica en tu dispositivo. Solo se muestra texto de las fuentes. La primera descarga ronda los 130 MB y puede repetirse si el navegador no tiene espacio. El modelo puede cometer errores.
3. Guarda informes individuales en este navegador o inicia sesión para guardarlos en Supabase. El historial muestra los últimos 500 informes. Puedes eliminar cualquiera. Solo se ofrecen proveedores activos. Usa el mismo correo para acceder al mismo historial. [Privacidad](https://djimenezcr07.github.io/nexus-ai/privacy.html).

Las consultas se envían a Wikipedia. Los informes elegidos para sincronización se almacenan en PostgreSQL con acceso por usuario. Los extractos son de los colaboradores de Wikipedia bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Desarrollo

Usa Node 24. Ejecuta `npm ci --ignore-scripts`, `npm test` y `npm run dev`. Para una instalación propia configura tu propio proyecto de Supabase, [el esquema](server/schema.sql) y las variables públicas descritas en [English](README.md). GitHub Pages ejecuta la IA localmente sin servicios de inferencia facturados.
