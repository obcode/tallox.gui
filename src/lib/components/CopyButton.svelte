<script lang="ts">
	/**
	 * A small button that puts one text on the clipboard: asked for by the timetabling office, which
	 * types every field of the timetable into the ZPA by hand.
	 *
	 * `navigator.clipboard` needs a secure context; where it is missing or refused, a hidden text
	 * area and `execCommand('copy')` do the same. The confirmation is announced politely, so that a
	 * screen reader hears it without the focus moving.
	 */
	import CopyIcon from './CopyIcon.svelte';

	let { text, label }: { text: string; label: string } = $props();

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	/** The fallback for a browser without `navigator.clipboard`, or one that refused it. */
	function copyByHand(): boolean {
		const area = document.createElement('textarea');
		area.value = text;
		area.setAttribute('readonly', '');
		area.style.position = 'fixed';
		area.style.opacity = '0';
		document.body.appendChild(area);
		area.select();
		const ok = document.execCommand('copy');
		area.remove();
		return ok;
	}

	async function copy() {
		// Without a secure context there is no navigator.clipboard at all, which is not a rejection.
		const written =
			navigator.clipboard?.writeText(text) ?? Promise.reject(new Error('no clipboard'));
		const ok = await written.then(
			() => true,
			() => copyByHand()
		);
		if (!ok) return;
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = false), 1500);
	}
</script>

<button
	type="button"
	class="btn btn-ghost btn-xs px-1"
	title="„{label}“ in die Zwischenablage kopieren"
	aria-label="„{label}“ in die Zwischenablage kopieren"
	onclick={copy}
>
	<CopyIcon {copied} class="size-4 {copied ? 'text-success' : 'opacity-70'}" />
</button>
<span class="sr-only" aria-live="polite">{copied ? 'kopiert' : ''}</span>
