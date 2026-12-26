<script lang="ts">
	import { goto } from '$app/navigation';
	import DotPattern from '$lib/components/DotPattern.svelte';
	import { Button } from '$lib/components/ui/button';
	import type { PageServerData } from './$types';
	import { fade, fly } from 'svelte/transition';
	import { MapPin, BarChart3, Users, AlertTriangle, Shield } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import NavBar from '$lib/components/layout/NavBar.svelte';

	let isMenuOpen = false;
	let isVisible = false;

	onMount(() => {
		isVisible = true;
	});

	function toggleMenu() {
		isMenuOpen = !isMenuOpen;
	}

	export let data: PageServerData;
</script>

<svelte:head>
	<title>Smart City Dashboard</title>
	<meta
		name="description"
		content="Connect citizens and city officials to build a better, more responsive smart city."
	/>
</svelte:head>

<NavBar user={data.user} />

<div
	class="max-w-screen relative flex h-screen w-screen flex-col items-center justify-center overflow-x-hidden"
>
	<DotPattern class="[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]" />
	<div class="z-50 -mt-10 flex flex-col items-center gap-8">
		<h1 class="text-center text-6xl font-extrabold tracking-tight text-gray-900">
			<span class="text-8xl">Smart City</span> <br /> Collaborative Dashboard
		</h1>
		<p class="max-w-2xl text-center text-xl text-gray-500">
			Connect citizens, officials, and administrators in real-time to build a better, more
			responsive city together.
		</p>
		<div class="flex flex-row gap-6">
			{#if !data.user}
				<Button
					size="lg"
					on:click={() => {
						goto('/auth/register');
					}}>Get started</Button
				>
				<Button
					variant="outline"
					size="lg"
					on:click={() => {
						goto('/auth/login');
					}}>Login</Button
				>
			{:else}
				<Button
					size="lg"
					on:click={() => {
						goto('/dashboard');
					}}>Go to Dashboard</Button
				>
			{/if}
		</div>
	</div>
</div>

<div id="features" class="bg-white py-24">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="text-center">
			<h2 class="text-3xl font-extrabold text-gray-900 sm:text-4xl">Key Features</h2>
			<p class="mx-auto mt-4 max-w-2xl text-xl text-gray-500">
				Our platform connects citizens and city officials in a collaborative ecosystem
			</p>
		</div>

		<div class="mt-12">
			<div class="grid grid-cols-1 gap-8 md:grid-cols-3">
				<div class="rounded-lg bg-blue-50 p-6 transition-shadow hover:shadow-md">
					<div class="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
						<AlertTriangle class="h-6 w-6 text-blue-600" />
					</div>
					<h3 class="mb-2 text-xl font-bold text-gray-900">Real-Time Issue Reporting</h3>
					<p class="text-gray-600">
						Citizens can report city issues with precise location tagging and receive updates as
						issues progress toward resolution.
					</p>
				</div>

				<div class="rounded-lg bg-green-50 p-6 transition-shadow hover:shadow-md">
					<div class="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
						<MapPin class="h-6 w-6 text-green-600" />
					</div>
					<h3 class="mb-2 text-xl font-bold text-gray-900">Interactive City Map</h3>
					<p class="text-gray-600">
						Visualize all active issues and city data on an interactive map with filtering
						capabilities for better city management.
					</p>
				</div>

				<div class="rounded-lg bg-purple-50 p-6 transition-shadow hover:shadow-md">
					<div class="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
						<BarChart3 class="h-6 w-6 text-purple-600" />
					</div>
					<h3 class="mb-2 text-xl font-bold text-gray-900">Data Analytics</h3>
					<p class="text-gray-600">
						Comprehensive dashboards with charts and KPIs to track city performance and identify
						areas needing attention.
					</p>
				</div>
			</div>
		</div>
	</div>
</div>

<div id="roles" class="bg-gray-50 py-28">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="text-center">
			<h2 class="text-3xl font-extrabold text-gray-900 sm:text-4xl">User Roles</h2>
			<p class="mx-auto mt-4 max-w-2xl text-xl text-gray-500">
				Our platform supports multiple user types with tailored experiences
			</p>
		</div>

		<div class="mt-12">
			<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
				<!-- Admin -->
				<div class="overflow-hidden rounded-lg bg-white shadow-sm">
					<div class="h-2 bg-blue-600"></div>
					<div class="p-6">
						<div
							class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100"
						>
							<Shield class="h-6 w-6 text-blue-600" />
						</div>
						<h3 class="mb-4 text-center text-xl font-bold text-gray-900">Admin</h3>
						<p class="text-center text-gray-600">
							Manage users, control permissions, and access comprehensive analytics across all
							departments and city operations.
						</p>
					</div>
				</div>

				<!-- Department Officials -->
				<div class="overflow-hidden rounded-lg bg-white shadow-sm">
					<div class="h-2 bg-green-600"></div>
					<div class="p-6">
						<div
							class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100"
						>
							<Users class="h-6 w-6 text-green-600" />
						</div>
						<h3 class="mb-4 text-center text-xl font-bold text-gray-900">Department Officials</h3>
						<p class="text-center text-gray-600">
							Manage department data, assign and track issues, and collaborate with other
							departments to resolve city problems.
						</p>
					</div>
				</div>

				<!-- Citizens -->
				<div class="overflow-hidden rounded-lg bg-white shadow-sm">
					<div class="h-2 bg-purple-600"></div>
					<div class="p-6">
						<div
							class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100"
						>
							<MapPin class="h-6 w-6 text-purple-600" />
						</div>
						<h3 class="mb-4 text-center text-xl font-bold text-gray-900">Citizens</h3>
						<p class="text-center text-gray-600">
							Report city issues, track their status, vote on city improvement proposals, and stay
							informed on city initiatives.
						</p>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>

<!-- Call To Action -->
<div class="bg-blue-600 py-12">
	<div
		class="mx-auto flex max-w-7xl flex-col items-center justify-between px-4 sm:px-6 md:flex-row lg:px-8"
	>
		<div class="mb-6 text-center md:mb-0 md:text-left">
			<h2 class="text-2xl font-bold tracking-tight text-white sm:text-3xl">
				Ready to get started?
			</h2>
			<p class="mt-2 text-lg text-blue-100">Join your city's smart initiative today.</p>
		</div>
		<div class="flex flex-col gap-4 sm:flex-row">
			<a
				href="/auth/register"
				class="rounded-md bg-white px-6 py-3 text-center text-base font-medium text-blue-600 transition-colors hover:bg-blue-50"
			>
				Sign Up
			</a>
			<a
				href="/auth/login"
				class="rounded-md bg-blue-800 px-6 py-3 text-center text-base font-medium text-white transition-colors hover:bg-blue-700"
			>
				Sign In
			</a>
		</div>
	</div>
</div>
