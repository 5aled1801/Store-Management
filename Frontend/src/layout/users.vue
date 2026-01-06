<template>
    <v-container fluid>

        <!-- ===== HEADER ===== -->
        <v-row class="mb-4">
            <v-col cols="12" class="d-flex justify-space-between align-center">

                <!-- LEFT -->
                <div>
                    <div class="text-h6 font-weight-bold d-flex align-center">
                        <v-icon class="me-2" color="primary">mdi-account-group</v-icon>
                        Users
                    </div>
                    <div class="text-caption text-grey">
                        Manage all users and their roles
                    </div>
                </div>

                <!-- RIGHT -->
                <v-btn color="primary" elevation="2" rounded @click="openCreate">
                    <v-icon start>mdi-plus</v-icon>
                    Add User
                </v-btn>

            </v-col>
        </v-row>

        <v-card elevation="3">
            <!-- <v-progress-linear v-if="loading" indeterminate /> -->

            <!-- ===== TABLE ===== -->

            <v-data-table :headers="[
                { title: '#', value: 'index', align: 'center' },
                { title: 'Name', value: 'name', align: 'center' },
                { title: 'Email', value: 'email', align: 'center' },
                { title: 'Role', value: 'role', align: 'center' },
                { title: 'Status', value: 'isActive', align: 'center' },
                { title: 'Actions', value: 'actions', sortable: false, align: 'center' }
            ]" :items="users" :loading="loading" class="elevation-1">
                <template #item.index="{ index }">
                    {{ index + 1 }}
                </template>

                <template #item.role="{ item }">
                    <v-chip :color="item.role === 'ADMIN' ? 'primary' : 'grey'" small>
                        {{ item.role }}
                    </v-chip>
                </template>

                <template #item.isActive="{ item }">
                    <v-chip :color="item.isActive ? 'green' : 'red'" small>
                        {{ item.isActive ? 'Active' : 'Inactive' }}
                    </v-chip>
                </template>

                <template #item.actions="{ item }">
                    <v-tooltip text="Edit">
                        <template #activator="{ props }">
                            <v-btn v-bind="props" variant="text" icon color="primary" @click="editUser(item)">
                                <v-icon>mdi-pencil</v-icon>
                            </v-btn>
                        </template>
                    </v-tooltip>

                    <v-tooltip text="Delete">
                        <template #activator="{ props }">
                            <v-btn v-bind="props" variant="text" icon color="error" @click="deleteUser(item.id)">
                                <v-icon>mdi-delete</v-icon>
                            </v-btn>
                        </template>
                    </v-tooltip>
                </template>

                <template #no-data>
                    <v-empty-state icon="mdi-account-off" title="No users found"
                        text="You can add new users by clicking 'Add User'" />
                </template>
            </v-data-table>


            <div v-if="!users.length && !loading" class="text-center text-grey pa-6">
                No users found
            </div>

        </v-card>

        <!-- ===== DIALOG (CREATE / EDIT) ===== -->
        <v-dialog v-model="dialog" max-width="500">
            <v-card>
                <v-card-title>
                    {{ form.id ? openPasw ? 'Reset Password' : 'Edit User' : 'Add User' }}
                </v-card-title>

                <v-card-text v-if="!openPasw">
                    <v-text-field v-model="form.name" label="Name" />
                    <v-text-field v-model="form.email" label="Email" />
                    <v-text-field v-model="form.password" label="password" v-if="!this.form.id" />
                    <v-select v-model="form.role" :items="['ADMIN', 'USER']" label="Role" />
                    <v-switch v-model="form.isDeleted" label="Active" />
                </v-card-text>
                <v-card-text v-if="openPasw">
                    <v-text-field v-model="RestPasw" label="New password" />
                </v-card-text>

                <v-card-actions>
                    <v-spacer />
                    <v-btn variant="text" @click="dialog = false; openPasw = false; this.RestPasw = ''">Cancel</v-btn>
                    <v-btn color="primary" @click="saveUser">
                        Save
                    </v-btn>

                    <v-btn color="red" @click="openPasw = !openPasw" v-if="this.form.id && !openPasw">rest
                        Password</v-btn>
                </v-card-actions>

            </v-card>

        </v-dialog>


    </v-container>
</template>

<script>
import { useUserControlStore } from '@/stores/userControl'
import { useAuthStore } from '../stores/auth';
import { mapState } from 'pinia'

export default {
    name: 'Users',

    data() {
        return {
            dialog: false,
            openPasw: false,
            RestPasw: '',
            form: {
                id: null,
                name: '',
                email: '',
                role: 'cashier',
                isDeleted: true
            }
        }
    },

    created() {
        this.usersStore = useUserControlStore()
        this.Authstore = useAuthStore()
    },

    computed: {
        ...mapState(useUserControlStore, ['users', 'loading']),
        user() {
            return this.users
        },


    },

    mounted() {
        this.usersStore.init()
        // this.usersStore.fetchUsers()
    },

    methods: {
        openCreate() {
            this.form = {
                id: null,
                name: '',
                email: '',
                password: '',
                role: 'ADMIN',
                active: true
            }
            this.dialog = true
        },

        editUser(user) {
            this.form = { ...user }
            this.dialog = true
        },

        async saveUser() {
            if (this.form.id) {
                if (!this.openPasw) {
                    this.loading = true
                    await this.usersStore.editUsers(this.form)
                    this.loading = false
                } else {
                    this.loading = true
                    await this.Authstore.restPassword(this.form.email, this.RestPasw)
                    this.dialog = false
                    this.openPasw = false
                    this.RestPasw = ""
                    this.loading = false
                }

            } else {

                await this.Authstore.register(this.form.name, this.form.email, this.form.password, this.form.role)
                this.getUSersAgain()


            }
            this.dialog = false
        },
        getUSersAgain() {

            this.usersStore.fetchUsers()
        },

        async deleteUser(id) {
            if (confirm('Delete this user?')) {
                await this.usersStore.deleteUser(id)
            }
        }
    }
}
</script>
