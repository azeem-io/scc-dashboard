<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { Calendar, MapPin, User, AlertCircle } from 'lucide-svelte';
	import { supabase } from '$lib/supabase/client';
	import { goto } from '$app/navigation';

	export let filterByUser: string | null = null;
	export let filterByStatus: string | null = null;
	export let filterByDepartment: string | null = null;
	export let limit: number = 10;
	export let IssueLink: string = '/citizen/my-issues';

	let issues: any[] = [];
	let loading = true;
	let error: string | null = null;

	const statusColors = {
		pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
		assigned: 'bg-blue-100 text-blue-800 border-blue-300',
		in_progress: 'bg-purple-100 text-purple-800 border-purple-300',
		resolved: 'bg-green-100 text-green-800 border-green-300'
	};

	const categoryIcons = {
		pothole: '🕳️',
		streetlight: '💡',
		sanitation: '🗑️',
		traffic: '🚦',
		other: '📌'
	};

	async function loadIssues() {
		loading = true;
		error = null;

		console.log('Loading issues with filters:', {
			filterByUser,
			filterByStatus,
			filterByDepartment,
			limit
		});

		try {
			// Build the URL with query parameters
			const url = new URL('/api/issues/get-issues', window.location.origin);

			if (filterByUser) url.searchParams.set('user', filterByUser);
			if (filterByStatus) url.searchParams.set('status', filterByStatus);
			if (filterByDepartment) url.searchParams.set('department', filterByDepartment);
			url.searchParams.set('limit', limit.toString());

			console.log('Fetching issues from:', url.toString());
			// Fetch data from the API endpoint
			const response = await fetch(url.toString());
			const data = await response.json();

			console.log('Issues data:', data);

			if (!response.ok) {
				throw new Error(data.error || 'Failed to load issues');
			}

			issues = data.issues;
		} catch (err) {
			console.error('Error loading issues:', err);
			error = err.message;
			issues = [];
		} finally {
			loading = false;
		}
	}

	let subscription: any;

	onMount(() => {
		console.log('Component mounted, loading issues...');

		loadIssues();

		subscription = supabase
			.channel('issues-changes')
			.on('postgres_changes', { event: '*', schema: 'public', table: 'issues' }, () => {
				loadIssues();
			})
			.subscribe();
	});

	onDestroy(() => {
		if (subscription) {
			subscription.unsubscribe();
		}
	});

	function navigateToIssue(issueId: string) {
		goto(`/dashboard/issues/${issueId}`);
	}

	function formatDate(dateString: string) {
		return new Date(dateString).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

<div class="space-y-4">
	{#if loading}
		<div class="py-8 text-center">
			<div class="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
			<p class="mt-4 text-gray-600">Loading issues...</p>
		</div>
	{:else if issues.length === 0}
		<div class="rounded-lg bg-gray-50 py-12 text-center">
			<AlertCircle class="mx-auto h-12 w-12 text-gray-400" />
			<p class="mt-4 text-gray-600">No issues found</p>
		</div>
	{:else}
		<div class="grid gap-4">
			{#each issues as issue}
				<div
					class="rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
				>
					<div class="p-6">
						<!-- Header -->
						<div class="mb-4 flex items-start justify-between">
							<div class="flex-1">
								<div class="mb-2 flex items-center gap-3">
									<span class="text-2xl">{categoryIcons[issue.category]}</span>
									<h3 class="text-lg font-semibold text-gray-900">{issue.title}</h3>
								</div>
								<p class="text-gray-600">{issue.description}</p>
							</div>
							<span
								class="rounded-full border px-3 py-1 text-xs font-medium {statusColors[
									issue.status
								]}"
							>
								{issue.status.replace('_', ' ').toUpperCase()}
							</span>
						</div>

						<!-- Metadata -->
						<div class="flex flex-wrap gap-4 text-sm text-gray-500">
							<div class="flex items-center gap-1">
								<User size={16} />
								<span>{issue.reporter?.full_name || 'Anonymous'}</span>
							</div>

							<div class="flex items-center gap-1">
								<Calendar size={16} />
								<span>{formatDate(issue.created_at)}</span>
							</div>

							<div class="flex items-center gap-1">
								<MapPin size={16} />
								<span>{issue.department}</span>
							</div>

							{#if issue.assignee}
								<div class="flex items-center gap-1">
									<span class="text-blue-600">Assigned to: {issue.assignee.full_name}</span>
								</div>
							{/if}
						</div>

						<div class="mt-4 flex gap-2">
							<a
								href="{IssueLink}/{issue.id}"
								data-sveltekit-preload-data="hover"
								class="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 hover:underline"
							>
								View Details →
							</a>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
