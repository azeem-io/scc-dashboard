<script lang="ts">
	import { message } from 'sveltekit-superforms';
	import { supabase } from '$lib/supabase/client';
	import { goto } from '$app/navigation';
	import { MapPin, Upload, Loader2, Map } from 'lucide-svelte';
	import { toast } from 'svelte-sonner';
	import { onMount } from 'svelte';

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
	let showMap = false;

	// Map variables
	let mapContainer: HTMLDivElement;
	let map: any;
	let L: any;
	let currentMarker: any = null;

	const categories = [
		{ value: 'pothole', label: 'Pothole', icon: '🕳️' },
		{ value: 'streetlight', label: 'Street Light', icon: '💡' },
		{ value: 'sanitation', label: 'Sanitation', icon: '🗑️' },
		{ value: 'traffic', label: 'Traffic', icon: '🚦' },
		{ value: 'other', label: 'Other', icon: '📌' }
	];

	onMount(async () => {
		// Import Leaflet when component mounts
		try {
			L = await import('leaflet');
			await import('leaflet/dist/leaflet.css');
		} catch (error) {
			console.error('Error loading Leaflet:', error);
		}
	});

	function getCurrentLocation() {
		if (navigator.geolocation) {
			settingLocation = true;
			navigator.geolocation.getCurrentPosition(
				(position) => {
					latitude = position.coords.latitude;
					longitude = position.coords.longitude;
					locationSet = true;
					settingLocation = false;

					// Update map if it's visible
					if (showMap && map) {
						updateMapMarker();
					}
				},
				(error) => {
					settingLocation = false;
					toast.error('Unable to get your location. Please select on map or enter manually.');
				}
			);
		}
	}

	function toggleMap() {
		showMap = !showMap;

		if (showMap && L) {
			// Initialize map when shown
			setTimeout(() => {
				initializeMap();
			}, 100);
		}
	}

	function initializeMap() {
		if (!mapContainer || !L) return;

		// Default center (you can change this to your city's coordinates)
		const defaultLat = latitude || 31.5204; // Lahore
		const defaultLng = longitude || 74.3587;

		// Initialize map
		map = L.map(mapContainer).setView([defaultLat, defaultLng], 13);

		// Add tile layer
		L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			attribution: '© OpenStreetMap contributors'
		}).addTo(map);

		// Add marker if location is already set
		if (locationSet) {
			updateMapMarker();
		}

		// Handle map clicks
		map.on('click', (e: any) => {
			const { lat, lng } = e.latlng;
			latitude = lat;
			longitude = lng;
			locationSet = true;
			updateMapMarker();
		});

		// Force map resize after container is visible
		setTimeout(() => {
			map.invalidateSize();
		}, 200);
	}

	function updateMapMarker() {
		if (!map || !L) return;

		// Remove existing marker
		if (currentMarker) {
			map.removeLayer(currentMarker);
		}

		// Add new marker
		const icon = L.divIcon({
			html: `<div class="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-full border-2 border-white shadow-lg">
                 <svg width="16" height="16" fill="white" viewBox="0 0 24 24">
                   <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                 </svg>
               </div>`,
			className: 'custom-marker',
			iconSize: [32, 32],
			iconAnchor: [16, 32]
		});

		currentMarker = L.marker([latitude, longitude], { icon }).addTo(map);

		// Center map on marker
		map.setView([latitude, longitude], 15);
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
			toast.error('Please fill all required fields and set location');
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

			toast.success('Issue submitted successfully!');

			// Navigate based on user role
			if (userRole === 'citizen') {
				goto('/citizen/my-issues');
			} else {
				goto('/dashboard/issues');
			}
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : String(error);
			toast.error(`Error submitting issue: ${errorMessage}`);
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

<div class="mx-auto max-w-4xl p-6">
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
				<!-- Location buttons -->
				<div class="grid grid-cols-1 gap-3 md:grid-cols-2">
					<button
						type="button"
						on:click={getCurrentLocation}
						disabled={settingLocation}
						class="flex items-center justify-center gap-2 rounded-md bg-gray-100 px-4 py-2 transition-colors hover:bg-gray-200 disabled:opacity-50"
					>
						{#if settingLocation}
							<Loader2 class="animate-spin text-gray-500" size={20} />
						{:else}
							<MapPin size={20} />
						{/if}
						{locationSet && !settingLocation ? 'Location Set ✓' : 'Use Current Location'}
					</button>

					<button
						type="button"
						on:click={toggleMap}
						class="flex items-center justify-center gap-2 rounded-md bg-blue-100 px-4 py-2 transition-colors hover:bg-blue-200"
					>
						<Map size={20} />
						{showMap ? 'Hide Map' : 'Select on Map'}
					</button>
				</div>

				<!-- Map Container -->
				{#if showMap}
					<div class="rounded-lg border border-gray-300 p-4">
						<p class="mb-3 text-sm text-gray-600">Click on the map to select a location</p>
						<div bind:this={mapContainer} class="h-80 w-full rounded-lg"></div>
					</div>
				{/if}

				<!-- Location Display -->
				{#if locationSet}
					<div class="rounded-md bg-gray-50 p-3 text-sm text-gray-600">
						📍 Latitude: {latitude.toFixed(6)}, Longitude: {longitude.toFixed(6)}
					</div>
				{/if}

				<!-- Manual Coordinate Input -->
				<div class="grid grid-cols-2 gap-3">
					<input
						type="number"
						step="any"
						bind:value={latitude}
						on:input={() => {
							locationSet = true;
							if (showMap && map) {
								updateMapMarker();
							}
						}}
						placeholder="Latitude"
						class="rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
					<input
						type="number"
						step="any"
						bind:value={longitude}
						on:input={() => {
							locationSet = true;
							if (showMap && map) {
								updateMapMarker();
							}
						}}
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

<style>
	:global(.custom-marker) {
		background: none !important;
		border: none !important;
	}

	:global(.leaflet-popup-content-wrapper) {
		border-radius: 8px;
	}

	:global(.leaflet-container) {
		font-family: inherit;
	}
</style>
