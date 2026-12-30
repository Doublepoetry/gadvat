// A place is a folder, india/<state>/<forts|treks|waterfalls>/<place>/, whose name is its page's
// address. A person writes README.md, mr.md, hi.md, place.yaml, sources.yaml and trails/<way>.yaml;
// the jobs write osm.json, measured.json, photos.yaml, TRAILS.md and trails/<way>.geojson. No file
// has two writers. FORT_SCHEMA.md is the guide to them.
//
// readPlace() puts one folder together into the record that check.js checks and the site is built from. An error
// names its file and line.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { figuresApart } from './figures.js';
import { ROWS } from './facts.js';
import matter, { readYaml } from './matter.js';
import {
	FILES,
	HEADINGS,
	KINDS,
	LABELS,
	LANGS,
	MONTHS,
	THROUGH,
	TOPICS,
	kindOf
} from './place-words.js';
import { PLACE_TYPES, placeFields } from './places.js';
import { slugify } from './slugs.js';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

const SUFFIX = ['', 'Mr', 'Hi'];
const [EN, MR, HI] = [0, 1, 2];
/** README.md's top block, and what of it mr.md and hi.md repeat */
const TOP = [
	'name',
	'also called',
	'type',
	'terrain',
	'goes to',
	'river',
	'drop',
	'flows',
	'from the road',
	'district',
	'region',
	'height',
	'built'
];
const TOP_TRANSLATED = ['name', 'built'];
const PLACE_KEYS = [
	'id',
	'kind',
	'notable',
	'location',
	'locationAccuracy',
	'summit',
	'wikidata',
	'wikipedia',
	'commons',
	'maps',
	'filename',
	'formerIds',
	'checkFlag',
	'startNames',
	'skipRoutesFrom',
	'skipRoutesAt',
	'keepRoutesAt',
	'roadFrom',
	'plan'
];
const TRAIL_KEYS = ['id', 'headingIsName', 'shape', 'from', 'osm', 'traced', 'stop', 'confirmed'];
/** What sources.yaml may explain besides a heading's lines */
const EXPLAINED = [...TOP, 'First line', 'mr.md', 'hi.md', 'place.yaml'];

/** Every place's folder from the repository's root, sorted. */
export function placeFolders(root = ROOT) {
	const list = (dir) =>
		fs
			.readdirSync(path.join(root, dir), { withFileTypes: true })
			.filter((e) => e.isDirectory())
			.map((e) => `${dir}/${e.name}`);
	return list('india').flatMap(list).flatMap(list).sort();
}

/** A folder's JSON file, or {} when it has none. */
export function readJson(folder, file, root = ROOT) {
	const at = path.join(root, folder, file);
	return fs.existsSync(at) ? JSON.parse(fs.readFileSync(at, 'utf-8')) : {};
}

const JSON_KEYS = {
	'osm.json': ['licence', 'location', 'around', 'nearest', 'trail', 'address'],
	'measured.json': ['pincode', 'pageviews', 'ground']
};

/**
 * Set one key of a folder's osm.json or measured.json, or drop it (null). One point a line, the
 * same as our jobs in Python write it, so a job's rerun changes only what changed.
 */
export function writeJson(folder, file, key, value, root = ROOT) {
	const old = readJson(folder, file, root);
	const next = { ...old, [key]: value };
	const kept = JSON_KEYS[file].filter((k) => next[k] != null);
	const at = path.join(root, folder, file);
	if (!kept.length) return fs.rmSync(at, { force: true });
	const text = JSON.stringify(Object.fromEntries(kept.map((k) => [k, next[k]])), null, 1);
	fs.writeFileSync(at, onePointALine(text) + '\n');
}
const onePointALine = (json) => json.replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]');

/** photos.yaml, from Commons' entries. A JSON string is a YAML one. */
export function writePhotos(folder, entries, root = ROOT) {
	if (!entries.length) return fs.rmSync(path.join(root, folder, 'photos.yaml'), { force: true });
	const lines = entries.flatMap((entry) =>
		Object.entries(entry).map(([k, v], i) => `${i ? '  ' : '- '}${k}: ${JSON.stringify(v)}`)
	);
	fs.writeFileSync(
		path.join(root, folder, 'photos.yaml'),
		'# From Wikimedia Commons, by npm run commons:sync. Do not edit: the list, the captions and what\n' +
			`# each shows are in README.md.\n${lines.join('\n')}\n`
	);
}

const PHOTO = /^(.+?\.(?:jpe?g|png|webp|tiff?|gif|svg))(?:: ([\s\S]*))?$/i;
/** The photos a README lists: `{ file, caption, alt }`. */
const photoLines = (items) =>
	items.map(({ text, line, subs }) => {
		const [, file, words] = text.match(PHOTO) ?? [];
		// Markdown drops a second space, so a caption that has one writes it &#32;
		const caption = words?.replaceAll('&#32;', ' ');
		return { file, caption, alt: subs.find((s) => s.label === LABELS.shows[EN])?.text, line };
	});

/** The photos.yaml of a folder: its Commons entries, or none. */
export function readPhotos(folder, root = ROOT) {
	const at = path.join(root, folder, 'photos.yaml');
	return fs.existsSync(at) ? readYaml(fs.readFileSync(at, 'utf-8')) : [];
}

