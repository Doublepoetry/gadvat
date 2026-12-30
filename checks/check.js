// Every rule the places have to meet: what a pull request is checked against, and what the site's build
// runs first.
//
//   npm run check             every place, each error with its file and line
//   npm run check -- --jobs   only what waits for one of our jobs to run again

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateImages } from './commons.js';
import { validateFacts } from './facts.js';
import { ROOT, placeFolders, readPlace } from './place-files.js';
import {
	DISTRICTS,
	LOCATION_ACCURACY,
	REGIONS,
	TYPES,
	validatePlace,
	validatePlaceRoutes,
	validateRouteGrades,
	validateRouteTimes
} from './places.js';
import { addressErrors } from './slugs.js';

// Required fields for each fort. Forts with locationAccuracy "none" aren't on
// the map yet, so they may leave out coordinates and district.
const REQUIRED_FIELDS = ['id', 'name', 'nameMarathi', 'locationAccuracy', 'type'];
const LOCATED_FIELDS = ['coordinates', 'district'];

function validateCoordinates(coords) {
	if (!Array.isArray(coords) || coords.length !== 2) return false;
	const [lat, lon] = coords;
	return (
		typeof lat === 'number' &&
		typeof lon === 'number' &&
		lat >= -90 &&
		lat <= 90 &&
		lon >= -180 &&
		lon <= 180
	);
}

const isId = (value) => /^\d{3}$/.test(value);

// An optional list of non-empty strings
const strings = (value) =>
	value == null || (Array.isArray(value) && value.every((v) => typeof v === 'string' && v));

function isHttps(value) {
	try {
		return new URL(value).protocol === 'https:';
	} catch {
		return false;
	}
}

