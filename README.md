# Mohamed Hrymaz — new portfolio

A standalone, static portfolio built with semantic HTML, CSS, and vanilla JavaScript. The interface uses a dark mineral palette and an editorial layout, with an interactive Three.js orbital object as the single expressive centerpiece.

## Run locally

Open a terminal in this `new-portfolio` directory and start a local static server:

```sh
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000). You can also use a static server such as VS Code Live Server. A local server is recommended; simply opening the HTML file can restrict browser APIs.

The website does not require a build step or `npm install`. Three.js, GSAP, ScrollTrigger, Lucide, the Space Grotesk font, and the official Simple Icons are loaded from public CDNs. If external assets are unavailable, the site remains usable and the hero has a local SVG fallback; skill logos fall back to text marks.

## Structure

```text
new-portfolio/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── styles.css
    ├── images/
    │   ├── favicon.svg
    │   ├── floradesk-preview.svg
    │   ├── recipebook-preview.svg
    │   └── weather-preview.svg
    └── js/
        └── main.js
```

## Design notes

The layout is organized as a quiet field guide: a large left-aligned identity paired with a hand-shaped, irregular 3D planet and orbit lines, followed by project notes, a two-group skill index, study details and a learning path. Warm mineral greens are reserved for a few points of orientation rather than used as a neon highlight. The project preview art is original SVG illustration, not a claim to be a screenshot of the live applications.

## Verified projects

- FloraDesk — [GitHub](https://github.com/hrymaz/FloraDesk)
- Weather App — [GitHub](https://github.com/hrymaz/-Weather-villes)
- RecipeBook / Axios en Cuisine — [GitHub](https://github.com/hrymaz/Axios-en-cuisine)

Live demo links are intentionally omitted because none were verifiable from the existing project files. The Weather project uses Open-Meteo; RecipeBook uses Axios with DummyJSON. The FloraDesk repository's reviewed README describes inventory search, filtering, sorting and dashboard statistics.

## External assets

The Three.js, GSAP and ScrollTrigger scripts, Lucide icon script, Space Grotesk web font, and Simple Icons logos are served from external CDNs. Inline SVG project illustrations and favicon are local. The information and links in the website are available without animation or external logos.
# Mohamed-hrymaz
