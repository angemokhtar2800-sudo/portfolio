# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static site served on this machine only: `index.html` for content, styles written in SCSS under `scss/` and compiled to `css/main.css` (Sass), scripts in `js/` (pond, koi and dragon on canvas, lily-pad projects). `dev.js` recompiles SCSS on save and starts `server.js` (plain Node, bound to 127.0.0.1:3000); run with `npm run dev`. No deployment yet.

## Users

- **Recruiters, internship supervisors and work-study employers** looking for a developer student for an internship (stage) or a work-study contract (alternance). They skim quickly, often between other candidates, and decide whether to get in touch.

## Product Purpose

The personal portfolio of Ange Ait Mokhtar, a developer in the second year of a bachelor's degree (licence) in development and AI at La Manu. It presents who they are, their skills and their projects so that a recruiter can judge their level and get in touch for an internship or a work-study position. Success means a fitting recruiter reaches out.

## Positioning

The site is itself a sample of the work: a hand-built, animated, accessible page shows care and curiosity beyond the coursework. Every project shown must be real.

## Operating Context

- Visitors arrive from a CV, LinkedIn, a school platform or an application, on desktop or phone.
- The next step after visiting is contact for an interview.

## Capabilities and Constraints

- Language: French only.
- Owner: Ange Ait Mokhtar, displayed title "Développeur", 2nd year of licence, development and AI, La Manu.
- Based in Chartres, open to remote work.
- Looking for: internship (stage) and work-study (alternance). Not freelance.
- Languages shown on the page: HTML, CSS / SCSS, JavaScript, PHP, Python. Java was removed at the owner's request (2026-10-29).
- Program name: the owner confirmed "développement et IA" for the site (the CV's "Bachelor Chef de projet Création numérique" is not used).
- Background: passion for technology since high school, NSI specialty (numérique et sciences informatiques) at lycée.
- Day/night: the site follows real night in France (sun over Chartres) and has a manual toggle.
- Guestbook "Lanternes flottantes": visitors leave short messages (max 280 characters) that become floating lanterns. Stored locally by `server.js` in `data/lanternes.json`, shown immediately, removed by hand. Needs a Node host (or a PHP rewrite) once deployed.
- Open decisions: the projects to feature (names, descriptions, links), contact details (email, GitHub, LinkedIn), whether a CV download is offered, a photo, domain and hosting.

## Brand Commitments

Set by the user, binding:
- Japanese style.
- Two koi, one dark and one light, circling each other: they stand for the developer's astrological sign (Pisces) and for yin-yang. In the projects section they fuse into a guardian dragon.
- Violet is the main color, with blue and other supporting colors, plus aquatic elements (water, ripples, lily pads).
- The reference illustration the user supplied is mood reference only, likely another artist's work: never embed or trace it. All koi and pond artwork on the site is authored for the site.

## Evidence on Hand

- CV: `cv/CV-Ange-Ait-Mokhtar.pdf`, offered as a download. The site uses its experience (internship in communication and programming at Grand Litier, Chartres, 2026, 9 weeks; one-month fixed-term job as order picker at Drive Intermarché, 2025), its bac (général, physique-chimie and NSI, 2025), languages (French, English, Spanish), software (VS Code, Office, Adobe) and interests.
- Contact: email angemokhtar2800@gmail.com. No GitHub or LinkedIn yet. The phone number and birth date in the CV are deliberately not published on the page.
- Projects: the first lily pad is the portfolio itself ("Ce portfolio": canvas pond, koi and dragon, day/night over Chartres, Node guestbook; HTML, SCSS, JavaScript, Node.js). No live link or repository yet, so its buttons point inside the page. The other two pads are honest "coming soon" placeholders, not fake projects.
- No testimonials, grades or metrics: do not invent them.

## Product Principles

1. Show real work: every project points to a live link or a repository.
2. A recruiter finds who Ange is, what he knows and what he is looking for within seconds.
3. The site's own craft (speed, accessibility, responsive behavior) is part of the portfolio.
4. Contact is always one step away.

## Accessibility & Inclusion

No specific requirement stated. Aim for WCAG 2.2 AA.
