# Fort Data Schema

How a fort, a trek or a waterfall is written down in Gadvat. Each place is one folder, and what a person reads is in its `README.md`, so GitHub shows it as a page.

## The folder

```
india/<state>/<forts|treks|waterfalls>/<place>/
```

The folder's name is the page's address: `india/maharashtra/forts/rajgad` is `/forts/rajgad`. Use the first name in small letters, without the bracket and a closing "Fort", with a `-` between words.

**An address once given never changes**, so the folder keeps its name when the place is renamed. No two places share one, in whatever state or kind: a newcomer whose name is taken adds its district (`devgad-uttara-kannada`), and the check says so.

| File                   | What it holds                                                  | Written by             |
| ---------------------- | -------------------------------------------------------------- | ---------------------- |
| `README.md`            | Everything a visitor reads, in English                         | You                    |
| `mr.md`, `hi.md`       | The same in Marathi and in Hindi                               | You                    |
| `place.yaml`           | The number, the map points and the OpenStreetMap ids           | You                    |
| `sources.yaml`         | The page each line was read on, and notes on how we settled it | You                    |
| `trails/<way>.yaml`    | How a way up is put together, where it is set by hand          | You                    |
| `photos.yaml`          | Each photo's size, author and licence                          | `npm run commons:sync` |
| `osm.json`             | What comes from OpenStreetMap                                  | Our jobs               |
| `measured.json`        | The pincode, the page views and the plan's height contours     | Our jobs               |
| `trails/<way>.geojson` | A way's line and the waypoints along it                        | Our jobs               |
| `TRAILS.md`            | Every way up with its km, climb, time and grade, to read       | Our jobs               |

**Our jobs** are scripts in the site's own repository, which isn't public. The maintainers run them, so what they write is never your work: say in your pull request that a pin, a way or a height changed. Never edit a file a job writes, as its next run undoes the edit. The days the jobs last read their sources are in `shared/read.json`.

`india/maharashtra/forts/rajgad` is the complete example of a fort, `india/maharashtra/treks/sandhan-valley` of a trek and `india/maharashtra/waterfalls/devkund` of a waterfall. `npm run check` checks every folder, and names the file and line of what is wrong.

## `README.md`

```markdown
---
name: Rajgad Fort
type: Hill Fort
district: Pune
region: Western Maharashtra
height: 1394 m
built: 'Shivaji Maharaj, 1646-47; older Murumbdev'
---

# Rajgad Fort

Padmavati, Suvela and Sanjivani machis

## Associated with

Shivaji Maharaj's first capital, about 25 years

## History

Rajgad began as Murumbdev, a hill the young Shivaji took in the 1640s …

## Water

- On top: The tanks opposite the Padmavati temple hold drinking water all year.
```

### The top block

