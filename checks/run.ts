import { runChecks } from "./checks.ts";
import { analyse, loadContent } from "./load.ts";

const input = loadContent();
const issues = runChecks(input, analyse);
for (const i of issues) console.log(`${i.code}  ${i.where}  ${i.message}`);
console.log(`${input.lessons.length} leçon(s) contrôlée(s), dont ${input.published.length} publiée(s) : ${issues.length} problème(s)`);
process.exit(issues.length ? 1 : 0);