/** The Commons file names in a folder's README.md, for the photo scripts. */
export function photoFiles(folder, root = ROOT) {
	const raw = fs.readFileSync(path.join(root, folder, 'README.md'), 'utf-8');
	const { sections } = readDoc(raw, EN, () => {});
	return photoLines(sections.photos?.items ?? []).flatMap((p) => p.file ?? []);
}

/** One of the three texts: its top block and its sections, each line with its number. */
function readDoc(raw, lang, err) {
	const { data } = matter(raw);
	const lines = raw.split('\n');
	const start = raw.startsWith('---\n') ? lines.indexOf('---', 1) + 1 : 0;
	const top = (key) => 1 + lines.findIndex((l, i) => i < start && l.startsWith(`${key}:`));
	const sections = { lead: { line: start + 1, prose: [], items: [], ways: [] } };
	const keys = Object.keys(HEADINGS);
	let section = sections.lead;
	let title = false;
	let last;
	for (let i = start; i < lines.length; i++) {
		const text = lines[i].trimEnd();
		const line = i + 1;
		if (text.startsWith('# ') && !title) {
			title = true;
		} else if (text.startsWith('## ')) {
			const key = keys.find((k) => HEADINGS[k][lang] && HEADINGS[k][lang] === text.slice(3));
			if (!key) err(lang, line, `no such heading as "${text.slice(3)}": ${headingList(lang)}`);
			else if (sections[key]) err(lang, line, `"${text.slice(3)}" is here twice`);
			section = { line, prose: [], items: [], ways: [] };
			if (key) sections[key] = section;
		} else {
			section.prose.push(lines[i]);
			if (section === sections.lead || section === sections.associatedWith) continue;
			if (section === sections.history || !text) continue;
			const items = section.ways.at(-1)?.items ?? section.items;
			const sub = text.match(/^ +- ([^:]+): (.*)$/);
			if (text.startsWith('### ') && section === sections.ways) {
				section.ways.push({ line, heading: text.slice(4), items: [] });
			} else if (text.startsWith('- ')) {
				items.push((last = { line, text: text.slice(2), subs: [] }));
			} else if (sub && items.length) {
				last.subs.push({ line, label: sub[1], text: sub[2] });
			} else err(lang, line, `a line here starts with "- ": ${JSON.stringify(text.slice(0, 60))}`);
		}
	}
	const prose = (key) => sections[key]?.prose.join('\n').trim() || undefined;
	return { data, top, sections, prose };
}
const headingList = (lang) =>
	Object.values(HEADINGS)
		.map((h) => h[lang])
		.filter(Boolean)
		.join(', ');

/** "4 hours", "4 to 5 hours" → [4, 4], [4, 5] */
function readHours(text) {
	const m = text.match(/^(?:([\d.]+) to )?([\d.]+) hours$/);
	return m && [Number(m[1] ?? m[2]), Number(m[2])];
}
/** "October to March" → [10, 3] */
function readMonths(text) {
	const m = String(text).match(/^(\w+) to (\w+)$/);
	const months = m && [MONTHS.indexOf(m[1]) + 1, MONTHS.indexOf(m[2]) + 1];
	return months?.every(Boolean) ? months : null;
}

/** A line's label, where it has one: "Closure, June to September: …" is closure, its months, the text. */
function readLabel(text, lang, topic) {
	const colon = text.indexOf(': ');
	const head = colon < 0 ? text : text.slice(0, colon);
	const rest = colon < 0 ? undefined : text.slice(colon + 2);
	const none = LABELS.none[lang];
	if (head.toLowerCase() === none) return { key: null, none: true, head, text: rest };
	for (const key of TOPICS[topic]) {
		const label = LABELS[key][lang];
		if (head === label) return { key, head, text: rest };
		if (!head.startsWith(`${label}, `)) continue;
		const extra = head.slice(label.length + 2);
		if (extra === none) return { key, none: true, head, text: rest };
		if (topic === 'access') return { key, closed: extra, head, text: rest };
	}
	return { key: null, head: '', text };
}

/**
 * One place's folder as one record: `data` as the fields the site knows, `text` its prose by
 * language, `facts`, its Commons entries by file (`photos`), what the jobs wrote (`osm`, `measured`,
 * `trail`, `lines`, `waypoints`), `errors`, and `late` ones, which running a job puts right.
 * `exceptions` are the lines whose figures may differ from the English (figures-exceptions.json).
 */
