<script lang="ts">
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabase/client';
	import { goto } from '$app/navigation';
	import {
		Plus,
		FileText,
		Clock,
		CheckCircle2,
		AlertCircle,
		MapPin,
		TrendingUp,
		Building,
		Calendar,
		Bell,
		Eye,
		ArrowRight,
		BarChart3
	} from 'lucide-svelte';
	import type { PageData } from './$types';

	export let data: PageData;

	let myIssues: any[] = [];
	let recentIssues: any[] = [];
	let loading = true;
	let stats = {
		total: 0,
		pending: 0,
		inProgress: 0,
		resolved: 0
	};

	$: user = data.user;
	$: profile = data.profile;

	const categoryIcons = {
		pothole: '🕳️',
		streetlight: '💡',
		sanitation: '🗑️',
		traffic: '🚦',
		other: '📌'
	};

	const statusConfig = {
		pending: {
			color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
			icon: Clock,
			label: 'Pending'
		},
		assigned: {
			color: 'bg-blue-100 text-blue-800 border-blue-200',
			icon: AlertCircle,
			label: 'Assigned'
		},
		in_progress: {
			color: 'bg-purple-100 text-purple-800 border-purple-200',
			icon: Clock,
			label: 'In Progress'
		},
		resolved: {
			color: 'bg-green-100 text-green-800 border-green-200',
			icon: CheckCircle2,
			label: 'Resolved'
		}
	};

	onMount(() => {
		loadDashboardData();
	});

	async function loadDashboardData() {
		if (!user?.id) return;

		try {
			// Load user's issues
			const { data: issues, error } = await supabase
				.from('issues')
				.select(
					`
                    *,
                    assignee:profiles!assigned_to(id, full_name, department)
                `
				)
				.eq('reporter_id', user.id)
				.order('created_at', { ascending: false })
				.limit(5);

			if (error) throw error;

			myIssues = issues || [];
			recentIssues = myIssues.slice(0, 3);

			// Calculate stats
			stats = {
				total: myIssues.length,
				pending: myIssues.filter((i) => i.status === 'pending').length,
				inProgress: myIssues.filter((i) => i.status === 'in_progress' || i.status === 'assigned')
					.length,
				resolved: myIssues.filter((i) => i.status === 'resolved').length
			};
		} catch (error) {
			console.error('Error loading dashboard data:', error);
		} finally {
			loading = false;
		}
	}

	function formatDate(dateString: string) {
		return new Date(dateString).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}

	function getStatusStyle(status: string) {
		return statusConfig[status]?.color || 'bg-gray-100 text-gray-800 border-gray-200';
	}

	function getStatusIcon(status: string) {
		return statusConfig[status]?.icon || AlertCircle;
	}

	function getStatusLabel(status: string) {
		return statusConfig[status]?.label || status;
	}
</script>

