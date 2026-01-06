<template>
    <!-- Sidebar -->
    <v-navigation-drawer v-model="drawer" app permanent width="100%" color="blue-darken-2" location="end">
        <v-list>
            <v-list-item class="px-4 py-3">

            </v-list-item>

            <v-divider />

            <!-- Menu -->
            <v-list-item v-for="item in filteredMenu" :key="item.title" :to="item.to" link class="my-6">
                <!-- <v-list-item-icon> -->
                <v-icon>{{ item.icon }}</v-icon> <span class="d-lg-inline d-none">{{ item.title }}</span>

                <!-- </v-list-item-icon> -->
            </v-list-item>
        </v-list>
    </v-navigation-drawer>
</template>
<script>
export default {
    name: 'slideBar',
    data() {
        return {
            drawer: true,
            filteredMenu: [
                { title: 'Dashboard', icon: 'mdi-view-dashboard-outline', to: '/dashboard', roles: ['ADMIN'] },
                { title: 'Products', icon: 'mdi-cart-outline', to: '/product', roles: ['ADMIN', 'USER'] },
                { title: 'sales', icon: 'mdi-cash-register', to: '/sales', roles: ['ADMIN', 'USER'] },
                { title: 'Users', icon: 'mdi-account-multiple-outline', to: '/users', roles: ['ADMIN'] },
                { title: 'Loges', icon: 'mdi-clipboard-outline', to: '', roles: ['ADMIN'] },
            ],
        };
    },
    computed: {
        userRole() {
            return sessionStorage.getItem('role');
        },
        filteredMenus() {
            return this.filteredMenu.filter(item => item.roles.includes(this.userRole));
        },
    },
};
</script>