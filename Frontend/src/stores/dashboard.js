import { defineStore } from "pinia";
import * as dashboard from "../service/dashboard.js";

export const useDashboardStore = defineStore("dashboard", {
    state: () => ({
        summary: [],
        lastSales: [],
        lowStock: [],
        loaded: false,
        daily: [],
        monthly: []
    }),
    actions: {
        async init() {
            if (this.loaded) return
            await Promise.all([
                this.fetchDashboardSummary(),
                this.fetchDashboardLowStock(),
                this.fetchDashboardLastsales(),
                this.getMonthly(),
                this.getdaily()
            ])
            this.loaded = true
        },
        async fetchDashboardSummary() {
            try {
                const response = await dashboard.getDashboardSummary();
                this.summary = response.data

            } catch (error) {
                throw error.response?.data?.error;
            }
        },
        async fetchDashboardLastsales() {
            try {
                const response = await dashboard.getDashboardLastsales();
                this.lastSales = response.data;
            } catch (error) {
                throw error.response?.data?.error;
            }
        },
        async fetchDashboardLowStock() {
            try {
                const response = await dashboard.getDashboardLowStock();
                this.lowStock = response.data;
            } catch (error) {
                throw error.response?.data?.error;
            }
        },
        async getdaily() {
            this.loaded = true;
            try {
                const res = await dashboard.dailyReport();
                this.daily = res.data
            } catch (e) {
                throw error.message
            } finally { this.loaded = false }
        }, async getMonthly() {
            this.loaded = true;
            try {
                const res = await dashboard.monthlyReport();
                this.monthly = res.data
            } catch (e) {
                throw error.message
            } finally { this.loaded = false }
        }
    }
})