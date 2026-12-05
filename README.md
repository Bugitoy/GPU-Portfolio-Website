# Lefika Moalosi — GPU teardown portfolio

A portfolio told as a layer-by-layer teardown of an Nvidia 5090: rack → card → cooler → board → package → die → SM → logic cells → transistor → atoms. Each layer has a panel of portfolio copy beside it. There is also a blog at `/blog`. Built with Next.js (App Router).

![Layer 1, the rack: the opening panel beside a server rack with one GPU server highlighted](docs/screenshots/rack.jpg)

| | |
| --- | --- |
| ![Layer 3, the cooler: the card exploded into shroud, fans, fin stacks, vapor chamber and PCB, beside the Education panel](docs/screenshots/cooler.jpg) | ![Layer 6, the die: the GPU die floor plan with one SM highlighted, beside the Past Projects panel](docs/screenshots/die.jpg) |
| ![Layer 8, logic cells: copper metal wiring over rows of standard cells, beside the Leadership panel](docs/screenshots/logic.jpg) | ![Layer 10, atoms: a silicon lattice with free electrons, beside a letter of recommendation](docs/screenshots/atoms.jpg) |

![The blog: one card for the Study-Talk series, linking its three parts](docs/screenshots/blog.jpg)

Screenshots are in `docs/screenshots/`.

## Running

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
npm run format         # Prettier; format:check to check only
```

## How the teardown works

- The whole illustration lives in one 640×560 **world box** (`.world`) that always fits the viewport. Sizes are in `cqw`: 1cqw is 6.4 world units.
- `.world` carries the state as classes: `level-N` (the layer on screen), `from-N` (the layer it came from) and `dir-fwd` / `dir-back`. The CSS keys every transition off these.
- **Layers 0–3** (rack, card, cooler, board) are one CSS 3D scene. Changing `level-N` moves the camera and the parts, all in CSS.
- **Layers 4–9** (package → atoms) are separate _zoom layers_. Each one starts exactly inside the highlighted part of its parent. A step between two of them is a camera zoom. `useLayerSteps` runs one clock per step and writes `--zoom-progress` and `--zoom-scale` onto the parent and child layer each frame. `zoom.css` turns those into matching transforms.
- Each layer gets a position class: `is-next`, `is-active` or `is-past`. The layer on screen and the one just left are also `is-live`; the CSS skips painting the rest.
- Deep layers lie flat while the camera moves and tilt up into 3D once they settle. Parts that only make sense when settled carry `settled-only`; parts shown only mid-zoom carry `zoom-only`.

## Code map

```
app/
  layout.tsx              fonts (next/font) and metadata
  page.tsx                the home page: renders <Teardown />
  globals.css             imports every stylesheet below, in cascade order
  styles/
    teardown/             each file opens with a contents list
      layout.css          palette, site header, grid, captions, viewport
      world.css           the world box, layer stacking, shared pieces (.face, .svg-defs)
      rack.css            layer 0
      card.css            layers 1–3, and their callouts
      zoom.css            camera zooms: layer positions, the zoom clock, one rule pair per step
      deep-layers.css     layers 4–9: tilt, label timing, materials
      svg.css             SVG drawing kit: label text, leaders, boxes, strokes, animated loops
      panels.css          the copy panels
      chrome.css          field-of-view rail, footer, layer dots, step buttons
      keyframes.css       every animation
      responsive.css      breakpoints and reduced motion (last, so it wins)
    blog/
      blog.css            /blog list and post pages
      post.css            rich blocks used inside posts (figures, diagrams, charts, trees)
  blog/
    layout.tsx            blog frame: shared header, own scroll container
    page.tsx              /blog: the post list
    [slug]/page.tsx       one post (statically generated from posts.tsx)
    posts.tsx             the list of posts: add an entry here to publish
    _study-talk/          the Study-Talk series (private folder, not a route)

components/
  SiteHeader.tsx          the header on every page
  teardown/
    Teardown.tsx          the home page component: puts the pieces below together
    levels.ts             the ten layers (name, field of view, caption) and their position classes
    useLayerSteps.ts      the step queue and the camera-zoom clock
    useStepGestures.ts    mouse wheel and swipe → one step
    Captions.tsx          "this is a [datacenter]" above the illustration
    FovRail.tsx           the field-of-view scale on the right
    Footer.tsx            legend, layer dots, Back / Dissect
    Panels.tsx            picks the panel for the current layer
    panels/               one file per layer's copy (RackPanel … AtomsPanel)
    Scene.tsx             the illustration: every layer, stacked
    scene/
      Face.tsx            one flat face of a 3D part, sized in cqw
      Rack.tsx            layer 0       → rack/ (Cabinets, Drawer, Labels)
      Card.tsx            layers 1–3    → card/ (Pcb, Bracket, VaporChamber, Fins, Fans, Shroud, Labels)
      Package.tsx         layer 4
      Die.tsx             layer 5
      SM.tsx              layer 6
      Logic.tsx           layer 7       → logic/MetalStack (rails and metal wires, from two tables)
      Transistor.tsx      layer 8
      Atoms.tsx           layer 9

public/blog/              post thumbnails and screenshots
```

## Common changes

- **Edit a layer's copy:** `components/teardown/panels/<Layer>Panel.tsx`.
- **Change a caption, a field of view or a layer name:** `components/teardown/levels.ts`.
- **Tune the zoom speed or step timing:** the constants at the top of `components/teardown/useLayerSteps.ts`.
- **Change a layer's tilt once settled:** the `--tilt` rules near the top of `app/styles/teardown/deep-layers.css`.
- **Publish a blog post:** add an entry to `app/blog/posts.tsx`. Its `body` is JSX. Put images in `public/blog/` and use a 1200×630 thumbnail.
- **Blog text size:** `.blog-body` in `app/styles/blog/blog.css`.

## Conventions

- Class names describe what they style: `layer-package`, `tilt-stage`, `label-box-accent`. A 3D part's faces use `-top`, `-side` (front) and `-edge` (right) suffixes, e.g. `package-top`. State classes start with `is-`.
- The order of the imports in `globals.css` matters: at equal specificity, a later file wins.
- Faces are placed with 4-decimal `cqw` values. `Face` rounds ties to even, which is how the original hand-placed values were rounded, so generated faces match them exactly.

The original design export (`Main.dc.html` and its runtime) is in git history before the Next.js conversion.
