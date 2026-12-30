# Contributing to Gadvat

Thank you for helping. A wrong fact fixed is worth as much as a new fort.

## Fixing a line in the browser

You need a free GitHub account and nothing installed.

1. Open the place's folder under [`india/`](india/) and its `README.md`.
2. Press the pencil, _Edit this file_. GitHub makes a copy of the repository for you.
3. Change the line. If it says where or how much, change the same line in `mr.md` and `hi.md` too, or say in the pull request that you can't, and we do it.
4. A new fact needs the page you read it on, in `sources.yaml` beside it.
5. Press _Commit changes_, then _Propose changes_ and _Create pull request_.

If you'd rather not edit files, [open an issue](https://github.com/Doublepoetry/gadvat/issues/new/choose) and pick a form.

## What happens to your pull request

A maintainer starts the checks on your first one, reads it and merges it. The site picks it up after that.

| Check                    | What it means when it is red                                                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Check the data**       | Something needs your hand. The log names the file and the line                                                                                                        |
| **Photos on Commons**    | If you added a photo, the log says whether its filename or its licence is the problem. Otherwise a maintainer runs the photo sync, and there is nothing for you to do |
| **Waiting for our jobs** | Nothing for you to do. A height or a way up changed, and a maintainer runs the job that works it out again                                                            |

`TRAILS.md`, `osm.json`, `measured.json` and the `.geojson` files are written by those jobs. Please don't edit them: the next run would undo it.

## Adding a New Fort

Each place is one folder, and what a visitor reads is in its `README.md`. Open [`india/maharashtra/forts/rajgad`](india/maharashtra/forts/rajgad) beside you: it is the complete example.

### Step 1: Create the Folder

```
india/<state>/<forts|treks|waterfalls>/<place>/
```

The folder's name is the page's address, so `raigad` becomes `/forts/raigad`: small letters, `-` between words, without a closing "Fort". It never changes afterwards.

### Step 2: Write `README.md`, `mr.md` and `hi.md`

`README.md` is the English text:

```markdown
---
name: Raigad Fort
type: Hill Fort
district: Raigad
region: Konkan
built: Fortified by Shivaji Maharaj as capital
---

# Raigad Fort

Historic hill fort and seat of Maratha power

## Associated with

Shivaji Maharaj's coronation, 1674

## History

The fort at its height, 160–200 words.

## Water

- On top: What a page you read says, in your own words.
```

`mr.md` and `hi.md` are the same in Marathi and Hindi, with every line the English has. The headings are fixed in each language; [`checks/place-words.js`](checks/place-words.js) lists them. Write numbers as plain 0–9.

### Step 3: Write `place.yaml` and `sources.yaml`

`place.yaml` has the number and the pin:

```yaml
id: '042' # the next free one
kind: 'fort'
location: [18.2339, 73.4413]
locationAccuracy: 'close'
wikipedia: 'https://en.wikipedia.org/wiki/Raigad_Fort'
```

`sources.yaml` has the page each fact was read on, and the day:

```yaml
Water / On top:
  - url: 'https://…'
    checked: '2026-12-24'
```

