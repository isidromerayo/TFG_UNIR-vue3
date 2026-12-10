<template>
    <div class="container pagina-datos">

        <div class="col-lg-8">
            <form action="" class="signup-form" @submit.prevent="onRegister">
                <h1 class="title">Registro de usuario</h1>
                <div class="row">
                    <div class="col-md-6 form-group">
                        <label for="nombre" class="label">Nombre (*)</label>
                        <input type="text" class="form-control" id="nombre" name="nombre" v-model="formData.nombre"
                            placeholder="indique su nombre" autocomplete="given-name" aria-describedby="nombre-error"
                            :class="{ error: formError.nombre }" />
                        <span v-if="formError.nombre" id="nombre-error" role="alert" class="error-form">{{ formError.nombre }}</span>
                    </div>
                    <div class="col-md-8 form-group">
                        <label for="apellidos" class="label">Apellidos (*)</label>
                        <input type="text" class="form-control" id="apellidos" name="apellidos" v-model="formData.apellidos"
                            placeholder="indique sus apellidos" autocomplete="family-name" aria-describedby="apellidos-error"
                            :class="{ error: formError.apellidos }" />
                            <span v-if="formError.apellidos" id="apellidos-error" role="alert" class="error-form">{{ formError.apellidos }}</span>

                    </div>
                    <div class="col-md-8 form-group">
                        <label for="email" class="label">Correo electrónico (*)</label>
                        <input type="email" class="form-control" id="email" name="email" v-model="formData.email"
                            placeholder="indique su correo electrónico" autocomplete="email" spellcheck="false"
                            aria-describedby="email-error"
                            :class="{ error: formError.email }" />
                            <span v-if="formError.email" id="email-error" role="alert" class="error-form">{{ formError.email }}</span>

                    </div>
                    <div class="col-md-6 form-group">
                        <label for="pass" class="label">Contraseña (*)</label>
                        <input type="password" class="form-control" id="pass" name="pass" v-model="formData.password"
                            placeholder="indique su contraseña" autocomplete="new-password"
                            aria-describedby="pass-hint pass-error"
                            :class="{ error: formError.password }" />
                            <small id="pass-hint" class="form-text text-muted">{{ passwordLengthHint }}</small>
                            <span v-if="formError.password" id="pass-error" role="alert" class="error-form">{{ formError.password }}</span>


                    </div>
                    <div class="col-md-8 form-group info-form">
                        (*) campos obligatorios
                    </div>
                    <div class="text-center signup-form-button">
                        <!-- F3.3: loading ya existente ahora gobierna el boton (doble-submit) -->
                        <button type="submit" class="btn btn-primary" :disabled="loading">
                            <span v-if="loading" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>Registrar
                        </button>
                        <button type="button" class="btn btn-warning borrar-form"
                            @click="borrarForm">Borrar</button>
                    </div>

                </div>

            </form>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router';

import * as Yup from 'yup'
import api from '../utils/api';
import Swal from 'sweetalert2';
import {
    PASSWORD_LENGTH_HINT,
    passwordSchema,
} from '../utils/passwordPolicy';

export default defineComponent({
    name: 'RegistroComponent',
    setup() {
        const formData = ref({ nombre: '', apellidos: '', email: '', password: '' })
        const formError: {[index: string]:any} = ref({ nombre: '', apellidos: '', email: '', password: '' });
        const loading = ref(false)

        const router = useRouter()

        const schemaForm = Yup.object().shape({
            nombre: Yup.string().required(),
            apellidos: Yup.string().required(),
            email: Yup.string().email().required(),
            password: passwordSchema,

        })
        const borrarForm = () => {
            formData.value = { nombre: '', apellidos: '', email: '', password: '' }
            formError.value = { nombre: '', apellidos: '', email: '', password: '' }
        }
        const onRegister = async () => {
            if (loading.value) {
                return
            }
            formError.value = { nombre: '', apellidos: '', email: '', password: '' };
            loading.value = true;
            console.log('Form data:', formData.value);
            try {
                await schemaForm.validate(formData.value, { abortEarly: false, strict: false })
                try {
                    console.log('Sending POST request to usuarios');
                    api.post(`usuarios`, formData.value).then(response => {
                        console.log('Response:', response);
                        loading.value = false
                        Swal.fire('Alta', 'Se ha registrado su usuario correctamente, recibirá un correo para confirmar el alta');
                        borrarForm()
                        void router.push("/acceso")
                    }).catch(error => {
                        console.error('Error:', error);
                        loading.value = false
                        Swal.fire(
                            'Alta de usuario',
                            'Ha habido problemas con su registro: ' + error.response.data.message,
                            'error'
                        )
                        console.log(error.response.data.message)
                    })
                } catch (error) {
                    console.error('Error:', error);
                    loading.value = false
                }
            } catch (e: any) {
                console.dir(e)
                loading.value = false
                e.inner.forEach((element:{[index: string]:any}) => {
                    formError.value[element.path] = element.message
                });
                // F3.3: foco al primer campo con error (orden de tabulacion)
                const primerError = ['nombre', 'apellidos', 'email', 'password']
                    .find((campo) => formError.value[campo])
                if (primerError) {
                    const id = primerError === 'password' ? 'pass' : primerError
                    setTimeout(() => document.getElementById(id)?.focus())
                }
            }
        }
        return {
            formData,
            formError,
            loading,
            borrarForm,
            onRegister,
            passwordLengthHint: PASSWORD_LENGTH_HINT
        }
    }
})
</script>

<style lang="css">
.form-control.error {
    border-color: #faa;
    background-color: #ffeded;
}

.error {
    color: red;
}
</style>