import grayMatter from 'gray-matter';

// gray-matter runs front matter that opens with `---js` as JavaScript. Fort files arrive by
// pull request and CI parses them, so that would run a contributor's code; refuse it instead.
const refuse = () => {
	throw new Error('JavaScript front matter is not allowed');
};

/** gray-matter with its JavaScript engine switched off. */
export default function matter(/** @type {string} */ content) {
	return grayMatter(content, { engines: { js: refuse, javascript: refuse } });
}

/** A YAML file's data, read with the same engine and refusals. */
export function readYaml(/** @type {string} */ text) {
	const { data, content } = matter(`---\n${text}\n---\n`);
	if (content.trim()) throw new Error('a --- line in the middle cuts it short');
	return data;
}
