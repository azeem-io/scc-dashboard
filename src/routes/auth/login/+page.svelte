<script lang="ts">
	import { page } from '$app/stores';
	// import { defaultSignInRedirect } from '$lib/data/redirect';
	import { zod } from 'sveltekit-superforms/adapters';
	import { superForm } from 'sveltekit-superforms';
	import InputField from '../components/InputField.svelte';
	import { signInSchema } from './schema/validation';
	import type { PageServerData } from './$types';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import * as Form from '$lib/components/ui/form';

	// let redirectTo = $page.url.searchParams.get('redirectTo') ?? defaultSignInRedirect;

	export let data: PageServerData;
	export let loading;

	const form = superForm(data.form, {
		taintedMessage: null,
		validators: zod(signInSchema)
	});

	const { enhance, delayed, message, form: formData } = form;
</script>

<div
	class="relative flex h-fit min-h-screen flex-col items-center justify-center gap-24 px-24 py-12 md:flex-row md:py-0"
>
	<div class="z-[10] flex flex-1 flex-col">
		<div class="flex w-[520px] flex-col items-center gap-5 rounded-xl border bg-white py-12">
			<h1 class="mb-4 text-4xl font-bold">Login to SCC Dashboard</h1>

			<form method="POST" use:enhance action="?/login">
				<div class="mb-4 grid w-[350px] gap-1">
					<Form.Field {form} name="email">
						<Form.Control let:attrs>
							<Input
								{...attrs}
								type="email"
								bind:value={$formData.email}
								placeholder="Enter Email"
							/>
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>
					<Form.Field {form} name="password">
						<Form.Control let:attrs>
							<Input
								{...attrs}
								type="password"
								bind:value={$formData.password}
								placeholder="Enter Password"
							/>
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>

					<Button
						disabled={$delayed}
						type="submit"
						class=" variant-filled-primary btn mt-1 gap-2 rounded-lg p-3"
					>
						<!-- {signingIn ? 'Signing in...' : 'Sign in'} -->
						{#if $delayed}
							Loading
						{:else}
							Login
						{/if}
					</Button>
					{#if $message}
						<div
							class="flex-start w-full {$page.status >= 400 ? 'text-destructive' : 'text-primary'}"
						>
							{$message}
						</div>
					{/if}
				</div>
			</form>
			<div class="-mt-4 flex flex-row gap-2 text-sm">
				<p>Dont have an account?</p>
				<a href="/auth/register" class="text-primary"> Sign Up </a>
			</div>
		</div>
	</div>
</div>
