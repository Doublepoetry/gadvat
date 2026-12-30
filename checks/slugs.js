// A place's page address, /forts/<slug>: the name of its folder. An address once given never
// changes, so a place that is renamed keeps its folder's name.

export const slugify = (/** @type {string} */ text) =>
	text
		.normalize('NFD')
		.replace(/[\u0300-\u036f']/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

/**
 * Errors in the folders' names. Two places can't share an address, in whatever state or kind; the
 * one with the higher id came later and takes its district.
 * @param {{ id: string, folder: string, district?: string | null }[]} places
 * @returns {string[]}
 */
export function addressErrors(places) {
	const errors = [];
	const given = new Map();
	for (const { folder, district } of places.toSorted((a, b) => a.id.localeCompare(b.id))) {
		const slug = folder.split('/').at(-1);
		if (slug !== slugify(slug)) {
			errors.push(`  ✗ ${folder}: a folder's name is its address: ${slugify(slug)}`);
		} else if (given.has(slug)) {
			errors.push(
				`  ✗ ${folder}: /forts/${slug} is the address of ${given.get(slug)}, and one given never changes. Add this one's district: ${slug}-${slugify(district || 'district')}`
			);
		} else given.set(slug, folder);
	}
	return errors;
}
