<script lang="ts">
	import { onMount, createEventDispatcher } from 'svelte';
	import type { Map as LeafletMap, Marker } from 'leaflet';

	export let latitude: number = 31.5204; // Default to Lahore
	export let longitude: number = 74.3587;
	export let zoom: number = 13;
	export let height: string = '400px';
	export let markers: Array<{
		id: string;
		lat: number;
		lng: number;
		title: string;
		status?: string;
		category?: string;
	}> = [];
	export let clickable: boolean = false;
	export let singleMarker: boolean = false;

	const dispatch = createEventDispatcher();

	let mapContainer: HTMLDivElement;
	let map: LeafletMap;
	let L: any;
	let currentMarker: Marker | null = null;
	let markersLayer: any;

	const statusColors = {
		pending: '#EAB308',
		assigned: '#3B82F6',
		in_progress: '#9333EA',
		resolved: '#10B981'
	};

	const categoryIcons = {
		pothole: '🕳️',
		streetlight: '💡',
		sanitation: '🗑️',
		traffic: '🚦',
		other: '📌'
	};

	onMount(() => {
		let destroyed = false;

		(async () => {
			// Import Leaflet
			L = await import('leaflet');
			await import('leaflet/dist/leaflet.css');

			if (destroyed) return;

			// Initialize map
			map = L.map(mapContainer).setView([latitude, longitude], zoom);

			// Add tile layer
			L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
				attribution: '© OpenStreetMap contributors'
			}).addTo(map);

			// Create markers layer group
			markersLayer = L.layerGroup().addTo(map);

			// Add markers if provided
			if (markers.length > 0) {
				addMarkers();
			} else if (singleMarker) {
				// Add single marker for issue detail view
				addSingleMarker(latitude, longitude);
			}

			// Handle map clicks if clickable
			if (clickable) {
				map.on('click', (e: any) => {
					const { lat, lng } = e.latlng;

					if (singleMarker) {
						// Remove existing marker
						if (currentMarker) {
							map.removeLayer(currentMarker);
						}

						// Add new marker
						currentMarker = L.marker([lat, lng]).addTo(map);

						// Dispatch event
						dispatch('locationSelected', { lat, lng });
					}
				});
			}
		})();

		// Cleanup
		return () => {
			destroyed = true;
			if (map) {
				map.remove();
			}
		};
	});

	function addSingleMarker(lat: number, lng: number) {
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

		currentMarker = L.marker([lat, lng], { icon }).addTo(map);
	}

	function addMarkers() {
		markers.forEach((marker) => {
			const color = marker.status ? statusColors[marker.status] || '#6B7280' : '#6B7280';
			const emoji = marker.category ? categoryIcons[marker.category] || '📌' : '📌';

			const icon = L.divIcon({
				html: `<div class="relative">
                   <div class="flex items-center justify-center w-10 h-10 rounded-full border-2 border-white shadow-lg" 
                        style="background-color: ${color}">
                     <span class="text-lg">${emoji}</span>
                   </div>
                   <div class="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0 h-0 
                               border-l-[6px] border-l-transparent
                               border-t-[8px] 
                               border-r-[6px] border-r-transparent"
                        style="border-top-color: ${color}">
                   </div>
                 </div>`,
				className: 'custom-marker',
				iconSize: [40, 50],
				iconAnchor: [20, 50],
				popupAnchor: [0, -50]
			});

			const leafletMarker = L.marker([marker.lat, marker.lng], { icon }).bindPopup(`
            <div class="p-2">
              <h3 class="font-semibold">${marker.title}</h3>
              ${marker.status ? `<p class="text-sm">Status: ${marker.status}</p>` : ''}
            </div>
          `);

			leafletMarker.on('click', () => {
				dispatch('markerClick', marker);
			});

			markersLayer.addLayer(leafletMarker);
		});

		// Fit map to show all markers
		if (markers.length > 1) {
			const group = L.featureGroup(markersLayer.getLayers());
			map.fitBounds(group.getBounds().pad(0.1));
		}
	}

	// Update markers when prop changes
	$: if (map && markersLayer && markers.length > 0) {
		markersLayer.clearLayers();
		addMarkers();
	}

	// Update single marker position when props change
	$: if (map && singleMarker && currentMarker) {
		currentMarker.setLatLng([latitude, longitude]);
		map.setView([latitude, longitude], zoom);
	}
</script>

<div bind:this={mapContainer} style="height: {height}; width: 100%;" class="rounded-lg"></div>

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
