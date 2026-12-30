import { describe, expect, it } from 'vitest';
import { addressErrors, slugify } from './slugs.js';

const at = (folder) => `india/${folder}`;

describe('slugify', () => {
	it('keeps plain letters, figures and single hyphens', () => {
		expect(["Duke's Nose", 'Mangi-Tungi', 'Bhairavgad (Moroshi)'].map(slugify)).toEqual([
			'dukes-nose',
			'mangi-tungi',
			'bhairavgad-moroshi'
		]);
	});
});

describe('addressErrors', () => {
	const old = { id: '068', folder: at('maharashtra/forts/devgad'), district: 'Sindhudurg' };

	it('passes places each with an address of its own', () => {
		const other = { id: '310', folder: at('karnataka/forts/devgad-uttara-kannada') };
		expect(addressErrors([other, old])).toEqual([]);
	});

	it('tells the newcomer, not the one that has the name, to add its district', () => {
		const other = { id: '310', folder: at('karnataka/forts/devgad'), district: 'Uttara Kannada' };
		const errors = addressErrors([other, old]);
		expect(errors).toHaveLength(1);
		expect(errors[0]).toMatch(/karnataka\/forts\/devgad: .*: devgad-uttara-kannada$/);
	});

	it('refuses a folder name that is no address', () => {
		expect(addressErrors([{ id: '310', folder: at('goa/forts/Fort Aguada') }])).toEqual([
			"  ✗ india/goa/forts/Fort Aguada: a folder's name is its address: fort-aguada"
		]);
	});
});