function validateFortData(id, frontmatter, commons) {
	const errors = [];

	// Check required fields
	for (const field of REQUIRED_FIELDS) {
		if (!frontmatter[field]) {
			errors.push(`  ✗ Missing required field: ${field}`);
		}
	}

	if (frontmatter.locationAccuracy && !LOCATION_ACCURACY.includes(frontmatter.locationAccuracy)) {
		errors.push(
			`  ✗ Invalid locationAccuracy: ${frontmatter.locationAccuracy}. Must be one of: ${LOCATION_ACCURACY.join(', ')}`
		);
	}
	if (frontmatter.locationAccuracy !== 'none') {
		for (const field of LOCATED_FIELDS) {
			if (!frontmatter[field]) errors.push(`  ✗ Missing required field: ${field}`);
		}
	}

	// Validate coordinates
	if (frontmatter.coordinates && !validateCoordinates(frontmatter.coordinates)) {
		errors.push(`  ✗ Invalid coordinates format: ${JSON.stringify(frontmatter.coordinates)}`);
	}

	// Validate type
	if (frontmatter.type && !TYPES[frontmatter.type]) {
		errors.push(
			`  ✗ Invalid type: ${frontmatter.type}. Must be one of: ${Object.keys(TYPES).join(', ')}`
		);
	}

	// Validate district
	if (frontmatter.district && !DISTRICTS[frontmatter.district]) {
		errors.push(`  ✗ Invalid district: ${frontmatter.district}`);
	}

	// Validate region
	if (frontmatter.region && !REGIONS[frontmatter.region]) {
		errors.push(
			`  ✗ Invalid region: ${frontmatter.region}. Must be one of: ${Object.keys(REGIONS).join(', ')}`
		);
	}

	// Validate id format (3 digits)
	if (!isId(id)) {
		errors.push(`  ✗ Invalid ID format: ${id}. Must be 3 digits (e.g., 001)`);
	}

	// Other names the fort goes by, and the ids of fort pages folded into this one
	if (!strings(frontmatter.aliases)) {
		errors.push(`  ✗ aliases must be a list of names: ${JSON.stringify(frontmatter.aliases)}`);
	}
	if (!strings(frontmatter.formerIds) || !(frontmatter.formerIds ?? []).every(isId)) {
		errors.push(
			`  ✗ formerIds must be a list of 3-digit ids: ${JSON.stringify(frontmatter.formerIds)}`
		);
	}

	// Links render as clickable hrefs, so anything but https (javascript:, data:, http:) is refused
	for (const [key, value] of Object.entries(frontmatter)) {
		if (key.endsWith('Link') && value && !isHttps(value)) {
			errors.push(`  ✗ ${key} must be an https:// URL: ${JSON.stringify(value)}`);
		}
	}

	errors.push(...validatePlan(frontmatter.plan));
	errors.push(...validatePlace(frontmatter.type, frontmatter.place));
	errors.push(...validatePlaceRoutes(frontmatter.type, frontmatter.routes));
	errors.push(...validateRouteTimes(frontmatter.routeTimes, frontmatter.routes));
	errors.push(...validateRouteGrades(frontmatter.routeGrades, frontmatter.routes));

	// Validate gallery images against the committed Commons metadata
	errors.push(...validateImages(frontmatter.images, commons));

	// Read by the trail job: the top where SRTM's highest point is another knob, and
	// the starts of ways up that OSM maps but that do not exist
	const isPoint = (p) =>
		Array.isArray(p) && p.length === 2 && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180;
	if (frontmatter.summit != null && frontmatter.summit !== 'pin' && !isPoint(frontmatter.summit)) {
		errors.push(
			`  ✗ summit must be a [lat, lon] point or 'pin': ${JSON.stringify(frontmatter.summit)}`
		);
	}
	// The top's height where SRTM is wrong, so it goes with the point it was measured at
	const summitHeight = frontmatter.summitHeight;
	if (
		summitHeight != null &&
		!(Number.isInteger(summitHeight) && summitHeight > 0 && frontmatter.summit != null)
	) {
		errors.push(
			`  ✗ summitHeight must be whole metres, beside a summit point: ${JSON.stringify(summitHeight)}`
		);
	}
	const skipAt = frontmatter.skipRoutesAt;
	if (skipAt != null && !(Array.isArray(skipAt) && skipAt.every(isPoint))) {
		errors.push(`  ✗ skipRoutesAt must be a list of [lat, lon] points: ${JSON.stringify(skipAt)}`);
	}
	const keepAt = frontmatter.keepRoutesAt;
	if (keepAt != null && !(Array.isArray(keepAt) && keepAt.every(isPoint))) {
		errors.push(`  ✗ keepRoutesAt must be a list of [lat, lon] points: ${JSON.stringify(keepAt)}`);
	}

	// An island with no way over on foot: where its boats leave from
	const boatFrom = frontmatter.boatFrom;
	if (
		boatFrom != null &&
		!(
			Array.isArray(boatFrom) &&
			boatFrom.length === 2 &&
			boatFrom.every((n) => n && typeof n === 'string')
		)
	) {
		errors.push(`  ✗ boatFrom must be [the place, its Marathi]: ${JSON.stringify(boatFrom)}`);
	}
	const skipFrom = frontmatter.skipRoutesFrom;
	if (
		skipFrom != null &&
		!(Array.isArray(skipFrom) && skipFrom.every((n) => n && typeof n === 'string'))
	) {
		errors.push(`  ✗ skipRoutesFrom must be a list of names: ${JSON.stringify(skipFrom)}`);
	}
	// A start, and the base village, shown under the name the sources use: [OSM's, shown, Marathi]
	const startNames = frontmatter.startNames;
	if (
		startNames != null &&
		!(
			Array.isArray(startNames) &&
			startNames.every(
				(n) =>
					Array.isArray(n) &&
					n.length === 3 &&
					n.every((s, i) => (s && typeof s === 'string') || (i === 0 && s === null))
			)
		)
	) {
		errors.push(
			`  ✗ startNames must be a list of [OSM's name or null, the name to show, its Marathi]: ${JSON.stringify(startNames)}`
		);
	}

	// The place a road to the fort comes from, where OSM's nearest is a neighbourhood: [name, Marathi]
	const roadFrom = frontmatter.roadFrom;
	if (
		roadFrom != null &&
		!(
			Array.isArray(roadFrom) &&
			roadFrom.length === 2 &&
			roadFrom.every((s) => s && typeof s === 'string')
		)
	) {
		errors.push(
			`  ✗ roadFrom must be [the name to show, its Marathi]: ${JSON.stringify(roadFrom)}`
		);
	}

	// Routes set by hand: each its OSM ways in walking order (or only a `tail`, where OSM maps none),
	// and where it ends (a loop ends where it starts)
	for (const route of frontmatter.routes ?? []) {
		const ways = route.ways ?? [];
		if (
			!(ways.length || route.tail?.length) ||
			!ways.every((w) => /^way\/\d+$/.test(w)) ||
			!(route.end || route.shape === 'loop')
		) {
			errors.push(
				`  ✗ routes need ways like way/123 or a tail, and an end: ${JSON.stringify(route)}`
			);
		}
		const tail = route.tail ?? [];
		if (
			!Array.isArray(tail) ||
			!tail.every(([lat, lon]) => Math.abs(lat) <= 90 && Math.abs(lon) <= 180)
		) {
			errors.push(`  ✗ a route's tail must be [lat, lon] points: ${JSON.stringify(route.tail)}`);
		}
		const stop = route.stop;
		if (
			stop != null &&
			!(
				Array.isArray(stop) &&
				stop.length === 2 &&
				Math.abs(stop[0]) <= 90 &&
				Math.abs(stop[1]) <= 180
			)
		) {
			errors.push(`  ✗ a route's stop must be a [lat, lon] point: ${JSON.stringify(stop)}`);
		}
	}

	return errors;
}

