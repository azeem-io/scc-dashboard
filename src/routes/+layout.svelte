<script lang="ts">
	import NavBar from '$lib/components/layout/NavBar.svelte';
	import '../app.css';
	import type { LayoutServerData } from './$types';
	import { Toaster } from 'svelte-sonner';

	export let data: LayoutServerData;
</script>

<Toaster richColors />

<div class="w-screen max-w-full overflow-x-hidden">
	<slot></slot>
</div>
