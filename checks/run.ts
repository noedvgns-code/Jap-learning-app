/** Usage : tsx checks/run.ts [L02 …]. Avec une leçon, seule celle-ci est contrôlée, et l'audio pas encore fabriqué est ignoré. */
import { runChecks } from "./checks.ts";
import { analyse, loadContent } from "./load.ts";

const input = loadContent(), seules = process.argv.slice(2);
if (seules.length) {
  input.lessons = input.lessons.filter((l) => seules.includes((l as { id?: string }).id ?? ""));
  input.published = [];
}
const issues = runChecks(input, analyse).filter((i) => !seules.length || !i.code.startsWith("A"));
for (const i of issues) console.log(`${i.code}  ${i.where}  ${i.message}`);
console.log(`${input.lessons.length} leçon(s) contrôlée(s), dont ${input.published.length} publiée(s) : ${issues.length} problème(s)`);
process.exit(issues.length || (seules.length && input.lessons.length !== seules.length) ? 1 : 0);
