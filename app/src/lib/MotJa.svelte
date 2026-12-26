<script lang="ts">
  import { ecrit, type Fiche } from "./contenu.ts";
  /** Un mot, avec sa lecture au-dessus s'il s'écrit en kanji. */
  let { f }: { f: Fiche } = $props();
</script>

<span class="ja" lang="ja">{#if ecrit(f) !== f.kana[0]}<ruby>{ecrit(f)}<rt>{f.kana[0]}</rt></ruby>{:else}{ecrit(f)}{/if}</span>
