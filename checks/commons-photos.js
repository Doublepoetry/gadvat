// Find each fort's best Commons photos, ranked: a tool to run by hand and review, never a job.
//
//   npm run commons:photos                 match, rank, write photos.yaml and print the lines to paste
//   npm run commons:photos -- --dry-run    print what would change, write nothing
//   npm run commons:photos -- --fort 188   one fort only
//
// 1. Match: a fort without `wikidata:` is matched to the Wikidata item within
//    MATCH_RADIUS_KM of its coordinates whose label or alias equals its name
//    (English or Marathi). Forts with `locationAccuracy: rough` may also match
//    a fortification with exactly the same name up to ROUGH_RADIUS_KM away.
//    The QID and the item's Commons category (P373) are printed as the
//    `wikidata:` and `commons:` of place.yaml; with them there, later runs skip this step. No
//    match, more than one, or an item two forts both match leaves the fort alone.
// 2. Collect: the item's main image (P18), the enwiki/mrwiki lead images, files
//    in its Commons category and files that depict it (P180).
// 3. Rank, best first: Featured, Quality and Valued images and Wiki Loves
//    Monuments winners; then lead images and P18; then global usage count;
//    then file views over the last year.
// 4. Write: the photos the README lists stay first; new ones are added up to MAX_IMAGES. Only
//    files with a free licence and a credit are used. Their credits go to photos.yaml, and the
//    lines for README.md, mr.md and hi.md are printed for a person to check and paste: a photo
//    shows on the site once README.md lists it.

import { API_URL, isFreeLicense, normalizeFilename, stripHtml, toCommonsEntry } from './commons.js';
import { placeFolders, readPhotos, readPlace, writePhotos } from './place-files.js';
import { FILES, HEADINGS, LABELS } from './place-words.js';

const USER_AGENT = 'gadvat-commons-photos/1.0 (https://github.com/Doublepoetry/gadvat)';
const SPARQL_URL = 'https://query.wikidata.org/sparql';
const WIKIDATA_API = 'https://www.wikidata.org/w/api.php';
const MEDIAREQUESTS_API =
	'https://wikimedia.org/api/rest_v1/metrics/mediarequests/per-file/all-referers/user';

const MATCH_RADIUS_KM = 2;
const ROUGH_RADIUS_KM = 8;
const MAX_IMAGES = 5;
const MIN_WIDTH = 1000; // original width in pixels
const CATEGORY_LIMIT = 500; // files read from the Commons category
const BATCH = 50; // API limit for titles per request
const VIEWS_LIMIT = 30; // files per fort whose views are looked up to break ties
const PHOTO_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const NOT_A_PHOTO = /\b(map|plan|diagram|logo|locator|sketch|drawing|layout)\b/i;
// Upload-template text that describes nothing, e.g. Wiki Loves Monuments' "This is a photo of ASI monument number …".
const BOILERPLATE = /^this is an? (photo|image|picture) of\b/i;
// Camera defaults and bare file numbers: no description at all.
const NO_DESCRIPTION =
	/^(sony dsc|olympus digital camera|digital camera|default|[a-z]{0,6}[\s_-]*\d+)$/i;
// Commons {{Unknown}} and {{Anonymous}} author templates: no credit at all.
const NO_CREDIT = /unknown author|^anonymous/i;

// Commons assessments and contest results, by category.
const FIRST_WLM_YEAR = 2012;
const QUALITY_CATEGORIES = [
	'Category:Featured pictures on Wikimedia Commons',
	'Category:Quality images',
	'Category:Valued images',
	...Array.from(
		{ length: new Date().getFullYear() - FIRST_WLM_YEAR + 1 },
		(_, i) => `Category:Winners of Wiki Loves Monuments ${FIRST_WLM_YEAR + i} in India`
	)
];

// Words that only say "fort" and differ between sources.
const STOP_WORDS = new Set([
	'fort',
	'killa',
	'kila',
	'qila',
	'qilla',
	'fortress',
	'castle',
	'the',
	'of',
	'किल्ला',
	'दुर्ग',
	'क़िला',
	'किला'
]);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url, init = {}) {
	for (let attempt = 1; ; attempt++) {
		const response = await fetch(url, {
			...init,
			headers: { 'User-Agent': USER_AGENT, ...init.headers }
		});
		if (response.ok) return response.json();
		if (response.status === 404) return null;
		if (attempt >= 4 || ![429, 500, 502, 503, 504].includes(response.status)) {
			throw new Error(`${new URL(url).host}: HTTP ${response.status}`);
		}
		await sleep(2000 * attempt);
	}
}

