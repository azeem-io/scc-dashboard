<script lang="ts" context="module">
	type T = Record<string, unknown>;
</script>

<script lang="ts" generics="T extends Record<string, unknown>">
	import type { InputType } from '$lib/types/inputTypes';

	import { Input } from '$lib/components/ui/input';

	import { formFieldProxy, type SuperForm, type FormPathLeaves } from 'sveltekit-superforms';
	import * as Form from '$lib/components/ui/form';

	export let superform: SuperForm<T>;
	export let field: FormPathLeaves<T>;
	export let label: string | undefined = undefined;
	export let type: InputType = 'text';
	export let placeholder: string | undefined = undefined;

	const typeAction = (node: any) => {
		node.type = type;
	};

	const { form: formData } = superform;

	// const { value, errors, constraints } = formFieldProxy(superform, field);
</script>

<!-- <Form.Field form={superform} name={field}> -->
<!--    <Form.Control let:attrs> -->
<!--      <Form.Label>Email</Form.Label> -->
<!--      <Input {...attrs} bind:value={$formData.email} /> -->
<!--    </Form.Control> -->
<!--    <Form.Description /> -->
<!--    <Form.FieldErrors /> -->
<!--  </Form.Field> -->
<!-- <div class="flex flex-col gap-1"> -->
<Form.Field form={superform} name={field}>
	<Form.Control let:attrs>
		<div class="grid grid-cols-4 items-center gap-4">
			{#if type !== 'hidden'}
				<Form.Label class="  col-span-1 ">{label ?? field}</Form.Label>
			{/if}
			<Input class="col-span-3" {...attrs} bind:value={$formData[field]} {placeholder} {type} />
		</div>
	</Form.Control>
	<Form.FieldErrors />
</Form.Field>
<!-- </div> -->