<svelte:head>
	<title>Citizen Dashboard - Smart City Platform</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 py-8">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<!-- Welcome Header -->
		<div class="mb-8">
			<h1 class="text-3xl font-bold text-gray-900">
				Welcome back, {profile?.full_name || 'Citizen'}! 👋
			</h1>
			<p class="mt-2 text-gray-600">
				Here's what's happening with your reported issues and city services.
			</p>
		</div>

		{#if loading}
			<div class="flex justify-center py-12">
				<div class="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
			</div>
		{:else}
			<!-- Quick Actions -->
			<div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<button
					on:click={() => goto('/citizen/report')}
					class="group flex items-center gap-4 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-lg transition-all hover:from-blue-700 hover:to-blue-800 hover:shadow-xl"
				>
					<div class="rounded-lg bg-white bg-opacity-20 p-3">
						<Plus size={24} />
					</div>
					<div class="text-left">
						<h3 class="font-semibold">Report Issue</h3>
						<p class="text-sm text-blue-100">Submit a new issue</p>
					</div>
					<ArrowRight size={20} class="ml-auto transition-transform group-hover:translate-x-1" />
				</button>

				<button
					on:click={() => goto('/citizen/my-issues')}
					class="group flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
				>
					<div class="rounded-lg bg-green-100 p-3 text-green-600">
						<FileText size={24} />
					</div>
					<div class="text-left">
						<h3 class="font-semibold text-gray-900">My Issues</h3>
						<p class="text-sm text-gray-600">View all reports</p>
					</div>
					<ArrowRight
						size={20}
						class="ml-auto text-gray-400 transition-transform group-hover:translate-x-1"
					/>
				</button>

				<button
					on:click={() => goto('/citizen/map')}
					class="group flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
				>
					<div class="rounded-lg bg-purple-100 p-3 text-purple-600">
						<MapPin size={24} />
					</div>
					<div class="text-left">
						<h3 class="font-semibold text-gray-900">City Map</h3>
						<p class="text-sm text-gray-600">View all issues</p>
					</div>
					<ArrowRight
						size={20}
						class="ml-auto text-gray-400 transition-transform group-hover:translate-x-1"
					/>
				</button>

				<button
					on:click={() => goto('/citizen/services')}
					class="group flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
				>
					<div class="rounded-lg bg-orange-100 p-3 text-orange-600">
						<Building size={24} />
					</div>
					<div class="text-left">
						<h3 class="font-semibold text-gray-900">Services</h3>
						<p class="text-sm text-gray-600">City services</p>
					</div>
					<ArrowRight
						size={20}
						class="ml-auto text-gray-400 transition-transform group-hover:translate-x-1"
					/>
				</button>
			</div>

			<!-- Stats Overview -->
			<div class="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
				<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-sm font-medium text-gray-600">Total Issues</p>
							<p class="text-3xl font-bold text-gray-900">{stats.total}</p>
						</div>
						<div class="rounded-lg bg-blue-100 p-3 text-blue-600">
							<FileText size={24} />
						</div>
					</div>
				</div>

				<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-sm font-medium text-gray-600">Pending</p>
							<p class="text-3xl font-bold text-yellow-600">{stats.pending}</p>
						</div>
						<div class="rounded-lg bg-yellow-100 p-3 text-yellow-600">
							<Clock size={24} />
						</div>
					</div>
				</div>

				<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-sm font-medium text-gray-600">In Progress</p>
							<p class="text-3xl font-bold text-purple-600">{stats.inProgress}</p>
						</div>
						<div class="rounded-lg bg-purple-100 p-3 text-purple-600">
							<TrendingUp size={24} />
						</div>
					</div>
				</div>

				<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-sm font-medium text-gray-600">Resolved</p>
							<p class="text-3xl font-bold text-green-600">{stats.resolved}</p>
						</div>
						<div class="rounded-lg bg-green-100 p-3 text-green-600">
							<CheckCircle2 size={24} />
						</div>
					</div>
				</div>
			</div>

			<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
				<!-- Recent Issues -->
				<div class="lg:col-span-2">
					<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
						<div class="mb-6 flex items-center justify-between">
							<h2 class="text-lg font-semibold text-gray-900">Recent Issues</h2>
							<button
								on:click={() => goto('/citizen/my-issues')}
								class="text-sm font-medium text-blue-600 hover:text-blue-700"
							>
								View All →
							</button>
						</div>

						{#if recentIssues.length > 0}
							<div class="space-y-4">
								{#each recentIssues as issue}
									<div
										class="group cursor-pointer rounded-lg border border-gray-200 p-4 transition-all hover:border-blue-300 hover:shadow-sm"
										on:click={() => goto(`/dashboard/issues/${issue.id}`)}
										role="button"
										tabindex="0"
										on:keydown={(e) => e.key === 'Enter' && goto(`/dashboard/issues/${issue.id}`)}
									>
										<div class="flex items-start justify-between">
											<div class="flex-1">
												<div class="mb-2 flex items-center gap-3">
													<span class="text-xl">{categoryIcons[issue.category]}</span>
													<h3 class="font-medium text-gray-900 group-hover:text-blue-600">
														{issue.title}
													</h3>
												</div>
												<p class="mb-3 line-clamp-2 text-sm text-gray-600">
													{issue.description}
												</p>
												<div class="flex items-center gap-4 text-xs text-gray-500">
													<span class="flex items-center gap-1">
														<Calendar size={12} />
														{formatDate(issue.created_at)}
													</span>
													<span class="flex items-center gap-1">
														<Building size={12} />
														{issue.department}
													</span>
													{#if issue.assignee}
														<span class="flex items-center gap-1">
															<span>Assigned to {issue.assignee.full_name}</span>
														</span>
													{/if}
												</div>
											</div>
											<div class="ml-4">
												<span
													class="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium {getStatusStyle(
														issue.status
													)}"
												>
													<svelte:component this={getStatusIcon(issue.status)} size={12} />
													{getStatusLabel(issue.status)}
												</span>
											</div>
										</div>
									</div>
								{/each}
							</div>
						{:else}
							<div class="py-12 text-center">
								<FileText class="mx-auto h-12 w-12 text-gray-400" />
								<h3 class="mt-4 text-sm font-medium text-gray-900">No issues yet</h3>
								<p class="mt-2 text-sm text-gray-500">
									Start by reporting your first issue to help improve the city.
								</p>
								<button
									on:click={() => goto('/citizen/report')}
									class="mt-4 inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
								>
									<Plus size={16} />
									Report First Issue
								</button>
							</div>
						{/if}
					</div>
				</div>

				<!-- Quick Links & Tips -->
				<div class="space-y-6">
					<!-- Quick Links -->
					<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
						<h3 class="mb-4 text-lg font-semibold text-gray-900">Quick Links</h3>
						<div class="space-y-3 text-gray-900">
							<a
								href="/citizen/report"
								class="flex items-center gap-3 rounded-lg p-3 text-sm transition-colors hover:bg-gray-50"
							>
								<Plus size={16} class="text-blue-600" />
								Report New Issue
							</a>
							<a
								href="/citizen/my-issues"
								class="flex items-center gap-3 rounded-lg p-3 text-sm transition-colors hover:bg-gray-50"
							>
								<FileText size={16} class="text-green-600" />
								Track My Issues
							</a>
							<a
								href="/citizen/map"
								class="flex items-center gap-3 rounded-lg p-3 text-sm transition-colors hover:bg-gray-50"
							>
								<MapPin size={16} class="text-purple-600" />
								Explore City Map
							</a>
							<a
								href="/dashboard/profile"
								class="flex items-center gap-3 rounded-lg p-3 text-sm transition-colors hover:bg-gray-50"
							>
								<Building size={16} class="text-orange-600" />
								Update Profile
							</a>
						</div>
					</div>
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	.line-clamp-2 {
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
	}
</style>
