/** Contrôles bloquants des séances de kana. */
import { Kana } from "../schema/content.ts";
import type { Input, Issue } from "./types.ts";

const enHiragana = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

export function checkKana(input: Input): Issue[] {
  const issues: Issue[] = [], add = (code: string, where: string, message: string) => issues.push({ code, where, message });
  const r = Kana.safeParse(input.kana);
  if (!r.success) return r.error.issues.map((e) => ({ code: "S01", where: "kana", message: `${e.path.join(".")} : ${e.message}` }));
  const audio = new Map(input.audio.map((a) => [a.id, a]));
  const lu = (id: string, attendu: string, at: string) => {
    const f = audio.get(id);
    if (!f || !input.hasFile(f.file)) add("A01", at, `audio manquant : ${id}`);
    else if (enHiragana(f.reading) !== enHiragana(attendu)) add("A02", at, `audio lu « ${f.reading} »`);
  };
  const signes = new Set<string>(), lettres = new Set<string>();
  for (const s of r.data.sessions.filter((x) => x.review !== "rejected")) {
    const ok = s.review === "ok";
    for (const k of s.groups.flat()) {
      if (signes.has(k)) add("K01", s.id, `${k} est enseigné deux fois`);
      signes.add(k);
      for (const c of k) lettres.add(c);
      if (ok) lu(`kana:${enHiragana(k)}`, k, s.id);
    }
    // Le petit っ et le trait ー s'apprennent par une règle, pas comme un son. En katakana, ゛ et ゜ suivent la règle apprise en hiragana.
    const regles = s.rules.map((x) => x.text).join("");
    for (const c of "っー") if (regles.includes(c)) lettres.add(c);
    if (lettres.has("っ") && /[ャュョ]/.test([...lettres].join(""))) lettres.add("ッ");
    if (/ガ/.test(regles)) for (const c of [...lettres].filter((x) => /[ァ-ヶ]/.test(x))) for (const m of ["\u3099", "\u309a"]) { const v = (c + m).normalize("NFC"); if (v.length === 1) lettres.add(v); }
    if (lettres.has("ハ")) for (const c of "バビブベボパピプペポ") lettres.add(c);
    if (s.groups.flat().some((k) => /[ャュョ]/.test(k))) for (const c of "ァィゥェォャュョ") lettres.add(c);
    for (const id of [...s.words, ...s.pairs.flat()]) {
      const mot = input.mots.get(id), kana = mot?.kana[0] ?? "";
      if (!mot) { add("K02", s.id, `mot inconnu : ${id}`); continue; }
      if (!mot.fr?.length) add("K02", s.id, `${kana} n'a pas de traduction française`);
      const inconnus = [...kana].filter((c) => !lettres.has(c));
      if (inconnus.length) add("K03", s.id, `${kana} demande des signes pas encore vus : ${inconnus.join(" ")}`);
      if (ok) lu(`mot:${id}`, kana, s.id);
    }
    for (const [a, b] of s.pairs) if (input.mots.get(a)?.kana[0] === input.mots.get(b)?.kana[0]) add("K04", s.id, `paire de même son : ${a}, ${b}`);
  }
  for (const { signs: [a, b] } of r.data.lookalikes) if (a === b || !signes.has(a) || !signes.has(b)) add("K04", "signes voisins", `${a} et ${b} : signe jamais enseigné, ou identique`);
  return issues;
}
