---
name: Portfolio, the Night Koi Pond
description: A front-end developer's portfolio set in a night koi pond seen from above, with two koi circling as yin-yang.
colors:
  night: "#120d2e"
  deep: "#1a1442"
  water: "#241c5c"
  pond-glow: "#2b2470"
  violet: "#4a3aa8"
  iris: "#a796ff"
  lavender: "#cdbff5"
  mist: "#f2ecff"
  muted: "#b8acdf"
  hairline: "rgba(205, 191, 245, 0.18)"
  ghost-stroke: "rgba(205, 191, 245, 0.45)"
  veil: "rgba(18, 13, 46, 0.35)"
  veil-strong: "rgba(18, 13, 46, 0.6)"
  koi-plum: "#321e48"
  koi-pearl: "#efe6ff"
  pad-moss: "#3f6b3e"
  pad-light: "#6f9a52"
typography:
  display:
    fontFamily: "Shippori Mincho B1, Hiragino Mincho ProN, Yu Mincho, serif"
    fontSize: "clamp(3rem, 8.5vw, 6rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Shippori Mincho B1, Hiragino Mincho ProN, Yu Mincho, serif"
    fontSize: "clamp(2.25rem, 5vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1.1
  title:
    fontFamily: "Shippori Mincho B1, Hiragino Mincho ProN, Yu Mincho, serif"
    fontSize: "clamp(1.5rem, 3vw, 2.125rem)"
    fontWeight: 700
    lineHeight: 1.2
  lede:
    fontFamily: "Shippori Mincho B1, Hiragino Mincho ProN, Yu Mincho, serif"
    fontSize: "clamp(1.25rem, 2.4vw, 1.625rem)"
    fontWeight: 500
  marginal:
    fontFamily: "Shippori Mincho B1, Hiragino Mincho ProN, Yu Mincho, serif"
    fontSize: "clamp(1.5rem, 3vw, 2.25rem)"
    letterSpacing: "0.35em"
  body:
    fontFamily: "Zen Kaku Gothic New, Hiragino Sans, Yu Gothic, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "Zen Kaku Gothic New, Hiragino Sans, Yu Gothic, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 500
    letterSpacing: "0.02em"
  small:
    fontFamily: "Zen Kaku Gothic New, Hiragino Sans, Yu Gothic, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
rounded:
  none: "0px"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1.25rem"
  lg: "2.25rem"
  gutter: "1.25rem"
  container: "72rem"
  section: "clamp(4.5rem, 11vw, 8rem)"
components:
  button-primary:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.night}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.85rem 1.4rem"
  button-primary-hover:
    backgroundColor: "{colors.lavender}"
    textColor: "{colors.night}"
  button-ghost:
    backgroundColor: "{colors.veil}"
    textColor: "{colors.mist}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.85rem 1.4rem"
  button-ghost-hover:
    backgroundColor: "{colors.veil-strong}"
    textColor: "{colors.mist}"
  nav-link:
    textColor: "{colors.muted}"
    typography: "{typography.body}"
  nav-link-hover:
    textColor: "{colors.mist}"
  lily-pad:
    textColor: "{colors.mist}"
    size: "clamp(5.5rem, 9vw, 8rem)"
  lily-pad-hover:
    textColor: "{colors.lavender}"
  project-sheet:
    backgroundColor: "rgba(18, 13, 46, 0.95)"
    textColor: "{colors.mist}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "clamp(1.75rem, 3vw, 2.5rem)"
  wave-band:
    backgroundColor: "{colors.night}"
    height: "40px"
---

# Design System: Portfolio, the Night Koi Pond

## Overview

**Creative North Star: "The Night Koi Pond"**

The whole page is a pond at night, seen from above. Deep indigo-violet water is painted in angular brush dabs, thin blue-violet light streaks circle the koi, moss-green lily pads float on top, and two koi, one plum-dark with a pale spot and one lavender-white with a dark spot, swim a yin-yang orbit. The interface sits on the water rather than over a hero panel: a mincho name set low and large, a short line, two square actions, and nothing boxed.

