import type { Sentence } from "../../../schema/content.ts";

/** Voix japonaise de l'appareil. Provisoire : les fichiers audio la remplaceront. */
export const voix = $state<{ ja: SpeechSynthesisVoice | null; en: string | null }>({ ja: null, en: null });

if (typeof speechSynthesis !== "undefined") {
  const cherche = () => (voix.ja = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").startsWith("ja")) ?? null);
  cherche();
  speechSynthesis.addEventListener?.("voiceschanged", cherche);
}

export function dis(s: Sentence) {
  if (!voix.ja) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(s.seg.map((x) => x.t).join(""));
  u.voice = voix.ja;
  u.lang = "ja-JP";
  u.rate = 0.9;
  u.onend = u.onerror = () => (voix.en = voix.en === s.id ? null : voix.en);
  voix.en = s.id;
  speechSynthesis.speak(u);
}
