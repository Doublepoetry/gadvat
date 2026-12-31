// The types, regions and districts a place can have, and the rules for what a trek or a waterfall, a
// time and a grade have to say.

export const TYPES = {
	'Hill Fort': 'गिरिदुर्ग',
	'Sea Fort': 'जलदुर्ग',
	'Coastal Fort': 'सागरी किनारा',
	'Land Fort': 'भुईकोट',
	'Forest Fort': 'वनदुर्ग',
	Trek: 'ट्रेक',
	Waterfall: 'धबधबा'
};

export const REGIONS = {
	Konkan: 'कोकण',
	'Western Maharashtra': 'पश्चिम महाराष्ट्र',
	'North Maharashtra': 'उत्तर महाराष्ट्र',
	Marathwada: 'मराठवाडा',
	Vidarbha: 'विदर्भ',
	Goa: 'गोवा',
	'Coastal Karnataka': 'किनारी कर्नाटक',
	Malnad: 'मलनाड',
	'North Karnataka': 'उत्तर कर्नाटक',
	'South Karnataka': 'दक्षिण कर्नाटक'
};

export const DISTRICTS = {
	Ahilyanagar: 'अहिल्यानगर',
	Akola: 'अकोला',
	Amravati: 'अमरावती',
	Beed: 'बीड',
	Bhandara: 'भंडारा',
	Buldhana: 'बुलढाणा',
	Chandrapur: 'चंद्रपूर',
	'Chhatrapati Sambhajinagar': 'छत्रपती संभाजीनगर',
	Dharashiv: 'धाराशिव',
	Dhule: 'धुळे',
	Gadchiroli: 'गडचिरोली',
	Gondia: 'गोंदिया',
	Hingoli: 'हिंगोली',
	Jalgaon: 'जळगाव',
	Jalna: 'जालना',
	Kolhapur: 'कोल्हापूर',
	Latur: 'लातूर',
	Mumbai: 'मुंबई',
	Nagpur: 'नागपूर',
	Nanded: 'नांदेड',
	Nandurbar: 'नंदुरबार',
	Nashik: 'नाशिक',
	Palghar: 'पालघर',
	Parbhani: 'परभणी',
	Pune: 'पुणे',
	Raigad: 'रायगड',
	Ratnagiri: 'रत्नागिरी',
	Sangli: 'सांगली',
	Satara: 'सातारा',
	Sindhudurg: 'सिंधुदुर्ग',
	Solapur: 'सोलापूर',
	Thane: 'ठाणे',
	Wardha: 'वर्धा',
	Washim: 'वाशिम',
	Yavatmal: 'यवतमाळ',
	'North Goa (Goa)': 'उत्तर गोवा',
	'South Goa (Goa)': 'दक्षिण गोवा',
	'Kushavati (Goa)': 'कुशावती',
	Bagalkote: 'बागलकोट',
	Ballari: 'बळ्ळारी',
	Belagavi: 'बेळगाव',
	'Bengaluru North': 'बेंगळुरू उत्तर',
	'Bengaluru South': 'बेंगळुरू दक्षिण',
	'Bengaluru Urban': 'बेंगळुरू शहर',
	Bidar: 'बीदर',
	Chamarajanagara: 'चामराजनगर',
	Chikkaballapura: 'चिक्कबळ्ळापूर',
	Chikkamagaluru: 'चिकमगळूर',
	Chitradurga: 'चित्रदुर्ग',
	'Dakshina Kannada': 'दक्षिण कन्नड',
	Davanagere: 'दावणगेरे',
	Dharwad: 'धारवाड',
	Gadag: 'गदग',
	Hassan: 'हासन',
	Haveri: 'हावेरी',
	Kalaburagi: 'कलबुर्गी',
	Kodagu: 'कोडगू',
	Kolar: 'कोलार',
	Koppal: 'कोप्पळ',
	Mandya: 'मंड्या',
	Mysuru: 'म्हैसूर',
	Raichur: 'रायचूर',
	Shivamogga: 'शिवमोग्गा',
	Tumakuru: 'तुमकुरू',
	Udupi: 'उडुपी',
	'Uttara Kannada': 'उत्तर कन्नड',
	Vijayanagara: 'विजयनगर',
	Vijayapura: 'विजयपुरा',
	Yadgir: 'यादगीर'
};

