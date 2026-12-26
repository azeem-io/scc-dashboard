<script lang="ts">
	import ProtectedNav from '$lib/components/layout/ProtectedNav.svelte';
	import type { LayoutServerData } from './$types';

	export let data: LayoutServerData;
</script>

<ProtectedNav user={data.user} profile={data.profile} />
<div class="w-screen max-w-full overflow-x-hidden">
	<slot />
</div>