/** Run a MediaWiki query, following `continue`, and merge the pages. */
async function mwQuery(api, params) {
	const pages = new Map();
	const extra = { normalized: [], redirects: [] };
	let cont = {};
	do {
		// POST: fifty long filenames overflow a GET URL.
		const body = await getJson(api, {
			method: 'POST',
			body: new URLSearchParams({
				action: 'query',
				format: 'json',
				formatversion: '2',
				...params,
				...cont
			})
		});
		if (body.error) throw new Error(`${api}: ${body.error.code}: ${body.error.info}`);
		const query = body.query ?? {};
		for (const page of query.pages ?? []) {
			const old = pages.get(page.title) ?? {};
			for (const [key, value] of Object.entries(page)) {
				old[key] =
					Array.isArray(value) && Array.isArray(old[key]) ? [...old[key], ...value] : value;
			}
			pages.set(page.title, old);
		}
		for (const key of Object.keys(extra)) extra[key].push(...(query[key] ?? []));
		for (const [key, value] of Object.entries(query)) {
			if (Array.isArray(value) && !['pages', ...Object.keys(extra)].includes(key)) {
				extra[key] = [...(extra[key] ?? []), ...value];
			}
		}
		cont = body.continue ?? null;
	} while (cont);
	return { pages, ...extra };
}

async function sparql(query) {
	const body = await getJson(`${SPARQL_URL}?${new URLSearchParams({ format: 'json', query })}`);
	return body.results.bindings;
}

// --- Matching ---------------------------------------------------------------

function nameKey(name) {
	return String(name)
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/\(.*?\)/g, ' ')
		.split(/[^\p{L}\p{M}\p{N}]+/u)
		.filter((word) => word && !STOP_WORDS.has(word))
		.map((word) => word.replace(/(garh|gadh)$/, 'gad'))
		.join('');
}

/** Name variants of a fort: "Kalyangad/Nandgiri" is two names. */
function fortNameKeys(fort) {
	const names = [fort.name, fort.nameMarathi].flatMap((n) => String(n ?? '').split('/'));
	return [...new Set(names.map(nameKey).filter(Boolean))];
}

function editDistance(a, b) {
	const row = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		let prev = row[0];
		row[0] = i;
		for (let j = 1; j <= b.length; j++) {
			const next = row[j];
			row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
			prev = next;
		}
	}
	return row[b.length];
}

/** Same name, allowing one letter of spelling drift on longer names (Sinhagad/Sinhgad). */
function sameName(a, b) {
	return a === b || (Math.min(a.length, b.length) >= 6 && editDistance(a, b) <= 1);
}

/**
 * Find the fort's Wikidata item. Returns { qid, km } or { skip: reason }.
 * Items that are fortifications win over other items with the same name;
 * villages never match. Items within MATCH_RADIUS_KM win over farther ones.
 */
