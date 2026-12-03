# Łomża Snow Globe — Advent of AI Slop (Day 3)

A vintage 3D snow globe celebrating **Łomża, Poland**, built for Day 3 ("Snow globe") of [Advent of AI Slop](https://advent-of-slop.quesma.com/day/3/).

## What was built

- **3D Miniature of Łomża** ([Three.js](https://threejs.org/)):
  - Perched on the snowy Narew escarpment (*Skarpa Nadnarwiańska*) overlooking a winding winter **Narew River** with an arched river bridge and wooden marina pier.
  - Landmarks: **Cathedral of St. Michael the Archangel** (*Katedra św. Michała Archanioła*) and belfry in Mazovian red brick, the classicist **Old Town Hall (*Ratusz*)** with clock tower and dome, **Stary Rynek** arcaded pastel townhouses (*kamienice z podcieniami*), **Hala Kultury**, **Pałac Biskupi**, **Ławeczka Hanki Bielickiej** (bronze bench statue of Hanka Bielicka in her signature wide-brimmed hat), Stary Rynek fountain, Christmas market stalls, and municipal Christmas tree.
- **Heirloom Antique Gold Base**:
  - Turned antique gold and burnished bronze pedestal incrusted with traditional Polish Christmas reliefs (*Gwiazda Betlejemska*, *Choinka*, *Opłatek i Sianko*, *Dzwonki*, *Świeca*, *Bombki*, and Kurpie-inspired *wycinanka* filigree), a rotating wind-up music box key, and an engraved **ŁOMŻA** nameplate.
- **Interactive Snow, Lights & Polish Folk Carols**:
  - **Shake Globe** (`Space` or button): Rocks the globe, swirls snow inside the crystal dome, and turns on all building windows, lamps, and tree lights. After 10 seconds of snowfall, the snow slows down and stops gradually while the lights dim off.
  - **Polish Carols** (Web Audio API music box): Plays a medley of traditional Polish *kolędy* (*Przybieżeli do Betlejem*, *Dzisiaj w Betlejem*, *Lulajże, Jezuniu*, and *Wśród nocnej ciszy*), starting with a different carol each time you turn the music on, with the active/queued title shown beneath the button.
- **Archival Łomża Backdrop**:
  - A slow, cross-fading slideshow of 10 public-domain black-and-white historical photographs of Łomża (1912–1924) behind the globe.

## Sources

- **3D Rendering**: [Three.js](https://threejs.org/) (`three` v0.187.0)
- **Typography**: [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) and [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) via Google Fonts
- **Music**: Traditional Polish Christmas carols (*Przybieżeli do Betlejem*, *Dzisiaj w Betlejem*, *Lulajże, Jezuniu*, *Wśród nocnej ciszy*), synthesized client-side using the browser [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- **Archival Black-and-White Photographs of Łomża** (all Public Domain via Wikimedia Commons):
  - [Łomża Stary Rynek (1), 1912](https://commons.wikimedia.org/wiki/File:%C5%81om%C5%BCa_Stary_Rynek_(1)_1912.jpg)
  - [Łomża Stary Rynek (2), 1912](https://commons.wikimedia.org/wiki/File:%C5%81om%C5%BCa_Stary_Rynek_(2)_1912.jpg)
  - [Łomża — Kościół farny (Katedra), 1924](https://commons.wikimedia.org/wiki/File:Lomza_-_kosciol_farny._1924_(79273751).jpg)
  - [Łomża — Wjazd od Piątnicy, 1916](https://commons.wikimedia.org/wiki/File:Lomza_-_wjazd_od_Piatnicy._1916_(79273426).jpg)
  - [Łomża — Rynek Pocztowy, 1913](https://commons.wikimedia.org/wiki/File:Lomza_-_rynek_Pocztowy._1913_(79273614).jpg)
  - [Łomża — Aleja Główna, 1914–1918](https://commons.wikimedia.org/wiki/File:Lomza_-_Aleja_Glowna._1914-1918_(79274753).jpg)
  - [Łomża — Deptak, 1912](https://commons.wikimedia.org/wiki/File:Lomza_-_deptak._1912_(109093600).jpg)
  - [Łomża — Klasztor Panien Benedyktynek, 1916](https://commons.wikimedia.org/wiki/File:Lomza_-_klasztor_Panien_Benedyktynek._1916_(79273555).jpg)
  - [Łomża — Widok na Górę Kapucyńską, 1912](https://commons.wikimedia.org/wiki/File:Lomza_-_widok_na_gore_Kapucynska._1912_(79273577).jpg)
  - [Łomża — Kościół o.o. Kapucynów, przed 1924](https://commons.wikimedia.org/wiki/File:Lomza_-_kosciol_o._o._Kapucynow._przed_1924_(79273841).jpg)

## How it was made

- **Model**: Gemini 4 Hydrogen (High)
- **Agent**: Antigravity
- **Tokens used**: ~532,814 input tokens, ~137,896 output tokens, and ~8,394,949 cache-read tokens (logged across the build session prior to final commit)

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build    # typecheck and build to dist/
```
