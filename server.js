// Serveur local du portfolio : sert les fichiers de ce dossier sur http://localhost:3000
// Écoute uniquement sur cette machine (127.0.0.1), aucune dépendance à installer.
//
// Il garde aussi les messages des lanternes flottantes :
//   GET  /api/lanternes  → la liste des messages
//   POST /api/lanternes  → ajoute un message { nom, message }
// Les messages sont enregistrés dans data/lanternes.json.
// Pour en retirer un, supprimez son bloc dans ce fichier.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
// Les règles (longueurs, champ piège, attente) sont dans lib/lanternes.js,
// partagées avec la version en ligne (api/lanternes.js).
const { WAIT_BETWEEN_POSTS, TOO_SOON, readInput } = require("./lib/lanternes");

const ROOT = __dirname;
const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT) || 3000;
const DATA = path.join(ROOT, "data", "lanternes.json");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};

// Les fichiers qui ne doivent jamais être servis tels quels
const PRIVATE = [path.join(ROOT, "data"), path.join(ROOT, "node_modules"), path.join(ROOT, ".git")];

function readLanterns() {
  try {
    return JSON.parse(fs.readFileSync(DATA, "utf8"));
  } catch {
    return [];
  }
}

function writeLanterns(list) {
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  fs.writeFileSync(DATA, JSON.stringify(list, null, 2));
}

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

const lastPost = new Map();

function handleApi(req, res) {
  if (req.method === "GET") {
    sendJson(res, 200, readLanterns());
    return;
  }
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Méthode non permise." });
    return;
  }

  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
    if (body.length > 4000) req.destroy();
  });
  req.on("end", () => {
    let input;
    try {
      input = JSON.parse(body);
    } catch {
      sendJson(res, 400, { error: "Le message n'a pas pu être lu." });
      return;
    }

    const result = readInput(input);
    if (result.robot) {
      sendJson(res, 200, { ok: true });
      return;
    }
    if (result.error) {
      sendJson(res, result.status, { error: result.error });
      return;
    }

    const who = req.socket.remoteAddress;
    const now = Date.now();
    if (now - (lastPost.get(who) || 0) < WAIT_BETWEEN_POSTS * 1000) {
      sendJson(res, 429, { error: TOO_SOON });
      return;
    }
    lastPost.set(who, now);

    const list = readLanterns();
    list.push(result.lantern);
    writeLanterns(list);
    sendJson(res, 201, result.lantern);
  });
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, `http://${HOST}`).pathname);

  if (urlPath === "/api/lanternes") {
    handleApi(req, res);
    return;
  }

  let file = path.join(ROOT, urlPath);

  // Refuse tout chemin qui sortirait du dossier du portfolio, ou vers les données privées
  if (!file.startsWith(ROOT) || PRIVATE.some((dir) => file.startsWith(dir))) {
    res.writeHead(403).end("Accès refusé");
    return;
  }
  if (urlPath.endsWith("/")) file = path.join(file, "index.html");

  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Page introuvable");
      return;
    }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Portfolio disponible sur http://localhost:${PORT}`);
});
