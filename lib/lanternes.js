// Les règles des lanternes, partagées par le serveur local (server.js)
// et par la fonction en ligne sur Vercel (api/lanternes.js).
const crypto = require("node:crypto");

const MAX_MESSAGE = 280;
const MAX_NAME = 40;
const WAIT_BETWEEN_POSTS = 30; // secondes : une lanterne toutes les 30 s par visiteur

// Texte propre : sans caractères de contrôle, espaces resserrés, longueur limitée
function clean(value, max) {
  return String(value ?? "")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

// Lit ce que le visiteur a envoyé.
// Renvoie { robot: true }, { error, status } ou { lantern } prête à enregistrer.
function readInput(input) {
  if (!input || typeof input !== "object") {
    return { status: 400, error: "Le message n'a pas pu être lu." };
  }
  // Champ piège invisible : seuls les robots le remplissent
  if (input.site) return { robot: true };

  const message = clean(input.message, MAX_MESSAGE);
  const nom = clean(input.nom, MAX_NAME).replace(/\n/g, " ") || "Anonyme";
  if (message.length < 2) {
    return { status: 400, error: "Écrivez au moins quelques mots." };
  }
  return {
    lantern: { id: crypto.randomUUID(), nom, message, date: new Date().toISOString() },
  };
}

const TOO_SOON = "Une lanterne vient d'être posée. Attendez un instant avant d'en poser une autre.";

module.exports = { MAX_MESSAGE, MAX_NAME, WAIT_BETWEEN_POSTS, TOO_SOON, clean, readInput };
