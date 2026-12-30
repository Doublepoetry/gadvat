// The trekker facts of a place, as place-files.js reads them from its three texts and
// sources.yaml. FORT_SCHEMA.md, "The facts", is the guide to writing them.

import { ACCESS, PLACE_TYPES, isDay, isHttps, isMonths, placeFields } from './places.js';

const AT = ['base', 'way', 'top'];
const BY = ['bus', 'jeep', 'road', 'train', 'boat'];

const text = (v) => typeof v === 'string' && v.trim() !== '';
const bool = (v) => typeof v === 'boolean';
const oneOf = (list) => [(v) => list.includes(v), `one of ${list.join(', ')}`];
const BOOL = [bool, 'true or false'];
const MONTHS = [isMonths, '[first, last] months, 1 to 12'];
const HOURS = [
	(v) =>
		Array.isArray(v) &&
		v.length === 2 &&
		v.every((n) => Number.isFinite(n) && n > 0) &&
		v[0] <= v[1],
	'[least, most] hours'
];
const COVERS = ['one way', 'there and back', 'whole route'];

/**
 * Each topic: one fact or a list of them, and its keys (a trailing ? is optional). Beside these a
 * line has `text`, with its Marathi and Hindi, and `sources`.
 */
const at = { at: oneOf(AT), 'has?': BOOL };
const TOPICS = {
	water: { list: true, keys: at },
	months: { keys: { best: MONTHS }, bare: true },
	rope: { keys: { needed: BOOL }, bare: true },
	guide: { keys: { needed: BOOL }, bare: true },
	access: { list: true, keys: { kind: oneOf(ACCESS), 'closed?': MONTHS } },
	food: { list: true, keys: at },
	stay: { list: true, keys: at },
	reach: { list: true, keys: { by: oneOf(BY) } },
	station: { list: true, keys: {} },
	airport: { list: true, keys: {} },
	signal: { list: true, keys: { 'at?': oneOf(AT), 'has?': BOOL } },
	walk: { list: true, keys: { hours: HOURS, covers: oneOf(COVERS) } }
};
/** What is still open about a place, for whoever researches it next */
const OPEN = ['checks', 'notFound'];
/**
 * The rows of Before you go on a fort's page: each answers in a few words (`short`) while closed, and
 * shows its checks too, so both need their Marathi and Hindi. A way in by road alone is no answer to
 * the bus row.
 */
export const ROWS = ['water', 'stay', 'access', 'reach'];
const SHORT_MAX = 40; // characters: one line on a phone, two at most
const RIDES = ['bus', 'jeep', 'train', 'boat'];
const answers = (facts, topic) =>
	Array.isArray(facts[topic]) &&
	(topic !== 'reach' || facts.reach.some((line) => RIDES.includes(line?.by)));
/** Asked only of a place that is climbed */
const CLIMBED = ['rope', 'guide', 'walk'];
const CLIMBED_TYPES = ['Hill Fort', 'Forest Fort', 'Trek'];

/**
 * Errors in a place's facts. Every line needs the pages it was read on and the day each was checked,
 * and every topic needs a line, an entry in `checks` (the pages disagree) or one in `notFound` (none
 * says), so a gap is written down and never silent.
 * `fort` is the place's record: a trek keeps months, rope, guide and access in its own
 * `place` block, and those are refused here.
 */
