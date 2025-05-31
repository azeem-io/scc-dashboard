<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import Logo from '$lib/icons/Logo.svelte';
	import Spinner from '$lib/icons/Spinner.svelte';
	import { signOut } from '$lib/supabase/auth';
	import { fade } from 'svelte/transition';
	import { MapPin } from 'lucide-svelte';

	export let user: any;
	let loading = false;
	let isMenuOpen = false;

	function toggleMenu() {
		isMenuOpen = !isMenuOpen;
	}

	async function handleLogout() {
		loading = true;
		try {
			await fetch('/auth/logout', { method: 'POST' });
			goto('/');
		} catch (error) {
			console.error('Logout error:', error);
		} finally {
			loading = false;
		}
	}
</script>

<nav class="bg-white shadow-sm">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="flex h-16 justify-between">
			<div class="flex items-center">
				<a href="/" class="flex flex-shrink-0 items-center">
					<div class="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600">
						<MapPin class="h-5 w-5 text-white" />
					</div>
					<span class="text-xl font-bold text-gray-900">SmartCity</span>
				</a>
			</div>

			<!-- Desktop navigation -->
			<div class="hidden items-center space-x-4 md:flex">
				<a
					href="#features"
					class="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:text-blue-600"
				>
					Features
				</a>
				<a
					href="#roles"
					class="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:text-blue-600"
				>
					User Roles
				</a>
				<a
					href="#how-it-works"
					class="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:text-blue-600"
				>
					How It Works
				</a>

				{#if user}
					<!-- Show logout when logged in -->
					<Button variant="outline" on:click={handleLogout} class="ml-4">
						{#if loading}
							<Spinner />
						{:else}
							Logout
						{/if}
					</Button>
				{:else}
					<!-- Show login/register when logged out -->
					<a href="/auth/login">
						<Button variant="default" class="ml-4 bg-blue-600 hover:bg-blue-700">Sign In</Button>
					</a>
					<a href="/auth/register">
						<Button variant="outline" class="border-blue-600 text-blue-600 hover:bg-blue-50">
							Register
						</Button>
					</a>
				{/if}
			</div>

			<!-- Mobile menu button -->
			<div class="flex items-center md:hidden">
				<button
					on:click={toggleMenu}
					class="text-gray-500 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
					aria-label="Toggle menu"
				>
					<svg
						class="h-6 w-6"
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 6h16M4 12h16M4 18h16"
						/>
					</svg>
				</button>
			</div>
		</div>
	</div>

	<!-- Mobile menu -->
	{#if isMenuOpen}
		<div class="md:hidden" transition:fade={{ duration: 150 }}>
			<div class="space-y-1 px-2 pb-3 pt-2 sm:px-3">
				<a
					href="#features"
					class="block rounded-md px-3 py-2 text-base font-medium text-gray-600 hover:text-blue-600"
				>
					Features
				</a>
				<a
					href="#roles"
					class="block rounded-md px-3 py-2 text-base font-medium text-gray-600 hover:text-blue-600"
				>
					User Roles
				</a>
				<a
					href="#how-it-works"
					class="block rounded-md px-3 py-2 text-base font-medium text-gray-600 hover:text-blue-600"
				>
					How It Works
				</a>

				<div class="flex flex-col space-y-2 pt-4">
					{#if user}
						<!-- Mobile logout button when logged in -->
						<Button variant="outline" on:click={handleLogout} class="w-full">
							{#if loading}
								<Spinner />
							{:else}
								Logout
							{/if}
						</Button>
					{:else}
						<!-- Mobile login/register when logged out -->
						<a href="/auth/login" class="w-full">
							<Button variant="default" class="w-full bg-blue-600 hover:bg-blue-700">
								Sign In
							</Button>
						</a>
						<a href="/auth/register" class="w-full">
							<Button
								variant="outline"
								class="w-full border-blue-600 text-blue-600 hover:bg-blue-50"
							>
								Register
							</Button>
						</a>
					{/if}
				</div>
			</div>
		</div>
	{/if}
</nav>
