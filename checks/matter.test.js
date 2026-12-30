import { describe, expect, it } from 'vitest';
import matter from './matter.js';

describe('matter', () => {
	it('parses YAML front matter', () => {
		expect(matter("---\nid: '001'\n---\nBody").data).toEqual({ id: '001' });
	});

	it.each(['js', 'javascript'])('refuses ---%s front matter without running it', (lang) => {
		globalThis.ranFrontMatter = false;
		expect(() => matter(`---${lang}\n(globalThis.ranFrontMatter = true, {})\n---\n`)).toThrow(
			'JavaScript front matter is not allowed'
		);
		expect(globalThis.ranFrontMatter).toBe(false);
	});
});
