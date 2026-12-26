<script lang="ts">
	import { page } from '$app/stores';
	import { supabase } from '$lib/supabase/client';
	import { onMount } from 'svelte';
	import Map from '$lib/components/Map.svelte';
	import { goto } from '$app/navigation';
	import {
		MapPin,
		Calendar,
		User,
		Building,
		ArrowLeft,
		Edit,
		Clock,
		CheckCircle2,
		AlertCircle,
		Camera
	} from 'lucide-svelte';
	import type { PageData } from './$types';

	export let data: PageData;

	let issue: any = null;
	let loading = true;
	let updating = false;
	let officials: any[] = [];

	$: console.log({ officials });

	$: issueId = $page.params.id;
	$: userRole = data.profile?.role;
	$: currentUserId = data.user?.id;
	$: isAdmin = userRole === 'admin';
	$: isOfficial = userRole === 'official';
	$: canManage = isAdmin || isOfficial;

	const statusOptions = [
		{
			value: 'pending',
			label: 'Pending',
			color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
			icon: AlertCircle
		},
		{
			value: 'assigned',
			label: 'Assigned',
			color: 'bg-blue-100 text-blue-800 border-blue-300',
			icon: User
		},
		{
			value: 'in_progress',
			label: 'In Progress',
			color: 'bg-purple-100 text-purple-800 border-purple-300',
			icon: Clock
		},
		{
			value: 'resolved',
			label: 'Resolved',
			color: 'bg-green-100 text-green-800 border-green-300',
			icon: CheckCircle2
		}
	];

	const categoryIcons = {
		pothole: '🕳️',
		streetlight: '💡',
		sanitation: '🗑️',
		traffic: '🚦',
		other: '📌'
	};

	onMount(async () => {
		await loadIssue();

		if (isAdmin) {
			await loadOfficials();
		}
	});

	async function loadIssue() {
		try {
			const { data: issueData, error } = await supabase
				.from('issues')
				.select(
					`
                    *,
                    reporter:profiles!reporter_id(id, full_name, email),
                    assignee:profiles!assigned_to(id, full_name, email, department),
                    attachments:issue_attachments(id, file_url, created_at)
                `
				)
				.eq('id', issueId)
				.single();

			if (error) {
				console.error('Error loading issue:', error);
				return;
			}

			issue = issueData;
		} catch (error) {
			console.error('Error:', error);
		} finally {
			loading = false;
		}
	}

	async function loadOfficials() {
		const { data, error } = await supabase
			.from('profiles')
			.select('*')
			.eq('role', 'official')
			.order('full_name');

		officials = data || [];
		console.log('officials: lists', data);

		if (error) {
			console.log('Error getting officials:', error.message);
		}
	}

	async function updateIssueStatus(newStatus: string) {
		if (!issue) return;

		updating = true;

		try {
			const { error } = await supabase
				.from('issues')
				.update({
					status: newStatus,
					updated_at: new Date().toISOString()
				})
				.eq('id', issueId);

			if (error) throw error;

			issue.status = newStatus;
			issue.updated_at = new Date().toISOString();
		} catch (error) {
			console.error('Error updating status:', error);
			alert('Error updating status');
		} finally {
			updating = false;
		}
	}

	async function assignIssue(officialId: string) {
		if (!issue) return;

		updating = true;

		try {
			const { error } = await supabase
				.from('issues')
				.update({
					assigned_to: officialId,
					status: officialId ? 'assigned' : 'pending',
					updated_at: new Date().toISOString()
				})
				.eq('id', issueId);

			if (error) throw error;

			// Reload to get updated assignee info
			await loadIssue();
		} catch (error) {
			console.error('Error assigning issue:', error);
			alert('Error assigning issue');
		} finally {
			updating = false;
		}
	}

	function getStatusConfig(status: string) {
		return statusOptions.find((opt) => opt.value === status) || statusOptions[0];
	}

	function formatDate(dateString: string) {
		return new Date(dateString).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

<svelte:head>
	<title>Issue Details - {issue?.title || 'Loading...'}</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 py-8">
	<div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
		<!-- Back Button -->
		<button
			on:click={() => goto('/dashboard/issues')}
			class="mb-6 flex items-center gap-2 text-gray-600 transition-colors hover:text-gray-900"
		>
			<ArrowLeft size={16} />
			Back to Issues
		</button>

		{#if loading}
			<div class="flex justify-center py-12">
				<div class="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
			</div>
		{:else if issue}
			{@const statusConfig = getStatusConfig(issue.status)}
			<div class="space-y-6">
				<!-- Header Card -->
				<div class="rounded-lg bg-white p-6 shadow-sm">
					<div class="mb-4 flex items-start justify-between">
						<div class="flex-1">
							<div class="mb-2 flex items-center gap-3">
								<span class="text-3xl">{categoryIcons[issue.category]}</span>
								<h1 class="text-2xl font-bold text-gray-900">{issue.title}</h1>
							</div>
							<div class="flex flex-wrap items-center gap-4 text-sm text-gray-600">
								<span class="flex items-center gap-1">
									<Calendar size={16} />
									Created {formatDate(issue.created_at)}
								</span>
								<span class="flex items-center gap-1">
									<Building size={16} />
									{issue.department}
								</span>
								<span class="flex items-center gap-1">
									<MapPin size={16} />
									{issue.category}
								</span>
								{#if issue.updated_at !== issue.created_at}
									<span class="flex items-center gap-1 text-blue-600">
										<Clock size={16} />
										Updated {formatDate(issue.updated_at)}
									</span>
								{/if}
							</div>
						</div>
						<div class="flex items-center gap-3">
							<div
								class="flex items-center gap-2 rounded-full border px-3 py-2 {statusConfig.color}"
							>
								<svelte:component this={statusConfig.icon} size={16} />
								<span class="text-sm font-medium">
									{statusConfig.label}
								</span>
							</div>
						</div>
					</div>
				</div>

				<!-- Description -->
				<div class="rounded-lg bg-white p-6 shadow-sm">
					<h2 class="mb-3 flex items-center gap-2 text-lg font-semibold">
						<Edit size={20} />
						Description
					</h2>
					<p class="leading-relaxed text-gray-700">{issue.description}</p>
				</div>

				<!-- Images -->
				{#if issue.attachments && issue.attachments.length > 0}
					<div class="rounded-lg bg-white p-6 shadow-sm">
						<h2 class="mb-4 flex items-center gap-2 text-lg font-semibold">
							<Camera size={20} />
							Attachments ({issue.attachments.length})
						</h2>
						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
							{#each issue.attachments as attachment}
								<div class="group relative overflow-hidden rounded-lg border">
									<img
										src={attachment.file_url}
										alt="Issue attachment"
										class="h-48 w-full object-cover transition-transform group-hover:scale-105"
									/>
									<div
										class="absolute inset-0 bg-black bg-opacity-0 transition-all group-hover:bg-opacity-20"
									>
										<button
											on:click={() => window.open(attachment.file_url, '_blank')}
											class="absolute inset-0 flex h-full w-full items-center justify-center opacity-0 transition-opacity group-hover:opacity-100"
										>
											<span class="rounded-md bg-white px-3 py-1 text-sm font-medium">
												View Full Size
											</span>
										</button>
									</div>
								</div>
							{/each}
						</div>
					</div>
				{/if}

				<!-- Reporter Info -->
				<div class="rounded-lg bg-white p-6 shadow-sm">
					<h2 class="mb-4 flex items-center gap-2 text-lg font-semibold">
						<User size={20} />
						Reported By
					</h2>
					<div class="flex items-center gap-4">
						<div class="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
							<User size={24} class="text-blue-600" />
						</div>
						<div>
							<p class="font-medium text-gray-900">
								{issue.reporter?.full_name || 'Anonymous User'}
							</p>
							<p class="text-sm text-gray-600">
								{issue.reporter?.email || 'No email provided'}
							</p>
						</div>
					</div>
				</div>

				<div class="rounded-lg bg-white p-6 shadow-sm">
					<h2 class="mb-4 flex items-center gap-2 text-lg font-semibold">
						<MapPin size={20} />
						Location
					</h2>
					<div class="space-y-3">
						<div class="grid grid-cols-2 gap-4 text-sm">
							<div>
								<span class="font-medium text-gray-700">Latitude:</span>
								<span class="ml-2 text-gray-600">{issue.latitude}</span>
							</div>
							<div>
								<span class="font-medium text-gray-700">Longitude:</span>
								<span class="ml-2 text-gray-600">{issue.longitude}</span>
							</div>
						</div>

						<!-- Interactive Map -->
						<div class="overflow-hidden rounded-lg border">
							<Map
								latitude={issue.latitude}
								longitude={issue.longitude}
								zoom={16}
								height="300px"
								singleMarker={true}
							/>
						</div>

						<button
							on:click={() =>
								window.open(
									`https://maps.google.com?q=${issue.latitude},${issue.longitude}`,
									'_blank'
								)}
							class="w-full rounded-md bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100"
						>
							View on Google Maps →
						</button>
					</div>
				</div>

				<!-- Management Section (Admin/Official only) -->
				{#if canManage}
					<div class="rounded-lg border-l-4 border-blue-500 bg-white p-6 shadow-sm">
						<h2 class="mb-4 flex items-center gap-2 text-lg font-semibold">
							<Building size={20} />
							Issue Management
						</h2>

						<div class="space-y-6">
							<!-- Current Assignment -->
							{#if issue.assignee}
								<div class="rounded-lg bg-blue-50 p-4">
									<p class="mb-2 text-sm font-medium text-blue-900">Currently Assigned To:</p>
									<div class="flex items-center gap-3">
										<div class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-200">
											<User size={16} class="text-blue-700" />
										</div>
										<div>
											<p class="font-medium text-blue-900">{issue.assignee.full_name}</p>
											<p class="text-xs text-blue-700">{issue.assignee.department} Department</p>
										</div>
									</div>
								</div>
							{/if}

							<!-- Status Update -->
							<div>
								<label class="mb-3 block text-sm font-medium text-gray-700">Update Status</label>
								<div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
									{#each statusOptions as status}
										<button
											disabled={updating}
											on:click={() => updateIssueStatus(status.value)}
											class="flex items-center gap-2 rounded-lg border-2 p-3 text-center text-sm transition-all
                                                {issue.status === status.value
												? 'border-blue-500 bg-blue-50'
												: 'border-gray-200 hover:border-gray-300'}"
										>
											<svelte:component this={status.icon} size={16} />
											<span class="font-medium">{status.label}</span>
										</button>
									{/each}
								</div>
							</div>

							<!-- Assignment (Admin only) -->
							{#if isAdmin && officials.length > 0}
								<div>
									<label class="mb-3 block text-sm font-medium text-gray-700">
										Assign to Official
									</label>
									<div class="flex gap-2">
										<select
											class="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
											disabled={updating}
											on:change={(e) => assignIssue(e.target.value)}
										>
											<option value="">Select an official...</option>
											{#each officials as official}
												<option value={official.id} selected={issue.assigned_to === official.id}>
													{official.full_name} ({official.department})
												</option>
											{/each}
										</select>
										{#if issue.assigned_to}
											<button
												disabled={updating}
												on:click={() => assignIssue('')}
												class="rounded-md border border-gray-300 px-4 py-2 text-sm transition-colors hover:bg-gray-50"
											>
												Unassign
											</button>
										{/if}
									</div>
								</div>
							{/if}

							{#if updating}
								<div class="flex items-center gap-2 text-sm text-gray-600">
									<div class="h-4 w-4 animate-spin rounded-full border-b-2 border-blue-600"></div>
									<span>Updating...</span>
								</div>
							{/if}
						</div>
					</div>
				{/if}
			</div>
		{:else}
			<div class="rounded-lg bg-white p-12 text-center shadow-sm">
				<AlertCircle class="mx-auto h-12 w-12 text-gray-400" />
				<h2 class="mt-4 text-lg font-medium text-gray-900">Issue not found</h2>
				<p class="mt-2 text-gray-600">
					The issue you're looking for doesn't exist or has been removed.
				</p>
			</div>
		{/if}
	</div>
</div>
