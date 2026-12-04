# Portfolio — l'étang aux koï

Un portfolio d'une seule page : un étang de nuit où deux koï nagent en yin-yang.
Dans la section Projets, une brume couvre l'étang. Un clic la dissipe : les deux koï
tournent ensemble en se rapprochant, accélèrent et se fondent en une perle de lumière.
Un dragon en sort, la tête la première, et s'enroule en gardien autour de la perle
(dans la légende, la carpe koï qui remonte la cascade devient dragon).
Les nénuphars apparaissent alors : chacun cache un projet, un clic fait sortir sa fiche.

## Lancer le site sur votre machine

La première fois seulement, installez Sass :

```bash
npm install
```

Ensuite, à chaque séance de travail :

```bash
npm run dev
```

Ouvrez http://localhost:3000. Tant que `npm run dev` tourne, chaque fichier `.scss`
enregistré est recompilé dans `css/main.css` : il suffit de recharger la page.
Une erreur SCSS s'affiche dans le terminal avec le fichier et la ligne.

| Commande | Ce qu'elle fait |
|---|---|
| `npm run dev` | compile le SCSS à chaque enregistrement et lance le site |
| `npm run build` | compile le SCSS une seule fois |
| `npm start` | lance le site sans recompiler le SCSS |

Dans VS Code, ces commandes sont aussi dans le panneau **NPM Scripts** de l'explorateur.

## Mettre en ligne

Le code est sur GitHub et le site sur Vercel. Pour publier une modification :

```bash
git add -A
git commit -m "Ce que j'ai changé"
git push
```

Vercel voit le `git push`, recompile le SCSS (`npm run build`) et met le site à jour en
une minute environ. Ce qui reste sur cet ordinateur seulement est listé dans `.gitignore`
(les messages locaux de `data/`, `blender/`, `sauvegardes/`, les notes de séance).

## Où modifier quoi

```
index.html              le contenu : textes, projets, liens
scss/                   les styles (à modifier)
  main.scss             rassemble tous les fichiers ci-dessous
  abstracts/
    _variables.scss     couleurs, polices, tailles d'écran, durées
    _mixins.scss        raccourcis : above(), below(), reduced-motion…
  base/
    _fonts.scss         les polices du dossier fonts/
    _base.scss          réglages globaux, colonne centrale
  layout/               navigation, pied de page
  components/           boutons, bandes de section, vagues seigaiha
  sections/             une feuille par section :
    _hero.scss          l'étang d'accueil
    _projects.scss      l'étang des projets, les nénuphars, les fiches
    _about.scss         À propos
    _contact.scss       Contact
css/main.css            généré automatiquement : ne pas modifier à la main
js/
  etang.js              l'eau, les ondes et les koï (dessinés dans des <canvas>)
  dragon.js             la brume, la fusion des koï et le dragon gardien
  projets.js            la brume cliquable, les nénuphars et l'ouverture des fiches
  nuit.js               jour et nuit à l'heure française, bouton lune / soleil
  lucioles.js           les lucioles de la nuit
  lanternes.js          les lanternes flottantes et le formulaire des messages
data/lanternes.json     les messages des visiteurs (créé au premier message)
  main.js               crée les trois étangs au chargement
cv/                     votre CV à télécharger
fonts/                  les polices, hébergées localement
blender/                les koï en 3D, à part : le site ne s'en sert pas
  koi.py                le script qui construit les koï, leurs squelettes et leurs animations
  koi.blend             le fichier Blender (à ouvrir pour regarder ou retoucher)
  textures/             peau, écailles et nageoires peintes par le script
  export/               les deux koï exportés (koi-sombre.glb, koi-clair.glb)
```

## Jour et nuit

