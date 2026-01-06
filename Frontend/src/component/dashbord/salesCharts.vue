<template>
    <v-card elevation="0" class="pa-4">
        <canvas ref="salesChart" height="200"></canvas>
    </v-card>
</template>

<script>
import {
    Chart,
    LineController,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Tooltip,
    Legend
} from 'chart.js'

import { useDashboardStore } from '@/stores/dashboard';
import { mapState } from 'pinia';
Chart.register(
    LineController,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Tooltip,
    Legend
)

export default {
    name: 'SalesChart',


    computed: {
        // قراءة مباشرة من Pinia (Reactive)
        ...mapState(useDashboardStore, [
            'summary',
            'lastSales',
            'lowStock'
        ]),

        salesData() {
            return this.lastSales.filter(i => i.status == 'COMPLETED').sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).map(e => e.totalSelling)
        },
        salesLabels() {
            return this.lastSales?.filter(i => {
                return i.status == 'COMPLETED';
            }).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).map(e => e.createdAt.slice(11, 16))

        },


    },
    mounted() {
        const ctx = this.$refs.salesChart.getContext("2d")

        this.chart = new Chart(ctx, {
            type: "line", // or bar
            data: {
                labels: this.salesLabels,
                datasets: [
                    {
                        label: "Sales",
                        data: this.salesData,
                        borderWidth: 2,
                        tension: 0.4,
                        backgroundColor: '#1976d2',

                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
            },
            style: {

            }
        })
    },

    beforeUnmount() {
        this.chart?.destroy()
    }, watch: {
        salesData: {
            handler(newData) {
                if (!this.chart) return

                this.chart.data.datasets[0].data = newData
                this.chart.update()
            },
            deep: true
        },
        salesLabels(newLabels) {
            if (!this.chart) return

            this.chart.data.labels = newLabels
            this.chart.update()
        }
    }

}
</script>

<style scoped>
canvas {
    max-height: 300px;
}
</style>
