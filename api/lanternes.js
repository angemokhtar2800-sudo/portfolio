// Les lanternes sur le site en ligne (Vercel).
// En local, c'est server.js qui répond à la même adresse et écrit dans data/lanternes.json.
//
// En ligne, les messages sont gardés dans une base Upstash Redis, reliée au projet
// depuis Vercel (Storage → Upstash for Redis). Vercel fournit alors l'adresse et la clé
// de la base dans KV_REST_API_URL et KV_REST_API_TOKEN : rien à écrire ici.
//
// Retirer un message en ligne : dans la console Upstash (Data Browser), clé « lanternes ».
const crypto = require("node:crypto");
const { WAIT_BETWEEN_POSTS, TOO_SOON, readInput } = require("../lib/lanternes");

const KEY = "lanternes";
const KEEP = 300; // on garde les 300 dernières lanternes

// Vercel peut ajouter un préfixe à ces noms (par exemple STORAGE_KV_REST_API_URL) :
// on prend la première adresse trouvée, avec la clé qui porte le même préfixe.
function findDatabase(env) {
  for (const [name, url] of Object.entries(env)) {
    const m = name.match(/^(.*)(KV_REST_API|REDIS_REST)_URL$/);
    if (!m || !url) continue;
    const token = env[`${m[1]}${m[2]}_TOKEN`];
    if (token) return { url, token };
  }
  return {};
}
const { url: DB_URL, token: DB_TOKEN } = findDatabase(process.env);

// Envoie une commande à la base, par exemple ["LRANGE", "lanternes", "0", "-1"]
async function redis(command) {
  const r = await fetch(DB_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${DB_TOKEN}` },
    body: JSON.stringify(command),
  });
  const data = await r.json();
  if (!r.ok || data.error) throw new Error(data.error || `Upstash ${r.status}`);
  return data.result;
}

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  res.status(status).json(body);
}

// Le visiteur, reconnu par son adresse IP, gardée seulement sous forme chiffrée et 30 s
function visitor(req) {
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "inconnu";
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

module.exports = async function handler(req, res) {
  if (!DB_URL || !DB_TOKEN) {
    send(res, 503, { error: "Les lanternes ne sont pas encore reliées à leur base." });
    return;
  }

  try {
    if (req.method === "GET") {
      const rows = (await redis(["LRANGE", KEY, "0", "-1"])) || [];
      const list = [];
      for (const row of rows) {
        try { list.push(JSON.parse(row)); } catch { /* ligne abîmée : ignorée */ }
      }
      send(res, 200, list);
      return;
    }

    if (req.method !== "POST") {
      res.setHeader("Allow", "GET, POST");
      send(res, 405, { error: "Méthode non permise." });
      return;
    }

    // Vercel lit déjà le JSON envoyé ; une chaîne arrive si l'en-tête manque
    let input = req.body;
    if (typeof input === "string") {
      try { input = JSON.parse(input); } catch { input = null; }
    }

    const result = readInput(input);
    if (result.robot) {
      send(res, 200, { ok: true });
      return;
    }
    if (result.error) {
      send(res, result.status, { error: result.error });
      return;
    }

    // Une lanterne toutes les 30 s par visiteur : la clé s'efface toute seule
    const free = await redis(["SET", `lanterne-attente:${visitor(req)}`, "1", "NX", "EX", String(WAIT_BETWEEN_POSTS)]);
    if (free !== "OK") {
      send(res, 429, { error: TOO_SOON });
      return;
    }

    await redis(["RPUSH", KEY, JSON.stringify(result.lantern)]);
    await redis(["LTRIM", KEY, String(-KEEP), "-1"]);
    send(res, 201, result.lantern);
  } catch (err) {
    console.error("Lanternes :", err);
    send(res, 500, { error: "La lanterne n'a pas pu être posée. Réessayez dans un instant." });
  }
};
