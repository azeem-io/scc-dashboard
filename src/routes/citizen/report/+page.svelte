<script lang="ts">
	import { page } from '$app/stores';
	import IssueForm from '$lib/components/forms/IssueForm.svelte';
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabase/client';
	import { goto } from '$app/navigation';
	import type { PageServerData } from './$types';

	export let data: PageServerData;
	let loading = false;

	$: user = data.user;
	$: profile = data.profile;
	$: userRole = profile?.role || '';
	$: userId = user?.id || '';

	$: console.log('User:', user, 'User Id:', userId, 'User Role:', userRole);
</script>

<div class="min-h-screen bg-gray-50">
	{#if loading}
		<div class="flex h-screen items-center justify-center">
			<div class="text-center">
				<div class="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
				<p class="mt-4 text-gray-600">Loading...</p>
			</div>
		</div>
	{:else}
		<IssueForm {userId} {userRole} />
	{/if}
</div>