Density is low and calm. Each region is a band of the same painted water, separated by a seigaiha wave strip, with one vertical pair of kanji in the margin naming it. UI chrome stays square, thin and quiet so the drawn world (circles, ripples, curved bodies, pads) carries all of the organic shape. Motion is slow and physical: the koi orbit, the streaks drift, ripples spread from the pointer and the fish flee then regroup. With reduced motion the pond settles into one composed still frame.

All koi and pond artwork is authored in code for the site; the user's reference illustration is mood only and is never embedded or traced.

**Key Characteristics:**
- Dark-only world (`color-scheme: dark`) built from four stepped night-water violets.
- Shippori Mincho B1 for every heading and for the Japanese marginal type; Zen Kaku Gothic New for reading text and controls.
- Square, hairline UI chrome; all curves belong to the water, the koi and the pads.
- Seigaiha wave strips as the only section divider.
- Canvas-drawn koi, ripples, light streaks and lily pads as the signature, interactive on pointer.

## Colors

A narrow night palette of blue-leaning violets, lit by pale lavender type, with moss green reserved for the lily pads.

### Primary
- **Pond Violet** (violet): the saturated mid-violet of the water; used for text selection and the scrollbar thumb. It is the hue the painted brush dabs are built around, not a fill for UI.
- **Iris Light** (iris): the vertical kanji in each section head. The brightest chroma in the chrome, used only there.

