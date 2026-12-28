/** TikTok et Instagram ouvrent les liens dans leur propre navigateur : pas d'installation possible, et des progrès enfermés là. */
export function navigateurInterne(agent: string): "TikTok" | "Instagram" | null {
  if (/musical_ly|BytedanceWebview|ByteLocale|TikTok|\btrill_/i.test(agent)) return "TikTok";
  if (/\bInstagram\b/.test(agent)) return "Instagram";
  return null;
}