async function matchFort(fort, [lat, lon]) {
	const rough = fort.locationAccuracy === 'rough';
	const rows = await sparql(`SELECT ?item ?label ?dist ?isFort ?isPlace WHERE {
		SERVICE wikibase:around {
			?item wdt:P625 ?coord.
			bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral.
			bd:serviceParam wikibase:radius "${rough ? ROUGH_RADIUS_KM : MATCH_RADIUS_KM}".
			bd:serviceParam wikibase:distance ?dist.
		}
		?item rdfs:label|skos:altLabel ?label. FILTER(LANG(?label) IN ("en", "mr", "hi"))
		BIND(EXISTS { ?item wdt:P31/wdt:P279* wd:Q57821 } AS ?isFort)
		BIND(EXISTS { ?item wdt:P31/wdt:P279* wd:Q486972 } AS ?isPlace)
	}`);
	const keys = fortNameKeys(fort);
	const items = new Map();
	for (const row of rows) {
		const label = nameKey(row.label.value);
		const km = Number(row.dist.value);
		const isFort = row.isFort.value === 'true';
		const near = km <= MATCH_RADIUS_KM;
		if (near ? !keys.some((key) => sameName(key, label)) : !(isFort && keys.includes(label))) {
			continue;
		}
		const qid = row.item.value.split('/').pop();
		items.set(qid, {
			qid,
			label: row.label.value,
			km,
			near,
			isFort,
			isPlace: row.isPlace.value === 'true'
		});
	}
	const all = [...items.values()];
	const pool = all.some((item) => item.near) ? all.filter((item) => item.near) : all;
	const forts = pool.filter((item) => item.isFort);
	const others = pool.filter((item) => !item.isFort && !item.isPlace);
	const candidates = forts.length > 0 ? forts : others;
	if (candidates.length === 1) return { qid: candidates[0].qid, km: candidates[0].km };
	if (candidates.length > 1) {
		return { skip: `ambiguous: ${candidates.map((c) => `${c.qid} "${c.label}"`).join(', ')}` };
	}
	return {
		skip: `no Wikidata item named like it within ${rough ? ROUGH_RADIUS_KM : MATCH_RADIUS_KM} km`
	};
}

/** P18, P373 and en/mr Wikipedia titles for each QID. */
async function fetchItems(qids) {
	const items = new Map();
	for (let i = 0; i < qids.length; i += BATCH) {
		const body = await getJson(
			`${WIKIDATA_API}?${new URLSearchParams({
				action: 'wbgetentities',
				format: 'json',
				props: 'claims|sitelinks',
				sitefilter: 'enwiki|mrwiki',
				ids: qids.slice(i, i + BATCH).join('|')
			})}`
		);
		for (const [qid, entity] of Object.entries(body.entities ?? {})) {
			const claim = (p) => entity.claims?.[p]?.[0]?.mainsnak?.datavalue?.value;
			items.set(qid, {
				image: claim('P18'),
				category: claim('P373'),
				enwiki: entity.sitelinks?.enwiki?.title,
				mrwiki: entity.sitelinks?.mrwiki?.title
			});
		}
	}
	return items;
}

// --- Collecting and ranking ---------------------------------------------------

/** Lead image of each article, keyed by article title. */
async function leadImages(wiki, titles) {
	const api = `https://${wiki}.wikipedia.org/w/api.php`;
	const leads = new Map();
	for (let i = 0; i < titles.length; i += BATCH) {
		const { pages, normalized, redirects } = await mwQuery(api, {
			prop: 'pageimages',
			piprop: 'name',
			redirects: '1',
			titles: titles.slice(i, i + BATCH).join('|')
		});
		const resolve = (title) => {
			for (const step of [...normalized, ...redirects]) if (step.from === title) title = step.to;
			return title;
		};
		for (const title of titles.slice(i, i + BATCH)) {
			const image = pages.get(resolve(title))?.pageimage;
			if (image) leads.set(title, normalizeFilename(image));
		}
	}
	return leads;
}

async function categoryFiles(category) {
	const body = await getJson(
		`${API_URL}?${new URLSearchParams({
			action: 'query',
			format: 'json',
			formatversion: '2',
			list: 'categorymembers',
			cmtitle: `Category:${category}`,
			cmtype: 'file',
			cmlimit: String(CATEGORY_LIMIT)
		})}`
	);
	return (body?.query?.categorymembers ?? []).map((m) => normalizeFilename(m.title));
}

async function depictingFiles(qid) {
	const body = await getJson(
		`${API_URL}?${new URLSearchParams({
			action: 'query',
			format: 'json',
			formatversion: '2',
			list: 'search',
			srnamespace: '6',
			srlimit: '100',
			srsearch: `haswbstatement:P180=${qid}`
		})}`
	);
	return (body?.query?.search ?? []).map((m) => normalizeFilename(m.title));
}

