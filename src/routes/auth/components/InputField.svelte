<script lang="ts" context="module">
	import type { AnyZodObject } from 'zod';
	type T = AnyZodObject;
</script>

<script lang="ts" generics="T extends AnyZodObject">
	import type { InputType } from '$lib/types/inputTypes';

	import type { z } from 'zod';
	import { formFieldProxy, type SuperForm } from 'sveltekit-superforms/client';
	import type { ZodValidation, FormPathLeaves } from 'sveltekit-superforms';
	import { Input } from '$lib/components/ui/input/index.js';

	export let form: SuperForm<ZodValidation<T>, unknown>;
	export let field: FormPathLeaves<z.infer<T>>;
	export let type: InputType = 'text';
	export let style: string = '';
	export let placeholder: string = '';

	const typeAction = (node: any) => {
		node.type = type;
	};

	const { value, errors, constraints } = formFieldProxy(form, field);
</script>

<div class="flex flex-col gap-2 {style}">
	<Input
		class="input variant-ringed-primary rounded-lg"
		{placeholder}
		name={field}
		bind:value={$value}
	/>
	{#if $errors}
		<div class="flex w-full flex-row justify-end text-destructive">
			<small class="">{$errors?.[0]}</small>
		</div>
	{/if}
</div>
