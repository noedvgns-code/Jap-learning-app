import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test as base, type Page } from "@playwright/test";
import type { Encounter, Exercise, Kana, Lesson, ModuleTest, Story } from "../../schema/content.ts";
import { sansMarques } from "../../schema/lectures.ts";
import { points } from "../../app/src/lib/traits.ts";

const lit = <T,>(f: string) => JSON.parse(readFileSync(f, "utf8")) as T;
const lecon = lit<Lesson>("content/lessons/L01.json");
/** Les leçons en ligne, ou toutes si l'app a été construite avec BROUILLONS=1. */
const suivantes = (process.env.BROUILLONS ? readdirSync("content/lessons").map((f) => f.slice(0, 3)) : lit<string[]>("content/published.json")).filter((id) => id.startsWith("L")).filter((id) => id !== "L01").map((id) => lit<Lesson>(`content/lessons/${id}.json`));
/** Les séances de kana sont visibles une fois relues, ou avec BROUILLONS=1. */
const kana = !!process.env.BROUILLONS || lit<Kana>("content/kana.json").sessions.every((s) => s.review === "ok");
const traces = new Map(JSON.parse(readFileSync("data/strokes.json", "utf8")) as [string, string[]][]);

/** Toute erreur du navigateur fait échouer le parcours. */
const test = base.extend<{ propre: void }>({
  propre: [async ({ page }, use) => {
    const erreurs: string[] = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("ERR_INTERNET_DISCONNECTED")) erreurs.push(m.text()); });
    await use();
    expect(erreurs).toEqual([]);
  }, { auto: true }],
});

const bouton = (p: Page, nom: string | RegExp) => p.getByRole("button", { name: nom, exact: true });
/** Le texte est comparé sans les lectures posées au-dessus des kanji. */
const nu = (t: string) => sansMarques(t).replace(/\s/g, "");

async function touche(p: Page, selecteur: string, texte: string) {
  const tous = p.locator(selecteur);
  let i = -1;
  await expect.poll(async () => {
    const etats = await tous.evaluateAll((l) => l.map((e) => { const c = e.cloneNode(true) as Element; c.querySelectorAll("rt").forEach((r) => r.remove()); return (e as HTMLButtonElement).disabled ? "" : c.textContent!.replace(/\s/g, ""); }));
    return (i = etats.indexOf(nu(texte)));
  }, { message: `introuvable : ${texte}` }).toBeGreaterThanOrEqual(0);
  await tous.nth(i).click();
}
const resous = (p: Page, id: string, l = lecon) => repond(p, l.exercises.find((e) => e.id === id)!);
async function repond(p: Page, ex: Exercise) {
  if (ex.type === "choice") await touche(p, ".option", ex.options.find((o) => o.correct)!.text);
  else if (ex.type === "order") { for (const m of ex.accepted[0]!) await touche(p, ".reserve .morceau", m); await bouton(p, "Vérifier").click(); }
  else { await p.getByLabel("Ta réponse en japonais").fill(ex.accepted[0]!); await bouton(p, "Vérifier").click(); }
  await expect(p.locator(".retour")).toContainText("Oui.");
  await bouton(p, "Suite").click();
}
async function trace(p: Page, signe: string) {
  const zone = p.getByRole("img", { name: `Zone pour écrire ${signe}` }), b = (await zone.boundingBox())!;
  for (const d of traces.get(signe)!) {
    const t = points(d);
    const vers = ([x, y]: readonly [number, number]) => [b.x + (x / 109) * b.width, b.y + (y / 109) * b.height] as const;
    await p.mouse.move(...vers(t[0]!)); await p.mouse.down();
    for (const q of t.slice(1)) await p.mouse.move(...vers(q));
    await p.mouse.up();
  }
}
/** Tout ce qui se lit ou se touche doit tenir dans la largeur, même quand le parent coupe ce qui dépasse. */
const dehors = (p: Page) => p.evaluate(() => [...document.querySelectorAll<HTMLElement>("main p, main h2, main h3, button:not(.objet), input, .gens img, .bulle, header")]
  .filter((e) => e.offsetParent).map((e) => [e, e.getBoundingClientRect()] as const)
  .filter(([, r]) => r.width > 0 && (r.left < -1 || r.right > innerWidth + 1)).map(([e, r]) => `${e.className || e.tagName} ${Math.round(r.left)}→${Math.round(r.right)}`));
/** La bulle entière reste visible sous la barre du haut. */
const bulleCoupee = (p: Page) => p.evaluate(() => { const b = document.querySelector(".bulle")?.getBoundingClientRect(), h = document.querySelector("header")!.getBoundingClientRect(); return b ? b.top < h.bottom - 1 : false; });

test("la leçon entière, de la scène au bilan, puis les révisions", async ({ page }) => {
  await page.goto("");
  await bouton(page, "Entrer dans la scène").click();
  for (let i = 1; i < lecon.dialogue.length; i++) await bouton(page, "Suite").click();
  await bouton(page, "Le récap").click();
  await page.locator(".pied").getByRole("button", { name: "Explications" }).click();
  await page.locator(".pied").getByRole("button", { name: "Mots" }).click();
  await bouton(page, "Exemple guidé").click();
  await bouton(page, "Commencer").click();
  for (let i = 1; i < lecon.guided.steps.length; i++) await bouton(page, "Morceau suivant").click();
  await bouton(page, "À toi maintenant").click();

  for (const e of lecon.exercises.filter((x) => x.part === "A")) await resous(page, e.id);
  await expect(page.getByText("5 sur 5 du premier coup")).toBeVisible();
  await bouton(page, "Écoute et production").click();
  for (const e of lecon.exercises.filter((x) => x.part === "B")) await resous(page, e.id);
  await expect(page.getByText("7 sur 7 du premier coup")).toBeVisible();
  await bouton(page, "Écriture").click();

  await trace(page, "人");
  await expect(page.getByText("Bien tracé.")).toBeVisible();
  await bouton(page, "Essaie de mémoire").click();
  await trace(page, "人");
  await expect(page.getByText("2 traits de mémoire")).toBeVisible();
  await bouton(page, "Jeu de rôle").click();

  await bouton(page, "Commencer").click();
  for (const t of lecon.roleplay) {
    if ("exercise" in t) await resous(page, t.exercise);
    else await bouton(page, "Suite").click();
  }
  await bouton(page, "Le bilan").click();
  await expect(page.getByRole("heading", { name: lecon.able })).toBeVisible();
  await bouton(page, "Réviser").click();

  await expect(page.getByText("10 cartes.")).toBeVisible();
  await bouton(page, "Voir la réponse").click();
  await page.getByRole("button", { name: /^Facile/ }).click();
  await expect(page.getByText("9 cartes.")).toBeVisible();
  // Tout survit à une fermeture de l'app.
  await page.goto("");
  await page.reload();
  await expect(page.getByText("9 cartes t'attendent")).toBeVisible();
  await expect(page.getByText(lecon.able)).toBeVisible();
});

