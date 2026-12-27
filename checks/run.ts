/** Usage : tsx checks/run.ts [L02 M1 …]. Avec une leçon, seule celle-ci est contrôlée, et l'audio pas encore fabriqué est ignoré. */
import { runChecks } from "./checks.ts";
import { analyse, loadContent } from "./load.ts";
import { checkKana } from "./kana.ts";
import { checkSounds } from "./sons.ts";
import { checkVocabulary } from "./vocabulaire.ts";

const input = loadContent(), seules = process.argv.slice(2);
if (seules.length) {
  input.published = [];
}
// Toutes les leçons sont lues : les lectures affichées dépendent des leçons précédentes.
const issues = [...runChecks(input, analyse), ...(seules.length ? [] : [...checkVocabulary(input, analyse), ...checkKana(input), ...checkSounds(input)])].filter((i) => !seules.length || seules.some((l) => i.where.startsWith(l) || i.where.startsWith(`${l.toLowerCase()}-`)));
for (const i of issues) console.log(`${i.code}  ${i.where}  ${i.message}`);
console.log(`${seules.length || input.lessons.length + input.tests.length + input.stories.length + input.encounters.length} leçon(s), test(s), histoire(s) ou scène(s) contrôlée(s), dont ${input.published.length} publiée(s), et ${seules.length ? 0 : input.vocabulary.length} mot(s) de vocabulaire : ${issues.length} problème(s)`);
process.exit(issues.length || (seules.length && !seules.every((s) => [...input.lessons, ...input.tests, ...input.stories, ...input.encounters].some((l) => (l as { id?: string }).id === s))) ? 1 : 0);
