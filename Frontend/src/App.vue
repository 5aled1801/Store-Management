<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>
<script>
import slideBar from './component/global/slideBar.vue';
export default {
  name: 'App',
  created() {

  },
  components: {
    slideBar
  },

  methods: {
    logout() {
      sessionStorage.clear();
      location.reload();
      this.$router.push('/login');
    }
  }
}


</script>
<template>
  <v-app class="d-flex">
    <slideBar v-if="$route.name !== 'login'" />
    <v-main class="flex-grow-1 ">
      <!-- Top Bar -->
      <v-app-bar color="blue-darken-2" v-if="$route.name !== 'login'" style="z-index: 10000;">
        <v-spacer />
        <h3 style="font-family: cursive;
    font-weight: 100;">Store App</h3>
        <v-spacer />
        <v-btn icon @click="logout">
          <v-icon>mdi-logout</v-icon>
        </v-btn>
      </v-app-bar>

      <!-- Page Content -->
      <v-container fluid class="pa-6">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>
<style>
@media (min-width: 600px) {
  .v-main {
    width: 90% !important;
  }

}
</style>