### Secondary
- **Moonlit Lavender** (lavender): the role line under the name, project stack line, project links, the about-section sign text, the hero kanji and the focus ring. Also the primary button's hover fill.
- **Moss Pad** (pad-moss) and **Sunlit Pad** (pad-light): the lily pad radial gradient (with a darker #24452e rim stop). Green appears nowhere else.

### Tertiary
- **Plum Koi** (koi-plum) and **Pearl Koi** (koi-pearl): the mid stops of the two koi body gradients. Each koi carries the other's tone as its yin-yang spot.

### Neutral
- **Night Floor** (night): page background, footer, wave strip ground, button text on light fills.
- **Deep Water** (deep): the about band and the bottom of the projects gradient.
- **Open Water** (water) and **Pond Glow** (pond-glow): the middle and lit center of the radial water gradients in the hero and the contact band.
- **Mist** (mist): primary text and the primary button fill.
- **Haze** (muted): secondary text, nav links, band intros, footer.
- **Hairline** (hairline): rules above and between project rows.
- **Ghost Stroke** (ghost-stroke), **Veil** (veil), **Veil Strong** (veil-strong): the secondary button's border and translucent night backing, so it reads over moving water.

### Named Rules
**The Night Water Rule.** Every surface is one of the night-water violets (night, deep, water, pond-glow), plain or as a radial gradient lit off-center. No light sections, no neutral grays.

**The Green Belongs to the Pads Rule.** Moss green is only ever lily pad. It never becomes a UI accent, a status color or a link.

## Typography

**Display Font:** Shippori Mincho B1 (with Hiragino Mincho ProN, Yu Mincho, serif), self-hosted at 500, 700 and 800, plus a kanji subset.
**Body Font:** Zen Kaku Gothic New (with Hiragino Sans, Yu Gothic, system-ui, sans-serif), self-hosted at 400, 500 and 700.

**Character:** A brush-weighted Japanese mincho for anything that names, against a clean, airy Japanese gothic for anything that is read or pressed. The pairing keeps Latin French text and kanji in one family voice.

### Hierarchy
- **Display** (800, clamp(3rem, 8.5vw, 6rem), line-height 1, -0.02em): the name in the hero only.
- **Headline** (700, clamp(2.25rem, 5vw, 3.5rem), 1.1): section titles.
- **Title** (700, clamp(1.5rem, 3vw, 2.125rem), 1.2): project names.
- **Lede** (mincho 500, clamp(1.25rem, 2.4vw, 1.625rem)): the role line in lavender under the name; the about-section sign text uses the same face at 1.25rem, line-height 1.6.
- **Body** (400, 1.0625rem, 1.75): all reading text; measures held at 30-36rem in the hero, 60-62ch in projects and about, 44ch in contact.
- **Label** (500, 1.0625rem, 0.02em): button text. Sentence case.
- **Small** (400, 0.9375rem): project stack line and footer; the touch hint drops to 0.875rem.
- **Marginal** (mincho, clamp(1.5rem, 3vw, 2.25rem) in section heads, clamp(1.25rem, 2vw, 1.75rem) in the hero, 0.35em tracking, vertical-rl upright): Japanese words set beside a heading, `aria-hidden`.

### Named Rules
**The Mincho Names, Gothic Speaks Rule.** Headings, the role line, the sign and the kanji are mincho; paragraphs, nav, buttons and links are gothic. Never swap them.

**The Vertical Margin Rule.** Japanese text is set vertically, upright, in the margin beside a heading (two characters per section head, 鯉・陰陽 at the hero's right edge). It translates the section, it is never a small horizontal label above a heading.

## Layout

One centered column, `min(100% - 2.5rem, 72rem)`, so the gutter is 1.25rem on each side. The hero is a full-viewport pond (`100svh`) with the nav at the top and the text block anchored to the bottom left; from 62.5rem the actions move into a second grid column beside the text, bottom-aligned. The koi orbit sits right of center (68% across, 47% down) on wide screens and top center (28% down) below 1000px.

Sections are vertical bands with `clamp(4.5rem, 11vw, 8rem)` block padding. Each opens with a band head: a two-column grid of vertical kanji (spanning two rows) beside the headline and intro, gaps 1.5rem by 2.5rem, tightening to 1rem by 1.25rem under 40rem. Projects are a full-width ordered list of rows, text left and links right, collapsing to one column with inline links under 42rem. About and contact are two equal columns collapsing to one under 48rem; on phones the meeting koi canvas moves above the contact text and shrinks to 20rem.

Breakpoints in use: 40rem, 42rem, 48rem, 62.5rem.

## Elevation & Depth

Depth is pictorial, not structural. The UI is flat: no box shadows on any control or container. Depth lives inside the canvas: each koi casts a soft offset shadow on the pond floor (`rgba(8, 5, 24, 0.35)`, offset by 5% and 7% of body size), each lily pad casts a darker disc beneath it (`rgba(8, 5, 24, 0.4)`), and pads are drawn above the koi so the fish pass underneath. Surfaces separate by tone (radial water gradients, the night-to-deep projects gradient) and by the wave strips.

### Shadow Vocabulary
- **Water legibility** (`text-shadow: 0 1px 2px rgba(0, 0, 0, 0.55)`): on the hero text block only, so type holds over the moving pond.

### Named Rules
**The Depth Is Under Water Rule.** Shadows exist only as things in the pond casting onto its floor. Chrome never lifts.

## Shapes

UI geometry is square: buttons, rows and rules have no radius (the only radius is 2px on the focus outline). Lines are 1px hairlines. All curvature is reserved for the world: the seigaiha wave tile (concentric half circles, 40 by 20px, lavender strokes at 32% on night), concentric ripples, elliptical light streaks, notched circular lily pads with radiating veins, and the tapered spline bodies of the koi, rendered with some realism: overlapping arc scales in staggered rows, shaded flanks and a glossy line along the back, translucent fins with rays, gill line, eyes with a highlight, and barbels. The previous, flatter rendering is kept in `sauvegardes/version-stylisee/`. Icons are thin stroked SVG (1.2 to 1.5 stroke), drawn from the same vocabulary: the touch hint is three concentric ripple rings.

## Components

### Buttons
Quiet, square plates that float on the water.
- **Shape:** square corners (0px), 1px border.
- **Primary:** mist fill, night text, mist border, padding 0.85rem by 1.4rem, label type; optional 16px stroked arrow icon after the text.
- **Ghost:** translucent night veil with a ghost-stroke border and mist text.
- **Hover / Focus:** 220ms on the expo-out curve. Primary shifts to lavender; ghost border turns mist and the veil deepens; the arrow icon dips 2px. Focus is a 2px lavender outline offset 4px.
- Grouped in a wrapping row with a 0.75rem gap. One primary per group.

### Navigation
Name at left in mincho 700 at 1.125rem; three anchor links at right in haze, gap 1.75rem, turning mist on hover over 200ms. Wraps on narrow screens; no menu button.

### Mist Veil and Guardian Dragon
The projects section is a second full-bleed pond that holds its own heading, like the hero (min-height max(100svh, 46rem)).
- **Veiled:** violet mist covers the pond: a vertical wash (#241c5c at 62–70%, clear behind the heading) and 26 drifting pale lavender mist patches drawn on the canvas, with the koi faint beneath. The whole pond is one button: 霧 (mist) in mincho lavender, a square ghost label "Dissiper la brume", and a haze note.
- **Merging, in three slow beats (about 10s):** the mist drifts outward and fades over 2.2s. *Dance* (3.6s): the koi swim together face to face on one circle, closing gently to half the radius, ignoring the pointer. *Spiral* (2.4s): they speed up (to about 4.5×), close to the center and dissolve into a growing pearl of light. *Emergence* (3.4s): a four-ring ripple burst, then the dragon leaves the pearl head first and unrolls along its spiral, growing from 65% to full size and slowing to its guard.
- **Guardian dragon:** the two koi fused, after the legend of the koi that becomes a dragon. A coiled serpentine body (1.1 turns, tightening toward the tail, slow undulation, broad chest) around the pearl at the pond center, coil radius 19% of the width (36% on phones). Colors follow the palette: one flank plum violet (#55377a → #2c1a48), the other lavender nacre (#efe8ff → #c4b3ee), split along the spine and rendered with the same realism as the koi (arc scales, shaded flanks, glossy spine), with curved crest spines shading from iris (#a796ff) to nacre, the two yin-yang dots, four tapered muscular legs (#6a4a92 / #c4b3ee) with hooked nacre claws, a ribbed tail fin, tapered two-tine lavender antlers, a mane of fading flame-shaped locks, tapered whiskers, a modeled head (crown scales, lighter snout ridge and brows, eyes with a highlight, nostrils), and a head that turns toward the pointer.
- **Then:** the lily pads rise one by one (120ms stagger) and focus moves to the first one. Reduced motion skips straight to the dragon.

### Lily Pad Projects
Projects are hidden under lily pads around the dragon.
- **Lily pad:** a real `<button>` generated per `<article class="project">`: an SVG notched disc (radius 46 in a 100 viewBox, notch ±0.22rad) in the pad gradient (#6f9a52 → #3f6b3e → #24452e) with eight vein strokes and a pale rim, 5.5–8rem wide, and the project title under it in mincho 700 at 1rem. Pads drift 4px on a 7s alternate loop and cast a soft offset shadow on the pond floor, like every pond object. Place comes from fixed slots or `data-x` / `data-y` in percent.
- **Hover / Focus:** the leaf rises 3px and scales 1.06; the name turns lavender. Keyboard focus draws a 2px lavender ring around the leaf.
- **Open:** the pad turns 50° and sinks to 0.9, its rim goes lavender, a double ripple spreads from it, and the koi flee. The project sheet emerges from the leaf center as a growing circle (`clip-path`, 700ms expo-out), then its contents rise 8px and fade in after 220ms.
- **Project sheet:** a square night plate at 95% opacity with a 1px ghost-stroke border and no shadow, 34rem wide, set on the side opposite its pad (bottom-anchored full width on phones). Title in mincho, haze sentence, stack line in lavender, primary and ghost buttons, optional 16:10 image with a hairline border. A square 2.5rem close button sits top right.
- **Closing:** close button, Escape, a click on the water or on the same pad. Focus moves to the sheet title on open and back to the pad on close. Reduced motion opens and closes without the circle.
- **Without JavaScript:** sheets render as a ruled list, hairline above each, padding 2.25rem block.

### Wave Strip
A 40px band of the seigaiha tile repeated horizontally, placed between every region and above the footer. It is the only section divider.

### Koi Pond (signature)
A full-bleed canvas behind the hero: a painted water texture (seeded brush dabs oriented around the orbit center), 22 slow elliptical light streaks in lavender, two segmented koi following a breathing circular orbit opposite each other, ambient ripples, and lily pads on top (one placed on the orbit so the koi swim under it). Pointer movement emits ripples (one per 38px moved) and koi within 1.1 body lengths flee, speed up, then return to the orbit. A smaller masked copy in the contact band shows the two koi in a tight yin-yang, with no pads and 10 streaks. Animation pauses offscreen; reduced motion renders a single settled frame. A matching 480px seamless water tile is painted at load and layered under every section band.

### Night (signature)
When night falls in France (sun 6° below the horizon over Chartres, computed in absolute time; `<html data-time="night">`), the whole world shifts over about 3 seconds: every pond canvas lays a night wash (rgba(6, 4, 22, 0.45)); the painted About and Contact bands take a matching veil; body and footer go to #0b0820. Floating paper lanterns (tōrō nagashi, seen from above: dark wood base #2a1b2e, square paper, cross frame, the flame showing through the top) light up and drift in a zone kept clear of text, each pouring a warm glow onto the water (composited "lighter", so koi passing beneath are lit) with four trembling reflection strokes below it. Fireflies drift over the page on a fixed, click-through canvas, blinking pale yellow-green. A square lune/soleil button in the nav forces day or night; `?moment=nuit|jour` does the same for testing. Warm lantern light (#fff3d9 → #ffb36e, glow rgba(255, 176, 110)) and firefly light (rgba(240, 255, 170)) are the only warm colors in the system and appear only as light, never as UI.

### Floating Lanterns (guestbook)
The last section, 灯籠 "Lanternes flottantes": visitors leave a message, which becomes a lantern drifting on a full-section pond. Intro and form sit at left (the form on a square night plate, fields square with ghost-stroke borders, a 280-character counter); lanterns drift in the right part (below the form on phones), push gently apart, and still under the pointer or keyboard focus. Each lantern carries an invisible 2.75rem round button with a lavender ring on hover. Clicking opens a square night card beside it with the message in mincho, the name in lavender and the date. By day the lanterns glow faintly; at night fully. Messages are stored by the local server in `data/lanternes.json`.

## Do's and Don'ts

### Do:
- **Do** build every surface from the night-water violets and light it with an off-center radial gradient when a region needs focus.
- **Do** set headings in Shippori Mincho B1 and running text in Zen Kaku Gothic New, both self-hosted.
- **Do** separate regions with the seigaiha wave strip and open each with vertical kanji beside the headline.
- **Do** keep controls square with 1px borders and a 2px lavender focus ring offset 4px.
- **Do** draw icons as thin stroked SVG in currentColor.
- **Do** honor reduced motion by rendering the pond as one composed still frame.

### Don't:
- **Don't** add box shadows, glows or lift to controls or containers; depth stays inside the pond (the hero's 1px legibility text-shadow is the one chrome shadow).
- **Don't** use moss green anywhere except lily pads.
- **Don't** round buttons or containers; curves belong to the water and the koi.
- **Don't** introduce light or gray sections; the world is night water throughout.
- **Don't** embed, trace or adapt the user's reference illustration; all pond art is drawn for the site.
