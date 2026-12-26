<script lang="ts">
	import { supabase } from '$lib/supabase/client';
	import { onMount } from 'svelte';
	import {
		AlertCircle,
		CheckCircle2,
		Clock,
		MapPin,
		TrendingUp,
		Activity,
		Users,
		Building
	} from 'lucide-svelte';
	import type { PageData } from './$types';

	export let data: PageData;

	let stats = {
		total: 0,
		pending: 0,
		assigned: 0,
		in_progress: 0,
		resolved: 0,
		today: 0,
		thisWeek: 0,
		resolutionRate: 0
	};

	let departmentStats: any[] = [];
	let categoryStats: any[] = [];
	let recentIssues: any[] = [];
	let loading = true;

	const categoryIcons = {
		pothole: '🕳️',
		streetlight: '💡',
		sanitation: '🗑️',
		traffic: '🚦',
		other: '📌'
	};

	onMount(async () => {
		await Promise.all([
			loadStats(),
			loadDepartmentStats(),
			loadCategoryStats(),
			loadRecentIssues()
		]);
		loading = false;
	});

	async function loadStats() {
		const { data: issues, error } = await supabase.from('issues').select('*');

		if (issues) {
			stats.total = issues.length;
			stats.pending = issues.filter((i) => i.status === 'pending').length;
			stats.assigned = issues.filter((i) => i.status === 'assigned').length;
			stats.in_progress = issues.filter((i) => i.status === 'in_progress').length;
			stats.resolved = issues.filter((i) => i.status === 'resolved').length;

			// Calculate today's issues
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			stats.today = issues.filter((i) => new Date(i.created_at) >= today).length;

			// Calculate this week's issues
			const weekAgo = new Date();
			weekAgo.setDate(weekAgo.getDate() - 7);
			stats.thisWeek = issues.filter((i) => new Date(i.created_at) >= weekAgo).length;

			// Calculate resolution rate
			stats.resolutionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
		}
	}

	async function loadDepartmentStats() {
		const { data, error } = await supabase.from('issues').select('department, status');

		if (data) {
			const deptMap = new Map();

			data.forEach((issue) => {
				if (!deptMap.has(issue.department)) {
					deptMap.set(issue.department, {
						name: issue.department,
						total: 0,
						resolved: 0
					});
				}

				const dept = deptMap.get(issue.department);
				dept.total++;
				if (issue.status === 'resolved') dept.resolved++;
			});

			departmentStats = Array.from(deptMap.values())
				.map((dept) => ({
					...dept,
					percentage: dept.total > 0 ? Math.round((dept.resolved / dept.total) * 100) : 0
				}))
				.sort((a, b) => b.total - a.total);
		}
	}

	async function loadCategoryStats() {
		const { data, error } = await supabase.from('issues').select('category');

		if (data) {
			const catMap = new Map();

			data.forEach((issue) => {
				catMap.set(issue.category, (catMap.get(issue.category) || 0) + 1);
			});

			categoryStats = Array.from(catMap.entries())
				.map(([category, count]) => ({ category, count }))
				.sort((a, b) => b.count - a.count);
		}
	}

	async function loadRecentIssues() {
		const { data, error } = await supabase
			.from('issues')
			.select(
				`
		  *,
		  reporter:profiles!reporter_id(full_name)
		`
			)
			.order('created_at', { ascending: false })
			.limit(5);

		if (data) {
			recentIssues = data;
		}
	}

	function getStatusColor(status: string) {
		const colors = {
			pending: 'text-yellow-600',
			assigned: 'text-blue-600',
			in_progress: 'text-purple-600',
			resolved: 'text-green-600'
		};
		return colors[status] || 'text-gray-600';
	}
</script>

