import { describe, expect, it } from 'vitest';
import { figuresApart } from './figures.js';

describe('figuresApart', () => {
	it.each([
		['28 km from Pune', 'पुण्याहून 28 किमी', 'mr'],
		['28 km from Pune', 'पुण्याहून २८ किमी', 'mr'],
		['Three tanks', '3 टाकी', 'mr'],
		['1.5 hours', 'दीड तास', 'mr'],
		['2.5 hours', 'ढाई घंटे', 'hi'],
		['the 13th century', 'तेरावे शतक', 'mr'],
		['1,200 steps', '1200 पायऱ्या', 'mr'],
		['a 4x4 off NH-66', 'NH-66 वरून जीप', 'mr'],
		['Marathi has no figures', 'आकडे नाहीत', 'mr']
	])('takes "%s" and "%s" as the same', (english, translated, lang) => {
		expect(figuresApart(english, translated, lang)).toBeNull();
	});

	it('gives what each line has alone', () => {
		expect(figuresApart('28 km, 3 hours', '82 किमी, 3 तास', 'mr')).toEqual({
			english: [28],
			translated: [82]
		});
		expect(figuresApart('4 to 5 people', '4 जण', 'mr')).toEqual({ english: [5], translated: [] });
	});
});
