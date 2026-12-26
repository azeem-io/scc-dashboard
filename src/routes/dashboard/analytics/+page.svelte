<script lang="ts">
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabase/client';
	import {
		TrendingUp,
		BarChart3,
		Clock,
		CheckCircle2,
		Download,
		Filter,
		CalendarRange
	} from 'lucide-svelte';
	import LineChart from '$lib/components/charts/LineChart.svelte';
	import DoughnutChart from '$lib/components/charts/DoughnutChart.svelte';
	import BarChart from '$lib/components/charts/BarChart.svelte';
	import type { PageData } from './$types';

	export let data: PageData;

	interface IssueOverTime {
		date: Date;
		count: number;
	}

	interface StatusDistribution {
		status: string;
		count: number;
	}

	interface CategoryBreakdown {
		category: string;
		count: number;
	}

	interface DepartmentPerformance {
		department: string;
		total: number;
		resolved: number;
		resolutionRate: string;
	}

	interface Analytics {
		totalIssues: number;
		pendingIssues: number;
		resolvedIssues: number;
		avgResolutionTime: number;
		issuesOverTime: IssueOverTime[];
		statusDistribution: StatusDistribution[];
		categoryBreakdown: CategoryBreakdown[];
		departmentPerformance: DepartmentPerformance[];
	}

	let loading = true;
	let timeRange = '30';

	// Analytics data
	let analytics: Analytics = {
		totalIssues: 0,
		pendingIssues: 0,
		resolvedIssues: 0,
		avgResolutionTime: 0,
		issuesOverTime: [],
		statusDistribution: [],
		categoryBreakdown: [],
		departmentPerformance: []
	};

	$: userRole = data.profile?.role;
	$: isAdmin = userRole === 'admin';
	$: isOfficial = userRole === 'official';
	$: canViewAnalytics = isAdmin || isOfficial;

	// Chart data transformations with proper typing
	$: issuesOverTimeData = analytics.issuesOverTime.map((item) => ({
		date: item.date,
		count: item.count
	}));

	$: statusDistributionData = analytics.statusDistribution.map((item) => ({
		label: item.status.charAt(0).toUpperCase() + item.status.slice(1).replace('_', ' '),
		value: item.count
	}));

	$: categoryBreakdownData = analytics.categoryBreakdown.map((item) => ({
		label: item.category.charAt(0).toUpperCase() + item.category.slice(1),
		value: item.count
	}));

	$: departmentChartData = analytics.departmentPerformance.map((item) => ({
		label: item.department,
		value: item.total
	}));

	$: departmentDatasets = [
		{
			label: 'Total Issues',
			data: analytics.departmentPerformance.map((item) => item.total),
			backgroundColor: 'rgba(156, 163, 175, 0.8)',
			borderColor: 'rgb(156, 163, 175)'
		},
		{
			label: 'Resolved Issues',
			data: analytics.departmentPerformance.map((item) => item.resolved),
			backgroundColor: 'rgba(16, 185, 129, 0.8)',
			borderColor: 'rgb(16, 185, 129)'
		}
	];

	const statusColors: Record<string, string> = {
		pending: '#f59e0b',
		assigned: '#3b82f6',
		in_progress: '#8b5cf6',
		resolved: '#10b981'
	};

	onMount(() => {
		if (canViewAnalytics) {
			loadAnalytics();
		}
	});

	async function loadAnalytics(): Promise<void> {
		loading = true;
		try {
			await Promise.all([
				loadOverviewStats(),
				loadIssuesOverTime(),
				loadStatusDistribution(),
				loadCategoryBreakdown(),
				loadDepartmentPerformance()
			]);
		} catch (error) {
			console.error('Error loading analytics:', error);
		} finally {
			loading = false;
		}
	}

	async function loadOverviewStats(): Promise<void> {
		const { data: issues, error } = await supabase
			.from('issues')
			.select('*')
			.gte(
				'created_at',
				new Date(Date.now() - parseInt(timeRange) * 24 * 60 * 60 * 1000).toISOString()
			);

		if (error) throw error;

		analytics.totalIssues = issues?.length || 0;
		analytics.pendingIssues = issues?.filter((i) => i.status === 'pending').length || 0;
		analytics.resolvedIssues = issues?.filter((i) => i.status === 'resolved').length || 0;

		// Calculate average resolution time (without resolved_at for now)
		analytics.avgResolutionTime = 3; // Default placeholder
	}

	async function loadIssuesOverTime(): Promise<void> {
		const { data: issues, error } = await supabase
			.from('issues')
			.select('created_at')
			.gte(
				'created_at',
				new Date(Date.now() - parseInt(timeRange) * 24 * 60 * 60 * 1000).toISOString()
			)
			.order('created_at');

		if (error) throw error;

		// Group issues by date
		const issuesByDate: Record<string, number> = {};
		issues?.forEach((issue) => {
			const date = new Date(issue.created_at).toDateString();
			issuesByDate[date] = (issuesByDate[date] || 0) + 1;
		});

		analytics.issuesOverTime = Object.entries(issuesByDate).map(([date, count]) => ({
			date: new Date(date),
			count: count as number
		}));
	}

	async function loadStatusDistribution(): Promise<void> {
		const { data: issues, error } = await supabase
			.from('issues')
			.select('status')
			.gte(
				'created_at',
				new Date(Date.now() - parseInt(timeRange) * 24 * 60 * 60 * 1000).toISOString()
			);

		if (error) throw error;

		const statusCounts: Record<string, number> = {};
		issues?.forEach((issue) => {
			statusCounts[issue.status] = (statusCounts[issue.status] || 0) + 1;
		});

		analytics.statusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
			status,
			count: count as number
		}));
	}

	async function loadCategoryBreakdown(): Promise<void> {
		const { data: issues, error } = await supabase
			.from('issues')
			.select('category')
			.gte(
				'created_at',
				new Date(Date.now() - parseInt(timeRange) * 24 * 60 * 60 * 1000).toISOString()
			);

		if (error) throw error;

		const categoryCounts: Record<string, number> = {};
		issues?.forEach((issue) => {
			categoryCounts[issue.category] = (categoryCounts[issue.category] || 0) + 1;
		});

		analytics.categoryBreakdown = Object.entries(categoryCounts).map(([category, count]) => ({
			category,
			count: count as number
		}));
	}

	async function loadDepartmentPerformance(): Promise<void> {
		const { data: issues, error } = await supabase
			.from('issues')
			.select('department, status, created_at')
			.gte(
				'created_at',
				new Date(Date.now() - parseInt(timeRange) * 24 * 60 * 60 * 1000).toISOString()
			);

		if (error) throw error;

		interface DeptStats {
			total: number;
			resolved: number;
		}

		const deptPerformance: Record<string, DeptStats> = {};
		issues?.forEach((issue) => {
			const dept = issue.department || 'Other';
			if (!deptPerformance[dept]) {
				deptPerformance[dept] = { total: 0, resolved: 0 };
			}
			deptPerformance[dept].total++;
			if (issue.status === 'resolved') {
				deptPerformance[dept].resolved++;
			}
		});

		analytics.departmentPerformance = Object.entries(deptPerformance).map(
			([department, stats]) => ({
				department,
				...stats,
				resolutionRate: stats.total > 0 ? ((stats.resolved / stats.total) * 100).toFixed(1) : '0'
			})
		);
	}

	function handleTimeRangeChange(): void {
		loadAnalytics();
	}

	function exportData(): void {
		const csvData = analytics.issuesOverTime
			.map((item) => `${item.date.toISOString().split('T')[0]},${item.count}`)
			.join('\n');

		const blob = new Blob([`Date,Issues\n${csvData}`], { type: 'text/csv' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `analytics-${timeRange}days.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}
</script>

<svelte:head>
	<title>Analytics Dashboard - Smart City Platform</title>
</svelte:head>

{#if !canViewAnalytics}
	<div class="flex min-h-screen items-center justify-center bg-gray-50">
		<div class="text-center">
			<BarChart3 class="mx-auto h-12 w-12 text-gray-400" />
			<h1 class="mt-4 text-xl font-semibold text-gray-900">Access Restricted</h1>
			<p class="mt-2 text-gray-600">
				Analytics are only available to administrators and officials.
			</p>
		</div>
	</div>
{:else}
	<div class="min-h-screen bg-gray-50 py-8">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<!-- Header -->
			<div class="mb-8 flex items-center justify-between">
				<div>
					<h1 class="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
					<p class="mt-2 text-gray-600">Insights and trends from city issue reports</p>
				</div>

				<div class="flex items-center gap-4">
					<div class="flex items-center gap-2">
						<CalendarRange class="h-5 w-5 text-gray-400" />
						<select bind:value={timeRange} class="p-1.5 pr-6" on:change={handleTimeRangeChange}>
							<option value="7">Last 7 days</option>
							<option value="30">Last 30 days</option>
							<option value="90">Last 3 months</option>
							<option value="365">Last year</option>
						</select>
					</div>

					<button
						on:click={exportData}
						class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
					>
						<Download class="h-4 w-4" />
						Export Data
					</button>
				</div>
			</div>

			{#if loading}
				<div class="flex justify-center py-12">
					<div class="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
				</div>
			{:else}
				<!-- Stats Overview -->
				<div class="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
					<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
						<div class="flex items-center justify-between">
							<div>
								<p class="text-sm font-medium text-gray-600">Total Issues</p>
								<p class="text-3xl font-bold text-gray-900">{analytics.totalIssues}</p>
							</div>
							<div class="rounded-lg bg-blue-100 p-3 text-blue-600">
								<BarChart3 size={24} />
							</div>
						</div>
					</div>

					<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
						<div class="flex items-center justify-between">
							<div>
								<p class="text-sm font-medium text-gray-600">Pending Issues</p>
								<p class="text-3xl font-bold text-yellow-600">{analytics.pendingIssues}</p>
							</div>
							<div class="rounded-lg bg-yellow-100 p-3 text-yellow-600">
								<Clock size={24} />
							</div>
						</div>
					</div>

					<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
						<div class="flex items-center justify-between">
							<div>
								<p class="text-sm font-medium text-gray-600">Resolved Issues</p>
								<p class="text-3xl font-bold text-green-600">{analytics.resolvedIssues}</p>
							</div>
							<div class="rounded-lg bg-green-100 p-3 text-green-600">
								<CheckCircle2 size={24} />
							</div>
						</div>
					</div>

					<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
						<div class="flex items-center justify-between">
							<div>
								<p class="text-sm font-medium text-gray-600">Avg Resolution</p>
								<p class="text-3xl font-bold text-purple-600">{analytics.avgResolutionTime}d</p>
							</div>
							<div class="rounded-lg bg-purple-100 p-3 text-purple-600">
								<TrendingUp size={24} />
							</div>
						</div>
					</div>
				</div>

				<!-- Charts Grid -->
				<div class="grid grid-cols-1 gap-8 lg:grid-cols-2">
					<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
						<LineChart data={issuesOverTimeData} title="Issues Reported Over Time" />
					</div>

					<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
						<DoughnutChart
							data={statusDistributionData}
							title="Issue Status Distribution"
							colors={statusColors}
						/>
					</div>

					<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
						<BarChart data={categoryBreakdownData} title="Issues by Category" />
					</div>

					<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
						<BarChart
							data={departmentChartData}
							title="Department Performance"
							datasets={departmentDatasets}
						/>
					</div>
				</div>

				<!-- Department Performance Table -->
				<div class="mt-8 rounded-lg border border-gray-200 bg-white shadow-sm">
					<div class="border-b border-gray-200 px-6 py-4">
						<h3 class="text-lg font-semibold text-gray-900">Department Performance Details</h3>
					</div>
					<div class="overflow-x-auto">
						<table class="min-w-full divide-y divide-gray-200">
							<thead class="bg-gray-50">
								<tr>
									<th
										class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
									>
										Department
									</th>
									<th
										class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
									>
										Total Issues
									</th>
									<th
										class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
									>
										Resolved
									</th>
									<th
										class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
									>
										Resolution Rate
									</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-gray-200 bg-white">
								{#each analytics.departmentPerformance as dept}
									<tr>
										<td class="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
											{dept.department}
										</td>
										<td class="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
											{dept.total}
										</td>
										<td class="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
											{dept.resolved}
										</td>
										<td class="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
											<span
												class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium
                                                {parseFloat(dept.resolutionRate) >= 80
													? 'bg-green-100 text-green-800'
													: parseFloat(dept.resolutionRate) >= 60
														? 'bg-yellow-100 text-yellow-800'
														: 'bg-red-100 text-red-800'}"
											>
												{dept.resolutionRate}%
											</span>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>
			{/if}
		</div>
	</div>
{/if}
