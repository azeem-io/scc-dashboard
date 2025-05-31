<script lang="ts">
	import { message } from 'sveltekit-superforms';
	import { supabase } from '$lib/supabase/client';
	import { goto } from '$app/navigation';
	import { MapPin, Upload, Loader2 } from 'lucide-svelte';
	import { toast } from 'svelte-sonner';

	export let userId: string;
	export let userRole: string;

	let title = '';
	let description = '';
	let category = 'pothole';
	let latitude = 0;
	let longitude = 0;
	let locationSet = false;
	let uploading = false;
	let submitting = false;
	let imageUrl = '';
	let settingLocation = false;

	const categories = [
		{ value: 'pothole', label: 'Pothole', icon: '🕳️' },
		{ value: 'streetlight', label: 'Street Light', icon: '💡' },
		{ value: 'sanitation', label: 'Sanitation', icon: '🗑️' },
		{ value: 'traffic', label: 'Traffic', icon: '🚦' },
		{ value: 'other', label: 'Other', icon: '📌' }
	];

	// Get user's current location
	function getCurrentLocation() {
		if (navigator.geolocation) {
			settingLocation = true;
			navigator.geolocation.getCurrentPosition(
				(position) => {
					latitude = position.coords.latitude;
					longitude = position.coords.longitude;
					locationSet = true;
					settingLocation = false;
				},
				(error) => {
					alert('Unable to get your location. Please enter manually.');
				}
			);
		}
	}

	// Handle image upload
	async function handleImageUpload(event: Event) {
		const target = event.target as HTMLInputElement;
		const file = target.files?.[0];
		if (!file) return;

		uploading = true;
		const fileExt = file.name.split('.').pop();
		const fileName = `${Math.random()}.${fileExt}`;
		const filePath = `issue-images/${fileName}`;

		try {
			const { error: uploadError, data } = await supabase.storage
				.from('issues')
				.upload(filePath, file);

			if (uploadError) throw uploadError;

			const {
				data: { publicUrl }
			} = supabase.storage.from('issues').getPublicUrl(filePath);

			imageUrl = publicUrl;
		} catch (error) {
			alert('Error uploading image');
			console.error(error);
			toast.error(error.message);
		} finally {
			uploading = false;
		}
	}

	async function handleSubmit() {
		if (!title || !description || !locationSet) {
			alert('Please fill all required fields and set location');
			return;
		}

		submitting = true;

		try {
			const response = await fetch('/api/issues/submit-issue', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					title,
					description,
					category,
					latitude,
					longitude,
					imageUrl
				})
			});

			const result = await response.json();

			if (!response.ok) {
				throw new Error(result.error || 'Error submitting issue');
			}

			// Navigate based on user role
			if (userRole === 'citizen') {
				goto('/citizen/my-issues');
			} else {
				goto('/dashboard/issues');
			}
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : String(error);
			toast(`Error submitting issue - ${errorMessage}`);
			console.error(error);
		} finally {
			submitting = false;
		}
	}

	function getDepartmentByCategory(cat: string): string {
		const deptMap: Record<string, string> = {
			pothole: 'Transport',
			streetlight: 'Electricity',
			sanitation: 'Sanitation',
			traffic: 'Transport',
			other: 'General'
		};
		return deptMap[cat] || 'General';
	}
</script>

<div class="mx-auto max-w-2xl p-6">
	<h2 class="mb-6 text-2xl font-bold">Report an Issue</h2>

	<form on:submit|preventDefault={handleSubmit} class="space-y-6">
		<!-- Title -->
		<div>
			<label for="title" class="mb-2 block text-sm font-medium text-gray-700">
				Issue Title *
			</label>
			<input
				id="title"
				type="text"
				bind:value={title}
				placeholder="Brief description of the issue"
				class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
				required
			/>
		</div>

		<!-- Category -->
		<div>
			<label for="category" class="mb-2 block text-sm font-medium text-gray-700">
				Category *
			</label>
			<div class="grid grid-cols-2 gap-3 md:grid-cols-3">
				{#each categories as cat}
					<button
						type="button"
						on:click={() => (category = cat.value)}
						class="rounded-lg border-2 p-3 text-center transition-all
                   {category === cat.value
							? 'border-blue-500 bg-blue-50'
							: 'border-gray-200 hover:border-gray-300'}"
					>
						<div class="mb-1 text-2xl">{cat.icon}</div>
						<div class="text-sm font-medium">{cat.label}</div>
					</button>
				{/each}
			</div>
		</div>

		<!-- Description -->
		<div>
			<label for="description" class="mb-2 block text-sm font-medium text-gray-700">
				Description *
			</label>
			<textarea
				id="description"
				bind:value={description}
				rows="4"
				placeholder="Provide detailed information about the issue"
				class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
				required
			></textarea>
		</div>

		<!-- Location -->
		<div>
			<label class="mb-2 block text-sm font-medium text-gray-700"> Location * </label>
			<div class="space-y-3">
				<button
					type="button"
					on:click={getCurrentLocation}
					class="relative flex w-full items-center justify-center gap-2 rounded-md bg-gray-100 px-4 py-2 transition-colors hover:bg-gray-200"
				>
					{#if settingLocation}
						<Loader2 class="absolute left-3 animate-spin text-gray-500" size={20} />
					{/if}
					<MapPin size={20} />
					{locationSet ? 'Location Set ✓' : 'Use Current Location'}
				</button>

				{#if locationSet}
					<div class="rounded-md bg-gray-50 p-3 text-sm text-gray-600">
						📍 Latitude: {latitude.toFixed(6)}, Longitude: {longitude.toFixed(6)}
					</div>
				{/if}

				<div class="grid grid-cols-2 gap-3">
					<input
						type="number"
						step="0.00000000001"
						bind:value={latitude}
						on:input={() => (locationSet = true)}
						placeholder="Latitude"
						class="rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
					<input
						type="number"
						step="0.000000000001"
						bind:value={longitude}
						on:input={() => (locationSet = true)}
						placeholder="Longitude"
						class="rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
			</div>
		</div>

		<!-- Image Upload -->
		<div>
			<label class="mb-2 block text-sm font-medium text-gray-700"> Attach Image (Optional) </label>
			<div class="space-y-3">
				<label
					class="flex w-full cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-gray-300 px-4 py-3 transition-colors hover:border-gray-400"
				>
					<input
						type="file"
						accept="image/*"
						on:change={handleImageUpload}
						class="hidden"
						disabled={uploading}
					/>
					{#if uploading}
						<Loader2 class="mr-2 animate-spin" size={20} />
						<span>Uploading...</span>
					{:else}
						<Upload class="mr-2" size={20} />
						<span>Choose Image</span>
					{/if}
				</label>

				{#if imageUrl}
					<div class="relative">
						<img src={imageUrl} alt="Issue" class="h-48 w-full rounded-md object-cover" />
						<button
							type="button"
							on:click={() => (imageUrl = '')}
							class="absolute right-2 top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
						>
							✕
						</button>
					</div>
				{/if}
			</div>
		</div>

		<!-- Submit Button -->
		<div class="flex gap-3">
			<button
				type="submit"
				disabled={submitting || !locationSet}
				class="flex flex-1 items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
			>
				{#if submitting}
					<Loader2 class="animate-spin" size={20} />
					<span>Submitting...</span>
				{:else}
					<span>Submit Issue</span>
				{/if}
			</button>

			<button
				type="button"
				on:click={() => window.history.back()}
				class="rounded-md border border-gray-300 px-4 py-2 transition-colors hover:bg-gray-50"
			>
				Cancel
			</button>
		</div>
	</form>
</div>
