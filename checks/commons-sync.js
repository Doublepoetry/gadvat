// Fetch Commons metadata for every photo a place's README.md lists and write the photos.yaml
// beside it, which is committed so builds never touch the network.
//
//   npm run commons:sync            rewrite every photos.yaml
//   npm run commons:sync -- --check fail if a file is missing on Commons, has a
//                                   non-free licence, or the committed file is stale

import {
	API_URL,
	THUMB_WIDTH,
	isFreeLicense,
	normalizeFilename,
	toCommonsEntry
} from './commons.js';
import { photoFiles, placeFolders, readPhotos, writePhotos } from './place-files.js';

// Wikimedia asks API clients to identify themselves.
const USER_AGENT = 'gadvat-commons-sync/1.0 (https://github.com/Doublepoetry/gadvat)';
const BATCH = 50; // API limit for titles per request

// Fields whose drift changes what we show or whether we may show it.
const CRITICAL_FIELDS = ['src', 'license', 'licenseCode', 'licenseUrl'];

async function fetchBatch(files) {
	const params = new URLSearchParams({
		action: 'query',
		format: 'json',
		formatversion: '2',
		redirects: '1',
		prop: 'imageinfo',
		iiprop: 'url|size|timestamp|extmetadata',
		iiurlwidth: String(THUMB_WIDTH),
		iiextmetadatafilter: 'Artist|Credit|DateTimeOriginal|LicenseShortName|License|LicenseUrl',
		titles: files.map((f) => `File:${f}`).join('|')
	});
	const response = await fetch(`${API_URL}?${params}`, { headers: { 'User-Agent': USER_AGENT } });
	if (!response.ok) throw new Error(`Commons API: HTTP ${response.status}`);
	const body = await response.json();
	if (body.error) throw new Error(`Commons API: ${body.error.code}: ${body.error.info}`);
	const { query } = body;

	// Map each final page title back to the name the README asked for.
	const finalTitle = new Map(files.map((f) => [f, `File:${f}`]));
	for (const step of [...(query.normalized ?? []), ...(query.redirects ?? [])]) {
		for (const [file, title] of finalTitle) if (title === step.from) finalTitle.set(file, step.to);
	}
	const pages = new Map(query.pages.map((p) => [p.title, p]));
	return files.map((file) => [
		file,
		toCommonsEntry(pages.get(finalTitle.get(file)) ?? { missing: true })
	]);
}

async function main() {
	const check = process.argv.includes('--check');
	const places = placeFolders().map((folder) => ({
		folder,
		files: photoFiles(folder).map(normalizeFilename)
	}));
	const files = [...new Set(places.flatMap((p) => p.files))].sort();
	console.log(`🖼️  ${files.length} Commons files listed under india/\n`);

	const fresh = {};
	const errors = [];
	for (let i = 0; i < files.length; i += BATCH) {
		for (const [file, entry] of await fetchBatch(files.slice(i, i + BATCH))) {
			if (!entry) {
				errors.push(`  ✗ ${file}: not found on Commons`);
			} else if (!isFreeLicense(entry.licenseCode)) {
				errors.push(
					`  ✗ ${file}: licence "${entry.license}" is not CC BY, CC BY-SA, CC0 or public domain`
				);
			} else {
				fresh[file] = entry;
			}
		}
	}

	if (check) {
		for (const { folder, files } of places) {
			const committed = new Map(readPhotos(folder).map((entry) => [entry.file, entry]));
			for (const file of files.filter((f) => fresh[f])) {
				const old = committed.get(file);
				if (!old) {
					errors.push(`  ✗ ${file}: missing from ${folder}/photos.yaml (run npm run commons:sync)`);
					continue;
				}
				for (const [key, value] of Object.entries(fresh[file])) {
					if (old[key] === value) continue;
					const msg = `${file}: ${key} changed on Commons (run npm run commons:sync)`;
					if (CRITICAL_FIELDS.includes(key)) errors.push(`  ✗ ${msg}`);
					else console.warn(`  ⚠️  ${msg}`);
				}
			}
			for (const file of committed.keys()) {
				if (!files.includes(file)) {
					console.warn(`  ⚠️  ${file}: in ${folder}/photos.yaml but not in its README.md`);
				}
			}
		}
	}

	if (errors.length > 0) {
		errors.forEach((err) => console.error(err));
		console.error('\n❌ Commons check failed.\n');
		process.exit(1);
	}

	if (check) {
		console.log('✅ Every photos.yaml matches Commons\n');
		return;
	}
	for (const { folder, files } of places) {
		writePhotos(
			folder,
			files.map((f) => fresh[f])
		);
	}
	console.log(
		`✅ Wrote ${files.length} entries to ${places.filter((p) => p.files.length).length} places\n`
	);
}

main().catch((err) => {
	console.error('Fatal error:', err);
	process.exit(1);
});
