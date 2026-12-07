# Xenolith

Alien planet survival prototype (three.js r170, no build step).

## Publish on GitHub Pages
1. Create a new public repository on GitHub.
2. Upload `index.html`, `main.js` and `README.md` to the repository root.
3. Open Settings, then Pages. Under Build and deployment choose Deploy from a branch, branch `main`, folder `/ (root)`, then Save.
4. After a minute your game is live at `https://YOUR-NAME.github.io/REPOSITORY-NAME/`.

## Run locally
Modules do not load from file://, so serve the folder:
`python3 -m http.server 8000` then open http://localhost:8000

Press G in game to toggle cinematic rendering (ambient occlusion, bloom, light shafts).
