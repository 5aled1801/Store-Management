import API from '@/utils/axios.js';


export const getDashboardSummary = async () => {
    return await API.get("/dashboard/summary");
}
export const getDashboardLastsales = async () => {
    return await API.get("/dashboard/latest-sales");
}
export const getDashboardLowStock = async () => {
    return await API.get("/dashboard/low-stock");
}
export const dailyReport = async () => {
    return await API.get('/reports/daily')
}
export const monthlyReport = async () => {
    return await API.get('/reports/monthly')
}