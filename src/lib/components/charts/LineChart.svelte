<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import {
		Chart,
		CategoryScale,
		LinearScale,
		PointElement,
		LineElement,
		LineController,
		Title,
		Tooltip,
		Legend,
		TimeScale,
		type ChartConfiguration
	} from 'chart.js';
	import 'chartjs-adapter-date-fns';

	interface ChartDataPoint {
		date: Date;
		count: number;
	}

	export let data: ChartDataPoint[] = [];
	export let title = 'Chart';
	export let color = 'rgb(59, 130, 246)';
	export let backgroundColor = 'rgba(59, 130, 246, 0.1)';

	let canvas: HTMLCanvasElement;
	let chart: Chart | null = null;

	Chart.register(
		CategoryScale,
		LinearScale,
		PointElement,
		LineElement,
		LineController,
		Title,
		Tooltip,
		Legend,
		TimeScale
	);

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

		const config: ChartConfiguration<'line'> = {
			type: 'line',
			data: {
				labels: data.map((item) => item.date),
				datasets: [
					{
						label: 'Issues Reported',
						data: data.map((item) => item.count),
						borderColor: color,
						backgroundColor: backgroundColor,
						tension: 0.4,
						fill: true,
						pointBackgroundColor: color,
						pointBorderColor: '#ffffff',
						pointBorderWidth: 2,
						pointRadius: 4,
						pointHoverRadius: 6
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				interaction: {
					intersect: false,
					mode: 'index'
				},
				scales: {
					x: {
						type: 'time',
						time: {
							unit: 'day',
							displayFormats: {
								day: 'MMM dd'
							}
						},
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
						display: false
					},
					tooltip: {
						backgroundColor: 'rgba(0, 0, 0, 0.8)',
						titleColor: '#ffffff',
						bodyColor: '#ffffff',
						borderColor: color,
						borderWidth: 1
					}
				}
			}
		};

		chart = new Chart(ctx, config);
	}

	function updateChart() {
		if (!chart) return;

		chart.data.labels = data.map((item) => item.date);
		chart.data.datasets[0].data = data.map((item) => item.count);
		chart.update('none');
	}
</script>

<div class="h-80">
	<canvas bind:this={canvas}></canvas>
</div>
