// The fixed headings and labels of a place's README.md, mr.md and hi.md, each [English, Marathi,
// Hindi]. place-files.js finds every line by them, so they are spelled one way.
// An empty one has no such section in that language: it is English only.

export const LANGS = ['en', 'mr', 'hi'];
export const FILES = ['README.md', 'mr.md', 'hi.md'];

/** The ## headings, in the order a file has them. */
export const HEADINGS = {
	associatedWith: ['Associated with', 'संबंध', 'संबंध'],
	history: ['History', 'इतिहास', 'इतिहास'],
	short: ['In short', 'थोडक्यात', 'संक्षेप में'],
	water: ['Water', 'पाणी', 'पानी'],
	months: ['Best months', 'योग्य महिने', 'सही महीने'],
	rope: ['Rope', 'दोर', 'रस्सी'],
	guide: ['Guide', 'वाटाड्या', 'मार्गदर्शक'],
	access: ['Rules and closures', 'नियम आणि बंदी', 'नियम और रोक'],
	food: ['Food', 'जेवण', 'खाना'],
	stay: ['Stay', 'मुक्काम', 'ठहरना'],
	reach: ['How to reach', 'कसे जावे', 'कैसे पहुँचें'],
	station: ['Railway station', 'रेल्वे स्थानक', 'रेलवे स्टेशन'],
	airport: ['Airport', 'विमानतळ', 'हवाई अड्डा'],
	signal: ['Mobile signal', 'मोबाइल नेटवर्क', 'मोबाइल नेटवर्क'],
	ways: ['Ways up', 'वाटा', 'रास्ते'],
	walk: ['Other walking times', 'चालण्याच्या इतर वेळा', 'चलने के अन्य समय'],
	names: ['Names on the fort', 'गडावरील नावे', 'किले पर के नाम'],
	onFort: ['On the fort', '', ''],
	photos: ['Photos', 'फोटो', 'फ़ोटो'],
	checks: ['Where sources disagree', 'जिथे माहिती जुळत नाही', 'जहाँ जानकारी मेल नहीं खाती'],
	notFound: ['Not found yet', '', '']
};

/** What a line starts with, before its colon. */
export const LABELS = {
	base: ['At the base', 'पायथ्याला', 'तलहटी में'],
	way: ['On the way', 'वाटेवर', 'रास्ते में'],
	top: ['On top', 'वर', 'ऊपर'],
	bus: ['By bus', 'बसने', 'बस से'],
	jeep: ['By jeep', 'जीपने', 'जीप से'],
	road: ['By road', 'रस्त्याने', 'सड़क से'],
	train: ['By train', 'रेल्वेने', 'रेल से'],
	boat: ['By boat', 'होडीने', 'नाव से'],
	fee: ['Fee', 'शुल्क', 'शुल्क'],
	permit: ['Permit', 'परवानगी', 'अनुमति'],
	closure: ['Closure', 'बंदी', 'बंद'],
	hours: ['Hours', 'वेळ', 'समय'],
	rule: ['Rule', 'नियम', 'नियम'],
	needed: ['Needed', 'आवश्यक', 'ज़रूरी'],
	notNeeded: ['Not needed', 'आवश्यक नाही', 'ज़रूरी नहीं'],
	none: ['none', 'नाही', 'नहीं'],
	boatFrom: ['Boats from', 'होडी सुटते', ''],
	ends: ['Ends at', 'शेवट', 'अंत'],
	told: ['Time in the sources', 'माहितीनुसार वेळ', 'स्रोतों के अनुसार समय'],
	shown: ['Time shown', '', ''],
	grade: ['Grade', '', ''],
	inShort: ['In short', 'थोडक्यात', 'संक्षेप में'],
	shows: ['Shows', '', '']
};

/** The words round a way's `via` in its heading: "Gunjavane, through Chor Darwaza". */
export const THROUGH = [
	['through ', ''],
	['', ' मार्गे'],
	['', ' से']
];

export const MONTHS = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December'
];

/** The trekker facts, in the order readPlace() writes them, and the labels each takes. */
export const TOPICS = {
	water: ['base', 'way', 'top'],
	months: [],
	rope: ['needed', 'notNeeded'],
	guide: ['needed', 'notNeeded'],
	access: ['fee', 'permit', 'closure', 'hours', 'rule'],
	food: ['base', 'way', 'top'],
	stay: ['base', 'way', 'top'],
	reach: ['bus', 'jeep', 'road', 'train', 'boat'],
	station: [],
	airport: [],
	signal: ['base', 'way', 'top'],
	walk: []
};

/** The folder each kind of place lives in: india/<state>/<folder>/<place>. */
export const KINDS = { forts: 'fort', treks: 'trek', waterfalls: 'waterfall' };
export const kindOf = (/** @type {string} */ type) =>
	type === 'Trek' ? 'trek' : type === 'Waterfall' ? 'waterfall' : 'fort';
