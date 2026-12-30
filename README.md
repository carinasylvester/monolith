# MONOLITH

[Visit MONOLITH](https://carinasylvester.github.io/monolith/) · [Virtual gallery](https://carinasylvester.github.io/monolith/#Gallery) · [Light study](https://carinasylvester.github.io/monolith/#Light)

**A digital museum of brutalist architecture** · Eight buildings, four essays and a concrete pavilion that changes with the sun.

![The entrance, with a single figure beneath a cantilever](docs/Home.webp)

The first scale in the museum is a person on the stairs. Inside, a gallery puts buildings from four countries into the same room. A visitor can move from an urban skyline to a model on a plinth, then zoom in until a single shuttering joint fills the screen.

[Installation](#installation) · [Technical design](#technical-design) · [Collection and credits](#collection-and-credits) · [Deployment](#deployment)

## Visit

| Space | Interaction |
| --- | --- |
| Entrance | Scroll through the approach or choose Enter exhibition for the first gallery bay. The symbol in the header returns home. |
| Gallery | Use the arrow buttons, left and right keys or horizontal swipes. The segmented strip jumps to any exhibit. Select a photograph for a close-up, then choose Building record for the catalogue. Select the plinth for a model. The same destinations are available as text links. |
| Archive | Select a numbered leader on the map or a row in the list. Combine country, architect and completion decade filters. Use arrow keys and Enter to choose an option or Escape to dismiss the list. |
| Light study | Move the sun in quarter-hour increments from 06:00 to 18:00. Orbit to watch light enter the roof slots. |
| Material study | Compare four surfaces under raking light. Drag and zoom to examine the grain. |
| Models | Open the photograph beside the building name. Choose Material or Wireframe. The independent Exploded view switch works with either display mode. |
| Essays | Read about the material record, architectural legibility, public housing and the decisions behind repair. |

![The gallery showing the Barbican photograph and its massing study](docs/Gallery.png)

## Installation

Use Node.js 22.12 or newer in the 22 series and npm. The site uses local assets and needs no credentials.

```sh
npm ci
npm run dev
```

The studio views support drag, pinch and wheel input. With focus on the stage, use arrow keys to orbit and + or − to zoom. Escape dismisses the menu. System reduced-motion preferences turn off the entrance travel and gallery tween. With WebGL 2 unavailable, static imagery and the catalogue remain available.

## Technical design

- **React, TypeScript and Vite** render document pages with hash navigation. Each catalogue record has a stable URL such as `#Work/2`. The map and immersive rooms load on demand.
- **Entrance.tsx** projects a fictional architectural plate onto a hand-authored relief mesh. A GLSL shader reconstructs plate coordinates from the initial projection. GSAP ScrollTrigger moves the perspective camera toward the recess. This view is composed for the entrance path only.
- **Room.tsx** uses React Three Fiber and Drei. The camera slides through eight bays with one fixed lighting rig and a shared static shadow map. A second, fully modelled pavilion uses a directional sun, hemisphere fill, shadow maps, fog and a changing sky. Its clock is an illustrative solar arc without a geographical calibration.
- **Models.tsx** describes building masses as dimensioned primitives. Each set drives the gallery sculpture, interactive model and SVG elevation. The drawings are interpretive and omit detail. Dimensions are relative and unsuitable for measurement.
- **concrete.ts** generates seeded texture samples from noise at different scales, directional grain, stone fragments, streaks and pores. The gallery and pavilion use separate photographic PBR maps for colour, normals, roughness and ambient occlusion.
- **Map.tsx** projects Natural Earth land geometry with D3. Numbered leader lines separate nearby locations. The same records drive the keyboard-accessible list.
- **Rendering budget** uses demand-driven WebGL, targets 2–3× density across all rooms within an 8.5 megapixel budget, and caches shared textures. The main JavaScript bundle includes Three.js and exceeds Vite’s default 500 kB warning threshold before gzip.

![Pavilion at morning light](docs/Light.png)

![National Theatre model and reference photograph](docs/Models.png)

![Exploded wireframe study](docs/Wireframe.png)

The physical buildings are real. Each digital study selects a few visual features. The Barbican model shows three triangular towers with a simplified podium. Habitat 67 samples the staggered module pattern. Façade rhythms, site layouts and relative heights are approximate. Exploded views are diagrammatic and do not describe construction sequences.

## Collection and credits

Construction ranges follow the listed projects, including phased work at the Barbican and Habitat 67. The latter opened at Expo 67 and its heritage record extends to 1970. Essays are original interpretations. See also [MoMA on brutalist architecture](https://www.moma.org/collection/terms/brutalist-architecture).

Each photographer link opens the original Wikimedia Commons file and attribution history. Photographs were resized and encoded as WebP. The exhibition also uses cropped and monochrome presentations. All image adaptations retain the indicated licence, including in screenshots.

| Building and architectural source | Photograph | Licence |
| --- | --- | --- |
| [Barbican Estate](https://historicengland.org.uk/listing/the-list/list-entry/1352667) | [Tilman2007](https://commons.wikimedia.org/wiki/File:1352667_II_BARBICAN%2C_John_Trundle_Court%2C_Bunyan_Court_City_of_London_London_20250613_0001.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Boston City Hall](https://www.archdaily.com/117442/ad-classics-boston-city-hall-kallmann-mckinnell-knowles) | [Ajay Suresh](https://commons.wikimedia.org/wiki/File:Boston_City_Hall_%2854958978424%29.jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Habitat 67](https://memento.heritagemontreal.org/en/site/habitat-67/) | [Daniel Lawrence Lu (Dllu)](https://commons.wikimedia.org/wiki/File:Habitat_67_2019_dllu_01.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [National Theatre](https://www.heritageoflondon.org/projects/the-national-theatre) | [Doyle of London](https://commons.wikimedia.org/wiki/File:Royal_National_Theatre%2C_London_%28Southwest_View_-_01%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Western City Gate](https://www.stanovanje.gov.rs/doc/energetska-efikasnost/Publikacije/Videti%20energiju.pdf#page=40) | [kallerna](https://commons.wikimedia.org/wiki/File:Genex_Tower_18.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Geisel Library](https://today.ucsd.edu/story/five-decades-countless-memories) | [belisario (Flickr)](https://commons.wikimedia.org/wiki/File:Geisel_Library%2C_UCSD.jpg) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| [Trellick Tower](https://historicengland.org.uk/listing/the-list/list-entry/1246688) | [Ethan Nunn](https://commons.wikimedia.org/wiki/File:Trellick_Tower_front_view_%28colour_brightness_adjust%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Breuer Building](https://whitney.org/about/breuer-building) | [Ajay Suresh](https://commons.wikimedia.org/wiki/File:MET_Breuer_%2848377070386%29.jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |

![Habitat 67 catalogue page with image by Daniel Lawrence Lu](docs/Habitat.png)

- The entrance image is original AI-generated artwork for this fictional institution. The archive contains documentary photographs.
- [Concrete Wall 009](https://polyhaven.com/a/concrete_wall_009) from Poly Haven supplies the four 2K gallery and pavilion maps under [CC0](https://polyhaven.com/license).
- [World Atlas](https://github.com/topojson/world-atlas) supplies the simplified land outline from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/), public domain.
- Typography uses local system fonts. Dependency licences are distributed with their npm packages. No general licence for reuse of the original project code is specified.

## Deployment

GitHub Actions builds and publishes the site to GitHub Pages on every push to `main`. To deploy a fork, select GitHub Actions under Settings → Pages. For a local production preview, run the following commands.

```sh
npm run build
npm run preview
```

Publish the contents of `dist/` to any static server, including a GitHub Pages project directory. The build uses a relative base and the hash routes need no server rewrites. On a hosted build service use `npm ci && npm run build` and select `dist` as the output directory. Use HTTP for local previews.

### Browser checks

With preview running and Google Chrome installed, run `npm test` in a second terminal. The Playwright smoke test targets `http://localhost:4173/`. Set the `URL` environment variable to test another build. It exercises the entrance, gallery controls, filters, image decoding, model modes, material selector, time slider and reduced-motion phone layout. Screenshots here were taken in Chrome.
