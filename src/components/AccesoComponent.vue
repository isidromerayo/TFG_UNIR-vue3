<template>
    <div class="pagina-datos container">
        <h1>Acceso a tu cuenta en el portal TFG</h1>
        <div class="col-lg-8">
            <form class="form-signin" @submit.prevent="loginUsuario">
                <div>
                    <label for="inputEmail" class="visually-hidden">Email address</label>
                    <input type="email" id="inputEmail" name="email" v-model="formLogin.email" class="form-control"
                        placeholder="Email address" required spellcheck="false" autocomplete="email">
                </div>
                <div>
                    <label for="inputPassword" class="visually-hidden">Password</label>
                    <input type="password" id="inputPassword" name="password" v-model="formLogin.password"
                        class="form-control" placeholder="Password" required autocomplete="current-password">
                </div>
                <div>
                    <button class="btn btn-primary btn-login" type="submit" :disabled="enviando">
                        <span v-if="enviando" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>Acceso
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import { setUser , setToken } from '../services/session'

import api from '../utils/api';
import { authErrorMessage } from '../utils/api-error';
import Swal from 'sweetalert2';

export default defineComponent({
    name: 'AccesoComponent',
    setup() {
        const router = useRouter()
        const formLogin = ref({ email: '', password: '' })
        const formError = ref({});
        // F3.3: sin doble-submit durante la peticion
        const enviando = ref(false)

        // Removed unused schemaForm assignment

        const loginUsuario = () => {
            if (enviando.value) {
                return
            }
            enviando.value = true
            api.post(`auth`, formLogin.value).then(response => {
                enviando.value = false
                Swal.fire('Acceso', 'Logeado correctamente');
                setToken(response.data.token);
                setUser(JSON.stringify(response.data));
                void router.replace('/mis-cursos')
            }).catch(error => {
                enviando.value = false
                // 401 credenciales · 403 sin permiso · 429 con Retry-After:
                // el backend solo devuelve el token en el cuerpo del 200,
                // todos los fallos se discriman por estado HTTP aquí.
                Swal.fire('Problemas acceso', authErrorMessage(error), 'error');

            })

        }

        return {
            loginUsuario,
            formLogin,
            formError,
            enviando
        }
    }
})

</script>