A topic no page answers is listed under `## Not found yet`. Then run the check, which names the file and line of anything that is wrong. It needs [Node.js 24](https://nodejs.org):

```bash
npm install
npm run check
```

The ways up, what's around the fort and `TRAILS.md` come from jobs that a maintainer runs.

See [FORT_SCHEMA.md](FORT_SCHEMA.md) for every heading and field.

## Adding a Photo

Fort photos live on [Wikimedia Commons](https://commons.wikimedia.org), not in this repository. Commons stores the file, its author and its licence; Gadvat lists the filename and shows the photo with a credit line. A photo you add here also becomes part of the public record of the fort, usable by Wikipedia and anyone else.

### Step 1: Upload to Commons

Only upload photos you took yourself. Photos copied from other websites, Google Maps or social media will be deleted by Commons.

1. Open the [Upload Wizard](https://commons.wikimedia.org/wiki/Special:UploadWizard) and sign in (creating an account is free).
2. Choose **This file is my own work** and keep the default licence, **CC BY-SA 4.0**.
3. Give the file a descriptive title that names the fort and the subject, e.g. `Torna Fort north rampart.jpg`. Renaming a Commons file later needs a request, so get it right now.
4. Add a short description of what the photo shows.
5. Add the fort's category, e.g. `Torna Fort`. Search Commons for `Category:<fort name>` to find the right one. If the fort has no category yet, use `Forts in Maharashtra`.

If the photo you want is already on Commons, skip this step. It must be under a Creative Commons licence or in the public domain; the file page shows the licence.

### Step 2: Add the Filename to the Fort's `README.md`

Copy the filename from the Commons page title without the `File:` prefix, and add it under `## Photos`:

```markdown
- Battlements of torna fort.jpg: One of the bastions on the fort walls
  - Shows: Stone bastion on the walls of Torna Fort
```

- **The filename** (required): exactly as it appears on Commons.
- **The caption**, behind the colon (optional): context shown under the photo. With one, add the same line with a Marathi and a Hindi caption to `mr.md` and `hi.md`: the check fails until both are there. `npm run commons:photos` prints lines without them wherever Commons has no Marathi or Hindi description, so write those before you commit.
- **Shows** (required): what the photo shows, for readers who cannot see it.

Images appear in the gallery in the order you list them; put the best overall view first.

Do not write the author or licence yourself. They are read from Commons and shown on every photo automatically.

### Step 3: Sync and Open a Pull Request

```bash
npm run commons:sync
```

This fetches the photo's size, thumbnail URL, author and licence from Commons and writes them to `photos.yaml` in the fort's folder. Commit that file together with your texts, then open a pull request as described in [Submitting Your Contribution](#submitting-your-contribution). If you cannot run the command, open the pull request anyway and say so; a maintainer will run it.

The check fails if a filename does not exist on Commons, or if its licence is not Creative Commons or public domain.

### Writing Alt Text

- Describe what is in the frame: the structure, the viewpoint, the landscape. `Mahadarwaja gate seen from the lower steps` beats `Raigad Fort`.
- Keep it to one sentence, about 125 characters or fewer.
- Do not start with "Photo of" or "Image of"; screen readers already announce an image.
- Leave out the photographer, licence and date. Those belong in the credit line or the caption.

### Writing Captions

- Add what the photo cannot show on its own: which part of the fort, the season, the trail it was taken from.
- Keep captions to one or two short sentences.
- Write the Marathi and Hindi captions in Devanagari. A caption needs both; the check fails on an English caption without them.
- Do not repeat the alt text.

## Field Reference

Every heading and field, which ones are required, and the valid types, districts and regions are in [FORT_SCHEMA.md](FORT_SCHEMA.md), the one field reference.

## Validation

Before submitting, ensure:

✅ ID is unique (3 digits, zero-padded)
✅ Coordinates are valid (lat: -90 to 90, lon: -180 to 180)
✅ All required fields are present
✅ Marathi text is in Devanagari script
✅ Every English line has its Marathi and Hindi, with the same figures
✅ Every fact has its page in `sources.yaml`
✅ No other place has the ID or the folder's name

The same checks run on your pull request.

## Submitting Your Contribution

1. Fork the repository
2. Create a branch: `git checkout -b add-fort-name`
3. Add or edit a folder in `india/`
4. Commit with a clear message: `git commit -m "Add Raigad Fort (ID: 001)"`
5. Push to your fork: `git push origin add-fort-name`
6. Create a Pull Request with a description of what you added

## Code of Conduct

- Be respectful and inclusive
- Use historically accurate information
- Credit your sources
- Name no private person, and give no phone number: write "a family at the base serves food"
- Keep commits clean and focused

## Questions?

[Open an issue](https://github.com/Doublepoetry/gadvat/issues/new/choose).

Your texts go out under CC BY-SA 4.0 and changes to the map data under ODbL 1.0, credited to "Gadvat contributors": see [LICENSE.md](LICENSE.md).