export function readPlace(folder, { root = ROOT, exceptions = [] } = {}) {
	const at = (file) => path.join(root, folder, file);
	const has = (file) => fs.existsSync(at(file));
	const read = (file) => fs.readFileSync(at(file), 'utf-8');
	const errors = [];
	const late = [];
	const fail = (file, line, message) =>
		errors.push(`  ✗ ${folder}/${file}${line ? `:${line}` : ''}: ${message}`);
	const err = (lang, line, message) => fail(FILES[lang], line, message);
	/** A text of README.md with no Marathi or Hindi beside it */
	const lacks = (lang, line, from, english) =>
		err(lang, line, `no line for README.md:${from}: ${JSON.stringify(english.slice(0, 60))}`);

	const missing = [...FILES, 'place.yaml', 'sources.yaml'].filter((file) => !has(file));
	for (const file of missing) fail(file, 0, 'is missing');
	if (missing.length) return { folder, errors, late };
	const yamlOf = (file) => {
		try {
			return readYaml(read(file)) ?? {};
		} catch (e) {
			fail(file, (e.mark?.line ?? -1) + 1, `doesn't read as YAML: ${e.reason ?? e.message}`);
			return {};
		}
	};
	const docs = FILES.map((file, i) => {
		try {
			return readDoc(read(file), i, err);
		} catch (e) {
			fail(file, (e.mark?.line ?? -1) + 1, `its top block doesn't read as YAML: ${e.message}`);
			return null;
		}
	});
	const place = yamlOf('place.yaml');
	const sources = yamlOf('sources.yaml');
	if (docs.includes(null) || errors.length) return { folder, errors, late };
	const [doc] = docs;
	const type = doc.data.type;
	const isPlace = PLACE_TYPES.includes(type);

	// The names a file may use, so a misspelt one is an error and not a fact lost
	const lineOf = (file, key) =>
		1 +
		read(file)
			.split('\n')
			.findIndex((l) => l.replace(/^['"]/, '').startsWith(key));
	for (const [i, { data, top }] of docs.entries()) {
		for (const key of Object.keys(data)) {
			if (!(i ? TOP_TRANSLATED : TOP).includes(key)) err(i, top(key), `no such field as "${key}"`);
		}
	}
	for (const key of Object.keys(place)) {
		if (!PLACE_KEYS.includes(key)) {
			fail('place.yaml', lineOf('place.yaml', key), `no such field as "${key}"`);
		}
	}

	// --- Where a line was read: sources.yaml, by its heading and label, "(2)" the second of a label
	const seen = {};
	const used = new Set();
	/** The pages a line stands on, each with the day it was checked */
	const cite = (key, lang, line) => {
		const n = (seen[key] = (seen[key] ?? 0) + 1);
		const name = n > 1 ? `${key} (${n})` : key;
		used.add(name);
		const pages = [].concat(sources[name] ?? []).filter((s) => s?.checked);
		if (!pages.length) {
			err(lang, line, `sources.yaml has no page under "${name}", with the day it was checked`);
		}
		return pages;
	};

	// --- The same line in Marathi and Hindi
	const translated = (lang, line, where, english, words) => {
		const missed = figuresApart(english, words, LANGS[lang]);
		if (!missed) return;
		const figures = [...missed.english, ...missed.translated].join(', ');
		const known = exceptions.find(
			(e) =>
				e.place === folder && e.file === FILES[lang] && e.line === where && e.figures === figures
		);
		if (known) known.used = true;
		else {
			const only = [
				missed.english.length && `only the English has ${missed.english.join(', ')}`,
				missed.translated.length && `only this has ${missed.translated.join(', ')}`
			].filter(Boolean);
			err(lang, line, `its figures differ from the English under "${where}": ${only.join('; ')}`);
		}
	};
	const own = (key, lang) => docs[lang].sections[key]?.items ?? [];
	/** Matches the lines of a section by the id each comes to and its turn among those of that id */
	const turns = (key, idOf) => {
		const found = [MR, HI].map((lang) => {
			const by = Map.groupBy(own(key, lang), (item) => idOf(item.text, lang));
			return { lang, by };
		});
		const count = {};
		const next = (id, english, where, line) => {
			const n = (count[id] = (count[id] ?? 0) + 1);
			return found.map(({ lang, by }) => {
				const item = by.get(id)?.[n - 1];
				if (!item) {
					err(
						lang,
						docs[lang].sections[key]?.line,
						`no line for README.md:${line} under "${HEADINGS[key][lang]}": ${JSON.stringify(english.slice(0, 60))}`
					);
				}
				return item;
			});
		};
		const rest = () => {
			for (const { lang, by } of found) {
				for (const [id, items] of by) {
					if (id === 'boatFrom') continue; // read on its own
					for (const item of items.slice(count[id] ?? 0)) {
						err(lang, item.line, `README.md has no such line under "${HEADINGS[key][EN]}"`);
					}
				}
			}
		};
		return { next, rest };
	};

	// --- The trekker facts
	/** @type {Record<string, any>} */
	const facts = {};
	const wordsOf = (item, lang, topic) =>
		topic ? readLabel(item.text, lang, topic).text : item.text;

	const short = doc.sections.short?.items ?? [];
	if (short.length) {
		facts.short = {};
		const topicOf = (text, lang) =>
			Object.keys(TOPICS).find((t) => text.startsWith(`${HEADINGS[t][lang]}: `));
		const { next, rest } = turns('short', topicOf);
		for (const { text, line } of short) {
			const topic = topicOf(text, EN);
			if (!topic) {
				err(EN, line, `a line under "In short" starts with one of our headings: "Water: …"`);
				continue;
			}
			const words = (t, lang) => t?.slice(HEADINGS[topic][lang].length + 2);
			const en = words(text, EN);
			const [mr, hi] = next(topic, text, HEADINGS.short[EN], line);
			const where = `${HEADINGS.short[EN]} / ${HEADINGS[topic][EN]}`;
			if (mr) translated(MR, mr.line, where, en, words(mr.text, MR));
			if (hi) translated(HI, hi.line, where, en, words(hi.text, HI));
			facts.short[topic] = { text: en, textMr: words(mr?.text, MR), textHi: words(hi?.text, HI) };
		}
		rest();
	}

	const COVERS = '(one way|there and back|whole route)';
	/** "4 to 5 hours, one way. Bari to the top." */
	const readTold = (text, line) => {
		const m = text.match(new RegExp(`^(.+? hours), ${COVERS}\\. (.*)$`));
		const hours = m && readHours(m[1]);
		if (hours) return { hours, covers: m[2], text: m[3] };
		err(EN, line, `"${LABELS.told[EN]}: 4 to 5 hours, one way. …" is how a time reads: ${text}`);
		return null;
	};
	const label = (key, lang) => `${LABELS[key][lang]}: `;
	const after = (item, key, lang) =>
		item.text.startsWith(label(key, lang)) ? item.text.slice(label(key, lang).length) : null;
	/** The times of one heading: README lines and their translations, by turn */
	const times = (lists, headLine, where) => {
		const told = lists.map((items, lang) =>
			items.filter((item) => after(item, 'told', lang) != null)
		);
		for (const lang of [MR, HI]) {
			for (const extra of told[lang].slice(told[EN].length)) {
				err(lang, extra.line, `README.md has no such time under "${where}"`);
			}
		}
		return told[EN].flatMap((item, n) => {
			const fact = readTold(after(item, 'told', EN), item.line);
			const key = `${where} / ${LABELS.told[EN]}`;
			const pages = cite(key, EN, item.line);
			if (!fact) return [];
			const [mr, hi] = [MR, HI].map((lang) => {
				const same = told[lang][n];
				if (!same) err(lang, headLine[lang], `no line for README.md:${item.line} under "${where}"`);
				else translated(lang, same.line, key, fact.text, after(same, 'told', lang));
				return same && after(same, 'told', lang);
			});
			return [{ ...fact, textMr: mr, textHi: hi, sources: pages }];
		});
	};

	// --- Ways up. A person's are those with a trails/<way>.yaml; the rest listed here are the
	// trail job's, named by their start for the time or grade a source gives them
	const osm = readJson(folder, 'osm.json', root);
	const measured = readJson(folder, 'measured.json', root);
	const trailDir = has('trails') ? fs.readdirSync(at('trails')) : [];
	const recipes = trailDir.filter((f) => f.endsWith('.yaml')).map((f) => f.slice(0, -5));
	const ways = (osm.trail?.ways ?? []).map((id) => {
		if (has(`trails/${id}.geojson`)) return readJson(folder, `trails/${id}.geojson`, root);
		fail('osm.json', 0, `its way "${id}" has no trails/${id}.geojson: run the trail job`);
		return null;
	});
	const starts = new Set([
		...ways.flatMap((w) => w?.features[0].properties.start.name ?? []),
		...(place.startNames ?? []).map((n) => n[1])
	]);
	const headings = docs.map((d, lang) =>
		(d.sections.ways?.ways ?? []).map((w) => {
			const [, head, id] = w.heading.match(/^(.*?)(?:\s*<!-- (\S+) -->)?$/);
			const [before, behind] = THROUGH[lang];
			const cut = head.indexOf(`, ${before}`);
			const via = cut > 0 && head.endsWith(behind) ? head.slice(cut + 2 + before.length) : null;
			const name = via ? head.slice(0, cut) : head;
			return { ...w, name, via: via && via.slice(0, via.length - behind.length), id };
		})
	);
	const routes = [];
	const wayIds = [];
	const routeTimes = [];
	const routeGrades = [];
	const walk = [];
	const readGrade = (items, key, start) => {
		for (const item of items) {
			const grade = after(item, 'grade', EN);
			if (grade == null) continue;
			routeGrades.push({
				...start,
				grade,
				sources: cite(`${key} / ${LABELS.grade[EN]}`, EN, item.line)
			});
		}
	};
	const WAYS = HEADINGS.ways[EN];
	readGrade(own('ways', EN), WAYS, {});
	for (const item of own('ways', EN)) {
		if (after(item, 'grade', EN) == null) {
			err(EN, item.line, `above the first way only "Grade: hard" stands, for all of them`);
		}
	}
	for (const way of headings[EN]) {
		const id = way.id ?? slugify(way.name);
		const recipe = recipes.includes(id) ? yamlOf(`trails/${id}.yaml`) : null;
		const where = `${WAYS} / ${way.name}${way.via ? `, through ${way.via}` : ''}`;
		const same = [MR, HI].map((lang) => {
			const found = headings[lang].find((w) => w.id === id);
			if (!found) {
				err(
					lang,
					docs[lang].sections.ways?.line,
					`no way "### … <!-- ${id} -->", README.md:${way.line}`
				);
			}
			return found;
		});
		const all = [way, ...same];
		const three = (key, of) =>
			Object.fromEntries(all.map((w, lang) => [key + SUFFIX[lang], w && of(w, lang)]));
		const line = (w, key, lang) => {
			const found = w.items.find((item) => after(item, key, lang) != null);
			return found && after(found, key, lang);
		};
		for (const [lang, w] of all.entries()) {
			for (const item of w?.items ?? []) {
				const known = ['ends', 'told', ...(lang ? [] : ['shown', 'grade'])];
				if (!known.some((key) => after(item, key, lang) != null)) {
					const list = known.map((key) => LABELS[key][lang]).join(', ');
					err(lang, item.line, `a line of a way starts with one of: ${list}`);
				}
			}
		}
		if (recipe) {
			for (const key of Object.keys(recipe)) {
				if (TRAIL_KEYS.includes(key)) continue;
				const file = `trails/${id}.yaml`;
				fail(file, lineOf(file, key), `no such field as "${key}"`);
			}
			if (recipe.id !== id) fail(`trails/${id}.yaml`, 1, `its id is its file's name, "${id}"`);
			wayIds.push(id);
			const end = three('end', (w, lang) => line(w, 'ends', lang));
			for (const [i, w] of same.entries()) {
				if (w && way.via && !w.via) lacks(i + 1, w.line, way.line, way.heading);
				if (w && end.end && !end[`end${SUFFIX[i + 1]}`]) {
					const from = way.items.find((item) => after(item, 'ends', EN) != null).line;
					lacks(i + 1, w.line, from, `${LABELS.ends[EN]}: ${end.end}`);
				}
			}
			routes.push(
				given({
					...(recipe.headingIsName && three('name', (w) => w.name)),
					shape: recipe.shape,
					from: recipe.from,
					ways: recipe.osm,
					tail: recipe.traced,
					stop: recipe.stop,
					...end,
					...(way.via && three('via', (w) => w.via)),
					confirmed: recipe.confirmed
				})
			);
		} else if (osm.trail && !starts.has(way.name)) {
			late.push(
				`  ✗ ${folder}/README.md:${way.line}: no way up starts at "${way.name}": write trails/${id}.yaml, or name the start as TRAILS.md does`
			);
		}
		const start = recipe?.headingIsName ? { route: way.name } : { from: way.name };
		for (const item of way.items) {
			const shown = after(item, 'shown', EN);
			if (shown == null) continue;
			const m = shown.match(/^(.+ hours), (one way|whole route)$/);
			const hours = shown === 'none' ? 'none' : m && readHours(m[1]);
			if (!hours) {
				err(
					EN,
					item.line,
					`"Time shown: 7 to 10 hours, one way", "whole route" or "none": ${shown}`
				);
			}
			routeTimes.push({
				...start,
				hours,
				...(m && { covers: m[2] }),
				sources: cite(`${where} / ${LABELS.shown[EN]}`, EN, item.line)
			});
		}
		readGrade(way.items, where, start);
		walk.push(
			...times(
				all.map((w) => w?.items ?? []),
				all.map((w) => w?.line),
				where
			)
		);
	}
	for (const lang of [MR, HI]) {
		const ids = headings[EN].map((w) => w.id ?? slugify(w.name));
		for (const w of headings[lang]) {
			if (!w.id) err(lang, w.line, `a way ends with its id: "${w.heading} <!-- rajgad -->"`);
			else if (!ids.includes(w.id)) err(lang, w.line, `README.md has no way "${w.id}"`);
		}
	}
	for (const id of recipes) {
		if (!headings[EN].some((w) => (w.id ?? slugify(w.name)) === id)) {
			fail(`trails/${id}.yaml`, 0, `README.md has no way "${id}" under "${WAYS}"`);
		}
	}
	walk.push(
		...times(
			docs.map((_, lang) => own('walk', lang)),
			docs.map((d) => d.sections.walk?.line),
			HEADINGS.walk[EN]
		)
	);
	for (const [lang] of docs.entries()) {
		for (const item of own('walk', lang)) {
			if (after(item, 'told', lang) == null) {
				err(lang, item.line, `a line here starts with "${LABELS.told[lang]}: "`);
			}
		}
	}

	let boatFrom;
	for (const [topic, labels] of Object.entries(TOPICS)) {
		if (topic === 'walk') {
			if (walk.length) facts.walk = walk;
			continue;
		}
		let items = own(topic, EN);
		if (topic === 'reach') {
			const boats = [EN, MR].map((lang) =>
				own('reach', lang).find((item) => after(item, 'boatFrom', lang) != null)
			);
			items = items.filter((item) => item !== boats[EN]);
			if (boats[EN]) {
				boatFrom = boats.map((item, lang) => item && after(item, 'boatFrom', lang));
				if (!boats[MR]) {
					err(MR, docs[MR].sections.reach?.line, `no "${LABELS.boatFrom[MR]}: …" line`);
				}
			}
		}
		const idOf = (text, lang) => {
			if (topic === 'reach' && text.startsWith(label('boatFrom', lang))) return 'boatFrom';
			const { key, none } = readLabel(text, lang, topic);
			return `${key}${none ? ' none' : ''}`;
		};
		const { next, rest } = turns(topic, idOf);
		const lines = items.map((item) => {
			if (topic === 'months') {
				const [span, ...more] = item.text.split(': ');
				const best = readMonths(span);
				if (!best) err(EN, item.line, `"October to March" is how months read: ${span}`);
				const text = more.join(': ') || undefined;
				const two = text ? next('null', item.text, HEADINGS.months[EN], item.line) : [];
				two.forEach((t, i) => t && translated(i + 1, t.line, HEADINGS.months[EN], text, t.text));
				return given({
					best,
					text,
					textMr: two[0]?.text,
					textHi: two[1]?.text,
					sources: cite(HEADINGS.months[EN], EN, item.line)
				});
			}
			const { key, none, head, closed, text } = readLabel(item.text, EN, topic);
			if (labels.length && !key && topic !== 'signal') {
				const list = labels.map((k) => LABELS[k][EN]).join(', ');
				err(EN, item.line, `a line under "${HEADINGS[topic][EN]}" starts with one of: ${list}`);
			}
			const months = closed && readMonths(closed);
			if (closed && !months) {
				err(
					EN,
					item.line,
					`"Closure, June to September: …" is how a closed season reads: ${closed}`
				);
			}
			const where = HEADINGS[topic][EN] + (head ? ` / ${head}` : '');
			const pages = cite(where, EN, item.line);
			const two = text == null ? [] : next(idOf(item.text, EN), item.text, where, item.line);
			const [mr, hi] = two.map((t, i) => t && wordsOf(t, i + 1, topic));
			two.forEach((t, i) => t && translated(i + 1, t.line, where, text, [mr, hi][i] ?? ''));
			const brief = [item, ...two].map(
				(t, lang) => t?.subs.find((s) => s.label === LABELS.inShort[lang])?.text
			);
			if (brief[EN]) {
				for (const lang of [MR, HI]) {
					if (two[lang - 1] && !brief[lang]) {
						err(lang, two[lang - 1].line, `no "  - ${LABELS.inShort[lang]}: …" line below it`);
					}
				}
			}
			const labelled = {
				...(topic === 'reach' && { by: key ?? undefined }),
				...(topic === 'access' && { kind: key ?? undefined }),
				...(['rope', 'guide'].includes(topic) && { needed: key === 'needed' }),
				...(labels.includes('base') && key && { at: key }),
				...(none && { has: false })
			};
			const words = {
				text,
				textMr: mr,
				textHi: hi,
				...(brief[EN] && { short: brief[EN], shortMr: brief[MR], shortHi: brief[HI] })
			};
			// A trek's or a waterfall's line keeps its months after its words
			return given(
				isPlace && topic === 'access'
					? { ...labelled, ...words, closed: months, sources: pages }
					: { ...labelled, closed: months, ...words, sources: pages }
			);
		});
		rest();
		if (!lines.length) continue;
		if (['months', 'rope', 'guide'].includes(topic)) {
			if (lines.length > 1) err(EN, items[1].line, `"${HEADINGS[topic][EN]}" takes one line`);
			facts[topic] = lines[0];
		} else facts[topic] = lines;
	}

	// --- What is still open
	const openTopic = (text, lang) =>
		Object.keys(TOPICS).find((t) => text === HEADINGS[t][lang]) ?? null;
	const openHead = (text, lang) => {
		const [topic, by] = text.split(': ')[0].split(', ');
		const key = by && TOPICS.reach.find((k) => LABELS[k][lang].toLowerCase() === by);
		return { about: openTopic(topic, lang), ...(key && { by: key }) };
	};
	const afterHead = (text) => text.slice(text.indexOf(': ') + 2);
	const checks = own('checks', EN);
	if (checks.length) {
		const { next, rest } = turns('checks', (text, lang) => openHead(text, lang).about);
		facts.checks = checks.map((item) => {
			const { about, by } = openHead(item.text, EN);
			if (!about) err(EN, item.line, `starts with the heading it is about: "Water: …"`);
			const where = `${HEADINGS.checks[EN]} / ${item.text.split(': ')[0]}`;
			const text = afterHead(item.text);
			// One that no row of the page shows may be English only
			const any =
				(!isPlace && ROWS.includes(about)) ||
				[MR, HI].some((lang) =>
					own('checks', lang).some((t) => openHead(t.text, lang).about === about)
				);
			const two = any ? next(about, item.text, where, item.line) : [];
			two.forEach((t, i) => t && translated(i + 1, t.line, where, text, afterHead(t.text)));
			return given({
				about,
				by,
				text,
				textMr: two[0] && afterHead(two[0].text),
				textHi: two[1] && afterHead(two[1].text),
				sources: cite(where, EN, item.line)
			});
		});
		rest();
	}
	const gaps = own('notFound', EN);
	if (gaps.length) {
		facts.notFound = gaps.map(({ text, line }) => {
			const [topic, where] = text.split(', ');
			const key = where && TOPICS.water.find((k) => LABELS[k][EN].toLowerCase() === where);
			if (!openTopic(topic, EN) || (where && !key)) {
				err(EN, line, `a line here is a heading, or a part of one: "Water, on top"`);
			}
			return openTopic(topic, EN) + (key ? ` ${key}` : '');
		});
	}

	// --- A trek's or a waterfall's own block
	const top = doc.data;
	/** @type {Record<string, any> | undefined} */
	let block;
	if (isPlace) {
		const from = {};
		const flows = top.flows == null ? undefined : readMonths(top.flows);
		if (flows === null) err(EN, doc.top('flows'), `"July to November" is how months read`);
		const drop = top.drop == null ? undefined : metres(top.drop);
		if (drop === null) err(EN, doc.top('drop'), `"200 m" is how a drop reads: ${top.drop}`);
		for (const key of ['drop', 'flows'])
			if (top[key] != null) from[key] = cite(key, EN, doc.top(key))[0];
		block = {};
		if (top.terrain != null) block.terrain = top.terrain;
		if (top['goes to'] != null) block.goesTo = top['goes to'];
		if (top.river != null) block.river = top.river;
		if (drop) block.drop = drop;
		if (flows) block.flows = flows;
		if (top['from the road'] != null) block.fromRoad = top['from the road'];
		for (const key of ['rope', 'guide', 'months'].filter((k) => placeFields(type).includes(k))) {
			if (!facts[key]) continue;
			block[key] = key === 'months' ? facts.months.best : facts[key].needed;
			from[key] = facts[key].sources[0];
			delete facts[key];
		}
		if (facts.access) {
			block.access = facts.access.map(({ sources: [page], ...line }) => ({
				...line,
				source: page?.url,
				checked: page?.checked
			}));
			delete facts.access;
		}
		block.sources = from;
	}

	// --- The plan: points in place.yaml, names in the texts, pages in sources.yaml
	let plan = place.plan;
	const names = docs.map((_, lang) =>
		own('names', lang).map(({ text, line }) => {
			const cut = lang ? text.indexOf(': ') : -1;
			return { line, name: cut < 0 ? text : text.slice(0, cut), said: text.slice(cut + 2) };
		})
	);
	if (plan) {
		const points = { ...plan.machis };
		const gates = new Set((plan.gates ?? []).map((g) => g.id).filter(Boolean));
		const said = (lang, name, need = true) => {
			const found = names[lang].find((n) => n.name === name);
			if (!found && need) {
				err(lang, docs[lang].sections.names?.line, `no "- ${name}: …" line`);
			}
			return found?.said;
		};
		const parts = {
			machis: () =>
				names[EN].filter((n) => !gates.has(slugify(n.name))).map(({ name, line }) => {
					if (!points[slugify(name)]) {
						err(EN, line, `place.yaml has no point for ${slugify(name)} under plan`);
					}
					return { name, mr: said(MR, name), hi: said(HI, name), at: points[slugify(name)] };
				}),
			gates: () =>
				plan.gates.map(({ id, at: point }) => {
					if (!id) return { at: point };
					const name = names[EN].find((n) => slugify(n.name) === id)?.name;
					if (!name) err(EN, doc.sections.names?.line, `no line for the gate ${id} of place.yaml`);
					return { name, mr: name && said(MR, name), at: point };
				}),
			facts: () =>
				own('onFort', EN).map(({ text, line }) => {
					const cut = text.indexOf(': ');
					if (cut < 0) err(EN, line, `a line here reads "Temple: its name"`);
					return { kind: text.slice(0, cut), name: text.slice(cut + 2) };
				}),
			factsUrl: () => sources[HEADINGS.onFort[EN]]?.find((s) => s.url)?.url,
			sources: () => sources['place.yaml / plan.sources']
		};
		plan = Object.fromEntries(
			Object.entries(plan).map(([key, value]) => [key, parts[key] ? parts[key]() : value])
		);
	}
	for (const key of ['names', 'onFort']) {
		const kept = key === 'names' ? place.plan?.machis || place.plan?.gates : place.plan?.facts;
		if (own(key, EN).length && !kept) {
			err(EN, doc.sections[key].line, `place.yaml has no plan for "${HEADINGS[key][EN]}"`);
		}
	}

	// --- Photos: the list and its words are a person's, photos.yaml Commons'
	const shots = docs.map((_, lang) => photoLines(own('photos', lang)));
	const photos = {};
	if (has('photos.yaml')) for (const p of yamlOf('photos.yaml')) photos[p.file] = p;
	for (const [lang, list] of shots.entries()) {
		for (const { file, line } of list) {
			if (!file) err(lang, line, `a photo reads "its file on Commons.jpg: a caption"`);
			else if (lang && !shots[EN].some((p) => p.file === file)) {
				err(lang, line, `README.md has no photo ${file}`);
			}
		}
	}
	const images = shots[EN].map(({ file, caption, alt, line }) => {
		const [mr, hi] = [MR, HI].map((lang) => shots[lang].find((p) => p.file === file));
		const where = `${HEADINGS.photos[EN]} / ${file}`;
		[mr, hi].forEach((p, i) => {
			if (!caption) return;
			if (p?.caption) translated(i + 1, p.line, where, caption, p.caption);
			else lacks(i + 1, p?.line ?? docs[i + 1].sections.photos?.line, line, `${file}: ${caption}`);
		});
		return given({
			file,
			alt,
			caption,
			captionMarathi: mr?.caption,
			captionHindi: hi?.caption
		});
	});

	// --- The top block
	const height = top.height == null ? undefined : metres(top.height);
	if (height === null) err(EN, doc.top('height'), `"1394 m" is how a height reads: ${top.height}`);
	if (height && osm.trail && osm.trail.top.ele !== height) {
		late.push(
			`  ✗ ${folder}/README.md:${doc.top('height')}: the map still has ${osm.trail.top.ele} m: run the trail job`
		);
	}
	const kind = KINDS[folder.split('/').at(-2)];
	if (place.kind !== kindOf(type) || place.kind !== kind) {
		fail(
			'place.yaml',
			lineOf('place.yaml', 'kind'),
			`kind is ${place.kind}, the type ${type} and the folder ${folder}: they must agree`
		);
	}
	for (const lang of [MR, HI]) {
		if (top.name && !docs[lang].data.name) lacks(lang, 1, doc.top('name'), `name: ${top.name}`);
	}
	if (top.built) {
		for (const lang of [MR, HI]) {
			const { data, top: lineAt } = docs[lang];
			if (!data.built) lacks(lang, 1, doc.top('built'), `built: ${top.built}`);
			else translated(lang, lineAt('built'), 'built', String(top.built), String(data.built));
		}
	}
	const text = {};
	for (const [lang, d] of docs.entries()) {
		const own = given({
			shortDescription: d.prose('lead'),
			associatedWith: d.prose('associatedWith'),
			history: d.prose('history')
		});
		if (lang === EN || Object.keys(own).length) text[LANGS[lang]] = own;
		if (lang === EN) continue;
		for (const key of Object.keys(text.en)) {
			const section = doc.sections[key === 'shortDescription' ? 'lead' : key];
			const from = section.line + 1 + section.prose.findIndex((l) => l.trim());
			if (!own[key]) lacks(lang, d.sections[key]?.line, from, text.en[key]);
		}
		for (const [key, words] of Object.entries(own)) {
			const where = { shortDescription: 'First line', history: HEADINGS.history[EN] }[key];
			const section = { shortDescription: 'lead' }[key] ?? key;
			if (!text.en[key]) {
				err(lang, d.sections[section].line, `README.md has nothing to translate here`);
			} else {
				translated(lang, d.sections[section].line, where ?? HEADINGS[key][EN], text.en[key], words);
			}
		}
	}
	for (const lang of [MR, HI]) {
		for (const key of Object.keys(HEADINGS)) {
			if (docs[lang].sections[key] && !doc.sections[key]) {
				err(lang, docs[lang].sections[key].line, `README.md has no "${HEADINGS[key][EN]}"`);
			}
		}
	}

	const known = [...EXPLAINED, ...Object.values(HEADINGS).map((h) => h[EN])];
	for (const [key, list] of Object.entries(sources)) {
		const line = lineOf('sources.yaml', key);
		if (!known.includes(key.split(' / ')[0].replace(/ \(\d+\)$/, ''))) {
			fail('sources.yaml', line, `"${key}" is no heading or field of README.md`);
		} else if ([].concat(list).some((s) => s?.checked) && !used.has(key)) {
			fail('sources.yaml', line, `README.md has no line for "${key}"`);
		}
	}

	const drawn = ways.filter(Boolean);
	const trail =
		osm.trail &&
		Object.fromEntries(
			Object.entries(osm.trail)
				.filter(([k]) => k !== 'gone')
				.map(([k, v]) =>
					k === 'ways' ? ['routes', drawn.map((w) => w.features[0].properties)] : [k, v]
				)
		);
	const waypoints = drawn.map((w) =>
		w.features.slice(1).map(({ properties: { kind, at, ...rest }, geometry }) => ({
			kind,
			at,
			ll: geometry.coordinates,
			...rest
		}))
	);
	return {
		folder,
		slug: folder.split('/').at(-1),
		errors,
		late,
		data: given({
			id: place.id,
			name: top.name,
			nameMarathi: docs[MR].data.name,
			nameHindi: docs[HI].data.name,
			aliases: top['also called'],
			formerIds: place.formerIds,
			coordinates: place.location,
			locationAccuracy: place.locationAccuracy,
			boatFrom,
			summit: place.summit,
			summitHeight: height ?? undefined,
			type,
			district: top.district,
			region: top.region,
			notable: place.notable,
			builtByOrEra: top.built,
			builtByOrEraMr: docs[MR].data.built,
			builtByOrEraHi: docs[HI].data.built,
			place: block,
			startNames: place.startNames,
			skipRoutesFrom: place.skipRoutesFrom,
			skipRoutesAt: place.skipRoutesAt,
			keepRoutesAt: place.keepRoutesAt,
			roadFrom: place.roadFrom,
			routes: routes.length ? routes : undefined,
			routeTimes: routeTimes.length ? routeTimes : undefined,
			routeGrades: routeGrades.length ? routeGrades : undefined,
			mapsLink: place.maps,
			wikipediaLink: place.wikipedia,
			wikidata: place.wikidata,
			commonsCategory: place.commons,
			checkFlag: place.checkFlag,
			plan,
			images: images.length ? images : undefined,
			filename: place.filename
		}),
		text,
		facts: Object.keys(facts).length ? facts : null,
		photos,
		osm,
		measured,
		trail: trail ?? null,
		lines: drawn.length ? drawn.map((w) => w.features[0].geometry.coordinates) : null,
		wayIds, // the hand-set ways', for the trail job
		waypoints: waypoints.some((w) => w.length) ? waypoints : null
	};
}

/** "1394 m" → 1394 */
const metres = (text) => {
	const m = String(text).match(/^(\d+(?:\.\d+)?) m$/);
	return m && Number(m[1]);
};
/** Without the keys that have nothing in them */
const given = (record) =>
	Object.fromEntries(Object.entries(record).filter(([, v]) => v !== undefined && v !== null));
