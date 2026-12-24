# Arindam Biswas

Personal corner of the internet: a little about my work as a software engineer, a collection of photographs, and a few small things I've made. Built for the web, maintained by me, and probably read mostly by me too.

**Live site:** [rbarindam.github.io](https://rbarindam.github.io)

## What's here

- **Photography** — frames gathered between trains, monsoons, and quiet afternoons, with filters and a full-size viewer.
- **Laboratory** — personal projects: [Bookmarks](https://rbarindam.github.io/bookmarks/), [Family Tree](https://rbarindam.github.io/family-tree/), and [Hearth](https://rbarindam.github.io/hearth/).
- **Journey** — experience, technical expertise, and education.
- **About** — a few notes on simplicity, perception, and stillness.

The site is intentionally lightweight: plain HTML, CSS, and vanilla JavaScript, with no framework, build step, or project dependencies. It includes responsive navigation, light/dark themes, and reduced-motion support.

## Run it locally

No install needed. Just open the index.html file in browser.

## A map of the files

```text
.
├── index.html       # Page content and gallery entries
├── styles.css       # Layout, typography, and themes
├── main.js          # Navigation, gallery, theme, and other interactions
├── favicon.svg
├── robots.txt
└── images/
    ├── portrait.jpg
    ├── lab/         # Project preview images
    └── photos/      # Full-size photographs and gallery thumbnails
```

## Keeping it current

Most edits happen directly in `index.html`, `styles.css`, or `main.js`. The gallery entries live in the HTML; each photograph points to a full-size image and a matching file under `images/photos/thumbs/`. Keep those paths and the photo's title, description, and category in sync when adding or replacing a frame.

This repository is published as a static GitHub Pages site. There is no separate build or deploy command.

## A small note

This is a personal site, not a supported product or a general-purpose template. You're welcome to look around; if something here catches your eye, [say hello](mailto:rb.arindam@gmail.com). The photographs and personal material are © Arindam Biswas; please don't reuse them without permission. No separate software license is provided.
