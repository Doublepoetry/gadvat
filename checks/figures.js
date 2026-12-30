// The figures in a translated line against the English one: a height or a time retyped wrong in one
// language reads as true in it. A figure one side writes in words ("three", "दीड तास") counts as
// written. The lines that differ on purpose are in figures-exceptions.json.

const HALF_HOUR = [30, 0.5];
const THREE_QUARTERS = [45, 0.75];
const NUMBERS = {
	en: {
		one: 1,
		an: 1,
		twice: 2,
		mid: 15,
		two: 2,
		three: 3,
		four: 4,
		five: 5,
		six: 6,
		seven: 7,
		eight: 8,
		nine: 9,
		ten: 10,
		eleven: 11,
		twelve: 12,
		twenty: 20,
		half: HALF_HOUR
	},
	mr: {
		एक: 1,
		दोन: 2,
		तीन: 3,
		चार: 4,
		पाच: 5,
		सहा: 6,
		सात: 7,
		आठ: 8,
		नऊ: 9,
		दहा: 10,
		अकरा: 11,
		बारा: 12,
		तेरा: 13,
		चौदा: 14,
		पंधरा: 15,
		सोळा: 16,
		सतरा: 17,
		अठरा: 18,
		एकोणिस: 19,
		दुसऱ: 2,
		तिसऱ: 3,
		चौथ: 4,
		दीड: [1.5, 90],
		अडीच: 2.5,
		अर्ध: HALF_HOUR,
		पाऊण: THREE_QUARTERS
	},
	hi: {
		एक: 1,
		दो: 2,
		तीन: 3,
		चार: 4,
		पाँच: 5,
		छह: 6,
		सात: 7,
		आठ: 8,
		नौ: 9,
		दस: 10,
		ग्यारह: 11,
		बारह: 12,
		तेरह: 13,
		चौदह: 14,
		पंद्रह: 15,
		सोलह: 16,
		सत्रह: 17,
		अठारह: 18,
		उन्नीस: 19,
		दूसर: 2,
		तीसर: 3,
		चौथ: 4,
		छठ: 6,
		डेढ़: [1.5, 90],
		ढाई: 2.5,
		आध: HALF_HOUR,
		पौन: THREE_QUARTERS
	}
};

/** A line's figures, Devanagari digits too. A name's own (NH-66, 4x4, Go2India) are no figures. */
function figures(line) {
	const plain = line
		.normalize('NFC')
		.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966))
		.replace(/\bNH[- ]?\d+/g, '')
		.replace(/[a-z]+\d+[a-z][a-z\d]*|\b\d+x\d+\b/gi, '')
		.replace(/\b(\d\d)(\d\d)-(\d\d)(?![\d-])/g, '$1$2 $1$3')
		.replace(/(\d),(?=\d{2,3}(?!\d))/g, '$1');
	return (plain.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
}

/** The numbers a line has in words. An ending counts too: तेरा is in तेराव्या. */
const inWords = (line, lang) =>
	line
		.normalize('NFC')
		.toLowerCase()
		.split(/[^\p{L}\p{M}]+/u)
		.flatMap((word) =>
			Object.entries(NUMBERS[lang])
				.filter(([w]) => (lang === 'en' ? word === w : word.startsWith(w.normalize('NFC'))))
				.flatMap(([, n]) => n)
		);

/** Those of `list` that `others` lacks, each counted as often as it stands there. */
function lacking(list, others) {
	const left = [...others];
	return list.filter((n) => {
		const i = left.indexOf(n);
		if (i >= 0) left.splice(i, 1);
		return i < 0;
	});
}

/** The figures only one of the two lines has, or null: `{ english: [28], translated: [82] }`. */
export function figuresApart(english, translated, lang) {
	const [en, tr] = [figures(english), figures(translated)];
	const missing = {
		english: lacking(en, [...tr, ...inWords(translated, lang)]),
		translated: lacking(tr, [...en, ...inWords(english, 'en')])
	};
	return missing.english.length || missing.translated.length ? missing : null;
}
