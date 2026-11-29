<script lang="ts">
	/**
	 * The mark that says "copy": two overlapping sheets, the sign most applications use for it. The
	 * clipboard emoji stood there first and read as "notes" or "list" rather than "copy".
	 *
	 * After a successful copy it turns into a check mark for a moment, so the same component draws
	 * both states and they keep the same size.
	 *
	 * Decorative: the button carries its name for a screen reader, so the icon is hidden from one.
	 *
	 * square-2-stack and check, outline, from Heroicons (MIT, Tailwind Labs).
	 */
	let { copied = false, class: className = '' }: { copied?: boolean; class?: string } = $props();
</script>

<svg
	aria-hidden="true"
	class={className}
	xmlns="http://www.w3.org/2000/svg"
	fill="none"
	viewBox="0 0 24 24"
	stroke-width="1.5"
	stroke="currentColor"
>
	{#if copied}
		<path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
	{:else}
		<path
			stroke-linecap="round"
			stroke-linejoin="round"
			d="M16.5 8.25V6a2.25 2.25 0 0 0-2.25-2.25H6A2.25 2.25 0 0 0 3.75 6v8.25A2.25 2.25 0 0 0 6 16.5h2.25m8.25-8.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-7.5A2.25 2.25 0 0 1 8.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 0 0-2.25 2.25v6"
		/>
	{/if}
</svg>
