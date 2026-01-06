import { defineStore } from "pinia";
import * as userControl from "../service/users.js";
export const useUserControlStore = defineStore("userControl", {
    state: () => ({
        users: [],
        loading: false,
    }),
    actions: {
        async init() {
            if (this.loaded) return
            await this.fetchUsers()
            this.loaded = true
        },
        async fetchUsers() {
            this.loading = true
            try {
                console.log("im here");
                const response = await userControl.getUsers();
                console.log("the response", response);
                this.users = response.data;
                this.loading = false
            } catch (error) {
                throw error.response?.data?.error;
            }
        },
        async editUsers(id, name, email, role, isDeleted) {
            try {
                await userControl.edituser(id, name, email, role, isDeleted);
            } catch (error) {
                throw error.response?.data?.error;
            }
        },
        async deleteUser(id) {
            try {
                await userControl.deleteuser(id);
                this.users = this.users.filter(user => user.id !== id);
            }
            catch (error) {
                throw error.response?.data?.error;
            }
        },
    }
})