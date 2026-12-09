# Gingerbread Village

A winter postcard for the 12 Days of Guildmas. Explore four candy cottages in a
snowy pine valley, then shake the snow globe to send the flakes and its little
gingerbread villager into the air.

## Preview locally

Open `index.html` in your browser, or serve the repository root:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Move the pointer through the snow, click or
tap the village, or activate **Shake the snow globe** with Enter or Space.
**Pause motion** stops the snow and chimney smoke. If your device already
requests reduced motion, the scene starts still and shaking gives a text
confirmation instead.

## Publish to GitHub Pages

After merging, open **Settings → Pages** in the GitHub repository. Under
**Build and deployment**, choose **Deploy from a branch**, select **`main`** and
**`/ (root)`**, then save. When the Pages deployment finishes, visit
<https://tachote.github.io/guildmas-village/>.

The page is plain HTML, CSS, inline SVG and canvas. There are no dependencies,
external assets, tracking, or build steps.
