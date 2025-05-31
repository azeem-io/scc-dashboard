<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { Button, buttonVariants } from '$lib/components/ui/button/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import TaskForm from './TaskForm.svelte';
	import { invalidateAll } from '$app/navigation';

	export let taskToEdit: any;

	const dispatch = createEventDispatcher();

	let title = taskToEdit.title;
	let description = taskToEdit.desc;
	let subject = taskToEdit.subject;
	let priority = taskToEdit.priority;
	let date = taskToEdit.deadline ? new Date(taskToEdit.deadline) : null;

	let delayed = false;
	let message = '';
	let open = true;

	async function submitForm(event) {
		event.preventDefault();
		delayed = true;

		try {
			const formData = new FormData();
			formData.append('taskId', taskToEdit.id);
			formData.append('title', title);
			formData.append('description', description);
			formData.append('subject', subject);
			formData.append('priority', priority);

			// Convert date to JavaScript Date object if necessary
			let dateToSend;

			if (date) {
				if (typeof date.toDate === 'function') {
					// `date` is a `DateValue` object from `@internationalized/date`
					dateToSend = date.toDate(getLocalTimeZone());
				} else if (date instanceof Date) {
					// `date` is already a JavaScript Date object
					dateToSend = date;
				} else {
					// Handle other types if necessary
					dateToSend = null;
				}
			} else {
				dateToSend = null;
			}

			formData.append('date', dateToSend ? dateToSend.toISOString() : '');

			const response = await fetch('?/editTask', {
				method: 'POST',
				body: formData
			});

			invalidateAll();
			open = false;

			// ... handle the response ...
		} catch (error) {
			console.error('Error submitting form:', error);
			message = 'Error submitting form';
		} finally {
			invalidateAll();
			delayed = false;
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="max-w-md sm:max-w-[425px]">
		<Dialog.Header class="items-start">
			<Dialog.Title>Edit Task</Dialog.Title>
			<Dialog.Close asChild>
				<button on:click={() => dispatch('close')}>Close</button>
			</Dialog.Close>
		</Dialog.Header>
		<form method="post" on:submit={submitForm} action="?/editTask" class="grid gap-4 py-4">
			<TaskForm bind:title bind:description bind:subject bind:priority bind:date />

			{#if message}<span class="text-destructive">{message}</span>{/if}

			<Button type="submit" disabled={delayed}>
				{#if delayed}
					Saving...
				{:else}
					Save Changes
				{/if}
			</Button>
		</form>
	</Dialog.Content>
</Dialog.Root>
