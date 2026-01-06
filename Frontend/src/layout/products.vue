<template>
    <v-container fluid>
        <!-- Search and Add -->
        <v-card rounded="xl" elevation="2">
            <!-- ===== Toolbar ===== -->
            <v-toolbar flat>
                <v-toolbar-title class="font-weight-bold">
                    Products
                </v-toolbar-title>

                <v-spacer />

                <v-text-field v-model="search" label="Search products" prepend-inner-icon="mdi-magnify"
                    density="compact" variant="outlined" hide-details style="max-width: 250px" @keyup="fetchProducts" />

                <v-btn color="primary" class="ml-2" prepend-icon="mdi-plus" @click="openCreateDialog"
                    v-if="role == 'ADMIN'">
                    Add Product
                </v-btn>
            </v-toolbar>

            <!-- ===== Data Table ===== -->
            <v-data-table-server :headers="headers" :items="products.data" :loading="loading"
                :items-per-page="pagination.limit" :page="pagination.page" :server-items-length="pagination.total"
                item-value="id" class="elevation-0" loading-text="Loading products..." @update:page="fetchProducts">

                <!-- ===== Actions Column ===== -->
                <template #item.actions="{ item }">
                    <v-tooltip text="Edit">
                        <template #activator="{ props }">
                            <v-btn v-bind="props" icon variant="text" color="primary" @click="openDialog(item)">
                                <v-icon size="20">mdi-pencil</v-icon>
                            </v-btn>
                        </template>
                    </v-tooltip>

                    <v-tooltip text="Delete">
                        <template #activator="{ props }">
                            <v-btn v-bind="props" icon variant="text" color="error" @click="confirmDelete(item)">
                                <v-icon size="20">mdi-delete</v-icon>
                            </v-btn>
                        </template>
                    </v-tooltip>
                </template>

                <!-- Empty State -->
                <template #no-data>
                    <v-empty-state icon="mdi-package-variant" title="No products found"
                        text="Try adding a new product" />
                </template>
            </v-data-table-server>
        </v-card>

        <!-- Dialog for Add/Edit -->
        <v-dialog v-model="dialog" max-width="720" persistent>
            <v-card rounded="xl">
                <!-- ===== Title ===== -->
                <v-card-title class="d-flex align-center">
                    <v-icon class="mr-2">
                        {{ editItem ? "mdi-pencil" : "mdi-plus" }}
                    </v-icon>
                    <span class="text-h6 font-weight-bold">
                        {{ editItem ? "Edit Product" : "Add Product" }}
                    </span>
                </v-card-title>

                <v-divider />

                <!-- ===== Form ===== -->
                <v-card-text>
                    <v-form ref="form" v-model="valid">
                        <v-row dense>
                            <v-col cols="12" md="6">
                                <v-text-field v-model="form.name" label="Product Name" :rules="[rules.required]"
                                    prepend-inner-icon="mdi-package-variant" />
                            </v-col>

                            <v-col cols="12" md="6">
                                <v-text-field v-model="form.sku" label="SKU" :rules="[rules.required]"
                                    prepend-inner-icon="mdi-barcode" />
                            </v-col>

                            <v-col cols="12" md="6">
                                <v-text-field v-model.number="form.costPrice" label="Cost Price" type="number"
                                    :rules="[rules.required, rules.positive]" prepend-inner-icon="mdi-cash" />
                            </v-col>

                            <v-col cols="12" md="6">
                                <v-text-field v-model.number="form.sellingPrice" label="Selling Price" type="number"
                                    :rules="[rules.required, rules.price]" prepend-inner-icon="mdi-cash-plus" />
                            </v-col>

                            <v-col cols="12" md="6">
                                <v-text-field v-model.number="form.quantity" label="Quantity" type="number"
                                    prepend-inner-icon="mdi-database" />
                            </v-col>

                            <v-col cols="12" md="6">
                                <v-text-field v-model.number="form.minStock" label="Min Stock" type="number"
                                    prepend-inner-icon="mdi-alert" />
                            </v-col>

                            <v-col cols="12">
                                <v-text-field v-model="form.location" label="Location"
                                    prepend-inner-icon="mdi-map-marker" />
                            </v-col>

                            <v-col cols="12">
                                <v-textarea v-model="form.description" label="Description" auto-grow rows="2" />
                            </v-col>
                        </v-row>
                    </v-form>
                </v-card-text>

                <v-divider />

                <!-- ===== Actions ===== -->
                <v-card-actions v-if="role == 'ADMIN'">
                    <v-spacer />
                    <v-btn variant="text" @click="closeDialog">
                        Cancel
                    </v-btn>
                    <v-btn color="primary" :loading="saving" @click="saveProduct">
                        {{ editItem ? "Update" : "Create" }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

    </v-container>
</template>

<script>
import { mapState } from "pinia";
import { useProductStore } from "@/stores/products";
import { useAuthStore } from "@/stores/auth";
export default {
    name: "ProductsPage",
    data() {
        return {
            search: "",
            dialog: false,
            editItem: null,
            saving: false,
            valid: false,
            form: this.emptyForm(),
            rules: {
                required: v => !!v || "Required",
                positive: v => v >= 0 || "Must be positive",
                price: v =>
                    v >= this.form.costPrice || "Selling must be ≥ cost",
            }, headers: [
                { title: "Name", value: "name", align: 'center' },
                { title: "Unique name", value: "sku", align: 'center' },
                { title: "Cost", value: "costPrice", align: 'center' },
                { title: "Price", value: "sellingPrice", align: 'center' },
                { title: "Qty", value: "quantity" },
                { title: "Location", value: "location", align: 'center' },
                { title: "Actions", value: "actions", sortable: false, align: 'center' },
            ],
            pagination: {
                page: 1,
                limit: 20,
                total: 0,
            },
        };
    },
    computed: {
        ...mapState(useProductStore, ["products", "loading"]),
        ...mapState(useAuthStore, ["role"]),

    },

    methods: {
        emptyForm() {
            return {
                name: "",
                sku: "",
                costPrice: 0,
                sellingPrice: 0,
                quantity: 0,
                minStock: 5,
                location: "",
                description: "",
            }
        },

        openCreateDialog() {
            this.editItem = null
            this.form = this.emptyForm()
            this.dialog = true
        },

        openDialog(item) {
            this.editItem = item
            this.form = { ...item }
            this.dialog = true
        },

        closeDialog() {
            this.dialog = false
            this.$nextTick(() => {
                this.form = this.emptyForm()
                this.$refs.form?.resetValidation()
            })
        },
        fetchProducts() {
            const productStore = useProductStore();
            productStore.fetchProducts(this.pagination.page, this.pagination.limit, this.search)
        },
        async saveProduct() {
            this.saving = true;
            const productStore = useProductStore();
            try {
                if (this.editItem) {
                    await productStore.updateProduct(this.editItem.id, this.form);
                } else {
                    await productStore.addProduct(this.form);
                    this.fetchProducts()
                }
                this.closeDialog();
            } catch (error) {
                console.error("Error saving product:", error);
            } finally {
                this.saving = false;
            }
        }
    },
    mounted() {
        this.fetchProducts()
    },
};
</script>