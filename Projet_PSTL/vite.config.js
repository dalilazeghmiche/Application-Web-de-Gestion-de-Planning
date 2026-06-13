import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "fs";

import path from "path";
import {fileURLToPath} from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSV_PATH = path.resolve(__dirname, "public/data/Semestres_parcours.csv");

function csvSavePlugin() {
  return {
    name: "csv-save",
    configureServer(server) {
      console.log(" Plugin csv-save chargé");
      console.log(" CSV_PATH =", CSV_PATH);
      console.log(" CSV existe?", fs.existsSync(CSV_PATH));

      server.middlewares.use((req, res, next) => {
        if (req.url === "/api/save-csv" && req.method === "POST") {
          console.log(" Requête POST /api/save-csv reçue");
          let body = "";
          req.on("data", (chunk) => (body += chunk));
          req.on("end", () => {
            try {
              console.log(" Body reçu, taille:", body.length);
              fs.writeFileSync(CSV_PATH, body, "utf-8");
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ ok: true }));
              console.log("CSV sauvegardé !");
            } catch (err) {
              console.error("Erreur écriture:", err.message);
              res.writeHead(500, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ ok: false, error: err.message }));
            }
          });
          return;
        }
        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react(), csvSavePlugin()],
});
