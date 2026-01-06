<template>
    <v-container>

        <!-- <v-row class="mb-4">
            <v-col cols="12" class="d-flex justify-space-between align-center">
                <div>
                    <div class="text-h6 font-weight-bold">Sales</div>
                    <div class="text-caption text-grey">All store sales</div>
                </div>

                <v-btn color="primary" @click="saleDialog = true">
                    <v-icon start>mdi-cash-register</v-icon>
                    New Sale
                </v-btn>
            </v-col>
        </v-row> -->
        <v-card rounded="xl">
            <v-toolbar flat>
                <v-toolbar-title class="font-weight-bold">
                    Sales
                </v-toolbar-title>
                <v-btn color="primary" @click="saleDialog = true">
                    <v-icon start>mdi-cash-register</v-icon>
                    New Sale
                </v-btn>
            </v-toolbar>
            <v-data-table-server :items="sales.data" :headers="headers" :loading="loading">
                <template #item.actions="{ item }">
                    <v-tooltip text="Invoice PDF">
                        <template #activator="{ props }" v-if="item.status !== 'CANCELLED'">
                            <v-btn v-bind="props" variant="text" color="blue" icon @click="downloadPDF(item.id)">
                                <v-icon>mdi-file-pdf-box</v-icon>
                            </v-btn>
                        </template>
                    </v-tooltip>

                    <v-tooltip text="Cancel Sale" v-if="item.status !== 'CANCELLED'">
                        <template #activator="{ props }">
                            <v-btn v-bind="props" icon color="red" variant="text" @click="cancelSale(item.id)">
                                <v-icon>mdi-delete</v-icon>
                            </v-btn>
                        </template>
                    </v-tooltip>
                    <p v-else class="text-red">CANCELLED</p>
                </template>
            </v-data-table-server>
        </v-card>
        <v-dialog v-model="saleDialog" max-width="900">
            <v-card>

                <!-- ===== HEADER ===== -->
                <v-card-title class="d-flex justify-space-between align-center">
                    <div>
                        <div class="text-h6 font-weight-bold">New Sale</div>
                        <div class="text-caption text-grey">Create new invoice</div>
                    </div>
                    <v-btn icon @click="saleDialog = false">
                        <v-icon>mdi-close</v-icon>
                    </v-btn>
                </v-card-title>

                <v-divider />

                <!-- ===== CONTENT ===== -->
                <v-card-text>

                    <!-- Add Product -->
                    <v-autocomplete :items="products.data" item-title="name" item-value="id" label="Add Product"
                        variant="outlined" clearable @update:modelValue="addProduct" />

                    <!-- Cart Table -->
                    <v-table class="mt-4">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th width="120">Qty</th>
                                <th>Price</th>
                                <th>Total</th>
                                <th class="text-center">Remove</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr v-for="item in cart" :key="item.id">
                                <td>{{ item.name }}</td>

                                <td>
                                    <v-text-field v-model.number="item.quantity" type="number" min="1" density="compact"
                                        hide-details />
                                </td>

                                <td>{{ item.sellingPrice }} EGP</td>

                                <td class="font-weight-bold">
                                    {{ item.sellingPrice * item.quantity }} EGP
                                </td>

                                <td class="text-center">
                                    <v-btn icon size="small" color="red" @click="removeItem(item.id)">
                                        <v-icon>mdi-delete</v-icon>
                                    </v-btn>
                                </td>
                            </tr>

                            <tr v-if="!cart.length">
                                <td colspan="5" class="text-center text-grey pa-6">
                                    No products added
                                </td>
                            </tr>
                        </tbody>
                    </v-table>

                    <v-divider class="my-4" />

                    <!-- Total -->
                    <div class="d-flex justify-end text-h6 font-weight-bold">
                        Total: {{ total }} EGP
                    </div>

                </v-card-text>

                <!-- ===== ACTIONS ===== -->
                <v-card-actions>
                    <v-spacer />
                    <v-btn variant="text" @click="saleDialog = false">Cancel</v-btn>
                    <v-btn color="primary" :disabled="!cart.length" @click="saveSale">
                        Confirm Sale
                    </v-btn>
                </v-card-actions>

            </v-card>
        </v-dialog>


    </v-container>
</template>
<script>
import { mapState } from 'pinia';
import { useAuthStore } from '@/stores/auth';
import { useSalesStore } from '@/stores/sales';
import { useProductStore } from '@/stores/products';

export default {
    data() {
        return {
            headers: [
                { title: "#", value: "id", align: 'center' },
                { title: "Date", value: "createdAt", align: 'center' },
                { title: "product", value: "Product", align: 'center' },
                { title: "Total", value: "totalSelling", align: 'center' },
                { title: "Profit", value: "profit", align: 'center' },
                { title: "User", value: "user.name", align: 'center' },
                { title: "Actions / status", value: "actions", sortable: false, align: 'center' },
            ],
            saleDialog: false,
            // itemProduct: '',
            cart: [],
            // Allproducts: []


        }
    }, computed: {
        ...mapState(useAuthStore, ['role']),
        ...mapState(useSalesStore, ['loading', 'sales',]),
        ...mapState(useProductStore, ['products']),
        total() {
            return this.cart.reduce(
                (sum, item) => sum + item.sellingPrice * item.quantity,
                0
            )
        },


    },
    beforeCreate() {
        useSalesStore().fetchSales()
    },
    methods:
    {
        addProduct(productId) {
            if (!productId) return
            const product = this.products.data.find(p => p.id === productId)
            if (!product) return
            const exists = this.cart.find(i => i.id === product.id)
            if (exists) {
                exists.quantity++
            } else {
                this.cart.push({
                    id: product.id,
                    name: product.name,
                    sellingPrice: product.sellingPrice,
                    quantity: 1
                })
            }
        },
        removeItem(id) {
            this.cart = this.cart.filter(i => i.id !== id)
        },
        async saveSale() {
            const saleApi = useSalesStore()
            try {

                await saleApi.addNewSale("sale",
                    this.cart.map(i => ({
                        productId: i.id,
                        quantity: i.quantity
                    }))
                )
            } catch (e) {
                console.log(e)
            } finally {
                this.saleDialog = false
            }

        },
        async downloadPDF(id) {
            const saleApi = useSalesStore()
            try {
                await saleApi.getSaleInvoice(id)
            } catch (e) {
                return e
            }
        },
        async cancelSale(id) {
            const saleApi = useSalesStore()

            try {
                await saleApi.cancelSale(id)
                saleApi.fetchSales()
                console.log(this.sales);

            } catch (e) {
                return e
            }
        }

    }
}
</script>