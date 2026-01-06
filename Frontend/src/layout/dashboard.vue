<template>
    <v-container fluid>

        <!-- ===== SUMMARY ===== -->

        <v-row v-if="!summary?.length">
            <v-col cols="12" md="3" v-for="card in NewSummar" :key="index">
                <v-card class="p-6  align-center" elevation="3" style="min-height: 120px;">
                    <div class="d-flex justify-space-between align-center my-auto position-absolute w-100 h-100 px-5">
                        <div class="text-caption text-grey">{{ card.title }}</div>
                        <div class="text-h5 font-weight-bold justify-center">{{ card.value }}</div>
                        <v-icon :color="card.colors">{{ card.icon }}</v-icon>

                    </div>
                </v-card>
            </v-col>
        </v-row>

        <!-- ===== CHART + LAST SALES ===== -->
        <v-row class="mt-6">
            <v-col cols="12" md="6">
                <v-card elevation="3" class="pa-4" style="height: 300px;">
                    <div class="text-h6 mb-2">Sales Overview</div>
                    <div class="text-grey" v-if="summary.todaySales == 0">Chart coming soon...</div>
                    <salesCharts v-else />
                </v-card>
                <!-- {{ salesData }} -->
            </v-col>
            <!-- {{ lastSales }} -->

            <v-col cols="12" md="6">
                <v-card elevation="3" class="pa-4" style="height: 300px;">
                    <div class="text-h6 mb-2 text-cen">Latest Sales</div>

                    <v-list density="compact" v-if="lastSales.length" style="overflow: auto; height: 260px;">
                        <v-list-item v-for="sale in lastSales" :key="sale.id">
                            <v-list-item-title class="w-100 d-flex justify-space-between">
                                sales #{{ sale.id }} <span
                                    :style="{ color: sale.status == 'CANCELLED' ? 'red' : '#6969d3' }">{{
                                        sale.status }}</span>
                            </v-list-item-title>
                            <v-list-item-subtitle>
                                {{ sale.totalSelling }} EGP
                            </v-list-item-subtitle>
                        </v-list-item>
                    </v-list>

                    <div v-else class="text-grey">No sales yet</div>
                </v-card>
            </v-col>
        </v-row>


        <!-- ===== LOW STOCK ===== -->
        <v-row class="mt-6">
            <v-col cols="12">
                <v-card elevation="3" class="pa-4">
                    <div class="text-h6 mb-2 text-red">Low Stock Products</div>

                    <v-table v-if="lowStock.length">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Uniqe Name</th>
                                <th>Quantity</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="p in lowStock" :key="p.id">
                                <td>{{ p.name }}</td>
                                <td>{{ p.sku }}</td>
                                <td class="text-red">{{ p.quantity }}</td>
                            </tr>
                        </tbody>
                    </v-table>

                    <div v-else class="text-grey">Stock is good 👌</div>
                </v-card>
            </v-col>
        </v-row>
        <v-row>
            <v-col cols="12" lg="6">
                <v-card rounded="xl">
                    <v-card-title>Daily report</v-card-title>
                    <v-card-subtitle>{{ daily?.date?.slice(0, 10) }}</v-card-subtitle>
                    <v-list class="d-flex justify-center font-weight-bold">
                        <v-list-item>

                            totalSelling: <span class="text-green">{{ daily?.totalSelling }} </span>
                        </v-list-item>
                        <v-list-item>

                            totalCost: <span class="text-orange">{{ daily?.totalCost }}</span>
                        </v-list-item> <v-list-item>
                            profit:
                            <span class="text-red"> {{ daily?.profit }}</span>
                        </v-list-item>
                        <v-list-item>
                            sales Count: <span class="text-blue">{{ daily?.sales?.length }}</span></v-list-item>

                    </v-list>
                </v-card>
            </v-col>
            <v-col cols="12" lg="6"><v-card rounded="xl">
                    <v-card-title>Monthly report</v-card-title>
                    <v-card-subtitle>{{ monthly?.year }} - {{ monthly?.month }}</v-card-subtitle>
                    <v-list class="d-flex justify-center font-weight-bold">
                        <v-list-item>

                            totalSelling: <span class="text-green">{{ monthly?.totalSelling }} </span>
                        </v-list-item>
                        <v-list-item>

                            totalCost: <span class="text-orange">{{ monthly?.totalCost }}</span>
                        </v-list-item> <v-list-item>
                            profit:
                            <span class="text-red"> {{ monthly?.profit }}</span>
                        </v-list-item>
                        <v-list-item>
                            sales Count: <span class="text-blue">{{ monthly?.sales?.length }}</span></v-list-item>

                    </v-list>
                </v-card></v-col>
        </v-row>
    </v-container>
    <v-snackbar v-model="snackbar" v-if="checkLowStock">
        {{ text }}

        <template v-slot:actions>
            <v-btn color="pink" variant="text" @click="snackbar = false">
                Close
            </v-btn>
        </template>
    </v-snackbar>

</template>

<script>
import { useDashboardStore } from '@/stores/dashboard'
import { mapState } from 'pinia'
import salesCharts from '@/component/dashbord/salesCharts.vue';

export default {
    name: 'Dashboard',
    data() {
        return {
            snackbar: this.summary?.lowStock > 0
        }
    },
    created() {
        // Store instance واحدة للأكشنز
        this.dashboardStore = useDashboardStore()
    },
    components: { salesCharts },
    computed: {
        // قراءة مباشرة من Pinia (Reactive)
        ...mapState(useDashboardStore, [
            'summary',
            'lastSales',
            'lowStock', 'daily', 'monthly'
        ]),

        NewSummar() {
            return this.summary =
                [
                    {
                        title: 'Today Sales',
                        value: `${this.summary.todaySales} EGP`,
                        icon: 'mdi-cash',
                        colors: 'green'
                    },
                    {
                        title: 'Today Profit',
                        value: `${this.summary.todayProfit} EGP`,
                        icon: 'mdi-trending-up',
                        colors: 'green'
                    },
                    {
                        title: 'Products',
                        value: this.summary.productsCount || 0,
                        icon: 'mdi-package-variant',
                        colors: 'blue'
                    },
                    {
                        title: 'Low Stock',
                        value: this.summary.lowStockCount || 0,
                        icon: 'mdi-alert',
                        colors: this.summary.lowStockCount > 0 ? 'red' : 'green'
                    }
                ]
        },





    },


    mounted() {
        this.loadDashboard()



    },

    methods: {
        async loadDashboard() {
            try {
                await Promise.all([
                    this.dashboardStore.fetchDashboardSummary(),
                    this.dashboardStore.fetchDashboardLastsales(),
                    this.dashboardStore.fetchDashboardLowStock(),
                    this.dashboardStore.getdaily(),
                    this.dashboardStore.getMonthly(),

                ])
            } catch (e) {
                console.error('Dashboard error:', e)
            }
        },

    }
}
</script>
