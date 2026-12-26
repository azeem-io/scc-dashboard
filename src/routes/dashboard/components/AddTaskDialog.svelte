<script lang="ts">
	import { Button, buttonVariants } from '$lib/components/ui/button/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { page } from '$app/stores';
	import TaskForm from './TaskForm.svelte';
	import { invalidateAll } from '$app/navigation';

	// Form data variables
	let title = '';
	let description = '';
	let subject = '';
	let priority = '';
	let date = null;

	// State variables
	let delayed = false;
	let message = '';

	let open = false;

	// Function to handle form submission
	async function submitForm(event) {
		event.preventDefault();
		delayed = true;

		try {
			// Create a FormData object from the form element
			const formData = new FormData(event.target);

			// Send the form data using fetch without setting Content-Type
			const response = await fetch('?/addTask', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				const result = await response.json();
				message = result.message || 'Task saved successfully';
				// Reset form fields
				title = '';
				description = '';
				subject = '';
				priority = '';
				date = null;

				invalidateAll();
				open = false;
			} else {
				const errorData = await response.json();
				message = errorData.error || 'Error saving task';
			}
		} catch (error) {
			console.error('Error submitting form:', error);
			message = 'Error submitting form';
		} finally {
			delayed = false;
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Add Task</Dialog.Trigger>
	<Dialog.Content class="max-w-md sm:max-w-[425px]">
		<Dialog.Header class="items-start">
			<Dialog.Title>Add Task</Dialog.Title>
		</Dialog.Header>
		<form method="POST" action="?/addTask" class="grid gap-4 py-4" on:submit={submitForm}>
			<!-- Form fields -->
			<TaskForm bind:title bind:description bind:subject bind:priority bind:dateValue={date} />

			{#if message}<span class="text-destructive">{message}</span>{/if}

			<Button type="submit" disabled={delayed}>
				{#if delayed}
					Saving...
				{:else}
					Save
				{/if}
			</Button>
		</form>
	</Dialog.Content>
</Dialog.Root>