Quand la nuit tombe en France (le soleil passe 6° sous l'horizon à Chartres), le site
s'assombrit, des lanternes s'allument sur l'eau avec leurs reflets, et des lucioles sortent.
Le calcul se fait à l'heure française, où que soit le visiteur.

- Pour voir la nuit en plein jour : ajoutez `?moment=nuit` à l'adresse
  (http://localhost:3000/?moment=nuit), ou `?moment=jour` pour l'inverse.
- Le bouton lune / soleil du menu bascule à la main ; le choix est retenu par le navigateur.
- Fichiers : `js/nuit.js` (le soleil et le bouton), `js/lucioles.js`,
  `scss/base/_night.scss` (l'assombrissement des sections). Les lanternes de nuit sont
  dessinées par `drawLantern` dans `js/etang.js` ; leur nombre se règle avec `lanterns`
  dans `js/main.js`, et leur zone avec `lanternArea`.

## Lanternes flottantes (les messages des visiteurs)

En bas de page, les visiteurs laissent un avis ou un mot : il devient une lanterne qui
flotte sur l'étang, et un clic dessus l'ouvre.

- Les messages sont enregistrés par le serveur local dans `data/lanternes.json`
  (le dossier `data/` n'est jamais servi aux visiteurs).
- **Retirer un message** : ouvrez `data/lanternes.json` et supprimez son bloc `{ … }`
  (attention aux virgules entre les blocs), puis rechargez la page.
- Le serveur refuse les messages vides, coupe à 280 caractères, limite à une lanterne
  toutes les 30 secondes par visiteur, et ignore les robots (champ piège invisible).
- Les lanternes ont besoin du serveur : avec `npm run dev` elles fonctionnent ; en
  ouvrant `index.html` directement, la section affiche un message d'explication.
- **En ligne (Vercel)**, c'est `api/lanternes.js` qui répond à la même adresse ; les messages
  sont gardés dans une base Upstash Redis reliée au projet Vercel (onglet Storage).
  Pour retirer un message en ligne : console Upstash, Data Browser, clé `lanternes`.
  Les règles communes (longueurs, champ piège, attente de 30 s) sont dans `lib/lanternes.js`.
- **Le lotus** fleurit au milieu de l'étang, sur sa feuille ; les lanternes le contournent
  et, la nuit, son cœur luit. Dans `js/lanternes.js` : ses couleurs dans `LOTUS_COLORS`,
  son dessin dans `drawLotus()`, sa place et sa taille dans `measure()` (`this.lotus`).

## Sauvegardes

`sauvegardes/version-stylisee/` contient la version précédente, plus graphique et moins
réaliste, des koï et du dragon (`etang.js` et `dragon.js`). Pour revenir à cette version,
copiez ces deux fichiers dans `js/` en remplaçant les actuels, puis rechargez la page.

`sauvegardes/koi-3d-pour-le-site/` garde un essai du 20 novembre 2026 où les koï de Blender
remplaçaient ceux du site (`js/koi3d.js`, three.js et les modèles). Il n'est pas branché :
les koï du portfolio restent ceux de `js/etang.js`.
`sauvegardes/koi-2d-avant-blender/` est une copie des fichiers du site avant cet essai.

## Modifier vos projets

Tout se passe dans `index.html`, dans le bloc **VOS PROJETS**. Un projet ressemble à ceci :

```html
<article class="project">
  <h3>Nom du projet</h3>
  <p>Ce que fait le projet, pour qui, et ce que vous y avez construit.</p>
  <p class="stack">HTML, SCSS, JavaScript</p>
  <div class="project__links">
    <a class="btn primary" href="https://…">Voir en ligne …</a>
    <a class="btn" href="https://github.com/…">Code sur GitHub …</a>
  </div>
</article>
```

- **Ajouter un projet** : copiez un bloc `<article>` entier et collez-le en dessous.
  Un nouveau nénuphar apparaît tout seul ; son nom est le titre `<h3>`.
- **Retirer un projet** : supprimez son bloc `<article>`.
- **Ajouter une image** : créez un dossier `images/`, puis ajoutez sous le titre
  `<img class="project__media" src="images/mon-projet.jpg" alt="Capture de mon projet">`.
- **Placer un nénuphar** : ajoutez `data-x="30" data-y="40"` sur l'`<article>`
  (en % de la largeur et de la hauteur de l'étang). Sur téléphone :
  `data-x-mobile` et `data-y-mobile`. Sans ces attributs, les nénuphars se placent tout seuls.

## Modifier le style

- **Une couleur** : changez-la dans `scss/abstracts/_variables.scss`, elle change partout.
- **Une section** : ouvrez son fichier dans `scss/sections/`.
- **Les tailles d'écran** : utilisez les mixins plutôt que des `@media` écrits à la main :

```scss
.ma-classe {
  font-size: 1rem;

  @include above("desktop") { font-size: 1.25rem; }  // à partir de 62.5rem
  @include below("phone") { font-size: 0.9375rem; }  // jusqu'à 40rem
}
```

Chaque nouveau fichier `.scss` commence par :

```scss
@use "../abstracts/variables" as *;
@use "../abstracts/mixins" as *;
```

et s'ajoute dans `scss/main.scss` avec une ligne `@use`.

## Animations

- Les koï, les ondes et les reflets sont dessinés en JavaScript dans `js/etang.js`.
  Leurs couleurs sont dans `KOI_STYLES`, en haut du fichier.
- La position et la taille des koï de chaque étang se règlent dans `js/main.js` (fonction `layout`) ;
  pour l'étang des projets, `coil` est le rayon de la spirale du dragon.
- Le dragon est dans `js/dragon.js`. En haut du fichier :
  - `DRAGON_COLORS` : ses couleurs ;
  - les durées de chaque temps, en secondes : `MIST_CLEAR` (la brume se lève),
    `DANCE` (les koï tournent ensemble), `SPIRAL` (ils se fondent dans la perle),
    `EMERGE` (le dragon sort et se déroule), `DRAGON_HOLD` (pause avant les nénuphars).
    Augmentez-les pour ralentir.
- Les textes de la brume (« Dissiper la brume », « Mes projets dorment sous l'eau. »)
  sont dans `index.html`, dans le bouton `mist-veil` ; son style dans `_projects.scss`.
- L'apparition d'une fiche (cercle qui sort du nénuphar) et le balancement des feuilles
  sont en SCSS, dans `scss/sections/_projects.scss`. La durée se règle avec `$reveal`
  dans `_variables.scss`.
- Si l'ordinateur demande moins d'animations (réglage d'accessibilité), le site affiche
  des koï immobiles, passe directement au dragon et ouvre les fiches sans animation.

## Les koï dans Blender (à part du site)

Les deux koï ont aussi une version 3D, faite dans Blender. Le portfolio ne l'utilise pas :
ses koï restent ceux dessinés dans `js/etang.js`. Le koï sombre est prune avec le point
nacré, le clair est nacré avec le point prune. Le script `blender/koi.py` construit tout,
sans dessin à la main : corps, écailles, nageoires, yeux, barbillons, squelette, poids
et animations.

- **Regarder** : ouvrir `blender/koi.blend`. La caméra « Dessus » montre la vue d'en haut ;
  la barre d'espace joue la nage.
- **Modifier puis exporter** : dans Blender, onglet *Scripting* > *Ouvrir* `blender/koi.py`
  > *Exécuter*. Le script refait tout et réécrit `blender/export/koi-sombre.glb` et
  `blender/export/koi-clair.glb` (il ne touche pas au site).
  - couleurs : `PALETTES`, en bas du script ;
  - forme : `half_w` (largeur), `half_h` (hauteur), et les nageoires dans `build_koi` ;
  - animations : `build_actions`. « Nage » dure 2 secondes, « Fuite » 0,5 seconde.
- Le squelette compte 8 vertèbres (`Tete`, `Dos1` à `Dos7`), 3 os de queue et les os des
  nageoires.

## Les kanji

- Les kanji ne s'affichent dans la bonne police que s'ils sont dans `fonts/shipporiminchob1-500-kanji.woff2`
  (鯉 陰 陽 作 品 魚 座 連 絡 霧 龍 灯 籠). Un nouveau kanji s'affichera dans une police de secours.
