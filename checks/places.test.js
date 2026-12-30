import { describe, expect, it } from 'vitest';
import {
	validatePlace,
	validatePlaceRoutes,
	validateRouteGrades,
	validateRouteTimes
} from './places.js';

describe('validatePlace', () => {
	const source = { url: 'https://forest.example/notice', checked: '2026-11-12' };
	const fall = {
		river: 'Kundalika',
		flows: [6, 9],
		sources: { flows: source },
		access: [
			{
				kind: 'fee',
				text: 'Entry fee',
				source: source.url,
				checked: source.checked,
				closed: [7, 8]
			}
		]
	};

	it('passes a waterfall whose every fact has a source and a day', () => {
		expect(validatePlace('Waterfall', fall)).toEqual([]);
	});

	it('refuses a fact with no source', () => {
		expect(validatePlace('Waterfall', { ...fall, drop: 55 })).toHaveLength(1);
		expect(validatePlace('Trek', { terrain: 'hill', goesTo: 'valley', rope: true })).toHaveLength(
			1
		);
	});

	it('refuses an access line with no day it was checked', () => {
		const access = [{ kind: 'fee', text: 'Entry fee', source: source.url }];
		expect(validatePlace('Waterfall', { ...fall, access })).toHaveLength(1);
	});

	it('refuses an access line of no known kind', () => {
		const access = [{ ...fall.access[0], kind: 'ban' }];
		expect(validatePlace('Waterfall', { ...fall, access })).toHaveLength(1);
	});

	it('refuses a source that is not https, or a day that does not exist', () => {
		const bad = (s) => validatePlace('Waterfall', { ...fall, sources: { flows: s } });
		expect(bad({ ...source, url: 'http://forest.example' })).toHaveLength(1);
		expect(bad({ ...source, checked: '2026-02-30' })).toHaveLength(1);
		expect(bad({ ...source, checked: '2026-02-32' })).toHaveLength(1);
		expect(bad({ ...source, checked: '2026-13-01' })).toHaveLength(1);
	});

	it('refuses a day still to come', () => {
		const bad = (s) => validatePlace('Waterfall', { ...fall, sources: { flows: s } });
		expect(bad({ ...source, checked: '2999-01-01' })).toHaveLength(1);
	});

	it('needs a place block on a trek or a waterfall, and none on a fort', () => {
		expect(validatePlace('Trek', undefined)).toHaveLength(1);
		expect(validatePlace('Hill Fort', undefined)).toEqual([]);
		expect(validatePlace('Hill Fort', fall)).toHaveLength(1);
	});

	it('passes a trek with access lines and nothing it goes to', () => {
		expect(validatePlace('Trek', { terrain: 'hill', access: fall.access })).toEqual([]);
		expect(validatePlace('Trek', { terrain: 'hill', goesTo: 'forest' })).toHaveLength(1);
	});

	it('needs a trek to say if it is a forest or a hill trek, and takes that on nothing else', () => {
		expect(validatePlace('Trek', { terrain: 'forest' })).toEqual([]);
		expect(validatePlace('Trek', {})).toHaveLength(1);
		expect(validatePlace('Trek', { terrain: 'beach' })).toHaveLength(1);
		expect(validatePlace('Waterfall', { ...fall, terrain: 'hill' })).toHaveLength(1);
	});

	it('passes a waterfall with no months it flows, and refuses months with no source', () => {
		const noMonths = { river: fall.river, access: fall.access };
		expect(validatePlace('Waterfall', noMonths)).toEqual([]);
		expect(validatePlace('Waterfall', { ...noMonths, flows: fall.flows })).toHaveLength(1);
	});

	it("keeps a trek's fields off a waterfall", () => {
		expect(validatePlace('Waterfall', { ...fall, goesTo: 'peak' })).toHaveLength(1);
	});
});

describe('validateRouteTimes', () => {
	const time = {
		route: 'Loop by Karoli Ghat',
		hours: [8, 10],
		covers: 'whole route',
		sources: [{ url: 'https://guide.example/sandhan', checked: '2026-11-13' }]
	};

	it('passes a sourced time on a named route or a start', () => {
		const routes = [{ name: 'Loop by Karoli Ghat' }];
		expect(validateRouteTimes([time, { ...time, route: undefined, from: 'Bari' }], routes)).toEqual(
			[]
		);
		expect(validateRouteTimes(undefined)).toEqual([]);
		expect(validateRouteTimes([{ ...time, hours: 'none', covers: undefined }], routes)).toEqual([]);
	});

	it('refuses a time with no source, no route, another basis, or hours the wrong way round', () => {
		const bad = (t) => validateRouteTimes([{ ...time, ...t }], [{ name: time.route }]);
		expect(bad({ sources: [] })).toHaveLength(1);
		expect(bad({ covers: 'there and back' })).toHaveLength(1);
		expect(bad({ route: undefined })).toHaveLength(1);
		expect(bad({ hours: [10, 8] })).toHaveLength(1);
	});

	it('refuses a time for a route the file does not have', () => {
		expect(validateRouteTimes([time], [{ name: 'Samrad to Dehene' }])).toHaveLength(1);
		expect(validateRouteTimes([time], undefined)).toHaveLength(1);
	});
});

describe('validatePlaceRoutes', () => {
	it('needs the starting end of a crossing', () => {
		const route = { ways: ['way/1'], end: 'Dehene', shape: 'crossing' };
		expect(validatePlaceRoutes('Trek', [route])).toHaveLength(1);
		expect(validatePlaceRoutes('Trek', [{ ...route, from: [19.52, 73.68] }])).toEqual([]);
	});

	it('keeps crossings and loops off forts', () => {
		const route = { ways: ['way/1'], end: 'Gate', shape: 'loop', from: [19.52, 73.68] };
		expect(validatePlaceRoutes('Hill Fort', [route])).toHaveLength(1);
	});
});

describe('validateRouteGrades', () => {
	const grade = {
		grade: 'hard',
		sources: [{ url: 'https://guide.example/dhak', checked: '2026-12-24' }]
	};

	it('passes a sourced grade for the whole place, a start or a named route', () => {
		const routes = [{ name: 'Loop by Karoli Ghat' }];
		expect(
			validateRouteGrades(
				[
					grade,
					{ ...grade, grade: 'moderate', from: 'Waadi' },
					{ ...grade, route: routes[0].name }
				],
				routes
			)
		).toEqual([]);
		expect(validateRouteGrades(undefined)).toEqual([]);
	});

	it('refuses a grade with no source, of easy, or for a route the file does not have', () => {
		const bad = (g) => validateRouteGrades([{ ...grade, ...g }], [{ name: 'Up' }]);
		expect(bad({ sources: [] })).toHaveLength(1);
		expect(bad({ grade: 'easy' })).toHaveLength(1);
		expect(bad({ route: 'Up', from: 'Waadi' })).toHaveLength(1);
		expect(bad({ route: 'Down' })).toHaveLength(1);
	});
});