export function validateFacts(facts, fort) {
	if (facts == null) return [];
	const errors = [];
	const held = PLACE_TYPES.includes(fort.type) ? placeFields(fort.type) : [];

	for (const [topic, value] of Object.entries(facts)) {
		if (OPEN.includes(topic) || topic === 'short') continue;
		const shape = TOPICS[topic];
		if (!shape) {
			errors.push(`  ✗ facts.${topic} is not a topic: ${Object.keys(TOPICS).join(', ')}`);
			continue;
		}
		if (topic !== 'water' && held.includes(topic)) {
			errors.push(`  ✗ facts.${topic}: a ${fort.type} keeps it in its place block`);
		}
		if (shape.list ? !Array.isArray(value) || !value.length : Array.isArray(value)) {
			errors.push(`  ✗ facts.${topic} must be ${shape.list ? 'a list' : 'one fact, not a list'}`);
			continue;
		}
		for (const line of shape.list ? value : [value]) {
			errors.push(...validateLine(`facts.${topic}`, line, shape));
		}
	}

	const { checks = [], notFound = [] } = facts;
	if (!Array.isArray(checks) || !Array.isArray(notFound)) {
		return [...errors, '  ✗ facts.checks and facts.notFound must be lists'];
	}
	for (const c of checks) {
		if (!TOPICS[c?.about] || !text(c.text) || !isSources(c.sources)) {
			errors.push(`  ✗ facts.checks need about (a topic), text and sources: ${JSON.stringify(c)}`);
		}
		if (c?.by != null && (c.about !== 'reach' || !BY.includes(c.by))) {
			errors.push(`  ✗ facts.checks take by only about reach: ${JSON.stringify(c)}`);
		}
	}
	if (!PLACE_TYPES.includes(fort.type)) {
		for (const c of checks) {
			if (ROWS.includes(c?.about) && !(text(c.textMr) && text(c.textHi))) {
				errors.push(
					`  ✗ facts.checks about ${c.about} need textMr and textHi: ${JSON.stringify(c)}`
				);
			}
		}
		errors.push(...validateShort(facts));
	} else if (facts.short) {
		errors.push(`  ✗ facts.short is for forts: a ${fort.type} has no Before you go`);
	}
	// 'water', or only a part of it: 'water top'
	const missing = notFound.map((n) => String(n).split(' '));
	for (const [topic, where, ...rest] of missing) {
		const part = where == null || (TOPICS[topic]?.keys === at && AT.includes(where));
		if (!TOPICS[topic] || !part || rest.length) {
			errors.push(`  ✗ facts.notFound: ${[topic, where, ...rest].join(' ')} is not a topic`);
		}
	}

	const open = [...checks.map((c) => c?.about), ...missing.map(([topic]) => topic)];
	for (const topic of Object.keys(TOPICS)) {
		if (CLIMBED.includes(topic) && !CLIMBED_TYPES.includes(fort.type)) continue;
		const elsewhere = fort.place?.[topic] != null || (topic === 'walk' && fort.routeTimes?.length);
		if (facts[topic] == null && !elsewhere && !open.includes(topic)) {
			errors.push(`  ✗ facts has no ${topic}: add it, or name it in checks or notFound`);
		}
	}
	return errors;
}

/** A few words for each row that has something to say, and none for one that hasn't. */
function validateShort(facts) {
	const short = facts.short ?? {};
	const errors = Object.keys(short)
		.filter((topic) => !ROWS.includes(topic) || !answers(facts, topic))
		.map((topic) => `  ✗ facts.short.${topic} has no lines behind it`);
	for (const topic of ROWS.filter((r) => answers(facts, r))) {
		const { text: en, textMr, textHi, ...rest } = short[topic] ?? {};
		const ok = [en, textMr, textHi].every((w) => text(w) && w.length <= SHORT_MAX);
		if (!ok || Object.keys(rest).length) {
			errors.push(
				`  ✗ facts.short.${topic} needs text, textMr and textHi, ${SHORT_MAX} characters at most: ${JSON.stringify(short[topic])}`
			);
		}
	}
	return errors;
}

const isSources = (list) =>
	Array.isArray(list) && list.length > 0 && list.every((s) => isHttps(s?.url) && isDay(s.checked));

function validateLine(where, line, { keys, bare }) {
	if (!line || typeof line !== 'object') return [`  ✗ ${where} is empty`];
	const errors = [];
	const known = new Set(['text', 'textMr', 'textHi', 'sources']);
	for (const [key, [ok, want]] of Object.entries(keys)) {
		const name = key.replace('?', '');
		known.add(name);
		if (line[name] == null ? !key.endsWith('?') : !ok(line[name])) {
			errors.push(`  ✗ ${where}.${name} must be ${want}: ${JSON.stringify(line)}`);
		}
	}
	const words = [line.text, line.textMr, line.textHi];
	if (!(bare && words.every((w) => w == null)) && !words.every(text)) {
		errors.push(`  ✗ ${where} needs text, textMr and textHi: ${JSON.stringify(line)}`);
	}
	for (const key of Object.keys(line)) {
		if (!known.has(key)) errors.push(`  ✗ ${where} has no key ${key}`);
	}
	if (!isSources(line.sources)) {
		errors.push(
			`  ✗ ${where} needs sources, each an https:// url and the day checked ('YYYY-MM-DD', quoted): ${JSON.stringify(line)}`
		);
	}
	return errors;
}

/** The facts as the site gets them: of what is still open, only the checks a fort's rows show. */
export function shownFacts(facts) {
	if (!facts) return null;
	const shown = Object.fromEntries(Object.entries(facts).filter(([k]) => !OPEN.includes(k)));
	const checks = (facts.checks ?? []).filter((c) => ROWS.includes(c.about) && c.textMr);
	return checks.length ? { ...shown, checks } : shown;
}