// close: pin checked; approx: near the fort; rough: may be some way off; none: not on the map.
export const LOCATION_ACCURACY = ['close', 'approx', 'rough', 'none'];

/** What an access note is about, in a place and in the trekker facts */
export const ACCESS = ['fee', 'permit', 'closure', 'hours', 'rule'];
/** The types that are not forts. They carry a `place` block instead of a builder and a history. */
export const PLACE_TYPES = ['Trek', 'Waterfall'];

const TERRAIN = ['forest', 'hill'];
const GOES_TO = ['peak', 'pass', 'valley', 'cave', 'pinnacle'];
// Facts that change or that someone could be hurt by: each needs its entry in `place.sources`
const SOURCED = ['rope', 'guide', 'months', 'water', 'drop', 'flows'];
const BY_TYPE = {
	Trek: ['terrain', 'goesTo', 'rope', 'guide', 'months', 'water', 'access', 'sources'],
	Waterfall: ['river', 'drop', 'flows', 'fromRoad', 'access', 'sources']
};

export const isHttps = (value) => typeof value === 'string' && /^https:\/\/\S+$/.test(value);
// A real calendar day, written YYYY-MM-DD, and not one still to come (a day's grace for time zones)
export const isDay = (value) => {
	if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const day = new Date(value);
	return (
		!Number.isNaN(day.getTime()) &&
		day.toISOString().startsWith(value) &&
		day.getTime() <= Date.now() + 86400000
	);
};
export const isMonths = (m) =>
	Array.isArray(m) && m.length === 2 && m.every((n) => Number.isInteger(n) && n >= 1 && n <= 12);
const isSource = (s) => s && isHttps(s.url) && isDay(s.checked);

/** The keys a trek's or a waterfall's `place` block takes. */
export const placeFields = (type) => BY_TYPE[type];

/**
 * Errors in a record's `place` block, the facts of a trek or a waterfall. A fact with no source
 * and no date it was checked on fails the check, so none reaches the site.
 */
export function validatePlace(type, place) {
	const errors = [];
	const allowed = BY_TYPE[type];
	if (!allowed)
		return place == null ? [] : [`  ✗ place is for a Trek or a Waterfall, not a ${type}`];
	if (!place || typeof place !== 'object') return [`  ✗ a ${type} needs a place block`];

	for (const key of Object.keys(place)) {
		if (!allowed.includes(key)) errors.push(`  ✗ place.${key} is not a ${type} field`);
	}
	if (type === 'Trek' && !TERRAIN.includes(place.terrain)) {
		errors.push(`  ✗ a Trek needs terrain, one of: ${TERRAIN.join(', ')}`);
	}
	if (place.goesTo != null && !GOES_TO.includes(place.goesTo)) {
		errors.push(`  ✗ place.goesTo must be one of: ${GOES_TO.join(', ')}`);
	}
	for (const key of ['rope', 'guide', 'water', 'fromRoad']) {
		if (place[key] != null && typeof place[key] !== 'boolean') {
			errors.push(`  ✗ place.${key} must be true or false`);
		}
	}
	for (const key of ['months', 'flows']) {
		if (place[key] != null && !isMonths(place[key])) {
			errors.push(`  ✗ place.${key} must be [first, last] months, 1 to 12`);
		}
	}
	if (place.drop != null && !(Number.isFinite(place.drop) && place.drop > 0)) {
		errors.push('  ✗ place.drop must be a height in metres');
	}
	if (place.river != null && typeof place.river !== 'string') {
		errors.push('  ✗ place.river must be a name');
	}

	const sources = place.sources ?? {};
	for (const key of SOURCED) {
		if (place[key] != null && !isSource(sources[key])) {
			errors.push(
				`  ✗ place.${key} needs place.sources.${key} with an https:// url and the day it was checked (YYYY-MM-DD)`
			);
		}
	}
	for (const key of Object.keys(sources)) {
		if (!SOURCED.includes(key) || place[key] == null) {
			errors.push(`  ✗ place.sources.${key} has no fact to back`);
		}
	}

	if (place.access != null && !Array.isArray(place.access)) {
		errors.push('  ✗ place.access must be a list');
	}
	for (const line of Array.isArray(place.access) ? place.access : []) {
		if (!line?.text || !isHttps(line.source) || !isDay(line.checked)) {
			errors.push(
				`  ✗ place.access lines need text, an https:// source and the day it was checked (YYYY-MM-DD): ${JSON.stringify(line)}`
			);
		}
		if (!ACCESS.includes(line?.kind)) {
			errors.push(`  ✗ an access line's kind must be one of ${ACCESS.join(', ')}`);
		}
		if (line?.closed != null && !isMonths(line.closed)) {
			errors.push(`  ✗ an access line's closed must be [first, last] months, 1 to 12`);
		}
	}
	return errors;
}

