<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import {
		Chart,
		ArcElement,
		DoughnutController,
		Title,
		Tooltip,
		Legend,
		type ChartConfiguration
	} from 'chart.js';

	interface ChartDataPoint {
		label: string;
		value: number;
	}

	export let data: ChartDataPoint[] = [];
	export let title = 'Chart';
	export let colors: Record<string, string> = {};

	let canvas: HTMLCanvasElement;
	let chart: Chart | null = null;

	Chart.register(ArcElement, DoughnutController, Title, Tooltip, Legend);

	const defaultColors = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444', '#f97316'];

	onMount(() => {
		createChart();
	});

	onDestroy(() => {
		chart?.destroy();
	});

	$: if (chart && data.length > 0) {
		updateChart();
	}

	function createChart() {
		if (!canvas) return;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const config: ChartConfiguration<'doughnut'> = {
			type: 'doughnut',
			data: {
				labels: data.map((item) => item.label),
				datasets: [
					{
						data: data.map((item) => item.value),
						backgroundColor: data.map(
							(item, index) => colors[item.label] || defaultColors[index % defaultColors.length]
						),
						borderWidth: 2,
						borderColor: '#ffffff',
						hoverBorderWidth: 3,
						hoverOffset: 4
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				cutout: '60%',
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
						position: 'bottom',
						labels: {
							padding: 20,
							usePointStyle: true,
							pointStyle: 'circle'
						}
					},
					tooltip: {
						backgroundColor: 'rgba(0, 0, 0, 0.8)',
						titleColor: '#ffffff',
						bodyColor: '#ffffff',
						callbacks: {
							label: function (context) {
								const label = context.label || '';
								const value = context.parsed;
								const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
								const percentage = ((value / total) * 100).toFixed(1);
								return `${label}: ${value} (${percentage}%)`;
							}
						}
					}
				}
			}
		};

		chart = new Chart(ctx, config);
	}

	function updateChart() {
		if (!chart) return;

		chart.data.labels = data.map((item) => item.label);
		chart.data.datasets[0].data = data.map((item) => item.value);
		chart.data.datasets[0].backgroundColor = data.map(
			(item, index) => colors[item.label] || defaultColors[index % defaultColors.length]
		);
		chart.update('none');
	}
</script>

<div class="h-80">
	<canvas bind:this={canvas}></canvas>
</div>
