import API from "@/utils/axios.js";

export const getProducts = async (page, limit, search) => {
    return await API.get("/products?page=" + page + "&limit=" + limit + "&search=" + search);
}
export const putProudct = async (id, formData) => {
    return await API.put(`/products/${id}`, {
        name: formData.name,
        sku: formData.sku,
        costPrice: formData.costPrice,
        sellingPrice: formData.sellingPrice,
        quantity: formData.quantity,
        minStock: formData.minStock,
        description: formData.description,
        location: formData.location
    });
}
export const AddProudct = async (product) => {
    return await API.post("/products", {
        name: product.name,
        sku: product.sku,
        costPrice: product.costPrice,
        sellingPrice: product.sellingPrice,
        quantity: product.quantity,
        minStock: product.minStock,
        description: product.description,
        location: product.location
    });
}
export const deleteProudct = async (id) => {
    return await API.delete(`/products/${id}`);
}