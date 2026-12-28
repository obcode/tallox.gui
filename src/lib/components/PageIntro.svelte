<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		lead,
		more
	}: {
		title: string;
		/** What everybody has to know before touching the page. Always visible. */
		lead: Snippet;
		/** The background, for whoever wants to look it up. Folded away. */
		more: Snippet;
	} = $props();
</script>

<!--
	The head of a working page: what it is for in a sentence or two, the rest one click away.

	The explanations are needed once per person and semester, the table below them every time.
	What must never be folded is a rule somebody could regret not having read — who sees an entry,
	for example. That belongs in `lead`.
-->
<div class="max-w-prose">
	<h1 class="text-2xl font-semibold">{title}</h1>
	<div class="text-base-content/80 mt-1 flex flex-col gap-2 text-sm">{@render lead()}</div>
	<details class="mt-2 text-sm">
		<summary class="text-base-content/90 w-fit cursor-pointer font-medium">
			So funktioniert diese Seite
		</summary>
		<div class="text-base-content/80 mt-2 flex flex-col gap-2">{@render more()}</div>
	</details>
</div>
