<!--
	The language of a cohort and its listing as a course in English, as two boxes beside each other —
	on the assignment page and on the demand page alike.

	A course in English runs in English: ticking CiE ticks „Englisch“ at once and holds it, and
	„Englisch“ can be unticked only once CiE is off. The backend does the same on its own (it lists
	the cohort as English with CiE, and refuses German on a listed cohort with `CIE_NEEDS_ENGLISH`);
	this only shows it before the save.

	The fields keep the names the save reads (`en:<id>`, `cie:<id>`). A disabled box sends nothing,
	so while CiE holds the language a hidden field says English — otherwise, without JavaScript,
	unticking CiE would send the language as German.
-->
<script lang="ts">
	import type { EventHandler } from 'svelte/elements';
	import {
		CIE_LABEL,
		ENGLISH_HELD_BY_CIE,
		ENGLISH_NOT_OFFERED,
		englishClosed,
		englishHeldByCie
	} from '#lib/demand.ts';

	type Props = {
		/** The cohort's id; the field names hang off it. */
		id: string;
		/** What the cohort is called in the aria labels: „Modul in IF1A“. */
		subject: string;
		englishPossible: boolean | null | undefined;
		taughtInEnglish: boolean | null | undefined;
		taughtInEnglishOverridden: boolean | null | undefined;
		cie: boolean | null | undefined;
		/** Whether nothing may be changed here at all. */
		disabled: boolean;
		/** The English box's label: „Englisch“, or „EN“ in the dense demand table. */
		englishLabel?: string;
		onchange?: EventHandler<Event, HTMLInputElement>;
	};

	let {
		id,
		subject,
		englishPossible,
		taughtInEnglish,
		taughtInEnglishOverridden,
		cie,
		disabled,
		englishLabel = 'Englisch',
		onchange
	}: Props = $props();

	/**
	 * The CiE box as it stands now: what the page was drawn with, until somebody clicks it. The box
	 * reads this rather than `cie`: the attributes of this component update together, and a box
	 * bound to `cie` was put back to the drawn value as soon as the click changed anything else.
	 */
	let cieTicked = $derived(cie === true);
	const held = $derived(englishHeldByCie(cieTicked));
	const englishShut = $derived(englishClosed(englishPossible, taughtInEnglish));
	const cieShut = $derived(englishClosed(englishPossible, cie));
</script>

<label
	class="flex items-center gap-1 text-xs"
	title={held
		? ENGLISH_HELD_BY_CIE
		: englishShut
			? ENGLISH_NOT_OFFERED
			: taughtInEnglishOverridden
				? 'Für diesen Zug festgelegt.'
				: 'Wie im Modulkatalog des ZPA angegeben, sonst Deutsch.'}
>
	<input
		type="checkbox"
		name="en:{id}"
		value="true"
		class="checkbox checkbox-xs"
		aria-label="{subject} auf Englisch"
		disabled={disabled || englishShut || held}
		checked={held || taughtInEnglish === true}
		{onchange}
	/>
	{englishLabel}
	{#if !taughtInEnglishOverridden && !held}
		<span class="text-base-content/80">(Standard)</span>
	{/if}
</label>
{#if held}
	<input type="hidden" name="en:{id}" value="true" />
{/if}
<label class="flex items-center gap-1 text-xs" title={cieShut ? ENGLISH_NOT_OFFERED : undefined}>
	<input
		type="checkbox"
		name="cie:{id}"
		value="true"
		class="checkbox checkbox-xs"
		aria-label="{subject} als CiE"
		disabled={disabled || cieShut}
		checked={cieTicked}
		onchange={(event) => {
			cieTicked = event.currentTarget.checked;
			onchange?.(event);
		}}
	/>
	{CIE_LABEL}
</label>
{#if held}
	<span class="text-base-content/80 basis-full text-xs">
		läuft als CiE auf Englisch; „Englisch“ abwählen erst nach CiE
	</span>
{/if}
