import API from '@/utils/axios';

export const login = async (email, password) => {
    return await API.post(`/auth/login?email=${email}&password=${password}`);
}
export const register = async (name, email, password, role) => {
    return await API.post("/auth/register", { name, email, password, role });
}

export const RestPassword = async (email, newPassword) => {
    return await API.post(`/auth/reset-password`, { email, newPassword });
}