for (const l of suivantes) test(`${l.id} se joue en entier : chaque exercice accepte sa réponse, chaque mauvais choix est expliqué`, async ({ page }) => {
  await page.goto(`#/lecon/${l.id}/scene`);
  for (let i = 1; i < l.dialogue.length; i++) await bouton(page, "Suite").click();
  await bouton(page, "Le récap").click();
  expect(await dehors(page)).toEqual([]);
  await page.goto(`#/lecon/${l.id}/guide`);
  await bouton(page, "Commencer").click();
  for (let i = 1; i < l.guided.steps.length; i++) await bouton(page, "Morceau suivant").click();
  await bouton(page, "À toi maintenant").click();
  for (const partie of ["A", "B"] as const) {
    const exos = l.exercises.filter((x) => x.part === partie);
    for (const e of exos) {
      const faux = e.type === "choice" ? e.options.find((o) => !o.correct)! : null;
      if (faux) { await touche(page, ".option", faux.text); await expect(page.locator(".retour")).toContainText("Non."); }
      expect(await dehors(page)).toEqual([]);
      await resous(page, e.id, l);
    }
    // Les questions ratées exprès reviennent une fois.
    for (const e of exos.filter((x) => x.type === "choice")) await resous(page, e.id, l);
    if (partie === "A") await bouton(page, "Écoute et production").click();
  }
  await page.goto(`#/lecon/${l.id}/jeu`);
  await bouton(page, "Commencer").click();
  for (const t of l.roleplay) if ("exercise" in t) await resous(page, t.exercise, l); else await bouton(page, "Suite").click();
  await bouton(page, "Le bilan").click();
  await expect(page.locator(".bilan")).toContainText("Les formes de la leçon");
  expect(await dehors(page)).toEqual([]);
});

const testsDeModule = existsSync("content/tests") ? readdirSync("content/tests").map((f) => f.replace(".json", "")).filter((id) => process.env.BROUILLONS || lit<string[]>("content/published.json").includes(id)) : [];
for (const id of testsDeModule) test(`test du module ${id} : tout se répond, une erreur envoie vers la bonne leçon`, async ({ page }) => {
  const t = lit<ModuleTest>(`content/tests/${id}.json`), [rate, ...bonnes] = t.questions;
  await page.goto("");
  // Un seul module est déplié à la fois : on ouvre le sien.
  const sien = page.locator(".parcours article").nth(testsDeModule.indexOf(id)), deplie = async () => { const titre = sien.locator("h3 button"); if ((await titre.getAttribute("aria-expanded")) === "false") await titre.click(); };
  await deplie();
  await sien.getByRole("button", { name: /^Test du module/ }).click();
  await bouton(page, "Commencer").click();
  // Une question ratée exprès, une saisie que l'app ne connaît pas, le reste juste. Rien n'est corrigé en route.
  const ex = rate!.exercise, faux = ex.type === "choice" ? ex.options.find((o) => !o.correct)! : null;
  const libre = bonnes.find((q) => q.exercise.type === "input")!;
  for (const [i, q] of t.questions.entries()) {
    const e = q.exercise;
    await expect(page.getByText(`Question ${i + 1} sur ${t.questions.length}`)).toBeVisible();
    if (e.type === "choice") await touche(page, ".option", q === rate ? faux!.text : e.options.find((o) => o.correct)!.text);
    else if (e.type === "order") for (const m of e.accepted[0]!) await touche(page, ".reserve .morceau", m);
    else await page.getByLabel("Ta réponse en japonais").fill(q === libre ? "ねこ" : e.accepted[0]!);
    await expect(page.locator(".retour")).toBeEmpty();
    expect(await dehors(page)).toEqual([]);
    await bouton(page, "Valider").click();
  }
  await expect(page.getByRole("heading", { name: `${bonnes.length - 1} sur ${t.questions.length}` })).toBeVisible();
  // On ne parle de la suite payante qu'à la fin du dernier module gratuit.
  await expect(page.getByRole("heading", { name: /Et la suite/ })).toHaveCount(id === "M1" ? 1 : 0);
  await expect(page.locator(".faute")).toHaveCount(2);
  expect(await dehors(page)).toEqual([]);
  // La réponse inconnue de l'app : c'est l'élève qui compare et tranche.
  await bouton(page, "J'avais juste").click();
  await expect(page.locator(".faute")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: `${bonnes.length} sur ${t.questions.length}` })).toBeVisible();
  // Rien n'a été suivi : les leçons réussies peuvent rejoindre les révisions d'un coup.
  await bouton(page, "Ajouter ces mots à mes révisions").click();
  await expect(bouton(page, "Ajouter ces mots à mes révisions")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Revoir/ })).toHaveCount(1);
  await page.getByRole("button", { name: /^Revoir/ }).click();
  expect(page.url()).toContain(`#/lecon/${rate!.lesson}/recap`);
  await page.goto("#/");
  await deplie();
  await expect(sien.getByText(`Dernier résultat : ${bonnes.length} sur ${t.questions.length}`)).toBeVisible();
});

