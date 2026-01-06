import { defineStore } from 'pinia'
import * as service from '../service/auth.js'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: sessionStorage.getItem('user') || null,
    token: sessionStorage.getItem('token') || null,
    role: sessionStorage.getItem('role') || null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
  },
  actions: {
    async login(email, password) {
      try {
        const res = await service.login(email, password);
        this.token = res.data.token;
        this.user = res.data.name;
        this.role = res.data.role;
        sessionStorage.setItem('user', this.user);
        sessionStorage.setItem('role', this.role);
        sessionStorage.setItem('token', this.token);
      } catch (error) {
        throw error.response?.data?.error;
      }

    },
    async register(name, email, password, role) {
      try {
        await service.register(name, email, password, role);

      } catch (error) {
        throw error.response?.data?.error;
      }
    },
    async restPassword(email, newPasw) {
      try {
        await service.RestPassword(email, newPasw);

      } catch (error) {
        throw error.response?.data?.error;
      }
    },
    logout() {
      this.user = null;
      this.token = null;
      this.role = null;
      sessionStorage.removeItem('user');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('role');
    },
  }
})
