<script lang="ts">
	// import CurvedArrow from '$lib/assets/auth/CurvedArrow.svelte';
	import InputField from '../components/InputField.svelte';
	import { superForm } from 'sveltekit-superforms/client';
	import { zod } from 'sveltekit-superforms/adapters';
	import type { PageServerData } from './$types';
	import { signUpSchema } from './schema/validation';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Form from '$lib/components/ui/form';
	import { page } from '$app/stores';
	import { Input } from '$lib/components/ui/input';

	export let data: PageServerData;

	const form = superForm(data.form, {
		taintedMessage: null,
		validators: zod(signUpSchema),
		resetForm: false
	});
	const { enhance, delayed, message, form: formData } = form;
</script>

<div
	class="relative flex h-fit min-h-screen flex-col items-center justify-center gap-24 px-24 py-12 md:flex-row md:py-0"
>
	<div class="z-[10] flex flex-1 flex-col items-center">
		<div class="flex w-[520px] flex-col items-center gap-5 rounded-xl border bg-white py-12">
			<h1 class=" mb-4 text-4xl font-bold">Sign up to SCC Dashboard</h1>
			<form method="POST" use:enhance>
				<div class="mb-4 grid w-[350px] gap-1">
					<Form.Field {form} name="email">
						<Form.Control let:attrs>
							<Input {...attrs} type="email" bind:value={$formData.email} placeholder={'Email'} />
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>
					<Form.Field {form} name="password">
						<Form.Control let:attrs>
							<Input
								{...attrs}
								type="password"
								bind:value={$formData.password}
								placeholder={'Password'}
							/>
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>
					<Form.Field {form} name="confirmPassword">
						<Form.Control let:attrs>
							<Input
								{...attrs}
								type="password"
								bind:value={$formData.confirmPassword}
								placeholder={'Confirm Password'}
							/>
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>

					{#if $message}
						<div
							class="flex-start w-full {$page.status >= 400 ? 'text-destructive' : 'text-primary'}"
						>
							{$message}
						</div>
					{/if}
					<Button
						disabled={$delayed}
						type="submit"
						class="variant-filled-primary btn gap-2 rounded-lg p-3"
					>
						{#if $delayed}
							Loading
						{:else}
							Sign Up
						{/if}
					</Button>
				</div>
			</form>
			<div class="-mt-4 flex flex-row gap-2">
				<p class="">Already have an account?</p>
				<a href="/auth/login" class="text-primary"> Login </a>
			</div>
		</div>
	</div>
</div>