const recits = existsSync("content/stories") ? readdirSync("content/stories").map((f) => f.replace(".json", "")).filter((id) => process.env.BROUILLONS || lit<string[]>("content/published.json").includes(id)) : [];
for (const id of recits) test(`histoire ${id} : on lit, on traduit, on répond, les mots nouveaux rejoignent les révisions @affichage`, async ({ page }) => {
  const h = lit<Story>(`content/stories/${id}.json`);
  await page.goto(`#/histoire/${id}`);
  await expect(page.getByRole("heading", { name: h.title })).toBeVisible();
  for (const b of await page.getByRole("button", { name: "Voir en français" }).all().then((l) => l.map((_, i) => i).reverse())) await page.getByRole("button", { name: "Voir en français" }).nth(b).click();
  for (const s of h.sentences) await expect(page.locator(".para .discret").filter({ hasText: s.fr.slice(0, 12).replace(/[ \u00a0].*$/, "") }).first()).toBeAttached();
  expect(await dehors(page)).toEqual([]);
  // La lecture suivie passe d'elle-même à la phrase d'après, et s'arrête quand on le demande.
  await bouton(page, "Écouter toute l'histoire").click();
  await expect(bouton(page, "Arrêter la lecture")).toBeVisible();
  await expect(page.locator(".dite")).toHaveCount(1);
  await bouton(page, "Arrêter la lecture").click();
  await expect(page.locator(".dite")).toHaveCount(0);
  await bouton(page, "Répondre aux questions").click();
  for (const [i, q] of h.questions.entries()) {
    await expect(page.getByText(`Question ${i + 1} sur ${h.questions.length}`)).toBeVisible();
    if (q.type === "choice") for (const o of q.options.filter((x) => !x.correct)) { await touche(page, ".option", o.text); await expect(page.locator(".retour")).not.toBeEmpty(); }
    expect(await dehors(page)).toEqual([]);
    await repond(page, q);
  }
  if (h.words.length) {
    const ajoute = page.getByRole("button", { name: /^Ajouter ce/ });
    await ajoute.click();
    await expect(ajoute).toHaveCount(0);
  }
  await page.goto("#/mots");
  await expect(page.locator("main li .mot")).toHaveCount(h.words.length);
});

test("un double appui sur « suite » n'enjambe pas une étape", async ({ page }) => {
  const auBout = async () => {
    await page.goto("#/lecon/L01/guide");
    await bouton(page, "Commencer").click();
    for (let i = 1; i < lecon.guided.steps.length; i++) await bouton(page, "Morceau suivant").click();
    return bouton(page, "À toi maintenant");
  };
  // La page change avant que l'étape soit enregistrée : on reste là où l'on est allé.
  await (await auBout()).evaluate((b: HTMLButtonElement) => { b.click(); location.hash = "#/lecon/L01/recap"; });
  await page.waitForTimeout(400);
  expect(page.url()).toContain("#/lecon/L01/recap");
  await (await auBout()).evaluate((b: HTMLButtonElement) => { b.click(); b.click(); });
  await expect(page.getByText("Question 1 sur 5")).toBeVisible();
});

test("dictée : la cause de l'erreur est nommée, la séance va au bout", async ({ page }) => {
  // Sans hasard, la séance commence par la première phrase de la leçon.
  await page.addInitScript(() => { Math.random = () => 0; });
  await page.goto("#/ecoute");
  await expect(page.getByText("Va d'abord au bout d'une scène")).toBeVisible();
  await page.goto("#/lecon/L01/scene");
  for (let i = 1; i < lecon.dialogue.length; i++) await bouton(page, "Suite").click();
  await bouton(page, "Le récap").click();
  await page.goto("#/ecoute");
  await bouton(page, "Commencer la dictée").click();
  const champ = page.getByLabel("Ce que tu entends");
  await champ.fill("はじめましてゆっきです");
  await bouton(page, "Vérifier").click();
  await expect(page.locator(".retour .ecart")).toHaveText(["っ"]);
  await expect(page.locator(".retour")).toContainText("Il n'y a pas de petit っ ici");
  await bouton(page, "Phrase suivante").click();
  await champ.fill("あ");
  await bouton(page, "Vérifier").click();
  await expect(page.getByText("C'est encore loin de la phrase")).toBeVisible();
  await bouton(page, "Phrase suivante").click();
  for (let i = 3; i <= 8; i++) {
    await expect(page.getByText(`Phrase ${i} sur 8`)).toBeVisible();
    await champ.fill("あ");
    await bouton(page, "Vérifier").click();
    await bouton(page, i < 8 ? "Phrase suivante" : "Terminer").click();
  }
  await expect(page.getByText("0 sur 8 sans écart")).toBeVisible();
  expect(await dehors(page)).toEqual([]);
});