<div class="min-h-screen bg-gray-50 py-8">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<!-- Header -->
		<div class="mb-8">
			<h1 class="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
			<p class="mt-2 text-gray-600">
				Welcome back, {data.profile?.full_name || 'User'}! Here's what's happening in your city.
			</p>
		</div>

		{#if loading}
			<div class="flex justify-center py-12">
				<div class="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
			</div>
		{:else}
			<!-- Stats Grid -->
			<div class="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
				<!-- Total Issues -->
				<div class="rounded-lg bg-white p-6 shadow">
					<div class="flex items-center">
						<div class="flex-shrink-0 rounded-md bg-blue-100 p-3">
							<Activity class="h-6 w-6 text-blue-600" />
						</div>
						<div class="ml-4">
							<p class="text-sm font-medium text-gray-600">Total Issues</p>
							<p class="text-2xl font-bold text-gray-900">{stats.total}</p>
						</div>
					</div>
					<div class="mt-4">
						<div class="flex items-center text-sm">
							<TrendingUp class="mr-1 h-4 w-4 text-green-500" />
							<span class="text-green-600">{stats.today} today</span>
							<span class="ml-2 text-gray-400">• {stats.thisWeek} this week</span>
						</div>
					</div>
				</div>

				<!-- Pending Issues -->
				<div class="rounded-lg bg-white p-6 shadow">
					<div class="flex items-center">
						<div class="flex-shrink-0 rounded-md bg-yellow-100 p-3">
							<AlertCircle class="h-6 w-6 text-yellow-600" />
						</div>
						<div class="ml-4">
							<p class="text-sm font-medium text-gray-600">Pending</p>
							<p class="text-2xl font-bold text-gray-900">{stats.pending}</p>
						</div>
					</div>
					<div class="mt-4">
						<div class="h-2 w-full rounded-full bg-gray-200">
							<div
								class="h-2 rounded-full bg-yellow-600"
								style="width: {stats.total > 0 ? (stats.pending / stats.total) * 100 : 0}%"
							></div>
						</div>
					</div>
				</div>

				<!-- In Progress -->
				<div class="rounded-lg bg-white p-6 shadow">
					<div class="flex items-center">
						<div class="flex-shrink-0 rounded-md bg-purple-100 p-3">
							<Clock class="h-6 w-6 text-purple-600" />
						</div>
						<div class="ml-4">
							<p class="text-sm font-medium text-gray-600">In Progress</p>
							<p class="text-2xl font-bold text-gray-900">{stats.assigned + stats.in_progress}</p>
						</div>
					</div>
					<div class="mt-4">
						<div class="flex items-center text-sm text-gray-600">
							<span>{stats.assigned} assigned</span>
							<span class="mx-2">•</span>
							<span>{stats.in_progress} active</span>
						</div>
					</div>
				</div>

				<!-- Resolution Rate -->
				<div class="rounded-lg bg-white p-6 shadow">
					<div class="flex items-center">
						<div class="flex-shrink-0 rounded-md bg-green-100 p-3">
							<CheckCircle2 class="h-6 w-6 text-green-600" />
						</div>
						<div class="ml-4">
							<p class="text-sm font-medium text-gray-600">Resolution Rate</p>
							<p class="text-2xl font-bold text-gray-900">{stats.resolutionRate}%</p>
						</div>
					</div>
					<div class="mt-4">
						<div class="text-sm text-gray-600">
							{stats.resolved} resolved issues
						</div>
					</div>
				</div>
			</div>

			<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
				<!-- Department Performance -->
				<div class="rounded-lg bg-white shadow lg:col-span-2">
					<div class="p-6">
						<h2 class="flex items-center gap-2 text-lg font-semibold text-gray-900">
							<Building size={20} />
							Department Performance
						</h2>
						<div class="mt-4 space-y-4">
							{#each departmentStats as dept}
								<div>
									<div class="flex items-center justify-between text-sm">
										<span class="font-medium text-gray-700">{dept.name}</span>
										<span class="text-gray-600">
											{dept.resolved}/{dept.total} resolved ({dept.percentage}%)
										</span>
									</div>
									<div class="mt-2 h-2 w-full rounded-full bg-gray-200">
										<div
											class="h-2 rounded-full bg-blue-600 transition-all duration-300"
											style="width: {dept.percentage}%"
										></div>
									</div>
								</div>
							{/each}
						</div>
					</div>
				</div>

				<!-- Category Distribution -->
				<div class="rounded-lg bg-white shadow">
					<div class="p-6">
						<h2 class="flex items-center gap-2 text-lg font-semibold text-gray-900">
							<MapPin size={20} />
							Issue Categories
						</h2>
						<div class="mt-4 space-y-3">
							{#each categoryStats as cat}
								<div class="flex items-center justify-between">
									<div class="flex items-center gap-2">
										<span class="text-xl">{categoryIcons[cat.category]}</span>
										<span class="text-sm font-medium capitalize text-gray-700">
											{cat.category.replace('_', ' ')}
										</span>
									</div>
									<span class="text-2xl font-bold text-gray-900">{cat.count}</span>
								</div>
							{/each}
						</div>
					</div>
				</div>
			</div>

			<!-- Recent Issues -->
			<div class="mt-8 rounded-lg bg-white shadow">
				<div class="p-6">
					<div class="mb-4 flex items-center justify-between">
						<h2 class="text-lg font-semibold text-gray-900">Recent Issues</h2>
						<a href="/dashboard/issues" class="text-sm text-blue-600 hover:text-blue-700">
							View all →
						</a>
					</div>
					<div class="space-y-4">
						{#each recentIssues as issue}
							<div
								class="flex items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-gray-50"
							>
								<span class="text-2xl">{categoryIcons[issue.category]}</span>
								<div class="flex-1">
									<h3 class="font-medium text-gray-900">{issue.title}</h3>
									<div class="mt-1 flex items-center gap-4 text-sm text-gray-600">
										<span>by {issue.reporter?.full_name || 'Anonymous'}</span>
										<span>•</span>
										<span>{new Date(issue.created_at).toLocaleDateString()}</span>
										<span>•</span>
										<span class="{getStatusColor(issue.status)} font-medium">
											{issue.status.replace('_', ' ')}
										</span>
									</div>
								</div>
								<a
									href="/dashboard/issues/{issue.id}"
									class="text-sm text-blue-600 hover:text-blue-700"
								>
									View →
								</a>
							</div>
						{/each}
					</div>
				</div>
			</div>
		{/if}
	</div>
</div>
