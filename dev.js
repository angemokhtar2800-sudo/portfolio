// Mode développement : compile scss/ en css/main.css à chaque
// enregistrement, puis lance le serveur local (server.js).
// Lancement : npm run dev
const fs = require("node:fs");
const path = require("node:path");
const sass = require("sass");

const SRC = path.join(__dirname, "scss", "main.scss");
const OUT = path.join(__dirname, "css", "main.css");

function build() {
  try {
    const { css } = sass.compile(SRC, { style: "expanded" });
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, css);
    console.log(`[scss] css/main.css mis à jour (${new Date().toLocaleTimeString("fr-FR")})`);
  } catch (err) {
    // L'erreur indique le fichier et la ligne à corriger ; le serveur continue
    console.error(`[scss] erreur :\n${err.message}`);
  }
}

build();

let timer;
fs.watch(path.join(__dirname, "scss"), { recursive: true }, (_, file) => {
  if (!file || !file.endsWith(".scss")) return;
  clearTimeout(timer);
  timer = setTimeout(build, 80);
});
console.log("[scss] surveillance du dossier scss/ : enregistrez un fichier, rechargez la page");

require("./server.js");