test("où tu en es : ce qui tient, la semaine, ce qui résiste, les leçons à reprendre @affichage", async ({ page }) => {
  const J = 86400e3, T = Date.now() - 60 * J;
  let n = 0;
  const ev = (jours: number, x: object) => ({ id: `parcours-${++n}`, d: "essai", t: Math.round(T + jours * J) + n, ...x });
  const mots = [...new Set(lecon.sentences.flatMap((s) => s.seg.flatMap((g) => g.w ?? [])))];
  const journal = [
    ev(0, { k: "apprend", lecon: "L01" }),
    ...[0, 1, 4, 12, 35].map((j) => ev(j, { k: "revue", carte: `mot:${mots[0]}:lire`, note: 3 })),
    ...[3, 3, 1, 3, 1, 3].map((note, i) => ev(i * 5, { k: "revue", carte: `mot:${mots[1]}:lire`, note })),
    ...["l01-e1", "l01-e2", "l01-e3"].map((exercice) => ev(1, { k: "exercice", exercice, juste: false })),
  ];
  await page.goto("#/progres");
  await expect(page.getByText("Rien à montrer encore")).toBeVisible();
  await page.goto("#/reglages");
  await page.locator('input[type="file"]').setInputFiles({ name: "s.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ app: "japonais", version: 1, journal })) });
  await expect(page.getByText("entrées ajoutées")).toBeVisible();
  await page.goto("#/");
  await page.getByRole("button", { name: /^Où tu en es/ }).click();
  await expect(page.getByText("1 solide, 1 en cours")).toBeVisible();
  await expect(page.locator(".semaine li")).toHaveCount(7);
  await expect(page.locator(".tenaces button")).toHaveCount(1);
  expect((await page.locator(".tenaces .ja").boundingBox())!.height).toBeLessThan(60);
  expect(await dehors(page)).toEqual([]);
  await page.getByRole("button", { name: /3 erreurs sur 3/ }).click();
  await expect(page).toHaveURL(/lecon\/L01\/recap$/);
});

const scenes = existsSync("content/encounters") ? readdirSync("content/encounters").map((f) => f.replace(".json", "")).filter((id) => process.env.BROUILLONS || lit<string[]>("content/published.json").includes(id)) : [];
for (const id of scenes) test(`scène ${id} : chaque choix mène à sa suite, toutes les fins se jouent @affichage`, async ({ page }) => {
  test.setTimeout(120_000);
  const j = lit<Encounter>(`content/encounters/${id}.json`), etapes = new Map(j.steps.map((e) => [e.id, e])), fins = j.steps.filter((e) => e.end);
  const chemins: number[][] = [], vus = new Set<string>();
  const suit = (e: string, pris: number[]): void => { const x = etapes.get(e)!; if (x.end) chemins.push(pris); else if (x.to) suit(x.to, pris); else x.choices!.forEach((c, i) => suit(c.to, [...pris, i])); };
  suit(j.steps[0]!.id, []);
  // Chaque choix est pris au moins une fois, sans rejouer tous les chemins possibles.
  const utiles = chemins.filter((c) => { let e = etapes.get(j.steps[0]!.id)!, neuf = false; for (const i of c) { while (e.to) e = etapes.get(e.to)!; const k = `${e.id}/${i}`; if (!vus.has(k)) { vus.add(k); neuf = true; } e = etapes.get(e.choices![i]!.to)!; } return neuf; });
  const texte = (s: string) => j.sentences.find((x) => x.id === s)!.seg.map((g) => g.t).join("");
  const dite = () => page.locator(".bulle .ja").evaluate((x) => { const d = x.cloneNode(true) as Element; d.querySelectorAll("rt").forEach((r) => r.remove()); return d.textContent; });
  const entiere = async () => { const b = (await page.locator(".bulle").boundingBox())!, h = (await page.locator(".scene").boundingBox())!; expect(b.y, "bulle coupée en haut").toBeGreaterThanOrEqual(h.y - 1); };
  await page.goto(`#/scene/${id}`);
  await bouton(page, "Commencer").click();
  for (const [n, c] of utiles.entries()) {
    let e = etapes.get(j.steps[0]!.id)!;
    const reste = [...c];
    for (;;) {
      for (const [i, l] of e.says.entries()) {
        await expect.poll(dite).toBe(texte(l.sentence));
        if (!n) await entiere();
        if (i < e.says.length - 1 || e.to || e.end) await bouton(page, "Suite").click();
      }
      if (e.end) break;
      if (e.to) { e = etapes.get(e.to)!; continue; }
      const choix = e.choices![reste.shift()!]!;
      await expect(page.locator(".option")).toHaveCount(e.choices!.length);
      if (!n) expect(await dehors(page)).toEqual([]);
      await page.locator(".option").nth(e.choices!.indexOf(choix)).click();
      if (!n) await entiere();
      await bouton(page, "Suite").click();
      e = etapes.get(choix.to)!;
    }
    await expect(page.getByRole("heading", { name: e.end!.title })).toBeVisible();
    if (n < utiles.length - 1) await page.getByRole("button", { name: /^(Répondre autrement|Rejouer)$/ }).click();
  }
  await expect(page.getByText(`Tu as vu les ${fins.length} fins.`)).toBeVisible();
  await page.getByText("Relire l'échange").click();
  expect(await dehors(page)).toEqual([]);
});

test("sons proches : une erreur fait réécouter les deux mots, et revient à la série suivante @affichage", async ({ page }) => {
  await page.goto("#/ecoute");
  await page.getByRole("button", { name: /^Le petit っ/ }).click();
  await bouton(page, "Commencer").click();
  const total = 8;
  let rate = "";
  for (let i = 1; i <= total; i++) {
    await expect(page.getByText(`Mot ${i} sur ${total}`)).toBeVisible();
    const dit = (await page.locator("[data-dit]").getAttribute("data-dit"))!;
    if (i === 1) rate = dit;
    await page.locator(i === 1 ? `.option:not([data-mot="${dit}"])` : `.option[data-mot="${dit}"]`).click();
    await expect(page.locator(".retour")).toContainText(i === 1 ? "Non." : "Oui.");
    await expect(page.locator(".retour li")).toHaveCount(2);
    expect(await dehors(page)).toEqual([]);
    await bouton(page, "Suite").click();
  }
  await expect(page.getByRole("heading", { name: `${total - 1} sur ${total} du premier coup` })).toBeVisible();
  await page.getByRole("button", { name: "Tous les exercices d'écoute" }).click();
  await expect(page.getByRole("button", { name: /^Le petit っ/ })).toContainText("3 sur 4");
  expect(rate).not.toBe("");
});

test("une erreur est expliquée, une réponse inconnue n'est pas déclarée fausse", async ({ page }) => {
  await page.goto("#/lecon/L01/entrainement");
  await touche(page, ".option", "レオさんです。");
  await expect(page.locator(".retour")).toContainText("Non.");
  await expect(page.locator(".retour")).toContainText("jamais à son propre nom");
  await page.goto("#/lecon/L01/ecoute");
  for (const id of ["l01-e6", "l01-e7", "l01-e8"]) await resous(page, id);
  const champ = page.getByLabel("Ta réponse en japonais");
  // Lettres latines transformées en kana au fil de la frappe.
  await champ.pressSequentially("reosandesu");
  await expect(champ).toHaveValue("れおさんです");
  await bouton(page, "Vérifier").click();
  await expect(page.locator(".retour")).toContainText("ne s'ajoute jamais à son propre nom");
  await champ.fill("レオだよ");
  await bouton(page, "Vérifier").click();
  await expect(page.locator(".retour")).toContainText("Je ne sais pas juger cette réponse");
  await bouton(page, "Signaler ma réponse").click();
  await page.goto("#/reglages");
  await expect(page.getByText("レオだよ")).toBeVisible();
});

test("la table des kana s'ouvre partout, avec les 46 signes et leur son", async ({ page }) => {
  const larges = page.viewportSize()!.width >= 760;
  for (const h of ["", "lecon/L01/scene", "lecon/L01/recap", "lecon/L01/entrainement", "lecon/L01/ecriture", "lecon/L01/jeu", "revisions", "ecriture", "ecoute"]) {
    await page.goto(`#/${h}`);
    await bouton(page, "Table des kana").click();
    await expect(page.locator("dialog .grille button:visible")).toHaveCount(larges ? 92 : 46);
    await bouton(page, "Fermer").click();
  }
  await bouton(page, "Table des kana").click();
  if (!larges) await bouton(page, "Katakana").click();
  await expect(page.locator("dialog .grille button:visible", { hasText: "ア" })).toBeVisible();
  const son = page.locator("dialog .grille button:visible", { hasText: "ア" });
  await son.click();
  await expect(son).toHaveClass(/actif/);
  await bouton(page, "Cacher les lettres latines").click();
  await expect(page.locator("dialog small")).toHaveCount(0);
});

test("explorer le décor : toucher un objet ouvre sa fiche et l'ajoute aux mots", async ({ page }) => {
  await page.goto("#/lecon/L01/scene");
  await bouton(page, "Explorer le décor").click();
  expect(await page.locator(".objet").count()).toBeGreaterThanOrEqual(6);
  await bouton(page, "Objet : 鳥居").click();
  await expect(page.getByText("torii, portique d'un sanctuaire")).toBeVisible();
  await bouton(page, "Ajouter à mes mots").click();
  await bouton(page, "Fermer").click();
  await page.goto("#/mots");
  await expect(page.locator("main li .mot")).toHaveCount(1);
  await expect(page.locator("main li .mot")).toContainText("鳥居");
});

test("chercher un mot : français, lettres latines, mots rares, puis sans connexion @affichage", async ({ page, context }) => {
  await page.goto("");
  await bouton(page, "Mots").click();
  const champ = page.getByLabel("Chercher un mot"), premier = page.locator("main li").first();
  await champ.fill("chat");
  await expect(premier).toContainText("猫");
  await champ.fill("neko");
  await expect(premier).toContainText("ねこ");
  expect(await dehors(page)).toEqual([]);
  // Un mot déjà vu dans une leçon ouvre sa fiche.
  await champ.fill("torii");
  await expect(premier).toContainText("鳥居");
  await premier.getByRole("button").click();
  await expect(page.getByRole("dialog")).toContainText("torii, portique d'un sanctuaire");
  await bouton(page, "Fermer").click();
  await champ.fill("xqzwv");
  await expect(page.getByText("Rien trouvé parmi les mots courants.")).toBeVisible();
  await bouton(page, /Chercher aussi les mots rares/).click();
  await expect(page.getByText("Rien trouvé.", { exact: true })).toBeVisible({ timeout: 20_000 });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.goto("#/mots");
  await page.reload();
  await champ.fill("École");
  await expect(premier).toContainText("学校");
  await expect(page.getByRole("button", { name: /mots rares/ })).toHaveCount(0);
});

/** Répond à une question sur un mot ; `juste` faux : une mauvaise réponse exprès. */
async function repondMot(p: Page, juste = true) {
  // La suite a pris la place : la correction n'est plus là.
  const parti = () => expect(p.locator(".retour p, .retour .solution")).toHaveCount(0);
  const consigne = await p.locator(".consigne").innerText();
  if (consigne.startsWith("Dis-le")) { await bouton(p, "Voir la réponse").click(); await bouton(p, juste ? "Je l'avais" : "Pas encore").click(); return parti(); }
  const id = await p.locator(".question").getAttribute("data-mot");
  const i = await p.locator(".option").evaluateAll((l, [id, juste]) => l.findIndex((e) => (e.getAttribute("data-mot") === id) === juste), [id, juste] as const);
  await p.locator(".option").nth(i).click();
  await expect(p.locator(".retour")).toContainText(juste ? "Oui." : "Non.");
  if (!juste) await expect(p.locator(".retour")).toContainText("veut dire «");
  await bouton(p, "Suite").click();
  await parti();
}

test("apprendre des mots : découverte, entraînement, puis révisions et test au hasard", async ({ page }) => {
  await page.goto("#/mots");
  await expect(bouton(page, /Test au hasard/)).toHaveCount(0);
  await bouton(page, /Apprendre de nouveaux mots/).click();
  await bouton(page, /^Manger et boire/).click();
  await bouton(page, "Apprendre 8 mots").click();
  await expect(page.getByText("Mot 1 sur 8")).toBeVisible();
  await expect(page.locator(".exemple .jp")).toBeVisible();
  // Un mot déjà connu passe tout de suite dans les révisions, les autres s'apprennent.
  await bouton(page, "Je le connais déjà").click();
  for (let i = 2; i <= 8; i++) { await expect(page.getByText(`Mot ${i} sur 8`)).toBeVisible(); await bouton(page, i < 8 ? "Mot suivant" : "S'entraîner").click(); }
  // Quitter au milieu ne perd rien.
  await repondMot(page, false);
  await repondMot(page);
  await page.goto("#/mots");
  await bouton(page, /Continuer l'apprentissage 7 mots en cours/).click();
  for (let n = 0; n < 60 && !(await page.getByRole("heading", { name: /mots rejoignent tes révisions/ }).isVisible()); n++) await repondMot(page);
  await expect(page.getByRole("heading", { name: "7 mots rejoignent tes révisions" })).toBeVisible();
  await expect(page.getByText(/Premier retour dans \d jours?/)).toBeVisible();
  await page.locator(".fin").getByRole("button", { name: "Retour aux mots" }).click();
  await expect(page.getByText(/connu, revient dans/)).toHaveCount(8);
  await expect(bouton(page, /Continuer l'apprentissage/)).toHaveCount(0);
  // « Lire » est acquis : « dire » s'ouvre, dans la limite des nouveautés du jour.
  await bouton(page, /Réviser au bon moment 8 cartes à revoir/).click();
  await expect(page.getByText("8 cartes. Comment le dis-tu en japonais")).toBeVisible();
  await page.goto("#/mots/hasard");
  await bouton(page, /Tous mes mots 8 mots/).click();
  await repondMot(page, false);
  for (let i = 2; i <= 8; i++) { await expect(page.getByText(`Question ${i} sur 8`)).toBeVisible(); await repondMot(page); }
  await expect(page.getByRole("heading", { name: "7 sur 8" })).toBeVisible();
  await expect(page.getByText("Ce mot reviendra plus tôt dans tes révisions.")).toBeVisible();
  await page.goto("#/mots");
  await expect(page.getByText(/connu, revient dans/)).toHaveCount(7);
});

test("séance de kana : entendre, lire, écrire de mémoire, puis lire des mots et réviser", async ({ page }) => {
  test.skip(!kana, "séances pas encore publiées");
  test.setTimeout(90_000);
  await page.goto("#/kana");
  await bouton(page, /^あ et か/).click();
  await bouton(page, "Commencer").click();
  await expect(page.locator(".signes button")).toHaveCount(5);
  await bouton(page, "S'entraîner").click();
  let faux = false;
  for (let n = 0; n < 60; n++) {
    const carte = page.locator(`[data-tour="${n}"]`);
    await expect(carte.or(page.getByText("Groupe 2 sur 2"))).toBeVisible();
    if (!(await carte.count())) break;
    const signe = (await carte.getAttribute("data-signe"))!, palier = await carte.getAttribute("data-palier");
    if (palier === "0") {
      const choix = page.locator(".signes button");
      await expect(choix).toHaveCount(4);
      if (!faux) {
        faux = true;
        await choix.filter({ hasNotText: signe }).first().click();
        await expect(page.locator(".retour")).toContainText("Compare les deux sons.");
        await expect(page.locator(".compare p")).toHaveCount(2);
      } else await choix.filter({ hasText: signe }).click();
      await bouton(page, "Suite").click();
    } else if (palier === "1") { await bouton(page, "Vérifier").click(); await bouton(page, "Je l'avais").click(); }
    else { await trace(page, signe); await expect(page.getByText("Juste, de mémoire.")).toBeVisible(); await bouton(page, "Suite").click(); }
  }
  await expect(page.getByText("Groupe 2 sur 2")).toBeVisible();
  // Ce qui est su reste su : la séance reprend au groupe suivant.
  await page.goto("#/kana");
  await expect(bouton(page, /^あ et か/)).toContainText("5 sur 10");
  await bouton(page, /^あ et か/).click();
  await bouton(page, "Passer aux mots").click();
  for (let i = 1; i <= 10; i++) { await expect(page.getByText(`Mot ${i} sur 10`)).toBeVisible(); await bouton(page, "Vérifier").click(); await bouton(page, i === 3 ? "Pas encore" : "Je l'ai lu").click(); }
  await expect(page.getByRole("heading", { name: "9 mots lus sur 10" })).toBeVisible();
  // Deux jours plus tard, les signes reviennent : lire et écrire.
  await page.clock.setFixedTime(Date.now() + 3 * 864e5);
  await page.goto("#/revisions");
  await page.reload();
  await expect(page.getByText(/^10 cartes\. (Comment se lit ce signe|Écoute, puis écris)/)).toBeVisible();
});

test("signaler une phrase, exporter, puis importer sur un autre appareil sans rien effacer", async ({ page, browser }) => {
  await page.goto("#/lecon/L01/bilan");
  await bouton(page, "Ajouter ces mots à mes révisions").click();
  await page.goto("#/lecon/L01/scene");
  await bouton(page, "À propos de cette phrase").click();
  await page.getByLabel(/Un doute/).fill("À vérifier");
  await bouton(page, "Signaler").click();
  await bouton(page, "Fermer").click();
  await page.goto("#/reglages");
  await expect(page.getByText("À vérifier")).toBeVisible();
  await page.evaluate(() => { Object.defineProperty(navigator, "canShare", { value: () => false }); });
  const [fichier] = await Promise.all([page.waitForEvent("download"), bouton(page, "Exporter").click()]);
  expect(fichier.suggestedFilename()).toMatch(/^komichi-\d{4}-\d\d-\d\d\.json$/);
  const chemin = await fichier.path();

  const autre = await browser.newPage();
  await autre.goto(page.url().split("#")[0] + "#/lecon/L01/scene");
  await bouton(autre, "Explorer le décor").click();
  await bouton(autre, "Objet : 鳥居").click();
  await bouton(autre, "Ajouter à mes mots").click();
  await bouton(autre, "Fermer").click();
  await autre.goto(page.url());
  await autre.locator('input[type="file"]').setInputFiles(chemin);
  await expect(autre.getByText("2 entrées ajoutées. Rien n'a été effacé.")).toBeVisible();
  await autre.locator('input[type="file"]').setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(autre.getByText("n'est pas une sauvegarde")).toBeVisible();
  await autre.goto(page.url().split("#")[0] + "#/mots");
  await expect(autre.locator("main li .mot")).toHaveCount(28);
  await autre.close();
});

test("sans connexion, la leçon s'ouvre avec ses images et ses voix", async ({ page, context }) => {
  await page.goto("");
  await bouton(page, "Entrer dans la scène").click();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await bouton(page, "Accueil").click();
  await expect(page.getByText("Disponible sans connexion.")).toBeVisible({ timeout: 20_000 });
  await context.setOffline(true);
  await page.reload();
  await bouton(page, /Entrer dans la scène|Continuer/).click();
  await page.waitForFunction(() => [...document.querySelectorAll<HTMLImageElement>(".decor img, .gens img")].every((i) => i.complete && i.naturalWidth > 0));
  await bouton(page, "Suite").click();
  await expect(bouton(page, "Écouter la phrase")).toHaveAttribute("aria-pressed", "true");
  const lu = await page.evaluate(async () => { const c = await caches.open("lecons"), k = await c.keys(); return (await (await c.match(k.find((r) => r.url.endsWith(".mp3"))!))!.blob()).size; });
  expect(lu).toBeGreaterThan(1000);
});

for (const heure of ["12:00", "22:00"]) {
  test(`rien ne déborde à ${heure} et les boutons restent assez grands @affichage`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`2027-01-05T${heure}:00+01:00`));
    await page.goto("");
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains("nuit"))).toBe(heure === "22:00");
    for (const h of ["", ...["scene", "recap", "guide", "entrainement", "ecoute", "ecriture", "jeu", "bilan"].map((e) => `lecon/L01/${e}`), "revisions", "ecriture", "ecriture/前", "mots", "mots/apprendre", "mots/apprendre/manger", "mots/serie/manger", "mots/hasard", ...(kana ? ["kana", "kana/K5", "kana/K6"] : []), "reglages", "placement", "apropos"]) {
      await page.goto(`#/${h}`);
      await page.waitForTimeout(60);
      expect(await dehors(page), h).toEqual([]);
      const petits = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("button:not(.mot)")].filter((b) => b.offsetParent && (b.offsetHeight < 40 || b.offsetWidth < 40)).map((b) => b.textContent!.trim() || b.ariaLabel));
      expect(petits, h).toEqual([]);
    }
  });
}

