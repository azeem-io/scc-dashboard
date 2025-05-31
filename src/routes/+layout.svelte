<script lang="ts">
	import NavBar from '$lib/components/layout/NavBar.svelte';
	import '../app.css';
	import { ModeWatcher } from 'mode-watcher';
	import type { LayoutServerData } from './$types';
	import { Toaster } from '$lib/components/ui/sonner';

	export let data: LayoutServerData;
</script>

<ModeWatcher defaultTheme="dark" />
<Toaster />

<div class="w-screen max-w-full overflow-x-hidden">
	<NavBar user={data.user} />
	<slot></slot>
</div>
