<template>
    <div class="pagina-datos container">
    <h1>Mis cursos</h1>
    <section v-if="!tieneSesion" class="detalle-curso card">
        <p>No has iniciado sesión.</p>
        <RouterLink to="/acceso">Accede a tu cuenta para ver tus cursos</RouterLink>
    </section>
    <section v-else-if="cursos.length > 0" class="detalle-curso card">
        <div v-for="curso in cursos" :key="curso.id">
            <h2>{{ curso.titulo }}</h2>
            <p>{{ curso.descripcion }}</p>
        </div>
    </section>
    <section v-else-if="cursosCargados" class="detalle-curso card">
        <p>No tienes cursos matriculados.</p>
    </section>
</div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'

import api from '../utils/api'
import { getToken, getUser } from '../services/session'
import type { Curso } from '../types/models'

// Nota de diseño: el interceptor de @/utils/api añade ya Authorization:
// Bearer <token> a la petición; el token solo se consulta aquí para la UX
// de "sin sesión" (misma decisión que el MisCursos de Angular).
export default defineComponent({
    name: 'MisCursosComponent',
    components: { RouterLink },
    setup() {
        const cursos = ref<Array<Curso>>([])
        const cursosCargados = ref(false)
        const tieneSesion = ref(!!getToken())

        const parseUsuario = () => {
            const raw = getUser()
            if (!raw) return null
            try {
                return JSON.parse(raw) as { id?: number }
            } catch {
                return null
            }
        }

        onMounted(() => {
            if (!tieneSesion.value) return
            const usuario = parseUsuario()
            if (!usuario?.id) {
                cursosCargados.value = true
                return
            }
            api.get(`usuarios/${usuario.id}/cursos`).then(response => {
                cursos.value = response.data
            }).catch(error => {
                console.log(error)
            }).finally(() => {
                cursosCargados.value = true
            })
        })

        return {
            cursos,
            cursosCargados,
            tieneSesion
        }
    }
})

</script>