| Field           | Needed | Format                                                                                                                     |
| --------------- | ------ | -------------------------------------------------------------------------------------------------------------------------- |
| `name`          | Yes    | `Raigad Fort`, not `Raigad`                                                                                                |
| `type`          | Yes    | See [Types](#types)                                                                                                        |
| `district`      | Yes    | See [Districts](#districts); may be left out where nobody knows the location                                               |
| `region`        | No     | See [Regions](#regions)                                                                                                    |
| `also called`   | No     | A list of other names, in any script. Search finds the place by them; they are not shown                                   |
| `built`         | No     | Builder or period: `Nizam Shahi; present fort 1559`. Not on a trek or a waterfall                                          |
| `height`        | No     | `1394 m`, only where the map's own height is wrong: see [The top's height](#the-tops-height)                               |
| `terrain`       | Treks  | `forest` or `hill`, on every trek: its icon and the words "Hill trek" follow it                                            |
| `goes to`       | No     | A trek: `peak`, `pass`, `valley`, `cave` or `pinnacle`; leave out when none fits                                           |
| `river`         | No     | A waterfall's river                                                                                                        |
| `drop`          | No     | A waterfall's drop: `200 m`                                                                                                |
| `flows`         | No     | The months a waterfall flows: `July to November`; left out where no source settles it                                      |
| `from the road` | No     | `true` on a waterfall seen from the road: no walk is routed                                                                |

`drop` and `flows` need their page in `sources.yaml`.

### The text

The heading `#` is the place's name. Under it comes the first line: one line, shown on the map card and the panel. Then, in this order:

| Heading              | What goes there                                                     |
| -------------------- | ------------------------------------------------------------------- |
| `## Associated with` | People and events, a few words                                      |
| `## History`         | The fort at its height, 160–200 words. Not on a trek or a waterfall |

Write them as plain text: they are shown as written, without markdown formatting. Every other heading holds lines that start with `- `.

### The facts

What a walker needs to know. Say it in your own words, never the page's.

| Heading                            | How a line starts                                                                                                                      |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `## In short`                      | `Water:`, `Stay:`, `Rules and closures:` or `How to reach:`: see [Short answers](#short-answers)                                       |
| `## Water`                         | `At the base:`, `On the way:` or `On top:`                                                                                             |
| `## Best months`                   | The first and last month: `October to March`; a `:` and a sentence may follow. May wrap the new year                                   |
| `## Rope`, `## Guide`              | `Needed` or `Not needed`; a `:` and a sentence may follow. A page's silence is not a "Not needed"                                      |
| `## Rules and closures`            | `Fee:`, `Permit:`, `Closure:`, `Hours:` or `Rule:`. A closed season: `Closure, June to September:`                                     |
| `## Food`, `## Stay`               | As for Water                                                                                                                           |
| `## How to reach`                  | `By bus:`, `By jeep:`, `By road:`, `By train:` or `By boat:`, the way to the base village; `Boats from:` is [its own line](#an-island) |
| `## Railway station`, `## Airport` | The ones the page sends trekkers to; no label                                                                                          |
| `## Mobile signal`                 | A label as for Water, or none                                                                                                          |
| `## Other walking times`           | `Time in the sources:`, for a time that names no way: see [Times](#times)                                                              |

Where a page says there is none, say so in the label: `- On top, none: No food on the fort: bring your own.`

**No source, no line.** Every line has its page and the day it was checked in [`sources.yaml`](#sourcesyaml); the check fails on one that has none, so leave out what has no source. The same holds for a place: one that cannot reach this bar stays off the list.

**Every topic is answered.** One that has no line is named under one of these two headings; the check fails on a silent gap. The two take a line like any other, and the second is not shown on the site:

- `## Where sources disagree`: `- Water: Trekshitiz says the tanks last all year; Durgbharari says they are dry by March.` Where two pages disagree, write no line under the topic: the check names both. One about Water, Stay, Rules and closures or How to reach stands on a fort's page under a "Sources disagree" tag ("Check first" for the rules), so write it for visitors, naming who says what, in all three languages. The others may be in English only. A check about How to reach that is only over the road (a distance, its state) starts `How to reach, by road:`, so the bus row still says "Not known".
- `## Not found yet`: `- Best months`, or a part of a topic, `- Water, on top`, where no page says. It is a to-do list for anyone who has been there.

Rope, Guide and walking times are asked only of a Hill Fort, a Forest Fort and a Trek.

The nearest railway station and airport in a straight line are not written by hand: a job reads them from OpenStreetMap into `osm.json`.

#### Short answers

A fort's page shows Water, Stay, Rules and closures and How to reach as four closed rows, Before you go, each with a short answer from `## In short`. A topic with lines needs one, and one without takes none; How to reach needs one only where a line is by bus, jeep, train or boat.

At most 40 characters in each language, with no full stop. It says only what the lines say, and no more surely. What stops or surprises someone comes first: no water, closed, a permit. Change a line and its short answer is read again with it.

A trek and a waterfall have no such rows and take no `## In short`. A phone folds their Rules and closures into one row per kind instead, whose answer is an `In short` line indented under each line. It says only what the line says, with its year where the line has one. Leave it out on a line a newer one replaces: it is still there when the row is opened.

```markdown
- Closure, June to September: Was closed by the Forest Department for the monsoon in 2024, June to September.
  - In short: June to September 2024
```

### Ways up

`## Ways up` lists the ways a person wrote down, one `###` heading each. The ways the trail job finds on OpenStreetMap by itself aren't here: `TRAILS.md` has them all.

```markdown
## Ways up

### Gunjavane, through Chor Darwaza

- Ends at: Balekilla
- Time shown: 2 to 3 hours, one way
- Time in the sources: 2.5 hours, one way. Gunjavane to Padmavati machi through Chor Darwaza, about 2.5 hours.
- Grade: hard
```

The heading is where the way starts, and the gate or spot it goes `through`. A way set by hand has its own file, [`trails/<way>.yaml`](#trailswayyaml), named by the heading in small letters (`trails/gunjavane.yaml`). That name is the way's id. It is given once and kept, as saved walks and links use it: when the heading changes, write the id behind it, `### Gunjavane village <!-- gunjavane -->`. In `mr.md` and `hi.md` every way has its id there.

A way without such a file is one the trail job found, listed here only because a source gives it a time or a grade. Its heading is its start as `TRAILS.md` names it.

Every line under a way is optional:

- **`Ends at`**: what the way ends at; on a crossing, the village it ends in.
- **`Time shown`**, **`Time in the sources`**, **`Grade`**: see below.

#### Times

`Time in the sources` is what a page says, for how far that page means: `4 to 5 hours, one way. ` (or `there and back`, or `whole route`) and then a sentence. It goes under a way only where the page's own words name that way. In doubt it goes under `## Other walking times`.

`Time shown` replaces the time on the page. Without it, a way's time is an estimate from its km and climb. Where a source says how long an average walker takes, give that range, and the page shows the middle of it at average pace. Fit pace keeps the estimate. It has to be for what the page shows for that way: `one way` to a top or a fall, `whole route` on a crossing or a loop. A there-and-back time is not halved; leave it out. Where the estimate is plainly wrong and no source gives hours (a rope descent timed as a walk), `Time shown: none` makes the page give the grade and no time. Cite two sources where two exist, and give a range wide enough for both.

A `Time in the sources` becomes a `Time shown` once its start and end are those of a way we draw.

#### Grades

A way's grade comes from its time, so a short climb that needs a rope would read Easy. Where the sources say what the way up asks for, `Grade` sets the least it shows: `hard` where it needs a rope or climbing gear, or where a slip would be a long fall: steep open steps cut in a rock face, narrow footholds, a ledge along a cliff or a rock patch with a drop below; `moderate` where it has a fixed ladder, narrow steps or a short climb on the hands, and none of those. A rope the page only advises carrying does not make a way hard by itself: grade the climb it is advised for. A hard stretch that is off the way or optional changes nothing. A grade is never lowered. Where every way up meets the same climb, one `- Grade: hard` stands directly under `## Ways up`. It also holds for the estimate a place shows when no way up is mapped.

### Names on the fort, On the fort

The names the [plan](#plan) shows. `## Names on the fort` has one line for each machi and named gate, whose points are in `place.yaml`. `## On the fort` is for a fort OpenStreetMap maps little of: what a page says stands there, each line its kind and its name (`- water: Water tanks`).

### Photos

One line for each photo, in the order the gallery shows them: its filename on [Wikimedia Commons](https://commons.wikimedia.org), without the `File:` prefix, and its caption. Under it, what the photo shows, for readers who can't see it.

```markdown
## Photos

- Battlements of torna fort.jpg: One of the bastions on the fort walls
  - Shows: Stone bastion on the walls of Torna Fort
```

The caption is optional; with one, `mr.md` and `hi.md` have the same line with theirs. Markdown drops a second space in a row, so a caption that has to keep one writes it `&#32;`.

The file must be under a Creative Commons licence or in the public domain. The check refuses anything else, and any filename that does not exist on Commons. Never write the author or the licence: `npm run commons:sync` reads them from Commons into `photos.yaml`.

**Finding photos**: `npm run commons:photos` looks for up to five photos for each place matched to Wikidata, ranked best first: Commons Featured, Quality and Valued images and Wiki Loves Monuments winners; then the Wikipedia lead image and the Wikidata image; then by how many wiki pages use the file, then by file views. Only files under a licence the check accepts, with a named author, are taken. It writes `photos.yaml` and prints the lines for the three texts, and for `place.yaml` where it found the Wikidata item; look at the photos, then paste the lines you keep.

How to upload and write alt text: see [CONTRIBUTING.md](CONTRIBUTING.md), "Adding a Photo".

## `mr.md` and `hi.md`

The same headings in the same order, in the language's own words. The fixed headings and labels are in [`checks/place-words.js`](checks/place-words.js), and the check finds each line by them, so spell them as they are there.

- The top block has `name`, and `built` where the English has it. Nothing else is repeated.
- **Every line the English has is here too.** The check names the line of `README.md` that has no translation. English only: On the fort, Not found yet, `Shows`, `Time shown` and `Grade`.
- A time and a closed season stay in English in `README.md`; here the line is the sentence alone: `- माहितीनुसार वेळ: …`, `- बंदी: …`.
- A line under `## Names on the fort` is the English name and its translation: `- Suvela machi: सुवेळा माची`.
- Marathi and Hindi are in Devanagari, not transliterated. Where a Hindi name is spelt as the Marathi, repeat it; where it differs, write the Hindi (राजगड → राजगढ़).
- Numbers stay in plain 0–9.

**The figures must be the same.** The check compares the figures of each line with the English one, so a 28 km that became 82 is an error with its line. "अडीच" for 2.5 and other number words are read as figures. Where a text is right and the figures still differ, add it to `checks/figures-exceptions.json` with the reason.

## `place.yaml`

```yaml
id: '190'
kind: 'fort' # fort, trek or waterfall: the folder it is in
notable: false
location: [18.246, 73.682] # [latitude, longitude]
locationAccuracy: 'close'
wikidata: 'Q7286112'
wikipedia: 'https://en.wikipedia.org/wiki/Rajgad'
commons: 'Rajgad Fort'
```

| Field                                                          | Needed | What                                                                                                                                                          |
| -------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                                                           | Yes    | The next free number, 3 digits in quotes: `'042'`. Climbs and lists are saved under it, so it never changes                                                   |
| `kind`                                                         | Yes    | `fort`, `trek` or `waterfall`                                                                                                                                 |
| `location`                                                     | Yes    | See [Location](#location)                                                                                                                                     |
| `locationAccuracy`                                             | Yes    | See [Location](#location)                                                                                                                                     |
| `notable`                                                      | No     | `true` for a featured fort                                                                                                                                    |
| `summit`                                                       | No     | See [The top's height](#the-tops-height)                                                                                                                      |
| `wikidata`                                                     | No     | The Wikidata item, `Q3626515`, not its URL                                                                                                                    |
| `wikipedia`                                                    | No     | A full `https://` link                                                                                                                                        |
| `commons`                                                      | No     | The Commons category (Wikidata property P373), without the `Category:` prefix                                                                                 |
| `maps`                                                         | No     | A Google Maps `https://` link. Leave it out when it would only search the place's own `location`: the site makes that link from the pin, so it moves with it  |
| `formerIds`                                                    | No     | Ids of pages folded into this one, when two turned out to be the same fort. The old page forwards here, and the check refuses a place that takes a retired id |
| `checkFlag`                                                    | No     | An open question about the data: `Pin falls in Thane, listed as Pune`                                                                                         |
| `filename`                                                     | No     | Only on 11 old places, whose record names an older file. Never on a new one                                                                                   |
| `startNames`, `keepRoutesAt`, `skipRoutesAt`, `skipRoutesFrom` | No     | See [Ways the trail job finds](#ways-the-trail-job-finds)                                                                                                     |
| `roadFrom`                                                     | No     | See [A road to the fort](#a-road-to-the-fort)                                                                                                                 |
| `plan`                                                         | No     | See [Plan](#plan)                                                                                                                                             |

### Location

`location` is `[latitude, longitude]` in decimal format (WGS84). Leave it out entirely when nobody knows where the fort is (`locationAccuracy: 'none'`). Don't guess.

**OpenStreetMap pins**: a pin taken from OpenStreetMap is under the ODbL, not CC BY-SA, so it never goes in `place.yaml`. Leave `location` out there and put the pin in the folder's `osm.json`, with the OSM element it came from. It is the one thing in that file a person adds; the jobs keep it:

```json
{
	"licence": "OpenStreetMap contributors, ODbL 1.0",
	"location": {
		"coordinates": [19.7041, 73.6853],
		"osm": "way/123456789"
	}
}
```

A place has one or the other: the check fails on both. Set `locationAccuracy` to `approx` for an OSM pin unless someone has checked it against the fort.

`locationAccuracy` is how far the pin can be trusted:

- `close`: pin checked on satellite imagery: the citadel or main structure is within 50 m of it (the bale killa on a hill fort, the centre of the walls on a land or sea fort)
- `approx`: pin is near the fort, exact spot not confirmed
- `rough`: the fort may be some distance from the pin
- `none`: location unknown; the fort is not on the map

The pin of a waterfall is the fall itself, unless it is seen only from across a gorge: then the pin is the viewing deck, the walk ends there, and the text says how far off the fall is (Thoseghar). The pin of a trek is the point it goes to. A trek that is the route itself, with no such point (Andharban), is pinned at the start of the walk, and only the ways set by hand are shown: nothing is routed to a pin that is a starting point.

### The top's height

The top's height is OpenStreetMap's where OSM has one: the `ele` of the fort's own feature, or of the peak nearest the top within 250 m. Otherwise it is the satellite height (SRTM), which reads a narrow rock top low. A height that is plainly wrong in OSM (Dategad's 152 m, on ground at 1,014 m) is taken out in `shared/patch.osc`. Where neither gives the right height, the place sets the top itself, and that wins over both: the point as `summit` in `place.yaml`, `[latitude, longitude]`, and the height as `height` in `README.md`, in whole metres, from a survey or a cited source.

The header, the climb and the time use the top's height, so **a changed `height` needs the trail job**: until it has run, the check "Waiting for our jobs" holds the pull request, and there is nothing for you to do. Heights along the way are always SRTM's, so the panel draws no height chart where the two are more than 50 m apart at the top.

A height from the trek pages goes in only where two different sites give it within 30 m of each other and the terrain model reads lower; the two languages of one site count as one. Where the two differ, take Trekshitiz's figure and cite both. The same round figure on both sites, more than 30 m off the terrain model, is one page copying the other: it needs a third source with a figure of its own.

Where the highest ground within 250 m is off the fort (in a lake, on a beach, on the next street or the next knob) and the pin is checked on imagery, the pin is the top: `summit: 'pin'`.

### Ways the trail job finds

The trail job routes each place over OpenStreetMap's paths. Forts, treks and waterfalls are all routed to the pin; a trek and a waterfall never end at a fort's gate on the way. A trek to a peak or a pinnacle tops out on the highest ground within 250 m of its pin; one to a valley, cave or pass ends at the pin, as a waterfall does. A walk that goes down to its pin shows the drop, and its time counts it.

Where every source names a walk for one village and OpenStreetMap maps another nearer its start (Kalsubai's Bari route starts beside Karanda), `startNames` renames it. The start and the base village in the address then show the name the sources use, and the way says how far its start is from the renamed village, where OpenStreetMap maps it within 3 km; otherwise it gives no distance. Each entry is OpenStreetMap's name, the name to show, and its Marathi:

```yaml
startNames: [['Karanda', 'Bari', 'बारी']]
```

Where OpenStreetMap maps no place within 3 km of a start, the way shows no village at all. `null` in place of OpenStreetMap's name gives those starts the base village the sources name. Use it only where every way drawn for the place starts unnamed and the sources agree on one base village, since nothing on the map says which village a line starts from:

```yaml
startNames: [[null, 'Tungwadi', 'तुंगवाडी']]
```

The job draws up to three walks and leaves out one that is over 6 km, starts within 1 km of another or runs mostly along one. Where the sources name such a walk and OpenStreetMap maps its path, `keepRoutesAt` keeps it: each `[lat, lon]` is the road end the walk starts from, matched within 100 m. A kept walk takes one of the three places, so the longest automatic one makes room for it. Put the page that names the walk in a comment above the line:

```yaml
# https://en.wikipedia.org/wiki/Ghanchakkar: "Alternatively climbers often use Kumshet village as a base"
keepRoutesAt: [[19.45127, 73.73192]]
```

A walk that is not a way up is dropped by its start: by name in `skipRoutesFrom`, or by a point within 100 m in `skipRoutesAt`.

### An island

An island reached only by boat has no walk, though the job still draws a straight-line estimate to it over the sea. `- Boats from: Thal` under `## How to reach` names the place its boats leave from, and `mr.md` has it in Marathi (`- होडी सुटते: थळ`). The page then shows "Boat from Thal" in place of a time and a distance, and Directions goes to that shore. Leave it out where the fort can also be walked to, as Kolaba at low tide.

### A road to the fort

A fort with no walking route, where a road runs inside its walls or to within 150 m of its top and 15 m under it, shows the road in place of a walk: "By road from" a town or city within 3 km, else the nearest place OpenStreetMap maps. Where that is a neighbourhood, or nothing near is named, as in Mumbai, `roadFrom` names the place, with its Marathi:

```yaml
roadFrom: ['Mumbai', 'मुंबई']
```

### Plan

The plan of the fort is drawn from OpenStreetMap's shapes, listed by their ids:

```yaml
plan:
  outline: 'way/20000000243' # the walls
  features: ['node/13299455335', 'way/1056222957'] # what is on the fort
  paths: ['way/1151105637']
  machis: # by its name under "Names on the fort", in small letters
    suvela-machi: [18.24076, 73.69416]
  gates:
    - id: 'mahakali-gateway' # as for a machi; without one the gate has no name
      at: [21.23245, 77.02945]
```

A place's named things within 600 m of its pin are found without a plan, which misses most of a long crossing. For a trek, list them in `features` instead, in walking order: the caves, temples, tanks and viewpoints on the way. A trek has no walls, so it takes no `outline`, `machis` or `gates`.

## `trails/<way>.yaml`

A way set by hand, as a list of OpenStreetMap's paths:

```yaml
id: samrad-to-dehene # the file's name
headingIsName: true # the heading in README.md is the way's name, not its start
shape: 'crossing' # or 'loop'; left out on a way to a top
from: [19.52381, 73.68434] # the end it starts at
osm: ['way/1351208223', 'way/865922027'] # in walking order
traced: # points drawn on over imagery, where OSM's path stops short
  - [18.25155, 73.68474]
stop: [18.27665, 73.62222] # where the way ends, on a path that runs on
confirmed: true # GPS tracks from people who walked it match the line
```

Only `id` and `osm` are needed. A crossing or a loop is walked whole, and its time counts the descent as it does the climb. A loop mapped as one closed way starts at its point nearest `from`. Say in a comment why a line is drawn or stops where it does.

After a change to it, or to the way's heading or `Ends at`, the trail job has to run, which writes the line and `TRAILS.md`. We do that.

## `sources.yaml`

Where each line was read. The key is the line's heading and its label, or the field of the top block:

```yaml
height:
  - url: 'https://trekshitiz.com/fort/index.php?slug=Rajgad-fort'
    quote: This Citadel is highest of all as it stands 1394 meters above Mean Sea Level (M.S.L.).
Water / On top:
  - url: 'https://en.wikipedia.org/wiki/Rajgad_Fort'
    checked: '2026-12-24'
'Water / On top (2)': # the second line with that label
  - url: 'https://…'
    checked: '2026-12-24'
'Food / On top, none': # what stands before the colon, all of it
  - url: 'https://…'
    checked: '2026-12-24'
'Ways up / Gunjavane, through Chor Darwaza / Time in the sources':
  - url: 'https://en.wikivoyage.org/wiki/Rajgad'
    checked: '2026-12-24'
```

A page with a day is one the line stands on: its `url` (https) and the day it was `checked` (`YYYY-MM-DD`, in quotes, not a day still to come). Every line under The facts, a `Time shown`, a `Grade`, `drop` and `flows` need at least one, and the check fails on a key whose line is gone. An entry without a day is a note on how something was settled: a `note`, or a `url` with the words we read there as `quote`. Use one for History, `built`, `height`, and with `mr.md`, `hi.md` or `place.yaml` as the key for what concerns those files.

## Types

- `Hill Fort` (गिरिदुर्ग): fort on a hill or ridge
- `Sea Fort` (जलदुर्ग): fort surrounded by water
- `Coastal Fort` (सागरी किनारा): fort on the shore
- `Land Fort` (भुईकोट): fort on flat ground
- `Forest Fort` (वनदुर्ग): fort in dense forest
- `Trek` (ट्रेक): a walk to a peak, pass, valley, cave or pinnacle that is not a fort
- `Waterfall` (धबधबा): a waterfall, reached on foot or seen from the road

## Regions

The list, with Marathi names, is `REGIONS` in `checks/places.js`:

- Maharashtra: `Konkan`, `Western Maharashtra`, `North Maharashtra`, `Marathwada`, `Vidarbha`
- Goa: `Goa`
- `Coastal Karnataka`: Uttara Kannada, Udupi, Dakshina Kannada
- `Malnad`: Shivamogga, Chikkamagaluru, Hassan, Kodagu
- `North Karnataka`: Bagalkote, Ballari, Belagavi, Bidar, Dharwad, Gadag, Haveri, Kalaburagi, Koppal, Raichur, Vijayanagara, Vijayapura, Yadgir
- `South Karnataka`: the other districts, from Chitradurga and Davanagere to Mysuru and Chamarajanagara

## Districts

Use the current official names (`Ahilyanagar`, not `Ahmednagar`). The list, with Marathi names, is `DISTRICTS` in `checks/places.js`:

```
Ahilyanagar, Akola, Amravati, Beed, Bhandara, Buldhana, Chandrapur,
Chhatrapati Sambhajinagar, Dharashiv, Dhule, Gadchiroli, Gondia, Hingoli,
Jalgaon, Jalna, Kolhapur, Latur, Mumbai, Nagpur, Nanded, Nandurbar, Nashik,
Palghar, Parbhani, Pune, Raigad, Ratnagiri, Sangli, Satara, Sindhudurg,
Solapur, Thane, Wardha, Washim, Yavatmal

North Goa (Goa), South Goa (Goa), Kushavati (Goa),
Bagalkote, Ballari, Belagavi, Bengaluru North, Bengaluru South, Bengaluru
Urban, Bidar, Chamarajanagara, Chikkaballapura, Chikkamagaluru, Chitradurga,
Dakshina Kannada, Davanagere, Dharwad, Gadag, Hassan, Haveri, Kalaburagi,
Kodagu, Kolar, Koppal, Mandya, Mysuru, Raichur, Shivamogga, Tumakuru, Udupi,
Uttara Kannada, Vijayanagara, Vijayapura, Yadgir
```

## Checklist

`npm run check` checks the fields, headings, translations, figures and sources. What it can't see:

- [ ] Every line says what its page says, in your own words
- [ ] `In short` still says what the lines say
- [ ] The pin is on the fort, and `locationAccuracy` is honest
- [ ] The Marathi and Hindi read well, not only have the same figures
- [ ] `npm run commons:sync` has been run after a change to the photos
- [ ] The pull request says so where a way, a pin or the height changed, so we run the jobs

## Questions?

See [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution workflow.
