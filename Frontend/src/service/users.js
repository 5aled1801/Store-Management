import API from '@/utils/axios.js';

export const getUsers = async () => {
    return await API.get('/users');
}
export const edituser = async (id, name, email, role, isDeleted) => {
    return await API.put(`/users/${id}`, { id: this.id, name: this.name, email: this.email, role: this, role, isDeleted: this.isDeleted });
}
export const deleteuser = async (id) => {
    return await API.delete(`/users/${id}`);
}