<script lang="ts">
	import DotPattern from '$lib/components/DotPattern.svelte';
	import TaskList from './components/TaskList.svelte';
	import { Button } from '$lib/components/ui/button';
	import type { PageServerData } from '../$types';
	import Spinner from '$lib/icons/Spinner.svelte';

	export let data: PageServerData;
</script>

<div
	class=" max-w-screen max-w-screen relative flex h-screen w-screen flex-col overflow-x-hidden px-4 pt-12 md:px-20 2xl:px-32"
>
	<DotPattern class="[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]" />
	{#await data.streamed.tasks}
		<div class="flex w-full flex-row items-center justify-center gap-2">
			<p><Spinner /> Loading...</p>
		</div>
	{:then tasks}
		<TaskList {tasks} />
	{:catch error}
		<p>{error.message}</p>
	{/await}
</div>