test("scène, exemple guidé et jeu de rôle : la bulle et les réponses restent entières à chaque réplique @affichage", async ({ page }) => {
  const sain = async (ou: string) => { await page.waitForTimeout(260); expect(await dehors(page), ou).toEqual([]); expect(await bulleCoupee(page), ou).toBe(false); };
  await page.goto("#/lecon/L01/scene");
  for (let i = 0; i < lecon.dialogue.length; i++) {
    await bouton(page, "Voir en français").click();
    await sain(`scène ${i}`);
    if (i < lecon.dialogue.length - 1) await bouton(page, "Suite").click();
  }
  await page.goto("#/lecon/L01/guide");
  await bouton(page, "Commencer").click();
  for (let i = 1; i < lecon.guided.steps.length; i++) { await sain(`guide ${i}`); await bouton(page, "Morceau suivant").click(); }
  await sain("guide, fin");
  await page.goto("#/lecon/L01/jeu");
  await bouton(page, "Commencer").click();
  for (const t of lecon.roleplay) {
    await sain(`jeu ${t.sentence}`);
    if (!("exercise" in t)) { await bouton(page, "Suite").click(); continue; }
    const ex = lecon.exercises.find((e) => e.id === t.exercise)!;
    if (ex.type === "choice") await touche(page, ".option", ex.options.find((o) => !o.correct)!.text);
    await sain(`jeu ${t.exercise}, erreur`);
    await resous(page, t.exercise);
  }
});

