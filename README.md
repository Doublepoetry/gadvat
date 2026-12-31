# Gadvat · गडवाट

**The forts, treks and waterfalls of Maharashtra, Goa and Karnataka as open data: 328 places, in English, Marathi and Hindi.**

महाराष्ट्रातील गडकोट, खुल्या माहितीच्या रूपात.

Each place is a folder you can read here on GitHub: its history, water, food, how to get there, the ways up with their time and climb, and the page every fact was read on. The Gadvat site and app are built from this repository.

**Something wrong or missing?** [Pick a form](https://github.com/Doublepoetry/gadvat/issues/new/choose), no git needed, or edit the file in your browser: [CONTRIBUTING.md](CONTRIBUTING.md) shows how.

| Form                 | Use it to                                                |
| -------------------- | -------------------------------------------------------- |
| **Add history**      | add facts, events or people, with your sources           |
| **Add photos**       | suggest photos from Wikimedia Commons                    |
| **Fix fort details** | correct a wrong location, name, type or district         |
| **Suggest a route**  | share a way up: base village, time, difficulty, GPX file |

> **Before you walk:** paths, water and closures change, and some of this is wrong. Ask locally, and don't rely on this data alone on a cliff or in the monsoon.

## One place's folder

[`india/maharashtra/forts/rajgad`](india/maharashtra/forts/rajgad) is Rajgad. Treks are under `treks/`, waterfalls under `waterfalls/`. The forts of Goa are under [`india/goa`](india/goa/forts), those of Karnataka under [`india/karnataka`](india/karnataka/forts).

| File                                                          | What it holds                                                      | Written by             |
| ------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------- |
| [`README.md`](india/maharashtra/forts/rajgad/README.md)       | What a visitor reads, in English. Start here                       | People                 |
| `mr.md`, `hi.md`                                              | The same in Marathi and Hindi                                      | People                 |
| [`sources.yaml`](india/maharashtra/forts/rajgad/sources.yaml) | The page each line was read on, and the day                        | People                 |
| `place.yaml`                                                  | The pin and the ids                                                | People                 |
| `trails/<way>.yaml`                                           | How a way up is put together                                       | People                 |
| [`TRAILS.md`](india/maharashtra/forts/rajgad/TRAILS.md)       | Every way up with its length, climb, time and grade                | The site's jobs        |
| `trails/<way>.geojson`                                        | A way's line, which GitHub draws on a map                          | The site's jobs        |
| `osm.json`, `measured.json`                                   | What is around it from OpenStreetMap; pincode, page views, heights | The site's jobs        |
| `photos.yaml`                                                 | Each photo's author and licence on Wikimedia Commons               | `npm run commons:sync` |

[FORT_SCHEMA.md](FORT_SCHEMA.md) explains every heading and field.

Beside the places, `shared/` has what belongs to more than one of them: place names in Devanagari, the roads in, our fixes to OpenStreetMap, and the days the sources were read. `checks/` has the rules every place must meet:

```bash
npm install
npm run check   # Node.js 24
```

## Licence

Use it for anything, with credit to **Gadvat contributors** and a link here. The texts are [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), the map data is [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) (© OpenStreetMap contributors), the checks are [MIT](checks/LICENSE). Photos are not in here, and each has its own licence. [LICENSE.md](LICENSE.md) goes file by file.

## Where it comes from

The first 240 places are from the original Gadvat site. The data was then collected in a private repository from October 2026. Its history was brought in here under the owner's name, with older versions cleaned and moved into today's folders.
