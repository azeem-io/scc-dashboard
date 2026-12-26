<script lang="ts">
	import { Button, buttonVariants } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import * as Select from '$lib/components/ui/select';
	import CalendarIcon from 'lucide-svelte/icons/calendar';
	import {
		type DateValue,
		CalendarDate,
		DateFormatter,
		getLocalTimeZone
	} from '@internationalized/date';
	import { cn } from '$lib/utils.js';
	import { Calendar } from '$lib/components/ui/calendar';
	import * as Popover from '$lib/components/ui/popover';

	const df = new DateFormatter('en-US', {
		dateStyle: 'long'
	});

	let now = new Date();
	export let date: DateValue | undefined = new CalendarDate(
		now.getFullYear(),
		now.getMonth() + 1,
		now.getDate()
	);

	let subjects = [
		{ label: 'Computer', value: 'computer' },
		{ label: 'Maths', value: 'maths' },
		{ label: 'Physics', value: 'physics' },
		{ label: 'Chemistry', value: 'chemistry' },
		{ label: 'English', value: 'english' }
	];

	// Form data variables received from parent component
	export let title = '';
	export let description = '';
	export let subject = '';
	export let priority = '';
	export let dateValue = date;

	// Function to update date
	$: if (date) {
		dateValue = date.toDate(getLocalTimeZone());
	}
</script>

<!-- Title Field -->
<div class="grid grid-cols-4 items-center gap-4">
	<Label>Title</Label>
	<Input type="text" name="title" bind:value={title} class="col-span-3" required />
</div>

<!-- Description Field -->
<div class="grid grid-cols-4 items-center gap-4">
	<Label>Description</Label>
	<textarea
		name="description"
		bind:value={description}
		class="col-span-3 rounded border border-input bg-background px-2 py-1"
	></textarea>
</div>

<!-- Subject Field -->
<Select.Root
	selected={subjects.find((s) => s.value === subject) || subjects[0]}
	onSelectedChange={(value) => {
		subject = value.value;
	}}
>
	<div class="grid grid-cols-4 items-center gap-4">
		<Label>Subject</Label>
		<Select.Trigger class="col-span-3">
			<Select.Value placeholder="Select Subject" />
		</Select.Trigger>
		<Select.Content>
			{#each subjects as subjectItem}
				<Select.Item value={subjectItem.value}>{subjectItem.label}</Select.Item>
			{/each}
		</Select.Content>
	</div>
</Select.Root>

<!-- Deadline Field -->
<Popover.Root openFocus>
	<div class="grid grid-cols-4 items-center gap-4">
		<Label>Deadline</Label>
		<Popover.Trigger asChild let:builder class="col-span-3 w-full">
			<Button
				variant="outline"
				class={cn(
					'w-full min-w-fit justify-start text-left font-normal',
					!date && 'text-muted-foreground'
				)}
				builders={[builder]}
			>
				<CalendarIcon class="mr-2 h-4 w-4" />
				{date ? df.format(date.toDate(getLocalTimeZone())) : 'Select a date'}
			</Button>
		</Popover.Trigger>
		<Popover.Content class="w-auto p-0">
			<Calendar bind:value={date} initialFocus />
		</Popover.Content>
	</div>
</Popover.Root>

<!-- Priority Field -->
<div class="grid grid-cols-4 items-center gap-4">
	<Label>Priority</Label>
	<Input type="number" name="priority" bind:value={priority} min={1} max={5} class="col-span-3" />
</div>
