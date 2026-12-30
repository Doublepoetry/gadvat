import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { readPlace } from './place-files.js';

const FOLDER = 'india/maharashtra/forts/torna';
const page = "  - url: 'https://example.org/torna'\n    checked: '2026-12-24'\n";
const point = (properties, type, coordinates) => ({
	type: 'Feature',
	properties,
	geometry: { type, coordinates }
});
/** A small fort, as its files: a hand-set way, a time, a check and a photo. */
const FILES = {
	'README.md': `---
name: Torna Fort
type: Hill Fort
district: Pune
region: Western Maharashtra
height: 1403 m
---

# Torna Fort

The first fort of 1646

## In short

- Water: Tank on top

## Water

- On top: A tank 200 m from the gate.
- On the way, none: No water on the climb.

## Rules and closures

- Closure, June to September: Shut in the rains.

## Ways up

### Velhe

- Ends at: Bini Darwaza
- Time shown: 2 to 3 hours, one way
- Time in the sources: 2.5 hours, one way. Velhe to the gate, about 2.5 hours.

## Photos

- Torna.jpg: The gate
  - Shows: A stone gate

## Not found yet

- Food, on top
`,
	'mr.md': `---
name: तोरणा
---

# तोरणा

1646 चा पहिला किल्ला

## थोडक्यात

- पाणी: गडावर टाके

## पाणी

- वर: दरवाजापासून 200 मी वर टाके.
- वाटेवर, नाही: चढाईत पाणी नाही.

## नियम आणि बंदी

- बंदी, जून ते सप्टेंबर: पावसाळ्यात बंद.

## वाटा

### वेल्हे <!-- velhe -->

- शेवट: बिनी दरवाजा
- माहितीनुसार वेळ: वेल्हे ते दरवाजा, सुमारे अडीच तास.

## फोटो

- Torna.jpg: दरवाजा
`,
	'hi.md': `---
name: तोरणा
---

# तोरणा

1646 का पहला किला

## संक्षेप में

- पानी: किले पर टंकी

## पानी

- ऊपर: दरवाज़े से 200 मी पर टंकी.
- रास्ते में, नहीं: चढ़ाई पर पानी नहीं.

## नियम और रोक

- बंद, जून से सितंबर: बरसात में बंद.

## रास्ते

### वेल्हे <!-- velhe -->

- अंत: बिनी दरवाज़ा
- स्रोतों के अनुसार समय: वेल्हे से दरवाज़ा, लगभग ढाई घंटे.

## फ़ोटो

- Torna.jpg: दरवाज़ा
`,
	'place.yaml': `id: '269'
kind: 'fort'
location: [18.276, 73.622]
locationAccuracy: 'close'
summit: [18.276, 73.622]
`,
	'sources.yaml': [
		'Water / On top',
		'Water / On the way, none',
		'Rules and closures / Closure, June to September',
		'Ways up / Velhe / Time shown',
		'Ways up / Velhe / Time in the sources'
	]
		.map((key) => `${key}:\n${page}`)
		.join(''),
	'photos.yaml': '- file: "Torna.jpg"\n  licenseCode: "cc-by-4.0"\n',
	'osm.json': JSON.stringify({ trail: { top: { ele: 1403 }, ways: ['velhe'], flags: [] } }),
	'trails/velhe.yaml': "id: velhe\nosm: ['way/1']\n",
	'trails/velhe.geojson': JSON.stringify({
		type: 'FeatureCollection',
		features: [
			point({ kind: 'direct', start: { name: 'Velhe' } }, 'LineString', [
				[73.63, 18.29],
				[73.62, 18.27]
			]),
			point({ kind: 'tank', at: 900 }, 'Point', [73.62, 18.28])
		]
	})
};

const dirs = [];
afterEach(() => dirs.splice(0).forEach((dir) => fs.rmSync(dir, { recursive: true })));

/** The fort read with these edits: `{ file: [from, to] }`, or null for a file taken away. */
function read(edits = {}, options = {}) {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), 'places-'));
	dirs.push(root);
	fs.mkdirSync(path.join(root, FOLDER, 'trails'), { recursive: true });
	for (const [file, text] of Object.entries(FILES)) {
		const edit = edits[file];
		if (edit === null) continue;
		if (edit) expect(text).toContain(edit[0]);
		fs.writeFileSync(path.join(root, FOLDER, file), edit ? text.replace(...edit) : text);
	}
	return readPlace(FOLDER, { root, ...options });
}
const lineOf = (file, text) => FILES[file].split('\n').findIndex((l) => l.includes(text)) + 1;

