<script lang="ts">
	import Map from '$lib/components/Map.svelte';
	import { supabase } from '$lib/supabase/client';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { Filter, MapPin, Layers } from 'lucide-svelte';

	let issues: any[] = [];
	let filteredIssues: any[] = [];
	let loading = true;
	let selectedStatus = '';
	let selectedCategory = '';
	let selectedDepartment = '';

	const categories = [
		{ value: '', label: 'All Categories' },
		{ value: 'pothole', label: 'Pothole' },
		{ value: 'streetlight', label: 'Street Light' },
		{ value: 'sanitation', label: 'Sanitation' },
		{ value: 'traffic', label: 'Traffic' },
		{ value: 'other', label: 'Other' }
	];

	const statuses = [
		{ value: '', label: 'All Status' },
		{ value: 'pending', label: 'Pending' },
		{ value: 'assigned', label: 'Assigned' },
		{ value: 'in_progress', label: 'In Progress' },
		{ value: 'resolved', label: 'Resolved' }
	];

	const departments = ['', 'Transport', 'Electricity', 'Sanitation', 'General'];

	onMount(async () => {
		await loadIssues();
	});

	async function loadIssues() {
		loading = true;

		const { data, error } = await supabase
			.from('issues')
			.select('*')
			.order('created_at', { ascending: false });

		if (error) {
			console.error('Error loading issues:', error);
		} else {
			issues = data || [];
			filterIssues();
		}

		loading = false;
	}

	function filterIssues() {
		filteredIssues = issues.filter((issue) => {
			if (selectedStatus && issue.status !== selectedStatus) return false;
			if (selectedCategory && issue.category !== selectedCategory) return false;
			if (selectedDepartment && issue.department !== selectedDepartment) return false;
			return true;
		});
	}

	function handleMarkerClick(event: CustomEvent) {
		const issue = event.detail;
		goto(`/dashboard/issues/${issue.id}`);
	}

	// React to filter changes
	$: selectedStatus, selectedCategory, selectedDepartment, filterIssues();

	$: mapMarkers = filteredIssues.map((issue) => ({
		id: issue.id,
		lat: issue.latitude,
		lng: issue.longitude,
		title: issue.title,
		status: issue.status,
		category: issue.category
	}));

	const statusColors = {
		pending: 'bg-yellow-100 text-yellow-800',
		assigned: 'bg-blue-100 text-blue-800',
		in_progress: 'bg-purple-100 text-purple-800',
		resolved: 'bg-green-100 text-green-800'
	};
</script>

<div class="min-h-screen bg-gray-50">
	<div class="flex h-screen">
		<!-- Sidebar -->
		<div class="w-80 overflow-y-auto bg-white shadow-md">
			<div class="p-4">
				<h1 class="text-2xl font-bold text-gray-900">Issues Map</h1>
				<p class="mt-1 text-sm text-gray-600">
					Showing {filteredIssues.length} of {issues.length} issues
				</p>
			</div>

			<!-- Filters -->
			<div class="border-t p-4">
				<h2 class="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
					<Filter size={16} />
					Filters
				</h2>

				<div class="space-y-3">
					<div>
						<label class="mb-1 block text-xs font-medium text-gray-700">Status</label>
						<select
							bind:value={selectedStatus}
							class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
						>
							{#each statuses as status}
								<option value={status.value}>{status.label}</option>
							{/each}
						</select>
					</div>

					<div>
						<label class="mb-1 block text-xs font-medium text-gray-700">Category</label>
						<select
							bind:value={selectedCategory}
							class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
						>
							{#each categories as category}
								<option value={category.value}>{category.label}</option>
							{/each}
						</select>
					</div>

					<div>
						<label class="mb-1 block text-xs font-medium text-gray-700">Department</label>
						<select
							bind:value={selectedDepartment}
							class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
						>
							<option value="">All Departments</option>
							{#each departments.slice(1) as dept}
								<option value={dept}>{dept}</option>
							{/each}
						</select>
					</div>

					{#if selectedStatus || selectedCategory || selectedDepartment}
						<button
							on:click={() => {
								selectedStatus = '';
								selectedCategory = '';
								selectedDepartment = '';
							}}
							class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-700 hover:bg-gray-200"
						>
							Clear all filters
						</button>
					{/if}
				</div>
			</div>

			<!-- Legend -->
			<div class="border-t p-4">
				<h2 class="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
					<Layers size={16} />
					Status Legend
				</h2>
				<div class="space-y-2">
					{#each statuses.slice(1) as status}
						<div class="flex items-center gap-2">
							<div class="h-3 w-3 rounded-full {statusColors[status.value]}"></div>
							<span class="text-sm text-gray-600">{status.label}</span>
						</div>
					{/each}
				</div>
			</div>

			<!-- Issues List -->
			<div class="border-t p-4">
				<h2 class="mb-3 text-sm font-semibold text-gray-700">Recent Issues</h2>
				<div class="max-h-96 space-y-2 overflow-y-auto">
					{#each filteredIssues.slice(0, 10) as issue}
						<button
							on:click={() => goto(`/dashboard/issues/${issue.id}`)}
							class="w-full rounded-md border p-3 text-left transition-colors hover:bg-gray-50"
						>
							<div class="flex items-start gap-2">
								<span class="text-lg"
									>{issue.category === 'pothole'
										? '🕳️'
										: issue.category === 'streetlight'
											? '💡'
											: issue.category === 'sanitation'
												? '🗑️'
												: issue.category === 'traffic'
													? '🚦'
													: '📌'}</span
								>
								<div class="flex-1">
									<h3 class="line-clamp-1 text-sm font-medium text-gray-900">{issue.title}</h3>
									<p class="text-xs text-gray-600">{issue.department}</p>
									<span
										class="mt-1 inline-block rounded-full px-2 py-0.5 text-xs {statusColors[
											issue.status
										]}"
									>
										{issue.status}
									</span>
								</div>
							</div>
						</button>
					{/each}
				</div>
			</div>
		</div>

		<!-- Map -->
		<div class="relative flex-1">
			{#if loading}
				<div class="absolute inset-0 flex items-center justify-center bg-gray-100">
					<div class="text-center">
						<div class="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
						<p class="mt-2 text-sm text-gray-600">Loading map...</p>
					</div>
				</div>
			{:else}
				<Map
					latitude={31.5204}
					longitude={74.3587}
					zoom={12}
					height="100%"
					markers={mapMarkers}
					on:markerClick={handleMarkerClick}
				/>
			{/if}
		</div>
	</div>
</div>