/** Licence, credit, size, description, assessments and usage for each file. */
async function fetchFileInfo(files) {
	const info = new Map();
	for (let i = 0; i < files.length; i += BATCH) {
		const batch = files.slice(i, i + BATCH);
		const { pages } = await mwQuery(API_URL, {
			prop: 'imageinfo|categories|globalusage',
			iiprop: 'url|size|mime|timestamp|extmetadata',
			iiextmetadatafilter:
				'Artist|Credit|DateTimeOriginal|LicenseShortName|License|LicenseUrl|ImageDescription',
			iiextmetadatamultilang: '1',
			clcategories: QUALITY_CATEGORIES.join('|'),
			cllimit: 'max',
			gulimit: 'max',
			titles: batch.map((f) => `File:${f}`).join('|')
		});
		for (const page of pages.values()) {
			const image = page.imageinfo?.[0];
			if (page.missing || !image) continue;
			// toCommonsEntry expects single-language extmetadata.
			const description = image.extmetadata?.ImageDescription?.value;
			const single = structuredClone(page);
			for (const field of Object.values(single.imageinfo[0].extmetadata ?? {})) {
				if (field.value && typeof field.value === 'object') {
					field.value =
						field.value.en ?? field.value[field.value._default] ?? Object.values(field.value)[0];
				}
			}
			info.set(normalizeFilename(page.title), {
				entry: toCommonsEntry(single),
				mime: image.mime,
				width: image.width,
				height: image.height,
				url: image.url,
				description,
				quality: (page.categories ?? []).length > 0,
				usage: (page.globalusage ?? []).length
			});
		}
	}
	return info;
}

function isUsablePhoto(file, info) {
	return (
		info &&
		info.entry &&
		PHOTO_MIME.has(info.mime) &&
		info.width >= MIN_WIDTH &&
		info.width / info.height < 4 &&
		info.height / info.width < 4 &&
		!NOT_A_PHOTO.test(file) &&
		isFreeLicense(info.entry.licenseCode) &&
		info.entry.credit &&
		!NO_CREDIT.test(info.entry.credit)
	);
}

/** Requests for the file over the last 12 full months, from the media requests API. */
async function fileViews(url) {
	const filePath = encodeURIComponent(new URL(url).pathname);
	const now = new Date();
	const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
	const start = new Date(Date.UTC(end.getUTCFullYear() - 1, end.getUTCMonth(), 1));
	const day = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
	const body = await getJson(`${MEDIAREQUESTS_API}/${filePath}/monthly/${day(start)}/${day(end)}`);
	return (body?.items ?? []).reduce((sum, item) => sum + item.requests, 0);
}

/** Rank candidate files best first; `featured` holds the lead images and P18. */
async function rank(files, info, featured, slots) {
	const tier = (file) => (info.get(file).quality ? 0 : featured.has(file) ? 1 : 2);
	const byTierUsage = (a, b) =>
		tier(a) - tier(b) || info.get(b).usage - info.get(a).usage || a.localeCompare(b);
	const sorted = [...files].sort(byTierUsage);

	// Views only break ties, so look them up only for the tie groups that
	// reach into the slots we fill.
	const key = (file) => `${tier(file)}:${info.get(file).usage}`;
	const contested = new Set(sorted.slice(0, slots).map(key));
	const views = new Map();
	for (const file of sorted.filter((f) => contested.has(key(f))).slice(0, VIEWS_LIMIT)) {
		views.set(file, await fileViews(info.get(file).url));
	}
	return sorted.sort(
		(a, b) =>
			tier(a) - tier(b) ||
			info.get(b).usage - info.get(a).usage ||
			(views.get(b) ?? -1) - (views.get(a) ?? -1) ||
			a.localeCompare(b)
	);
}

// --- Writing ------------------------------------------------------------------

