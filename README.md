# CV Studio (website)

A CV maker that runs entirely in your browser — plain HTML, CSS and JavaScript, no libraries, no server.

## Run in VS Code
1. File → Open Folder… → choose this `cv-studio` folder.
2. Easiest: right-click `index.html` (the landing page) → **Open with Live Server** (install the "Live Server" extension), or just double-click `index.html` to open it in your browser.

## Features
- Live A4 preview, 4 templates, 6 accent colours, dark mode
- Photo upload with crop/zoom and Circle / Rounded / Square shapes
- Personal details, summary, experience, projects, education, certificates, skills, languages, interests, references
- Month/year pickers (From / To / Present), clickable named links, city per job
- English / Norwegian for both the app and the CV
- Export **PDF** (browser print → "Save as PDF", turn on *Background graphics*), export **Word (.docx)**
- Save draft (`.cvs`) and import drafts or Word files made by CV Studio (also works with the desktop app)
- Autosaves in your browser; "New CV" starts from scratch

Note: a PDF cannot be imported back — keep a draft or the Word file for later editing.

## Files
- `index.html` – landing page ("Create my CV" opens the app)
- `app.html` – the CV editor
- `css/landing.css`, `js/landing.js` – landing page styles and script
- `css/style.css` – app + CV template styles
- `js/data.js` – texts (EN/NO), sample data, helpers
- `js/render.js` – builds the A4 pages (preview, thumbnails, print)
- `js/docx.js` – Word export/import (no libraries)
- `js/app.js` – the app logic
- `assets/` – logos and the social-share image
- `robots.txt`, `sitemap.xml`, `llms.txt` – search engine and AI crawler files
