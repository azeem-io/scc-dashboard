<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import Logo from '$lib/icons/Logo.svelte';
	import Spinner from '$lib/icons/Spinner.svelte';
	import { fade } from 'svelte/transition';
	import {
		MapPin,
		LayoutDashboard,
		FileText,
		Map,
		BarChart3,
		Users,
		Settings,
		Bell,
		User,
		LogOut,
		Menu,
		X
	} from 'lucide-svelte';

	export let user: any;
	export let profile: any | null = null;

	let loading = false;
	let isMenuOpen = false;
	let isProfileMenuOpen = false;

	// Determine if the user is an admin
	$: isAdmin = profile?.role === 'admin';
	$: isOfficial = profile?.role === 'official';
	$: isCitizen = profile?.role === 'citizen' || (!isAdmin && !isOfficial);

	function toggleMenu() {
		isMenuOpen = !isMenuOpen;
		if (isMenuOpen) isProfileMenuOpen = false;
	}

	function toggleProfileMenu() {
		isProfileMenuOpen = !isProfileMenuOpen;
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
	<!-- Main navbar -->
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="flex h-16 items-center justify-between">
			<!-- Logo and brand -->
			<div class="flex items-center">
				<a href="/" class="flex flex-shrink-0 items-center">
					<div class="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600">
						<MapPin class="h-5 w-5 text-white" />
					</div>
					<span class="text-xl font-bold text-gray-900">SmartCity</span>
				</a>
			</div>

			<!-- Desktop navigation -->
			<div class="hidden md:flex md:items-center md:space-x-6">
				<!-- Common items for all users -->
				<a
					href="/dashboard"
					class="flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
				>
					<LayoutDashboard class="mr-2 h-4 w-4" />
					Dashboard
				</a>

				<a
					href="/dashboard/issues"
					class="flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
				>
					<FileText class="mr-2 h-4 w-4" />
					Issues
				</a>

				<a
					href="/dashboard/map"
					class="flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
				>
					<Map class="mr-2 h-4 w-4" />
					City Map
				</a>

				<!-- Admin and Department Official only -->
				{#if isAdmin || isOfficial}
					<a
						href="/dashboard/analytics"
						class="flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
					>
						<BarChart3 class="mr-2 h-4 w-4" />
						Analytics
					</a>
				{/if}

				<!-- Admin only -->
				{#if isAdmin}
					<a
						href="/dashboard/users"
						class="flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
					>
						<Users class="mr-2 h-4 w-4" />
						Users
					</a>

					<a
						href="/dashboard/settings"
						class="flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
					>
						<Settings class="mr-2 h-4 w-4" />
						Settings
					</a>
				{/if}

				<!-- Notifications button -->
				<button
					class="relative rounded-full p-1 text-gray-600 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
				>
					<span class="sr-only">View notifications</span>
					<Bell class="h-5 w-5" />
					<!-- Notification badge -->
					<span
						class="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white"
					>
						3
					</span>
				</button>

				<!-- Profile dropdown -->
				<div class="relative ml-3">
					<div>
						<button
							on:click={toggleProfileMenu}
							class="flex items-center rounded-full bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
							id="user-menu-button"
							aria-expanded={isProfileMenuOpen}
							aria-haspopup="true"
						>
							<span class="sr-only">Open user menu</span>
							<div
								class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-blue-600"
							>
								{#if user?.email}
									{user.email.substring(0, 1).toUpperCase()}
								{:else}
									U
								{/if}
							</div>
						</button>
					</div>

					{#if isProfileMenuOpen}
						<div
							transition:fade={{ duration: 150 }}
							class="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none"
							role="menu"
							aria-orientation="vertical"
							aria-labelledby="user-menu-button"
							tabindex="-1"
						>
							<div class="border-b border-gray-100 px-4 py-3">
								<p class="text-sm">Signed in as</p>
								<p class="truncate text-sm font-medium text-gray-900">{user?.email || 'User'}</p>
							</div>
							<a
								href="/dashboard/profile"
								class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
								role="menuitem"
								tabindex="-1"
							>
								Your Profile
							</a>
							<a
								href="/dashboard/settings"
								class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
								role="menuitem"
								tabindex="-1"
							>
								Settings
							</a>
							<button
								on:click={handleLogout}
								class="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
								role="menuitem"
								tabindex="-1"
							>
								{#if loading}
									<Spinner class="mr-2 h-4 w-4" />
									Signing out...
								{:else}
									Sign out
								{/if}
							</button>
						</div>
					{/if}
				</div>
			</div>

			<!-- Mobile menu button -->
			<div class="flex md:hidden">
				<button
					on:click={toggleMenu}
					class="inline-flex items-center justify-center rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
					aria-expanded={isMenuOpen}
				>
					<span class="sr-only">Open main menu</span>
					{#if isMenuOpen}
						<X class="h-6 w-6" aria-hidden="true" />
					{:else}
						<Menu class="h-6 w-6" aria-hidden="true" />
					{/if}
				</button>
			</div>
		</div>
	</div>

	<!-- Mobile menu -->
	{#if isMenuOpen}
		<div class="md:hidden" transition:fade={{ duration: 150 }}>
			<div class="space-y-1 px-2 pb-3 pt-2">
				<!-- User info -->
				<div class="border-b border-gray-200 pb-3">
					<div class="flex items-center px-4">
						<div
							class="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-blue-600"
						>
							{#if user?.email}
								{user.email.substring(0, 1).toUpperCase()}
							{:else}
								U
							{/if}
						</div>
						<div class="ml-3">
							<div class="text-base font-medium text-gray-800">{user?.email || 'User'}</div>
							<div class="text-sm font-medium text-gray-500">{profile?.role || 'User'}</div>
						</div>
					</div>
				</div>

				<!-- Common items for all users -->
				<a
					href="/dashboard"
					class="flex items-center rounded-md px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
				>
					<LayoutDashboard class="mr-3 h-5 w-5" />
					Dashboard
				</a>

				<a
					href="/dashboard/issues"
					class="flex items-center rounded-md px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
				>
					<FileText class="mr-3 h-5 w-5" />
					Issues
				</a>

				<a
					href="/dashboard/map"
					class="flex items-center rounded-md px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
				>
					<Map class="mr-3 h-5 w-5" />
					City Map
				</a>

				<!-- Admin and Department Official only -->
				{#if isAdmin || isOfficial}
					<a
						href="/dashboard/analytics"
						class="flex items-center rounded-md px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
					>
						<BarChart3 class="mr-3 h-5 w-5" />
						Analytics
					</a>
				{/if}

				<!-- Admin only -->
				{#if isAdmin}
					<a
						href="/dashboard/users"
						class="flex items-center rounded-md px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
					>
						<Users class="mr-3 h-5 w-5" />
						Users
					</a>

					<a
						href="/dashboard/settings"
						class="flex items-center rounded-md px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
					>
						<Settings class="mr-3 h-5 w-5" />
						Settings
					</a>
				{/if}

				<!-- Profile and logout for mobile -->
				<div class="border-t border-gray-200 pt-4">
					<a
						href="/dashboard/profile"
						class="flex items-center rounded-md px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
					>
						<User class="mr-3 h-5 w-5" />
						Your Profile
					</a>

					<button
						on:click={handleLogout}
						class="mt-1 flex w-full items-center rounded-md px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-blue-600"
					>
						<LogOut class="mr-3 h-5 w-5" />
						{#if loading}
							<Spinner class="mr-2 h-4 w-4" />
							Signing out...
						{:else}
							Sign out
						{/if}
					</button>
				</div>
			</div>
		</div>
	{/if}
</nav>