function firstSentence(text, max) {
	const plain = stripHtml(text);
	const sentence = plain.split(/(?<=[.!?।])\s/)[0].replace(/[.।]$/, '');
	if (sentence.length <= max) return sentence;
	return sentence.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

function yamlString(value) {
	return `'${String(value).replace(/'/g, "''")}'`;
}

/** A new photo's line for README.md, mr.md and hi.md: the file's Commons description. */
function photoLines(fort, file, info) {
	const describe = (lang) => {
		const value = info.description;
		if (!value) return '';
		if (typeof value === 'string') return lang === 'en' ? value : '';
		return value[lang] ?? (lang === 'en' ? value[value._default] : '') ?? '';
	};
	const usable = (text) => text && !BOILERPLATE.test(text) && !NO_DESCRIPTION.test(text);
	const fromName = file.replace(/\.[a-z]+$/i, '').replace(/[-_]+/g, ' ');
	const english = firstSentence(describe('en'), 160);
	const description = [english, fromName].find(usable) ?? '';
	const marathi = firstSentence(describe('mr'), 160);
	const hindi = firstSentence(describe('hi'), 160);
	const alt = !description
		? fort.name
		: firstSentence(
				nameKey(description).includes(nameKey(fort.name.split('/')[0]))
					? description
					: `${fort.name}: ${description}`,
				125
			);
	const line = (caption) => `- ${file}${caption ? `: ${caption}` : ''}`;
	return [`${line(description)}\n  - ${LABELS.shows[0]}: ${alt}`, line(marathi), line(hindi)];
}

/** What a person pastes into a fort's files, or nothing. */
function toPaste(fort) {
	const known = [
		!fort.data.wikidata && `wikidata: ${yamlString(fort.qid)}`,
		!fort.data.commonsCategory && fort.category && `commons: ${yamlString(fort.category)}`
	].filter(Boolean);
	const photos = fort.picked.map((file) => photoLines(fort.data, file, fort.info.get(file)));
	const parts = known.length ? [`${fort.folder}/place.yaml`, ...known] : [];
	if (photos.length) {
		FILES.forEach((file, lang) =>
			parts.push(
				`${fort.folder}/${file}, under "## ${HEADINGS.photos[lang]}"`,
				...photos.map((lines) => lines[lang])
			)
		);
	}
	return parts.length && `\n${parts.join('\n')}`;
}

// --- Main ---------------------------------------------------------------------

async function main() {
	const dryRun = process.argv.includes('--dry-run');
	const only = process.argv.includes('--fort')
		? process.argv[process.argv.indexOf('--fort') + 1]
		: null;
	const forts = placeFolders()
		.map((folder) => {
			const { data, osm } = readPlace(folder);
			if (!data) throw new Error(`${folder} doesn't read: run npm run check`);
			return { folder, data, coordinates: data.coordinates ?? osm.location?.coordinates };
		})
		.filter((fort) => !only || fort.data.id === only);

	// 1. Match
	const label = (fort) => `${fort.data.id} ${fort.data.name}`;
	const skipped = [];
	const far = [];
	for (const fort of forts) {
		if (fort.data.wikidata) {
			fort.qid = fort.data.wikidata;
			continue;
		}
		if (!fort.coordinates) {
			skipped.push(`${label(fort)}: no coordinates`);
			continue;
		}
		const result = await matchFort(fort.data, fort.coordinates);
		if (result.qid) {
			fort.qid = result.qid;
			fort.newMatch = true;
			if (result.km > MATCH_RADIUS_KM) {
				far.push(`${label(fort)} → ${result.qid} (${result.km.toFixed(1)} km)`);
			}
		} else skipped.push(`${label(fort)}: ${result.skip}`);
		process.stdout.write(result.qid ? '.' : 'x');
	}
	const byQid = Map.groupBy(
		forts.filter((fort) => fort.qid),
		(fort) => fort.qid
	);
	for (const [qid, group] of byQid) {
		if (group.length < 2) continue;
		for (const fort of group.filter((f) => f.newMatch)) {
			skipped.push(
				`${label(fort)}: ${qid} also matches ${group
					.filter((f) => f !== fort)
					.map(label)
					.join(', ')}`
			);
			delete fort.qid;
		}
	}
	const newlyMatched = forts.filter((fort) => fort.newMatch && fort.qid).length;
	console.log(`\n🔎 ${newlyMatched} forts matched to Wikidata, ${skipped.length} skipped\n`);

	// 2. Collect
	const matched = forts.filter((fort) => fort.qid);
	const items = await fetchItems([...new Set(matched.map((fort) => fort.qid))]);
	const titles = (wiki) => [...items.values()].map((item) => item[wiki]).filter(Boolean);
	const leads = {
		enwiki: await leadImages('en', titles('enwiki')),
		mrwiki: await leadImages('mr', titles('mrwiki'))
	};

	// A Commons category shared by several forts belongs to the one it is named after.
	for (const fort of matched) {
		fort.category = fort.data.commonsCategory ?? items.get(fort.qid)?.category;
	}
	const byCategory = Map.groupBy(
		matched.filter((fort) => fort.category),
		(fort) => fort.category
	);
	for (const [category, group] of byCategory) {
		if (group.length < 2) continue;
		for (const fort of group) {
			if (fortNameKeys(fort.data).some((key) => sameName(key, nameKey(category)))) continue;
			skipped.push(
				`${label(fort)}: Wikidata gives it the Commons category of another fort, "${category}"`
			);
			delete fort.category;
		}
	}

	// 2-3. Collect and rank
	for (const fort of matched) {
		const item = items.get(fort.qid) ?? {};
		fort.existing = (fort.data.images ?? []).map((image) => normalizeFilename(image.file));
		fort.slots = Math.max(0, MAX_IMAGES - fort.existing.length);
		fort.ranked = [];
		if (fort.slots === 0) continue;
		const featured = new Set(
			[leads.enwiki.get(item.enwiki), leads.mrwiki.get(item.mrwiki), item.image]
				.filter(Boolean)
				.map(normalizeFilename)
		);
		const candidates = new Set([
			...featured,
			...(fort.category ? await categoryFiles(fort.category) : []),
			...(await depictingFiles(fort.qid))
		]);
		for (const file of fort.existing) candidates.delete(file);
		fort.info = await fetchFileInfo([...candidates]);
		const usable = [...candidates].filter((file) => isUsablePhoto(file, fort.info.get(file)));
		fort.ranked = await rank(usable, fort.info, featured, fort.slots);
		process.stdout.write('.');
	}

	// A photo that turns up for two forts is mis-categorised or mis-tagged
	// somewhere; leave it out of both and let the next-ranked photo move up.
	const shared = new Set();
	for (;;) {
		const uses = new Map();
		for (const fort of forts) {
			fort.picked = (fort.ranked ?? []).filter((file) => !shared.has(file)).slice(0, fort.slots);
			for (const file of [...(fort.existing ?? []), ...fort.picked]) {
				uses.set(file, (uses.get(file) ?? 0) + 1);
			}
		}
		const more = forts
			.flatMap((fort) => fort.picked)
			.filter((file) => uses.get(file) > 1 && !shared.has(file));
		if (more.length === 0) break;
		for (const file of more) shared.add(file);
	}

	// 4. Write
	let fortsWithNewPhotos = 0;
	let photosAdded = 0;
	const fewPhotos = [];
	for (const fort of matched) {
		if (fort.existing.length + fort.picked.length < 3) {
			fewPhotos.push(`${label(fort)}: ${fort.existing.length + fort.picked.length} photos`);
		}
		if (fort.picked.length > 0) {
			fortsWithNewPhotos++;
			photosAdded += fort.picked.length;
		}
		const added = fort.picked.map((file) => fort.info.get(file).entry);
		if (added.length && !dryRun) {
			const kept = readPhotos(fort.folder).filter((p) => !fort.picked.includes(p.file));
			writePhotos(fort.folder, [...kept, ...added]);
		}
		const lines = toPaste(fort);
		if (lines) console.log(lines);
	}

	if (shared.size > 0) {
		console.log(`\n${shared.size} photos left out because they turned up for more than one fort`);
	}
	console.log(`\n\n🖼️  ${photosAdded} photos added to ${fortsWithNewPhotos} forts`);
	if (fewPhotos.length > 0)
		console.log(`\nFewer than 3 photos:\n${fewPhotos.map((s) => `  - ${s}`).join('\n')}`);
	if (far.length > 0) {
		console.log(
			`\nMatched more than ${MATCH_RADIUS_KM} km away (rough coordinates):\n${far.map((s) => `  - ${s}`).join('\n')}`
		);
	}
	if (skipped.length > 0) console.log(`\nSkipped:\n${skipped.map((s) => `  - ${s}`).join('\n')}`);
	console.log(
		dryRun ? '\n(dry run, nothing written)\n' : '\nNext: check the lines above and paste them\n'
	);
}

main().catch((err) => {
	console.error('Fatal error:', err);
	process.exit(1);
});
