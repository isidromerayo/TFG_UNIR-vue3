<template>
    <div class="pagina-datos container">
    <h1>Mis datos</h1>
    <section v-if="usuario" class="detalle-curso card">
        <div class="perfil-datos">Nombre y apellidos</div>
        <div>{{ usuario.fullname }}</div>
        <div class="perfil-datos">Correo electrónico</div>
        <div>{{ usuario.username }}</div>
    </section>
    <section v-else class="detalle-curso card">
        <p>No has iniciado sesión.</p>
        <RouterLink to="/acceso">Accede a tu cuenta para ver tus datos</RouterLink>
    </section>
</div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getUser } from '../services/session'

interface UsuarioDatos {
    fullname?: string
    username?: string
}

export default defineComponent({
    name: 'MisDatosComponent',
    components: { RouterLink },
    setup() {
        const usuario = ref<UsuarioDatos | null>(null)
        const raw = getUser()
        if (raw) {
            try {
                usuario.value = JSON.parse(raw) as UsuarioDatos
            } catch {
                usuario.value = null
            }
        }
        return {
            usuario
        }
    }
})

</script>
