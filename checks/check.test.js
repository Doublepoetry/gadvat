import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { checkPlaces } from './check.js';

const dirs = [];
afterEach(() => dirs.splice(0).forEach((dir) => fs.rmSync(dir, { recursive: true })));

/** The smallest fort that passes, as its files */
const fort = (id, more = '') => ({
	'README.md': '---\nname: Chakan Fort\ntype: Land Fort\ndistrict: Pune\n---\n\n# Chakan Fort\n',
	'mr.md': '---\nname: चाकण\n---\n\n# चाकण\n',
	'hi.md': '---\nname: चाकण\n---\n\n# चाकण\n',
	'place.yaml': `id: '${id}'\nkind: 'fort'\nlocation: [18.76, 73.86]\nlocationAccuracy: 'close'\n${more}`,
	'sources.yaml': ''
});

/** Checks these places, each a folder's name and its files. */
function check(places) {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), 'check-'));
	dirs.push(root);
	for (const [name, files] of Object.entries(places)) {
		const dir = path.join(root, 'india/maharashtra/forts', name);
		fs.mkdirSync(dir, { recursive: true });
		for (const [file, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, file), text);
	}
	return checkPlaces({ root, exceptions: [] });
}

describe('checkPlaces', () => {
	it('passes places that each have an id of their own', () => {
		const { places, errors, late } = check({ chakan: fort('001'), indori: fort('002') });
		expect([errors, late]).toEqual([[], []]);
		expect(places.map((p) => p.id)).toEqual(['001', '002']);
	});

	it('names the missing file, and goes on to the next place', () => {
		const { places, errors } = check({ chakan: { 'README.md': '' }, indori: fort('002') });
		expect(errors.join('\n')).toMatch(/chakan\/mr\.md: is missing/);
		expect(places.map((p) => p.id)).toEqual(['002']);
	});

	it.each([
		['an id used twice', { chakan: fort('001'), indori: fort('001') }, /its id 001 is that of/],
		[
			'an id that was retired',
			{ chakan: fort('001', "formerIds: ['002']\n"), indori: fort('002') },
			/formerIds: 002/
		],
		['a folder name that is no address', { Chakan: fort('001') }, /is its address: chakan/],
		[
			'a link that is not https',
			{ chakan: fort('001', "maps: 'http://example.org'\n") },
			/mapsLink must be an https/
		],
		[
			'a pin in both files',
			{
				chakan: {
					...fort('001'),
					'osm.json': '{"location": {"coordinates": [18.76, 73.86], "osm": "way/1"}}'
				}
			},
			/both place\.yaml and osm\.json/
		]
	])('refuses %s', (_, places, message) => {
		expect(check(places).errors.join('\n')).toMatch(message);
	});
});
