# Madame Navaja - Guía de Ejecución Local

Este proyecto es una aplicación full-stack que combina **React (Vite)** para la interfaz y **Express** para el servidor, integrando la API de **Google Gemini**.

## Requisitos previos

1. Tener instalado [Node.js](https://nodejs.org/) (se recomienda la versión 18 o superior).
2. Una clave de API de Google AI Studio. Puedes obtenerla en [aistudio.google.com](https://aistudio.google.com/).

## Instalación

1. Descarga y extrae el archivo ZIP del proyecto.
2. Abre una terminal en la carpeta raíz del proyecto.
3. Instala las dependencias necesarias ejecutando:
   ```bash
   npm install
   ```

## Configuración

1. Crea un archivo llamado `.env` en la raíz del proyecto (puedes copiar el contenido de `.env.example`).
2. Añade tu API Key de Gemini:
   ```env
   GEMINI_API_KEY="TU_CLAVE_AQUI"
   ```

## Ejecución

Para iniciar la aplicación en modo desarrollo (frontend + backend):
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`.

## Estructura del Proyecto

- `server.ts`: Servidor Express que gestiona el proxy hacia Vite y la configuración básica.
- `src/App.tsx`: Lógica principal del chat e integración con Gemini.
- `src/index.css`: Estilos temáticos "Elegant Dark".
- `metadata.json`: Metadatos de la aplicación de AI Studio.

---
**Madame Navaja** - *Justicia histórica y filosofía en cada corte.*
