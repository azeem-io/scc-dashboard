<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import {
		Chart,
		CategoryScale,
		LinearScale,
		BarElement,
		BarController,
		Title,
		Tooltip,
		Legend,
		type ChartConfiguration
	} from 'chart.js';

	interface ChartDataPoint {
		label: string;
		value: number;
	}

	interface Dataset {
		label: string;
		data: number[];
		backgroundColor: string;
		borderColor: string;
	}

	export let data: ChartDataPoint[] = [];
	export let title = 'Chart';
	export let color = 'rgba(59, 130, 246, 0.8)';
	export let borderColor = 'rgb(59, 130, 246)';
	export let datasets: Dataset[] = [];

	let canvas: HTMLCanvasElement;
	let chart: Chart | null = null;

	Chart.register(CategoryScale, LinearScale, BarElement, BarController, Title, Tooltip, Legend);

	onMount(() => {
		createChart();
	});

	onDestroy(() => {
		chart?.destroy();
	});

	$: if (chart && (data.length > 0 || datasets.length > 0)) {
		updateChart();
	}

	function createChart() {
		if (!canvas) return;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const chartData =
			datasets.length > 0
				? {
						labels: data.map((item) => item.label),
						datasets: datasets.map((dataset) => ({
							...dataset,
							borderWidth: 1,
							borderRadius: 4,
							borderSkipped: false
						}))
					}
				: {
						labels: data.map((item) => item.label),
						datasets: [
							{
								label: 'Count',
								data: data.map((item) => item.value),
								backgroundColor: color,
								borderColor: borderColor,
								borderWidth: 1,
								borderRadius: 4,
								borderSkipped: false
							}
						]
					};

		const config: ChartConfiguration<'bar'> = {
			type: 'bar',
			data: chartData,
			options: {
				responsive: true,
				maintainAspectRatio: false,
				scales: {
					x: {
						grid: {
							display: false
						}
					},
					y: {
						beginAtZero: true,
						grid: {
							color: 'rgba(0, 0, 0, 0.1)'
						}
					}
				},
				plugins: {
					title: {
						display: true,
						text: title,
						font: {
							size: 16,
							weight: 'bold'
						}
					},
					legend: {
						display: datasets.length > 0,
						position: 'top',
						labels: {
							usePointStyle: true,
							pointStyle: 'circle'
						}
					},
					tooltip: {
						backgroundColor: 'rgba(0, 0, 0, 0.8)',
						titleColor: '#ffffff',
						bodyColor: '#ffffff'
					}
				}
			}
		};

		chart = new Chart(ctx, config);
	}

	function updateChart() {
		if (!chart) return;

		if (datasets.length > 0) {
			chart.data.labels = data.map((item) => item.label);
			chart.data.datasets = datasets.map((dataset) => ({
				...dataset,
				borderWidth: 1,
				borderRadius: 4,
				borderSkipped: false
			}));
		} else {
			chart.data.labels = data.map((item) => item.label);
			chart.data.datasets[0].data = data.map((item) => item.value);
		}
		chart.update('none');
	}
</script>

<div class="h-80">
	<canvas bind:this={canvas}></canvas>
</div>
