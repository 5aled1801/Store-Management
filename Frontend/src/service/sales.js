import API from "@/utils/axios";

export const getSales = async () => {
    return await API.get("/sales");

}
export const addSale = async (notes, items) => {
    return await API.post("/sales", { notes: notes, items: items });
}
export const cancelsale = async (id) => {
    return await API.patch(`/sales/${id}/cancel`);
}
export const getsaleinvoice = async (id) => {
    return await API.get(`/${id}/invoice/pdf`, {
        responseType: 'blob'
    })
}
