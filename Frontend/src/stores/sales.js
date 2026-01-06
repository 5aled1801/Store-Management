import { defineStore } from "pinia";
import * as saleService from "../service/sales.js";

export const useSalesStore = defineStore("sales", {
    state: () => ({
        sales: [],
        loading: false,
    }),
    actions: {
        async fetchSales() {
            this.loading = true;
            try {
                const response = await saleService.getSales();
                this.sales = response.data;

            } catch (error) {
                throw error.response?.message;
            } finally {
                this.loading = false;

            }
        },
        async addNewSale(notes, cart) {
            this.loading = true;
            try {
                await saleService.addSale(notes, cart);
                await this.fetchSales();
            } catch (error) {
                throw error
            } finally {
                this.loading = false;
            }
        },
        async cancelSale(id) {
            this.loading = true;
            try {
                await saleService.cancelsale(id);
                await this.fetchSales();
            } catch (error) {
                throw error.response?.message;
            } finally {
                this.loading = false;
            }
        },
        async getSaleInvoice(id) {
            this.loading = true;
            try {
                const response = await saleService.getsaleinvoice(id);
                const blob = new Blob([response.data], { type: 'application/pdf' });
                const link = document.createElement('a');
                link.href = window.URL.createObjectURL(blob);
                link.download = `invoice_${id}.pdf`;
                link.click();
                window.URL.revokeObjectURL(link.href);
            } catch (error) {
                console.error("Error downloading invoice:", error);
            } finally {
                this.loading = false;
            }
        }
    }
})