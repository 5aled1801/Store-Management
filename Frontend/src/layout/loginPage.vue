<template>
    <v-container fluid class=" d-flex align-center justify-center">
        <v-row align="center" justify="center">
            <v-col cols="12" sm="8" md="4">
                <v-card elevation="10" rounded="xl">
                    <v-card-title class="text-h5 text-center justify-center">
                        Welcome Back 👋
                    </v-card-title>

                    <v-card-subtitle class="text-center mb-4">
                        Sign in to your account
                    </v-card-subtitle>

                    <v-card-text>
                        <v-form>
                            <v-text-field label="Email" variant="outlined" prepend-inner-icon="mdi-email-outline"
                                density="comfortable" rounded="lg" v-model.trim="email" @input="errorMess = null" />

                            <v-text-field label="Password" :type="show ? 'text' : 'password'" variant="outlined"
                                :append-inner-icon="show ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
                                @click:append-inner="show = !show" prepend-inner-icon="mdi-lock-outline"
                                density="comfortable" rounded="lg" v-model.trim="password" @input="errorMess = null" />

                            <p v-if="errorMess" style="color: red;">{{ errorMess }}
                            </p>
                            <v-btn color="primary" size="large" block rounded="lg" class="mt-4" @click="login">
                                Login
                            </v-btn>
                        </v-form>
                    </v-card-text>

                    <v-divider />


                </v-card>
            </v-col>
        </v-row>
    </v-container>
</template>


<script>
import { useAuthStore } from '@/stores/auth.js';
import { mapState } from 'pinia';
import { useProductStore } from '@/stores/products';
export default {
    name: 'loginPage',
    data() {
        return {
            email: '',
            password: '', errorMess: null,
            show: false
        }
    },
    computed: {
        ...mapState(useAuthStore, ['role']),
        // ...mapState(useProductStore,[''])

    },
    methods: {
        async login() {
            const authStore = useAuthStore();
            try {
                await authStore.login(this.email, this.password);
                this.errorMess = null;
                if (this.role === 'ADMIN') {
                    this.$router.push('/dashboard');
                    useProductStore().fetchProducts()
                } else if (this.role === 'USER') {
                    this.$router.push('/product');
                }
                // this.$router.push('/dashboard');
            } catch (err) {
                this.errorMess = err;

            }
        }
    }
}
</script>
<style scoped>
.v-container {
    transform: translate(-50%, -50%);
    top: 50%;
    left: 50%;
    position: absolute;
}
</style>