/**
 * Errors in a file's `routeTimes`: how long a route takes as a source gives it, in place of the
 * estimate from its km and climb. Each names a hand-set route (`route`) or an automatic one by its
 * start (`from`), says what the source's time covers, the same as the slot it fills (`one way` to
 * a top or a fall, `whole route` on a crossing or a loop), and carries its sources like any fact.
 */
export function validateRouteTimes(times, routes) {
	if (times == null) return [];
	if (!Array.isArray(times)) return ['  ✗ routeTimes must be a list'];
	const errors = [];
	for (const t of times) {
		const named = [t?.route, t?.from].filter((n) => n && typeof n === 'string');
		if (t?.route && !(routes ?? []).some((r) => r.name === t.route)) {
			errors.push(
				`  ✗ routeTimes name a route that routes does not have: ${JSON.stringify(t.route)}`
			);
		}
		const h = t?.hours;
		const span = Array.isArray(h) && h.length === 2 && h.every(Number.isFinite);
		// hours: 'none' where the estimate is wrong and no source gives hours: the page shows no time
		if (named.length !== 1 || !(h === 'none' || (span && h[0] > 0 && h[0] <= h[1]))) {
			errors.push(
				`  ✗ routeTimes need a route or a from, and hours: [least, most] or none: ${JSON.stringify(t)}`
			);
		}
		if (h !== 'none' && !['one way', 'whole route'].includes(t?.covers)) {
			errors.push(`  ✗ routeTimes need covers: one way or whole route: ${JSON.stringify(t)}`);
		}
		if (!(Array.isArray(t?.sources) && t.sources.length && t.sources.every(isSource))) {
			errors.push(
				`  ✗ routeTimes need sources, each an https:// url and the day it was checked (YYYY-MM-DD): ${JSON.stringify(t)}`
			);
		}
	}
	return errors;
}

/** Errors in a file's routeGrades: the least grade a route shows, for a climb its time does not count. */
export function validateRouteGrades(grades, routes) {
	if (grades == null) return [];
	if (!Array.isArray(grades)) return ['  ✗ routeGrades must be a list'];
	const errors = [];
	for (const g of grades) {
		if (g?.route && !(routes ?? []).some((r) => r.name === g.route)) {
			errors.push(
				`  ✗ routeGrades name a route that routes does not have: ${JSON.stringify(g.route)}`
			);
		}
		if (!['moderate', 'hard'].includes(g?.grade) || (g.route && g.from)) {
			errors.push(
				`  ✗ routeGrades need grade: moderate or hard, and at most one of route and from: ${JSON.stringify(g)}`
			);
		}
		if (!(Array.isArray(g?.sources) && g.sources.length && g.sources.every(isSource))) {
			errors.push(
				`  ✗ routeGrades need sources, each an https:// url and the day it was checked (YYYY-MM-DD): ${JSON.stringify(g)}`
			);
		}
	}
	return errors;
}

/** Errors in the hand-set routes of a trek or a waterfall: a crossing or a loop says where it starts. */
export function validatePlaceRoutes(type, routes) {
	const errors = [];
	const isPoint = (p) =>
		Array.isArray(p) && p.length === 2 && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180;
	for (const route of routes ?? []) {
		const shaped = route.shape != null;
		if (shaped && !['crossing', 'loop'].includes(route.shape)) {
			errors.push(`  ✗ a route's shape must be crossing or loop: ${JSON.stringify(route.shape)}`);
		}
		if (shaped && !PLACE_TYPES.includes(type)) {
			errors.push(`  ✗ only a Trek or a Waterfall has a crossing or a loop`);
		}
		if (shaped && !isPoint(route.from)) {
			errors.push(`  ✗ a crossing or a loop needs from: [lat, lon], the end it starts at`);
		}
		if (route.confirmed != null && typeof route.confirmed !== 'boolean') {
			errors.push(`  ✗ a route's confirmed must be true or false`);
		}
	}
	return errors;
}
