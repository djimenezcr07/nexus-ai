# Nexus AI

[Abrir la vista previa](https://djimenezcr07.github.io/nexus-ai/) · [English](README.md) · [API](server/main.py) · [Base de datos](server/schema.sql)

Pulsa **ES**, busca «arrecifes de coral» y abre las fuentes. El cambio de idioma conserva el informe que estás leyendo.

![Vista previa de Nexus AI con una ilustración inspirada en Heredia](preview.png)

## Versión pública

La búsqueda envía el tema directamente a Wikipedia. Cada extracto enlaza al artículo y su historial de autores bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Los informes guardados permanecen en el navegador. Hay dos ejemplos disponibles cuando falla la búsqueda.

La versión con servidor añade síntesis con IA, comparación de fuentes y cuentas privadas. Falta conectar los proveedores y validar ese recorrido en producción.

## Cómo funciona la versión con servidor

1. React y TypeScript envían la pregunta y el idioma a FastAPI. El invitado recibe un identificador local. Supabase verifica al usuario registrado.
2. PostgreSQL reserva un cupo por visitante y otro global en la misma transacción. El límite diario es de cinco por visitante y diez en total. Los intentos fallidos consumen cupo y el contador se reinicia a medianoche UTC. Borrar los datos del navegador reinicia la identidad del invitado, pero el límite global sigue vigente.
3. El servidor hace una búsqueda básica en Tavily, filtra duplicados y envía hasta cinco fuentes a Cloudflare Workers AI. Comprueba que la cita aparezca en el extracto indicado. La interpretación del modelo requiere revisión.
4. El visitante elige qué informe guardar antes de entrar con Google o GitHub. Cada cuenta tiene un historial privado y cada informe se guarda una sola vez.

## Ejecución local

Con Node 22.12 o superior, ejecuta `npm ci`, `npm run build` y `npx vite preview`. Para publicar en GitHub Pages usa el contenido de `dist/`. [Instalación del servidor y pruebas](server/SETUP.md).

[Danny Jiménez Palma](https://github.com/djimenezcr07) · Heredia, Costa Rica