test("écriture : la zone et le message restent visibles sans défiler @affichage", async ({ page }) => {
  for (const h of ["lecon/L01/ecriture", "ecriture/名"]) {
    await page.goto(`#/${h}`);
    const zone = page.getByRole("img", { name: /^Zone pour écrire/ }), b = (await zone.boundingBox())!;
    expect(b.width, h).toBeGreaterThanOrEqual(190);
    // Un gribouillis au milieu : l'app doit dire pourquoi elle refuse.
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 25, b.y + b.height / 2 + 20, { steps: 4 }); await page.mouse.up();
    await expect(page.locator(".tracer .non")).toBeVisible();
    const caches = await page.evaluate(() => ["svg[role=img]", ".tracer .non"].filter((s) => {
      const e = document.querySelector(s)!, r = e.getBoundingClientRect();
      return ![r.top + 3, r.bottom - 3].every((y) => e.contains(document.elementFromPoint(r.left + r.width / 2, y)));
    }));
    expect(caches, h).toEqual([]);
  }
});

test("Retour ferme la fenêtre ouverte et laisse la page en place", async ({ page }) => {
  await page.goto("");
  await page.goto("#/lecon/L01/recap");
  await bouton(page, "Table des kana").click();
  await page.goBack();
  await expect(page.locator("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/recap$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Le récap");
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Komichi");
});

test("champ vide : l'app le dit, et la réponse peut être demandée", async ({ page }) => {
  await page.goto("#/lecon/L01/ecoute");
  for (const id of ["l01-e6", "l01-e7", "l01-e8"]) await resous(page, id);
  await bouton(page, "Vérifier").click();
  await expect(page.locator(".retour")).toContainText("Écris d'abord ta réponse");
  await bouton(page, "Voir la réponse").click();
  await expect(bouton(page, "Suite")).toBeVisible();
});

test("au clavier, le focus suit la correction, la question et l'étape", async ({ page }) => {
  const ou = () => page.evaluate(() => { const a = document.activeElement!; return a.matches("main") ? "main" : (["consigne", "retour"].find((c) => a.classList.contains(c)) ?? a.tagName); });
  await page.goto("");
  await bouton(page, "Entrer dans la scène").click();
  await expect.poll(ou).toBe("main");
  await page.goto("#/lecon/L01/entrainement");
  await touche(page, ".option", "レオです。");
  await expect.poll(ou).toBe("retour");
  await bouton(page, "Suite").click();
  await expect.poll(ou).toBe("consigne");
});

const testesPlacement = new Map(testsDeModule.flatMap((id) => lit<ModuleTest>(`content/tests/${id}.json`).questions.map((q) => [nu(q.exercise.instruction), q] as const)));
async function passeKana(p: Page, juste: boolean) {
  await p.goto("#/placement");
  await bouton(p, "Commencer").click();
  for (let i = 0; i < 9; i++) {
    const zone = p.locator("[data-signe]");
    if (!(await zone.count())) break;
    await expect(p.getByText(`Les kana, ${i + 1} sur 9`)).toBeVisible();
    if (juste) { await touche(p, ".signes .option", (await zone.getAttribute("data-signe"))!); await bouton(p, "Valider").click(); }
    else await bouton(p, "Je ne sais pas").click();
  }
}
/** Répond à la question affichée, et rend sa leçon. */
async function repondPlacement(p: Page, juste: boolean): Promise<string> {
  const consigne = await p.locator(".consigne").evaluate((e) => { const c = e.cloneNode(true) as Element; c.querySelectorAll("rt").forEach((r) => r.remove()); return c.textContent!.replace(/\s/g, ""); });
  const q = testesPlacement.get(consigne) ?? [...testesPlacement.values()].find((x) => nu(x.exercise.instruction) === nu(consigne))!, e = q.exercise;
  if (!juste) { await bouton(p, "Je ne sais pas").click(); return q.lesson; }
  if (e.type === "choice") await touche(p, ".option", e.options.find((o) => o.correct)!.text);
  else if (e.type === "order") for (const m of e.accepted[0]!) await touche(p, ".reserve .morceau", m);
  else await p.getByLabel("Ta réponse en japonais").fill(e.accepted[0]!);
  await bouton(p, "Valider").click();
  return q.lesson;
}
if (kana && testsDeModule.length) {
  test("placement : qui ne lit pas les hiragana commence au début", async ({ page }) => {
    await passeKana(page, false);
    await expect(page.getByRole("heading", { name: `Commence par « ${lecon.title} »` })).toBeVisible();
    await expect(page.getByText("3 signes ratés sur 3")).toBeVisible();
    expect(await dehors(page)).toEqual([]);
    await bouton(page, "Ouvrir la leçon").click();
    expect(page.url()).toContain("#/lecon/L01/scene");
  });
  test("placement : le départ est la première leçon ratée, les leçons sues rejoignent les révisions", async ({ page }) => {
    await passeKana(page, true);
    const premier = lit<ModuleTest>(`content/tests/${testsDeModule[0]}.json`), n = new Set(premier.questions.map((q) => q.lesson)).size * 2;
    for (let i = 1; i <= n; i++) { await expect(page.getByText(`question ${i}`)).toBeVisible(); await repondPlacement(page, true); }
    const ratees: string[] = [];
    if (testsDeModule.length > 1) for (let i = 1; i <= 3; i++) { await expect(page.getByText(`question ${i}`)).toBeVisible(); ratees.push(await repondPlacement(page, false)); }
    const attendue = lit<Lesson>(`content/lessons/${ratees.sort()[0]}.json`);
    await expect(page.locator("main h2")).toHaveText(new RegExp(attendue.title.replace(/[?.*()]/g, "\\$&").replace(/\s/g, "\\s")));
    expect(await dehors(page)).toEqual([]);
    await bouton(page, "Ajouter ces mots à mes révisions").click();
    await expect(bouton(page, "Ajouter ces mots à mes révisions")).toHaveCount(0);
    // Le placement ne compte pas comme un test de module.
    await page.goto("#/");
    await expect(page.getByText("cartes t'attendent")).toBeVisible();
    await expect(page.getByText("Dernier résultat")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Trouver où commencer/ })).toHaveCount(0);
  });
}

