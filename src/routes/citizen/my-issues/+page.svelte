<script lang="ts">
	import IssueList from '$lib/components/IssueList.svelte';
	import { supabase } from '$lib/supabase/client';
	import { onMount } from 'svelte';
	import { Plus } from 'lucide-svelte';
	import type { PageServerData } from './$types';

	export let data: PageServerData;
	$: userId = data.user.id;
</script>

<div class="min-h-screen bg-gray-50 py-8">
	<div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
		<!-- Header -->
		<div class="mb-8 flex items-center justify-between">
			<div>
				<h1 class="text-3xl font-bold text-gray-900">My Reported Issues</h1>
				<p class="mt-2 text-gray-600">Track the status of issues you've reported</p>
			</div>
			<a
				href="/citizen/report"
				class="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
			>
				<Plus size={20} />
				Report New Issue
			</a>
		</div>

		<!-- Issues List -->
		{#if userId}
			<IssueList filterByUser={userId} limit={50} />
		{:else}
			<div class="py-8 text-center">
				<p class="text-gray-600">Loading your issues...</p>
			</div>
		{/if}
	</div>
</div>