const OSM_ID = /^(node|way)\/\d+$/;

// A fort's plan names OpenStreetMap things by id; one of our jobs fetches their shapes
function validatePlan(plan) {
	if (plan == null) return [];
	const errors = [];
	if (plan.outline != null && !/^way\/\d+$/.test(plan.outline)) {
		errors.push(
			`  ✗ plan.outline must be an OSM way id like way/123: ${JSON.stringify(plan.outline)}`
		);
	}
	for (const id of plan.features ?? []) {
		if (!OSM_ID.test(id)) {
			errors.push(`  ✗ plan.features must be OSM ids like node/123: ${JSON.stringify(id)}`);
		}
	}
	for (const m of plan.machis ?? []) {
		const [lat, lon] = m.at ?? [];
		if (!m.name || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) {
			errors.push(
				`  ✗ plan.machis need a name and at: [latitude, longitude]: ${JSON.stringify(m)}`
			);
		}
	}
	// A gate OSM doesn't map, where the trail job ends the routes that pass it; without
	// a name when no source names it, so the route's end shows the fort's name
	for (const g of plan.gates ?? []) {
		const [lat, lon] = g.at ?? [];
		if (!(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) {
			errors.push(`  ✗ plan.gates need at: [latitude, longitude]: ${JSON.stringify(g)}`);
		}
	}
	if (
		plan.notOnFort != null &&
		!(Array.isArray(plan.notOnFort) && plan.notOnFort.every((n) => typeof n === 'string'))
	) {
		errors.push(`  ✗ plan.notOnFort must be a list of names: ${JSON.stringify(plan.notOnFort)}`);
	}
	for (const m of plan.moveSpots ?? []) {
		const [lat, lon] = m.at ?? [];
		if (!m.name || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) {
			errors.push(
				`  ✗ plan.moveSpots need a name and at: [latitude, longitude]: ${JSON.stringify(m)}`
			);
		}
	}
	for (const id of plan.paths ?? []) {
		if (!/^way\/\d+$/.test(id)) {
			errors.push(`  ✗ plan.paths must be OSM way ids like way/123: ${JSON.stringify(id)}`);
		}
	}
	for (const s of plan.sources ?? []) {
		if (!s.title || !isHttps(s.url) || (s.thumb != null && !isHttps(s.thumb))) {
			errors.push(`  ✗ plan.sources need a title and https:// urls: ${JSON.stringify(s)}`);
		}
	}
	if (plan.facts?.length && !isHttps(plan.factsUrl)) {
		errors.push(`  ✗ plan.facts need a factsUrl, the https:// page they were listed from`);
	}
	for (const f of plan.facts ?? []) {
		if (!f.kind || !f.name) {
			errors.push(`  ✗ plan.facts need a kind and a name: ${JSON.stringify(f)}`);
		}
	}
	return errors;
}

/** Translated lines whose figures may differ from the English */
const figuresExceptions = () =>
	JSON.parse(fs.readFileSync(new URL('./figures-exceptions.json', import.meta.url), 'utf-8'));

/**
 * Every place, read and checked. `places` are those that pass on their own, as `{ id, place, data }`:
 * the folder as readPlace() gives it, and its fields with the English text and the pin among them.
 * `errors` are what a person has to put right, `late` what a job's next run does.
 */
export function checkPlaces({ root = ROOT, exceptions = figuresExceptions() } = {}) {
	const places = [];
	const errors = [];
	const late = [];
	const folderOf = new Map();

	for (const folder of placeFolders(root)) {
		const place = readPlace(folder, { root, exceptions });
		const found = [...place.errors];
		const id = place.data?.id;
		const data = {
			...place.data,
			...place.text?.en,
			coordinates: place.data?.coordinates ?? place.osm?.location?.coordinates
		};
		// A line that doesn't read is told by its number; the checks on what it says wait for it
		if (!found.length) {
			found.push(
				...validateFacts(place.facts, place.data),
				...validateFortData(id, data, place.photos)
			);
			if (place.data.coordinates && place.osm.location) {
				found.push(`  ✗ the location is in both place.yaml and osm.json: keep one`);
			}
			if (folderOf.has(id)) found.push(`  ✗ its id ${id} is that of ${folderOf.get(id)}`);
		}
		if (found.length) {
			errors.push(`❌ ${folder}:`, ...found);
			continue;
		}
		folderOf.set(id, folder);
		late.push(...place.late);
		places.push({ id, place, data });
	}

	for (const e of exceptions.filter((e) => !e.used)) {
		errors.push(
			`❌ checks/figures-exceptions.json: ${e.place}/${e.file} has no such difference under "${e.line}" any more: take it out`
		);
	}
	const taken = addressErrors(
		places.map(({ id, place, data }) => ({ id, folder: place.folder, district: data.district }))
	);
	if (taken.length) errors.push('❌ Addresses:', ...taken);

	// A folded page's id is retired: it forwards to one place and no other may take it again
	const former = new Set();
	for (const { place, data } of places) {
		for (const old of data.formerIds ?? []) {
			if (folderOf.has(old) || former.has(old)) {
				errors.push(`❌ formerIds: ${old} (in ${place.folder}) is in use by another place`);
			}
			former.add(old);
		}
	}
	return { places, errors, late };
}

function main() {
	const { places, errors, late } = checkPlaces();
	if (process.argv.includes('--jobs')) {
		if (!late.length) return console.log('✅ No place waits for one of our jobs');
		console.error(
			[
				'⏳ Waiting for our jobs. There is nothing for you to do here: we run them on top of your',
				'   change, and it can be merged after that.',
				...late
			].join('\n')
		);
		process.exitCode = 1;
		return;
	}
	if (late.length)
		console.log(['⏳ We run a job again before this is merged:', ...late].join('\n'));
	if (errors.length) {
		console.error([...errors, '', '❌ Put the lines above right and try again.'].join('\n'));
		process.exitCode = 1;
		return;
	}
	console.log(`✅ ${places.length} places, nothing wrong`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
