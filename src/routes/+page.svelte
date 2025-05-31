<script lang="ts">
	import { goto } from '$app/navigation';
	import DotPattern from '$lib/components/DotPattern.svelte';
	import { Button } from '$lib/components/ui/button';
	import type { PageServerData } from './$types';
	import { fade, fly } from 'svelte/transition';
	import { MapPin, BarChart3, Users, AlertTriangle } from 'lucide-svelte';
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

	$: console.log(data.tasks);
</script>

<svelte:head>
	<title>Smart City Dashboard</title>
	<meta
		name="description"
		content="Connect citizens and city officials to build a better, more responsive smart city."
	/>
</svelte:head>

<NavBar user={data.user} />

<!-- 2. Hero Section -->
<div class="relative bg-gradient-to-b from-sky-50 to-white py-16 sm:py-24">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		{#if isVisible}
			<div class="flex flex-col items-center md:flex-row">
				<div class="mb-10 md:mb-0 md:w-1/2 md:pr-10" in:fly={{ y: 20, duration: 600, delay: 200 }}>
					<h1 class="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
						<span class="block">Smart City</span>
						<span class="block text-blue-600">Collaborative Dashboard</span>
					</h1>
					<p class="mt-6 max-w-3xl text-xl text-gray-500">
						Connect citizens, officials, and administrators in real-time to build a better, more
						responsive city together.
					</p>
					<div class="mt-8 flex flex-col gap-4 sm:flex-row">
						<a
							href="/auth/register"
							class="flex-none rounded-md bg-blue-600 px-6 py-3 text-center text-base font-medium text-white transition-colors hover:bg-blue-700"
						>
							Get Started
						</a>
						<a
							href="#features"
							class="flex-none rounded-md border border-blue-600 bg-white px-6 py-3 text-center text-base font-medium text-blue-600 transition-colors hover:bg-blue-50"
						>
							Learn More
						</a>
						<div class="flex flex-row gap-6">
							{#if !data.user}
								<Button
									on:click={() => {
										goto('/auth/login');
									}}>Login</Button
								>
								<Button
									on:click={() => {
										goto('/auth/register');
									}}>Sign up</Button
								>
							{:else}
								<Button
									on:click={() => {
										goto('/dashboard');
									}}>Dashboard</Button
								>
							{/if}
						</div>
					</div>
				</div>
				<div class="relative md:w-1/2" in:fly={{ y: 20, duration: 600, delay: 400 }}>
					<div class="overflow-hidden rounded-lg border border-gray-200 shadow-xl">
						<div class="border-b border-gray-200 bg-white p-4">
							<div class="flex items-center">
								<div class="mr-2 h-3 w-3 rounded-full bg-red-400"></div>
								<div class="mr-2 h-3 w-3 rounded-full bg-yellow-400"></div>
								<div class="h-3 w-3 rounded-full bg-green-400"></div>
							</div>
						</div>
						<img
							src="/images/dashboard-preview.jpg"
							alt="Dashboard Preview"
							class="h-auto w-full"
						/>
					</div>
				</div>
			</div>
		{/if}
	</div>
</div>

<!-- 3. Features Section -->
<div id="features" class="bg-white py-16">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="text-center">
			<h2 class="text-3xl font-extrabold text-gray-900 sm:text-4xl">Key Features</h2>
			<p class="mx-auto mt-4 max-w-2xl text-xl text-gray-500">
				Our platform connects citizens and city officials in a collaborative ecosystem
			</p>
		</div>

		<div class="mt-12">
			<div class="grid grid-cols-1 gap-8 md:grid-cols-3">
				<!-- Feature 1 -->
				<div class="rounded-lg bg-blue-50 p-6 transition-shadow hover:shadow-md">
					<div class="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
						<!-- If using Lucide: <AlertTriangle class="h-6 w-6 text-blue-600" /> -->
						<!-- Fallback icon: -->
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6 text-blue-600"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path
								d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
							></path>
							<line x1="12" y1="9" x2="12" y2="13"></line>
							<line x1="12" y1="17" x2="12.01" y2="17"></line>
						</svg>
					</div>
					<h3 class="mb-2 text-xl font-bold text-gray-900">Real-Time Issue Reporting</h3>
					<p class="text-gray-600">
						Citizens can report city issues with precise location tagging and receive updates as
						issues progress toward resolution.
					</p>
				</div>

				<!-- Feature 2 -->
				<div class="rounded-lg bg-green-50 p-6 transition-shadow hover:shadow-md">
					<div class="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
						<!-- If using Lucide: <MapPin class="h-6 w-6 text-green-600" /> -->
						<!-- Fallback icon: -->
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6 text-green-600"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
							<circle cx="12" cy="10" r="3"></circle>
						</svg>
					</div>
					<h3 class="mb-2 text-xl font-bold text-gray-900">Interactive City Map</h3>
					<p class="text-gray-600">
						Visualize all active issues and city data on an interactive map with filtering
						capabilities for better city management.
					</p>
				</div>

				<!-- Feature 3 -->
				<div class="rounded-lg bg-purple-50 p-6 transition-shadow hover:shadow-md">
					<div class="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
						<!-- If using Lucide: <BarChart3 class="h-6 w-6 text-purple-600" /> -->
						<!-- Fallback icon: -->
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6 text-purple-600"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<rect x="1" y="8" width="4" height="12"></rect>
							<rect x="9" y="5" width="4" height="15"></rect>
							<rect x="17" y="2" width="4" height="18"></rect>
						</svg>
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

<!-- 4. User Roles Section -->
<div id="roles" class="bg-gray-50 py-16">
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
							<!-- If using Lucide: <Shield class="h-6 w-6 text-blue-600" /> -->
							<!-- Fallback icon: -->
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-6 w-6 text-blue-600"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
							</svg>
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
							<!-- If using Lucide: <Users class="h-6 w-6 text-green-600" /> -->
							<!-- Fallback icon: -->
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-6 w-6 text-green-600"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
								<circle cx="9" cy="7" r="4"></circle>
								<path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
								<path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
							</svg>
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
							<!-- If using Lucide: <MapPin class="h-6 w-6 text-purple-600" /> -->
							<!-- Fallback icon: -->
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-6 w-6 text-purple-600"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
								<circle cx="12" cy="10" r="3"></circle>
							</svg>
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
