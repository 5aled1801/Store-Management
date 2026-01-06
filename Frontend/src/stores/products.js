import { defineStore } from "pinia";
import * as service from "../service/products.js";

export const useProductStore = defineStore("products", {
    state: () => ({
        products: [],
        pagination: {},
        loading: false
    }),
    actions: {
        async fetchProducts(page, limit, search) {
            this.loading = true;
            try {

                const response = await service.getProducts(page, limit, search);
                this.products = response.data;
                this.pagination = response.pagination;
                this.loading = false;

            } catch (error) {
                throw error.response?.data?.error;
            }
        },
        async updateProduct(id, formData) {
            this.loading = true;

            try {
                await service.putProudct(id, formData);
                this.fetchProducts();
                this.loading = false;

            } catch (error) {
                throw error.response?.data?.error;
            }
        },

        async addProduct(form) {
            this.loading = true;
            try {
                await service.AddProudct(form);
                this.fetchProducts();
                this.loading = false;

            } catch (error) {
                // throw error.response?.data?.error;
                console.log(error)
            }

        },
        async deleteProduct(id) {
            this.loading = true;

            try {
                await service.deleteProudct(id);
                this.fetchProducts(); this.loading = false;

            } catch (error) {
                throw error.response?.data?.error;
            }
        }
    }
}
);