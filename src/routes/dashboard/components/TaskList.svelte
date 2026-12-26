<script lang="ts">
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import AddTaskDialog from './AddTaskDialog.svelte';
	import EditDialog from './EditDialog.svelte';

	export let tasks: any[] = [];
	// export let form: SuperForm<any, any>;

	let showEditDialog = false;
	let taskToEdit = null;
	// $: console.log(tasks);
	function openEditDialog(task) {
		taskToEdit = task;
		showEditDialog = true;
	}
</script>

<div class=" p-4">
	<div class="flex w-full flex-row justify-between px-2">
		<h1 class="mb-4 text-2xl font-bold">Pending Tasks</h1>
		<AddTaskDialog />
	</div>

	{#if tasks.length > 0}
		<ul class="flex w-full flex-col gap-4">
			{#each tasks as task}
				<li
					class="mx-1 flex items-center justify-between rounded border bg-secondary px-4 py-3 text-card-foreground"
				>
					<div>
						<input
							type="checkbox"
							bind:checked={task.is_completed}
							on:change={() => toggleComplete(task)}
							class="mr-2"
						/>
						<span class="{task.is_completed ? 'line-through' : ''} font-medium">
							{task.title}
						</span>
						{#if task.desc}
							<p class="text-sm text-secondary-foreground/60">{task.desc}</p>
						{/if}
					</div>
					<div class="flex items-center space-x-2">
						<!-- <button on:click={() => editTask(task)} class="text-blue-500">Edit</button> -->
						<button
							on:click={() => openEditDialog(task)}
							class="h-8 rounded bg-blue-500 px-3 py-2 pb-2 text-sm hover:bg-blue-600">Edit</button
						>
						<form method="post" action="?/deleteTask">
							<input type="hidden" name="taskId" value={task.id} />
							<button
								type="submit"
								class="h-8 rounded bg-red-500 px-3 py-2 pb-2 text-sm hover:bg-red-600"
								>Delete</button
							>
						</form>
					</div>
				</li>
			{/each}
		</ul>
	{:else}
		<p>You have no tasks. Add one!</p>
	{/if}
</div>

{#if showEditDialog}
	<EditDialog
		{taskToEdit}
		on:close={() => {
			showEditDialog = false;
			taskToEdit = null;
		}}
	/>
{/if}
