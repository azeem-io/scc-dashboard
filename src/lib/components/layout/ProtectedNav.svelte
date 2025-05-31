<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { Button } from '$lib/components/ui/button';
	import Logo from '$lib/icons/Logo.svelte';
	import Spinner from '$lib/icons/Spinner.svelte';
	import { fade, fly } from 'svelte/transition';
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
		X,
		Plus,
		ClipboardList,
		AlertCircle
	} from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabase/client';

	// Helper function to format relative time
	function toRelativeTime(dateString: string): string {
		const date = new Date(dateString);
		const now = new Date();
		const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

		if (diff < 60) return 'just now';
		if (diff < 3600) {
			const minutes = Math.floor(diff / 60);
			return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
		}
		if (diff < 86400) {
			const hours = Math.floor(diff / 3600);
			return `${hours} hour${hours === 1 ? '' : 's'} ago`;
		}
		if (diff < 2592000) {
			const days = Math.floor(diff / 86400);
			return `${days} day${days === 1 ? '' : 's'} ago`;
		}
		return date.toLocaleDateString();
	}

	export let user: any;
	export let profile: any | null = null;

	let loading = false;
	let isMenuOpen = false;
	let isProfileMenuOpen = false;
	let notificationCount = 0;
	let notifications: any[] = [];
	let showNotifications = false;

	// Make currentPath reactive to page changes
	$: currentPath = $page.url.pathname;

	// Determine user role
	$: isAdmin = profile?.role === 'admin';
	$: isOfficial = profile?.role === 'official';
	$: isCitizen = profile?.role === 'citizen' || (!isAdmin && !isOfficial);

	// Check if route is active - make this reactive to currentPath changes
	$: isActive = (path: string): boolean => {
		if (path === '/dashboard') {
			return currentPath === '/dashboard'; // Exact match for dashboard
		}
		return currentPath.startsWith(path);
	};

	// Navigation items based on role - make reactive
	$: navItems = [
		{
			href: '/dashboard',
			label: 'Dashboard',
			icon: LayoutDashboard,
			roles: ['admin', 'official', 'citizen']
		},
		{
			href: '/dashboard/issues',
			label: 'All Issues',
			icon: FileText,
			roles: ['admin', 'official']
		},
		{
			href: '/citizen/report',
			label: 'Report Issue',
			icon: Plus,
			roles: ['citizen', 'official', 'admin'],
			highlight: isCitizen
		},
		{
			href: '/citizen/my-issues',
			label: 'My Issues',
			icon: ClipboardList,
			roles: ['citizen']
		},
		{
			href: '/dashboard/map',
			label: 'City Map',
			icon: Map,
			roles: ['admin', 'official']
		},
		{
			href: '/citizen/map',
			label: 'City Map',
			icon: Map,
			roles: ['citizen']
		},
		{
			href: '/dashboard/analytics',
			label: 'Analytics',
			icon: BarChart3,
			roles: ['admin', 'official']
		},
		{
			href: '/dashboard/users',
			label: 'Users',
			icon: Users,
			roles: ['admin']
		},
		{
			href: '/dashboard/settings',
			label: 'Settings',
			icon: Settings,
			roles: ['admin']
		}
	].filter((item) => item.roles.includes(profile?.role || 'citizen'));

	// Create a reactive function to get link classes
	$: getLinkClasses = (item: any) => {
		const baseClasses =
			'flex items-center rounded-md px-3 py-2 text-sm font-medium transition-all duration-200';

		if (isActive(item.href)) {
			return `${baseClasses} border border-blue-200 bg-blue-100 text-blue-700`;
		} else if (item.highlight) {
			return `${baseClasses} bg-blue-600 text-white shadow-sm hover:bg-blue-700`;
		} else {
			return `${baseClasses} text-gray-700 hover:bg-gray-100 hover:text-blue-600`;
		}
	};

	// Mobile link classes
	$: getMobileLinkClasses = (item: any) => {
		const baseClasses =
			'flex items-center rounded-md px-3 py-2 text-base font-medium transition-all duration-200';

		if (isActive(item.href)) {
			return `${baseClasses} border border-blue-200 bg-blue-100 text-blue-700`;
		} else if (item.highlight) {
			return `${baseClasses} bg-blue-600 text-white hover:bg-blue-700`;
		} else {
			return `${baseClasses} text-gray-700 hover:bg-gray-100 hover:text-blue-600`;
		}
	};

	// Profile link classes
	$: getProfileLinkClasses = (href: string) => {
		const baseClasses =
			'flex items-center rounded-md px-3 py-2 text-base font-medium transition-all duration-200';

		if (isActive(href)) {
			return `${baseClasses} border border-blue-200 bg-blue-100 text-blue-700`;
		} else {
			return `${baseClasses} text-gray-700 hover:bg-gray-100 hover:text-blue-600`;
		}
	};

	// Load notifications count
	onMount(() => {
		if (user?.id) {
			loadNotifications();

			// Subscribe to real-time updates
			const subscription = supabase
				.channel('notifications')
				.on(
					'postgres_changes',
					{
						event: '*',
						schema: 'public',
						table: 'issues',
						filter: isAdmin ? '' : `reporter_id=eq.${user.id}`
					},
					() => {
						loadNotifications();
					}
				)
				.subscribe();

			return () => {
				subscription.unsubscribe();
			};
		}
	});

	async function loadNotifications() {
		// This is a simple example - you'd want to create a proper notifications table
		let query = supabase
			.from('issues')
			.select('*')
			.order('updated_at', { ascending: false })
			.limit(5);

		if (isCitizen) {
			query = query.eq('reporter_id', user.id);
		}

		const { data } = await query;

		if (data) {
			notifications = data;
			// Count unread notifications (issues updated in last 24 hours)
			const yesterday = new Date();
			yesterday.setDate(yesterday.getDate() - 1);
			notificationCount = data.filter((n) => new Date(n.updated_at) > yesterday).length;
		}
	}

	function toggleMenu() {
		isMenuOpen = !isMenuOpen;
		if (isMenuOpen) {
			isProfileMenuOpen = false;
			showNotifications = false;
		}
	}

	function toggleProfileMenu() {
		isProfileMenuOpen = !isProfileMenuOpen;
		if (isProfileMenuOpen) {
			showNotifications = false;
		}
	}

	function toggleNotifications() {
		showNotifications = !showNotifications;
		if (showNotifications) {
			isProfileMenuOpen = false;
		}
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

	// Close dropdowns when clicking outside
	function handleClickOutside(event: MouseEvent) {
		const target = event.target as Element;
		if (!target.closest('.profile-menu') && !target.closest('.notification-menu')) {
			isProfileMenuOpen = false;
			showNotifications = false;
		}
	}

	// Close mobile menu when navigation occurs
	$: if (currentPath) {
		isMenuOpen = false;
	}
</script>

<svelte:window on:click={handleClickOutside} />

<nav class="sticky top-0 z-[999] border-b border-gray-200 bg-white shadow-sm">
	<!-- Main navbar -->
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="flex h-16 items-center justify-between">
			<!-- Logo and brand -->
			<div class="flex items-center">
				<a href="/dashboard" class="group flex flex-shrink-0 items-center">
					<div
						class="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 transition-colors group-hover:bg-blue-700"
					>
						<MapPin class="h-5 w-5 text-white" />
					</div>
					<span class="text-xl font-bold text-gray-900">SmartCity</span>
				</a>
			</div>

			<!-- Desktop navigation with reactive highlighting -->
			<div class="hidden md:flex md:items-center md:space-x-1">
				{#each navItems as item (item.href)}
					<a href={item.href} class={getLinkClasses(item)}>
						<svelte:component this={item.icon} class="mr-2 h-4 w-4" />
						{item.label}
					</a>
				{/each}

				<div class="ml-4 flex items-center space-x-3">
					<!-- Notifications button -->
					<div class="notification-menu relative">
						<button
							on:click={toggleNotifications}
							class="relative rounded-full p-2 text-gray-600 transition-all hover:bg-gray-100 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
						>
							<span class="sr-only">View notifications</span>
							<Bell class="h-5 w-5" />
							{#if notificationCount > 0}
								<span
									class="absolute -right-1 -top-1 flex h-4 w-4 animate-pulse items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white"
								>
									{notificationCount}
								</span>
							{/if}
						</button>

						{#if showNotifications}
							<div
								transition:fly={{ y: -10, duration: 200 }}
								class="absolute right-0 mt-2 w-80 origin-top-right rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none"
							>
								<div class="border-b border-gray-100 p-4">
									<h3 class="text-sm font-semibold text-gray-900">Recent Updates</h3>
								</div>
								<div class="max-h-80 overflow-y-auto">
									{#if notifications.length > 0}
										{#each notifications as notification}
											<a
												href="/dashboard/issues/{notification.id}"
												class="block px-4 py-3 transition-colors hover:bg-gray-50"
											>
												<p class="line-clamp-1 text-sm font-medium text-gray-900">
													{notification.title}
												</p>
												<p class="mt-1 text-xs text-gray-500">
													Status: {notification.status} • {toRelativeTime(notification.updated_at)}
												</p>
											</a>
										{/each}
									{:else}
										<div class="px-4 py-8 text-center">
											<AlertCircle class="mx-auto h-8 w-8 text-gray-400" />
											<p class="mt-2 text-sm text-gray-500">No new notifications</p>
										</div>
									{/if}
								</div>
							</div>
						{/if}
					</div>

					<!-- Profile dropdown -->
					<div class="profile-menu relative ml-3">
						<div>
							<button
								on:click={toggleProfileMenu}
								class="flex items-center rounded-full bg-white p-1 text-sm transition-all hover:ring-2 hover:ring-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
								aria-expanded={isProfileMenuOpen}
							>
								<span class="sr-only">Open user menu</span>
								<div
									class="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-sm font-medium text-white"
								>
									{#if profile?.full_name}
										{profile.full_name.substring(0, 1).toUpperCase()}
									{:else if user?.email}
										{user.email.substring(0, 1).toUpperCase()}
									{:else}
										U
									{/if}
								</div>
							</button>
						</div>

						{#if isProfileMenuOpen}
							<div
								transition:fly={{ y: -10, duration: 200 }}
								class="absolute right-0 mt-2 w-56 origin-top-right rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none"
							>
								<div class="border-b border-gray-100 px-4 py-3">
									<p class="text-sm text-gray-500">Signed in as</p>
									<p class="truncate text-sm font-medium text-gray-900">
										{user?.email || 'User'}
									</p>
									<p class="mt-0.5 text-xs capitalize text-gray-500">
										{profile?.role || 'Citizen'}
									</p>
								</div>
								<div class="py-1">
									<a
										href="/dashboard/profile"
										class="flex items-center px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
									>
										<User class="mr-3 h-4 w-4 text-gray-400" />
										Your Profile
									</a>
									{#if isAdmin}
										<a
											href="/admin/settings"
											class="flex items-center px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
										>
											<Settings class="mr-3 h-4 w-4 text-gray-400" />
											Settings
										</a>
									{/if}
								</div>
								<div class="border-t border-gray-100">
									<button
										on:click={handleLogout}
										class="flex w-full items-center px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-50"
										disabled={loading}
									>
										{#if loading}
											<Spinner class="mr-3 h-4 w-4" />
											Signing out...
										{:else}
											<LogOut class="mr-3 h-4 w-4 text-gray-400" />
											Sign out
										{/if}
									</button>
								</div>
							</div>
						{/if}
					</div>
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

	<!-- Mobile menu with reactive highlighting -->
	{#if isMenuOpen}
		<div class="border-t border-gray-200 md:hidden" transition:fly={{ y: -10, duration: 200 }}>
			<div class="space-y-1 px-2 pb-3 pt-2">
				<!-- User info -->
				<div class="mb-3 border-b border-gray-200 pb-3">
					<div class="flex items-center px-3">
						<div
							class="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-sm font-medium text-white"
						>
							{#if profile?.full_name}
								{profile.full_name.substring(0, 1).toUpperCase()}
							{:else if user?.email}
								{user.email.substring(0, 1).toUpperCase()}
							{:else}
								U
							{/if}
						</div>
						<div class="ml-3">
							<div class="text-base font-medium text-gray-800">
								{profile?.full_name || user?.email || 'User'}
							</div>
							<div class="text-sm font-medium capitalize text-gray-500">
								{profile?.role || 'Citizen'}
							</div>
						</div>
					</div>
				</div>

				<!-- Navigation items -->
				{#each navItems as item (item.href)}
					<a href={item.href} class={getMobileLinkClasses(item)}>
						<svelte:component this={item.icon} class="mr-3 h-5 w-5" />
						{item.label}
					</a>
				{/each}

				<!-- Profile and logout for mobile -->
				<div class="mt-4 border-t border-gray-200 pt-4">
					<a href="/dashboard/profile" class={getProfileLinkClasses('/dashboard/profile')}>
						<User class="mr-3 h-5 w-5" />
						Your Profile
					</a>

					<button
						on:click={handleLogout}
						class="mt-1 flex w-full items-center rounded-md px-3 py-2 text-base font-medium text-gray-700 transition-all duration-200 hover:bg-gray-100 hover:text-blue-600"
						disabled={loading}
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

<style>
	/* Add this to handle the relative time display */
	:global(.line-clamp-1) {
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 1;
		-webkit-box-orient: vertical;
	}
</style>