test("un nouveau visiteur voit ce qu'est l'app, jusqu'à sa première leçon @affichage", async ({ page }) => {
  await page.goto("");
  const presentation = page.getByText("est fait pour toi si tu parles français");
  await expect(presentation).toBeVisible();
  await bouton(page, "En savoir plus").click();
  await expect(page.getByText("Aucun natif ne les a encore relues.")).toBeVisible();
  await expect(page.getByText("les 6 premières leçons")).toBeVisible();
  await expect(page).toHaveTitle("À propos, Komichi");
  // Ni adresse d'avis ni page de don : aucun bouton sans effet.
  const site = lit<{ avis: string | null; don: string | null }>("content/site.json");
  await expect(page.getByRole("link", { name: "Envoyer un avis" })).toHaveCount(site.avis ? 1 : 0);
  await expect(page.getByRole("link", { name: "Faire un don" })).toHaveCount(site.don ? 1 : 0);
  await bouton(page, "Accueil").click();
  await expect(presentation).toBeVisible();
  await bouton(page, "Entrer dans la scène").click();
  await expect(page).toHaveURL(/lecon\/L01\/scene/);
  await bouton(page, "Accueil").click();
  await expect(bouton(page, "À propos de Komichi")).toBeVisible();
  await expect(presentation).toBeHidden();
  await page.reload();
  await expect(bouton(page, "À propos de Komichi")).toBeVisible();
  await expect(presentation).toBeHidden();
});

