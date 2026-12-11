<script lang="ts">
	import { stackedTable } from '#lib/stackedTable.ts';
	import { resolve } from '$app/paths';
	import { anchorFor, describeBlocks, inlineSegments, type SchemaType } from '#lib/schemaDoc.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const all = $derived([...data.doc.roots, ...data.doc.types] as SchemaType[]);
</script>

<div class="flex flex-col gap-4">
	<div>
		<h1 class="text-2xl font-semibold">Schema-Referenz</h1>
		<p class="text-base-content/80 text-sm">
			Erzeugt aus der Schema-Datei des Servers, Version <span class="font-mono">
				{data.release}
			</span>, nicht von Hand geschrieben — sie kann also nicht veralten. Zurück zur
			<a class="link" href={resolve('/api-doku')}>API-Dokumentation</a>.
		</p>
		<p class="text-base-content/80 mt-2 text-sm">
			An jedem Feld steht, welche Tür es braucht: <span class="badge badge-outline badge-sm">
				nur Browser
			</span>
			antwortet keinem Token, <span class="badge badge-outline badge-sm">volle Reichweite</span> nur
			dem Browser und einem Planungs-Token. Der Bereich, etwa
			<span class="badge badge-ghost badge-sm font-mono">PLANNING · ändern</span>, ist der, den ein
			Token dafür freigegeben haben muss.
		</p>
	</div>

	<nav class="border-base-300 bg-base-100 rounded-lg border p-4" aria-label="Typen">
		<h2 class="mb-2 font-medium">Typen</h2>
		<ul class="flex flex-wrap gap-2">
			{#each all as type (type.name)}
				<li>
					<a class="badge badge-outline hover:badge-primary" href="#{anchorFor(type.name)}">
						{type.name}
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	{#each all as type (type.name)}
		<section id={anchorFor(type.name)} class="border-base-300 bg-base-100 rounded-lg border p-4">
			<h2 class="flex flex-wrap items-center gap-2 font-medium">
				<span class="font-mono break-all">{type.name}</span>
				<span class="badge badge-ghost badge-sm">{type.kind}</span>
			</h2>

			<!-- Paragraphs rather than whitespace-pre-line: the breaks in the schema sit where the
			     source wraps, not where the browser would. describeBlocks() turns them back into
			     paragraphs; the blank line between two of them stays a statement. -->
			{#each describeBlocks(type.description) as block, index (index)}
				{#if block.kind === 'code'}
					<!-- tabindex, because a region that scrolls has to be reachable from the
					     keyboard: without it the only way to see the right-hand end of a long
					     line is a pointer. WCAG 2.1.1, and axe reports it as serious. The rule
					     below is about decorative elements; a scroll container is the documented
					     exception to it, and the two checkers disagree in this one case. -->
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<pre
						tabindex="0"
						class="bg-base-200 mt-2 overflow-x-auto rounded p-2 text-xs">{block.text}</pre>
				{:else}
					<p class="text-base-content/90 mt-2 text-sm">
						{#each inlineSegments(block.text) as segment, part (part)}{#if segment.code}<code
									class="bg-base-200 rounded px-1 font-mono text-xs"
								>
									{segment.text}
								</code>{:else}{segment.text}{/if}{/each}
					</p>
				{/if}
			{/each}

			{#if type.fields.length > 0}
				<!-- A named, focusable region rather than a bare scroll container. The field
				     tables of the big types are wider than any screen, and a scrollable thing
				     that cannot be focused is unreachable without a pointer. -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div
					class="mt-3 overflow-x-auto"
					tabindex="0"
					role="region"
					aria-label="Felder von {type.name}"
				>
					<table class="table text-sm table-stack" use:stackedTable>
						<thead>
							<tr>
								<th>Feld</th>
								<th>Typ</th>
								<th>Beschreibung</th>
							</tr>
						</thead>
						<tbody>
							{#each type.fields as field (field.name)}
								<tr>
									<td class="align-top font-mono whitespace-nowrap">
										{field.name}
										{#if field.access.interactiveOnly || field.access.fullReach || field.access.scope}
											<div class="mt-1 flex flex-wrap gap-1 font-sans">
												{#if field.access.interactiveOnly}
													<span class="badge badge-outline badge-sm">nur Browser</span>
												{/if}
												{#if field.access.fullReach}
													<span class="badge badge-outline badge-sm">volle Reichweite</span>
												{/if}
												{#if field.access.scope}
													<span class="badge badge-ghost badge-sm font-mono">
														{field.access.scope.area} · {field.access.scope.verb === 'WRITE'
															? 'ändern'
															: 'lesen'}
													</span>
												{/if}
											</div>
										{/if}
										{#if field.args.length > 0}
											<div class="text-base-content/80 text-xs">
												{#each field.args as arg (arg.name)}
													<div>{arg.name}: {arg.type}</div>
												{/each}
											</div>
										{/if}
									</td>
									<td class="align-top font-mono whitespace-nowrap">{field.type}</td>
									<td class="align-top">
										{#if field.deprecationReason}
											<span class="badge badge-warning badge-sm">veraltet</span>
											<span class="text-base-content/90">{field.deprecationReason}</span>
										{/if}
										{#each describeBlocks(field.description) as block, index (index)}
											{#if block.kind === 'code'}
												<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
												<pre
													tabindex="0"
													class="bg-base-200 mt-1 overflow-x-auto rounded p-2 text-xs">{block.text}</pre>
											{:else}
												<div class="text-base-content/90 not-first:mt-2">
													{#each inlineSegments(block.text) as segment, part (part)}{#if segment.code}<code
																class="bg-base-200 rounded px-1 font-mono text-xs"
															>
																{segment.text}
															</code>{:else}{segment.text}{/if}{/each}
												</div>
											{/if}
										{/each}
										{#each field.args as arg (arg.name)}
											{#if arg.description}
												<div class="text-base-content/80 mt-1 text-xs">
													<span class="font-mono">{arg.name}</span> — {arg.description}
												</div>
											{/if}
										{/each}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}

			{#if type.values.length > 0}
				<ul class="mt-3 flex flex-col gap-1 text-sm">
					{#each type.values as value (value.name)}
						<li>
							<span class="font-mono break-all">{value.name}</span>
							{#if value.description}
								<span class="text-base-content/90">— {value.description}</span>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</div>
