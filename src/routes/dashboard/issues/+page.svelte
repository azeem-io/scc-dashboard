<script lang="ts">
	import IssueList from '$lib/components/IssueList.svelte';
	import { supabase } from '$lib/supabase/client';
	import { onMount } from 'svelte';
	import { Filter, Plus } from 'lucide-svelte';
	import { goto } from '$app/navigation';

	let selectedStatus = '';
	let selectedDepartment = '';
	let stats = {
		total: 0,
		pending: 0,
		assigned: 0,
		in_progress: 0,
		resolved: 0
	};

	const departments = ['Transport', 'Electricity', 'Sanitation', 'General'];

	async function loadStats() {
		const { data, error } = await supabase.from('issues').select('status', { count: 'exact' });

		if (data) {
			stats.total = data.length;
			stats.pending = data.filter((i) => i.status === 'pending').length;
			stats.assigned = data.filter((i) => i.status === 'assigned').length;
			stats.in_progress = data.filter((i) => i.status === 'in_progress').length;
			stats.resolved = data.filter((i) => i.status === 'resolved').length;
		}
	}

	onMount(() => {
		loadStats();
	});
</script>

<div class="min-h-screen bg-gray-50 py-8">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<!-- Header -->
		<div class="mb-8 flex items-center justify-between">
			<div>
				<h1 class="text-3xl font-bold text-gray-900">Issues Dashboard</h1>
				<p class="mt-2 text-gray-600">Manage and track all reported issues</p>
			</div>
			<button
				on:click={() => {
					goto(`/citizen/report`);
				}}
				class="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
			>
				<Plus size={20} />
				Report New Issue
			</button>
		</div>

		<!-- Stats Cards -->
		<div class="mb-8 grid grid-cols-1 gap-4 md:grid-cols-5">
			<div class="rounded-lg bg-white p-6 shadow">
				<div class="text-3xl font-bold text-gray-900">{stats.total}</div>
				<div class="mt-1 text-sm text-gray-600">Total Issues</div>
			</div>

			<div class="rounded-lg border-l-4 border-yellow-400 bg-white p-6 shadow">
				<div class="text-3xl font-bold text-yellow-600">{stats.pending}</div>
				<div class="mt-1 text-sm text-gray-600">Pending</div>
			</div>

			<div class="rounded-lg border-l-4 border-blue-400 bg-white p-6 shadow">
				<div class="text-3xl font-bold text-blue-600">{stats.assigned}</div>
				<div class="mt-1 text-sm text-gray-600">Assigned</div>
			</div>

			<div class="rounded-lg border-l-4 border-purple-400 bg-white p-6 shadow">
				<div class="text-3xl font-bold text-purple-600">{stats.in_progress}</div>
				<div class="mt-1 text-sm text-gray-600">In Progress</div>
			</div>

			<div class="rounded-lg border-l-4 border-green-400 bg-white p-6 shadow">
				<div class="text-3xl font-bold text-green-600">{stats.resolved}</div>
				<div class="mt-1 text-sm text-gray-600">Resolved</div>
			</div>
		</div>

		<!-- Filters -->
		<div class="mb-6 rounded-lg bg-white p-4 shadow">
			<div class="flex flex-wrap items-center gap-4">
				<div class="flex items-center gap-2">
					<Filter size={20} class="text-gray-500" />
					<span class="text-sm font-medium text-gray-700">Filters:</span>
				</div>

				<select
					bind:value={selectedStatus}
					class="rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
				>
					<option value="">All Status</option>
					<option value="pending">Pending</option>
					<option value="assigned">Assigned</option>
					<option value="in_progress">In Progress</option>
					<option value="resolved">Resolved</option>
				</select>

				<select
					bind:value={selectedDepartment}
					class="rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
				>
					<option value="">All Departments</option>
					{#each departments as dept}
						<option value={dept}>{dept}</option>
					{/each}
				</select>

				{#if selectedStatus || selectedDepartment}
					<button
						on:click={() => {
							selectedStatus = '';
							selectedDepartment = '';
						}}
						class="text-sm text-blue-600 hover:text-blue-700"
					>
						Clear filters
					</button>
				{/if}
			</div>
		</div>

		<IssueList
			filterByStatus={selectedStatus || null}
			filterByDepartment={selectedDepartment || null}
			limit={20}
			IssueLink="/dashboard/issues"
		/>
	</div>
</div>