test("l'accueil dit ce qui est gratuit et ce qui deviendra payant, sans rien fermer", async ({ page }) => {
  await page.goto("");
  const module = (titre: string) => page.locator("article").filter({ hasText: titre });
  await expect(module("Se rencontrer").getByText("Gratuit.")).toBeVisible();
  await expect(module("Le quotidien").getByText("Ouvert pendant l'essai, payant plus tard.")).toBeVisible();
  await expect(page.getByText("Ces modules feront partie de la version payante.")).toBeVisible();
  await page.goto("#/lecon/L07/scene");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("La scène");
});

test("sur iPhone et iPad, l'app explique comment ne pas perdre ses progrès", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: /Installer l'app/ }).click();
  await expect(page.getByRole("dialog").getByText("sept jours sans visite")).toBeVisible();
  await expect(page.getByRole("dialog").getByText("Tu as déjà commencé ici.")).toHaveCount(0);
});

test("le lien partagé a son titre, sa description et son image", async ({ page, request }) => {
  await page.goto("");
  const { adresse, description } = lit<{ adresse: string; description: string }>("content/site.json");
  const balise = (s: string) => page.locator(`head ${s}`);
  await expect(balise('meta[name="robots"]')).toHaveCount(0);
  await expect(balise('link[rel="canonical"]')).toHaveAttribute("href", adresse);
  for (const n of ['name="description"', 'property="og:description"', 'name="twitter:description"']) await expect(balise(`meta[${n}]`)).toHaveAttribute("content", description);
  for (const n of ['property="og:image"', 'name="twitter:image"']) await expect(balise(`meta[${n}]`)).toHaveAttribute("content", `${adresse}partage.jpg`);
  expect(readFileSync("dist/index.html", "utf8")).not.toContain("{{");
  const image = await request.get("partage.jpg");
  expect(image.headers()["content-type"]).toBe("image/jpeg");
});

test.describe("depuis TikTok", () => {
  test.use({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_35.3.0 BytedanceWebview/d8a21c6" });
  test("l'accueil invite à passer au vrai navigateur, sans bloquer la leçon @affichage", async ({ page }) => {
    const { adresse } = lit<{ adresse: string }>("content/site.json");
    await page.addInitScript(() => { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t: string) => { (window as unknown as { copie: string }).copie = t; } } }); });
    await page.goto("");
    await expect(page.getByRole("heading", { name: "Passe dans ton navigateur" })).toBeVisible();
    await expect(page.getByText("Ici, dans TikTok, tes progrès risquent de se perdre.")).toBeVisible();
    await expect(page.getByRole("button", { name: /Installer l'app/ })).toHaveCount(0);
    expect(await dehors(page)).toEqual([]);
    await bouton(page, "Copier l'adresse").click();
    await expect(page.getByText("Adresse copiée.")).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { copie: string }).copie)).toBe(adresse);
    // Copie refusée : l'adresse s'affiche, pour la recopier à la main.
    await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("refus")); });
    await bouton(page, "Copier l'adresse").click();
    await expect(page.getByText(adresse)).toBeVisible();
    expect(await dehors(page)).toEqual([]);
    await bouton(page, "Entrer dans la scène").click();
    await expect(page).toHaveURL(/lecon\/L01\/scene/);
  });
});