describe('readPlace', () => {
	it('puts a folder together as the record the site knows', () => {
		const place = read();
		const sources = [{ url: 'https://example.org/torna', checked: '2026-12-24' }];
		expect([place.errors, place.late]).toEqual([[], []]);
		expect(place.slug).toBe('torna');
		expect(place.data).toMatchObject({
			id: '269',
			name: 'Torna Fort',
			nameMarathi: 'तोरणा',
			summitHeight: 1403,
			routes: [
				{ ways: ['way/1'], end: 'Bini Darwaza', endMr: 'बिनी दरवाजा', endHi: 'बिनी दरवाज़ा' }
			],
			routeTimes: [{ from: 'Velhe', hours: [2, 3], covers: 'one way', sources }],
			images: [{ file: 'Torna.jpg', alt: 'A stone gate', captionHindi: 'दरवाज़ा' }]
		});
		expect(place.facts.water[1]).toEqual({
			at: 'way',
			has: false,
			text: 'No water on the climb.',
			textMr: 'चढाईत पाणी नाही.',
			textHi: 'चढ़ाई पर पानी नहीं.',
			sources
		});
		expect(place.facts.access[0]).toMatchObject({ kind: 'closure', closed: [6, 9] });
		expect(place.facts.walk[0]).toMatchObject({ hours: [2.5, 2.5], covers: 'one way' });
		expect(place.facts.notFound).toEqual(['food top']);
		expect(place.text.mr.shortDescription).toBe('1646 चा पहिला किल्ला');
		expect(place.waypoints).toEqual([[{ kind: 'tank', at: 900, ll: [73.62, 18.28] }]]);
	});

	// Each names its file and line
	it.each([
		[
			'a height not in its form',
			'README.md',
			['1403 m', '1,403 m'],
			'height: 1',
			/"1394 m" is how/
		],
		[
			'a time not in its form',
			'README.md',
			['2 to 3 hours', '2-3 h'],
			'Time shown',
			/"Time shown: 7/
		],
		[
			'a told time not in its form',
			'README.md',
			['2.5 hours, one', '150 min, one'],
			'Time in',
			/how a time reads/
		],
		[
			'a season not in its form',
			'README.md',
			['June to September', 'the rains'],
			'Closure',
			/closed season/
		],
		[
			'a heading it does not know',
			'README.md',
			['## Water', '## Wells'],
			'## Water',
			/no such heading as "Wells"/
		],
		[
			'figures unlike the English',
			'mr.md',
			['200', '300'],
			'200',
			/only the English has 200; only this has 300/
		],
		[
			'a time unlike the English',
			'hi.md',
			['ढाई', '3'],
			'ढाई',
			/only the English has 2.5; only this has 3/
		],
		[
			'a line the README has not',
			'hi.md',
			['## नियम', '- ऊपर: और\n\n## नियम'],
			'## नियम',
			/README.md has no such line/
		],
		[
			'a field it does not know',
			'place.yaml',
			['summit:', 'sumit:'],
			'summit:',
			/no such field as "sumit"/
		]
	])('names the line of %s', (_, file, edit, at, message) => {
		const { errors } = read({ [file]: edit });
		const line = `  ✗ ${FOLDER}/${file}:${lineOf(file, at)}: `;
		expect(errors.filter((e) => e.startsWith(line)).join()).toMatch(message);
	});

	it('names the English line a translation lacks', () => {
		const { errors } = read({ 'hi.md': ['- रास्ते में, नहीं: चढ़ाई पर पानी नहीं.\n', ''] });
		expect(errors).toHaveLength(1);
		expect(errors[0]).toContain(`no line for README.md:${lineOf('README.md', 'On the way')}`);
	});

	it.each([
		['the name', 'hi.md', ['name: तोरणा\n', ''], 'name: Torna Fort'],
		['the first line', 'mr.md', ['1646 चा पहिला किल्ला\n', ''], '1646'],
		['the end of a way', 'hi.md', ['- अंत: बिनी दरवाज़ा\n', ''], 'Ends at'],
		['a caption', 'mr.md', ['Torna.jpg: दरवाजा', 'Torna.jpg'], 'Torna.jpg']
	])('names the English line when %s has no translation', (_, file, edit, at) => {
		const { errors } = read({ [file]: edit });
		expect(errors).toHaveLength(1);
		expect(errors[0]).toContain(`${FOLDER}/${file}`);
		expect(errors[0]).toContain(`no line for README.md:${lineOf('README.md', at)}: `);
	});

	it('names a line with no page behind it, and a page with no line', () => {
		const at = 'Water / On top';
		const { errors } = read({ 'sources.yaml': [at, 'Water / At the base'] });
		expect(errors).toEqual([
			`  ✗ ${FOLDER}/README.md:${lineOf('README.md', '- On top')}: sources.yaml has no page under "${at}", with the day it was checked`,
			`  ✗ ${FOLDER}/sources.yaml:1: README.md has no line for "Water / At the base"`
		]);
	});

	it('asks for the trail job after a height is edited, and still reads the place', () => {
		const { errors, late, data } = read({ 'README.md': ['1403 m', '1400 m'] });
		expect(errors).toEqual([]);
		expect(late).toHaveLength(1);
		expect(late[0]).toMatch(/README\.md:6: the map still has 1403 m: run the trail job/);
		expect(data.summitHeight).toBe(1400);
	});

	it('lets a listed line differ, and marks the entry used', () => {
		const known = { place: FOLDER, file: 'mr.md', line: 'Water / On top', figures: '200, 300' };
		const { errors } = read({ 'mr.md': ['200', '300'] }, { exceptions: [known] });
		expect(errors).toEqual([]);
		expect(known.used).toBe(true);
	});

	it('names a missing file', () => {
		expect(read({ 'hi.md': null }).errors).toEqual([`  ✗ ${FOLDER}/hi.md: is missing`]);
	});
});
