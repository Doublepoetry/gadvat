import { describe, expect, it } from 'vitest';
import { shownFacts, validateFacts } from './facts.js';

const sources = [{ url: 'https://example.org/fort', checked: '2026-12-24' }];
const words = { text: 'a', textMr: 'अ', textHi: 'अ' };
const land = { type: 'Land Fort' };
const OPEN = ['months', 'access', 'food', 'stay', 'reach', 'station', 'airport', 'signal'];
const facts = {
	short: { water: words },
	water: [{ at: 'top', ...words, sources }],
	notFound: OPEN
};

describe('validateFacts', () => {
	it('accepts a place with no file yet, and one where every topic is answered', () => {
		expect(validateFacts(null, land)).toEqual([]);
		expect(validateFacts(facts, land)).toEqual([]);
	});

	it('refuses a silent gap, and asks a hill fort for rope, guide and walk too', () => {
		expect(validateFacts({ ...facts, notFound: OPEN.slice(1) }, land)).toHaveLength(1);
		expect(validateFacts(facts, { type: 'Hill Fort' })).toHaveLength(3);
	});

	it('refuses a line with no source, no day, a missing language or an unknown key', () => {
		const bad = (line) =>
			validateFacts({ ...facts, water: [{ ...facts.water[0], ...line }] }, land);
		expect(bad({ sources: undefined })).toHaveLength(1);
		expect(bad({ sources: [{ ...sources[0], url: 'http://example.org' }] })).toHaveLength(1);
		expect(bad({ sources: [{ ...sources[0], checked: '2999-01-01' }] })).toHaveLength(1);
		expect(bad({ textHi: '' })).toHaveLength(1);
		expect(bad({ at: 'summit' })).toHaveLength(1);
		expect(bad({ note: 'x' })).toHaveLength(1);
	});

	it('leaves to a trek its place block', () => {
		const trek = {
			type: 'Trek',
			place: { rope: true, guide: true },
			routeTimes: [{ from: 'Bari' }]
		};
		const { short, ...bare } = facts;
		expect(validateFacts(bare, trek)).toEqual([]);
		expect(validateFacts({ ...bare, short }, trek)).toHaveLength(1);
		const months = { best: [10, 2], sources };
		expect(validateFacts({ ...bare, months }, trek)).toHaveLength(1);
	});

	it('asks a fort for a short answer to each row it can fill, and no other', () => {
		expect(validateFacts({ ...facts, short: undefined }, land)).toHaveLength(1);
		const long = { water: { ...words, text: 'a'.repeat(41) } };
		expect(validateFacts({ ...facts, short: long }, land)).toHaveLength(1);
		expect(validateFacts({ ...facts, short: { ...facts.short, stay: words } }, land)).toHaveLength(
			1
		);
		// By road alone, the bus is still not known
		const reach = [{ by: 'road', ...words, sources }];
		expect(validateFacts({ ...facts, reach }, land)).toEqual([]);
		expect(validateFacts({ ...facts, reach: [{ ...reach[0], by: 'bus' }] }, land)).toHaveLength(1);
	});

	it('asks for a check in all three languages where the page shows it', () => {
		const bare = { notFound: OPEN };
		const english = (about) => ({ ...bare, checks: [{ about, text: 'a', sources }] });
		expect(validateFacts(english('water'), land)).toHaveLength(1);
		expect(validateFacts({ ...english('food'), notFound: [...OPEN, 'water'] }, land)).toEqual([]);
	});

	it('takes a check with its pages, and a part of a topic as not found', () => {
		const bare = { notFound: OPEN };
		const check = { about: 'water', ...words, sources };
		expect(validateFacts({ ...bare, checks: [check] }, land)).toEqual([]);
		expect(validateFacts({ ...bare, checks: [{ ...check, sources: [] }] }, land)).toHaveLength(1);
		expect(validateFacts({ ...bare, checks: [{ ...check, by: 'road' }] }, land)).toHaveLength(1);
		expect(validateFacts({ ...facts, notFound: [...OPEN, 'water way'] }, land)).toEqual([]);
		expect(validateFacts({ ...facts, notFound: [...OPEN, 'months top'] }, land)).toHaveLength(1);
	});
});

describe('shownFacts', () => {
	it('keeps for the site only the checks a row shows', () => {
		expect(Object.keys(shownFacts(facts))).toEqual(['short', 'water']);
		const checks = ['water', 'food'].map((about) => ({ about, ...words, sources }));
		expect(shownFacts({ ...facts, checks }).checks).toEqual([checks[0]]);
	});
});
