// Wikimedia Commons helpers: for commons-sync.js, commons-photos.js, check.js and the site's build.
// Fort photos live on Commons; we only store filenames and the metadata
// commons-sync.js caches in each place's photos.yaml.

export const API_URL = 'https://commons.wikimedia.org/w/api.php';
export const THUMB_WIDTH = 1280;

// Commons only hosts free licences, but CC BY-NC/ND and "fair use" files exist
// on other wikis. Accept CC BY, CC BY-SA, CC0 and public domain only.
const FREE_LICENSE = /^(cc-by(-sa)?-[\d.]+|cc-zero|cc0|pd)\b/i;

/** Canonical Commons filename: no "File:" prefix, spaces not underscores, first letter upper-case. */
export function normalizeFilename(name) {
	const bare = String(name)
		.trim()
		.replace(/^file:/i, '')
		.replace(/_/g, ' ')
		.replace(/\s+/g, ' ');
	return bare.charAt(0).toUpperCase() + bare.slice(1);
}

export function isFreeLicense(license) {
	return typeof license === 'string' && FREE_LICENSE.test(license);
}

/** Commons metadata values are HTML fragments; keep the text only. */
export function stripHtml(html) {
	return String(html ?? '')
		.replace(/<[^>]*>/g, '')
		.replace(/&amp;/g, '&')
		.replace(/&quot;/g, '"')
		.replace(/&#0?39;/g, "'")
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&nbsp;/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

function dropQuery(url) {
	return url ? url.split('?')[0] : url;
}

const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');

/** When a photo was taken, as "2014-08", or "2014" when only the year is known, from Commons' free
 * text. Null for an upload date, an empty camera clock (30 Nov 1899) or one after the upload. */
export function takenOn(value, uploaded) {
	const text = stripHtml(value).replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966);
	if (/upload date/i.test(text) || text.startsWith('1899-11-30')) return null;
	const iso = text.match(/^(\d{4})-(\d\d)-(\d\d)/);
	const words = text.match(/\b(\d{1,2}) ([a-z]{3})[a-z]* (\d{4})\b/i);
	const dotted = text.match(/\b(\d{1,2})[.-](\d{1,2})[.-](\d{4})\b/);
	const [year, month, day] = iso
		? iso.slice(1).map(Number)
		: words
			? [+words[3], MONTHS.indexOf(words[2].toLowerCase()) + 1, +words[1]]
			: dotted
				? [+dotted[3], +dotted[2], +dotted[1]]
				: /^\d{4}$/.test(text)
					? [+text, 0, 0]
					: [];
	if (!year || month > 12) return null;
	// 1 January is what a year alone is saved as
	const taken =
		month && !(month === 1 && day === 1) ? `${year}-${String(month).padStart(2, '0')}` : `${year}`;
	return uploaded && taken > uploaded.slice(0, taken.length) ? null : taken;
}

/** Turn one `pages[]` entry from the imageinfo API into a cache entry, or null if the file is missing. */
export function toCommonsEntry(page) {
	const info = page.imageinfo?.[0];
	if (page.missing || !info) return null;
	const meta = info.extmetadata ?? {};
	const value = (key) => meta[key]?.value;
	const licenseName = stripHtml(value('LicenseShortName'));
	const taken = takenOn(value('DateTimeOriginal'), info.timestamp);

	return {
		file: normalizeFilename(page.title),
		src: dropQuery(info.thumburl ?? info.url),
		width: info.thumbwidth ?? info.width,
		height: info.thumbheight ?? info.height,
		credit: stripHtml(value('Artist')) || stripHtml(value('Credit')) || 'Unknown author',
		license: licenseName || value('License') || '',
		licenseCode: value('License') || '',
		licenseUrl: value('LicenseUrl') || info.descriptionurl,
		sourceUrl: info.descriptionurl,
		...(taken && { taken })
	};
}

/** Check the photos a README lists. Returns error strings, like validateFortData. */
export function validateImages(images, cache) {
	if (images === undefined) return [];
	if (!Array.isArray(images)) return ['  ✗ images must be a list'];

	const errors = [];
	images.forEach((image, i) => {
		if (!image || typeof image.file !== 'string' || !image.file.trim()) {
			errors.push(`  ✗ images[${i}]: missing file`);
			return;
		}
		const file = normalizeFilename(image.file);
		if (typeof image.alt !== 'string' || !image.alt.trim()) {
			errors.push(`  ✗ images[${i}] (${file}): missing alt text`);
		}
		const entry = cache[file];
		if (!entry) {
			errors.push(`  ✗ images[${i}]: ${file} is not in photos.yaml (run npm run commons:sync)`);
		} else if (!isFreeLicense(entry.licenseCode)) {
			errors.push(
				`  ✗ images[${i}]: ${file} has licence "${entry.license}"; only CC BY, CC BY-SA, CC0 and public domain are allowed`
			);
		}
	});
	return errors;
}

/** Merge a README's photos with cached Commons metadata into GalleryImage objects, the newest
 * photo first; those with no known date keep their order after the rest. */
export function toGalleryImages(images, cache) {
	const merged = (images ?? []).map((image) => {
		const entry = cache[normalizeFilename(image.file)];
		return {
			file: entry.file,
			src: entry.src,
			width: entry.width,
			height: entry.height,
			alt: image.alt,
			...(image.caption && { caption: image.caption }),
			...(image.captionMarathi && { captionMarathi: image.captionMarathi }),
			...(image.captionHindi && { captionHindi: image.captionHindi }),
			credit: entry.credit,
			license: entry.license,
			licenseUrl: entry.licenseUrl,
			sourceUrl: entry.sourceUrl,
			...(entry.taken && { taken: entry.taken })
		};
	});
	return merged.sort((a, b) => (b.taken ?? '').localeCompare(a.taken ?? ''));
}
