<template>
    <div class="container pagina-datos">
    <h1>Opinión</h1>
    <output v-if="cargando" class="status-bloque sin-resultados">Cargando…</output>
    <output v-else-if="error" class="sin-resultados status-bloque">No se ha podido cargar la opinión.
        <RouterLink to="/home">Volver al inicio</RouterLink>
    </output>
    <section v-else class="detalle_opinion ugc-bloque">
        <div v-if="alumno" class="datos-alumno">
            {{ alumno.nombre }} {{ alumno.apellidos }}
        </div>
        <div v-if="valoracion" class="info-valoracion">
            Valoración <span class="valoracion-puntos">{{valoracion.puntuacion}}/5</span> / Fecha <span class="fecha">{{ formatoFechaTexto(valoracion.fecha) }}</span>
        </div>
        <div v-if="valoracion" class="info-comentario">
            {{ valoracion.comentario }}
        </div>
        <div v-if="curso" class="info-curso">
            Curso de <RouterLink :to="`/curso/${curso.id}`" class="">
                <span class="">{{ curso.titulo }}</span>
            </RouterLink> actualizado 
            <span class="">{{ formatoFechaTexto(curso.fechaActualizacion) }}</span> 
            valoración media <span class="destacar-info">{{ curso.valoracionMedia }}</span>, 
            profesor/a <span v-if="curso.instructor">
                {{ curso.instructor.nombre + ' ' +  curso.instructor.apellidos  }}</span>
        </div>
    </section>
</div>

</template>

<script lang="ts">
import { defineComponent, onMounted, ref } from 'vue'
import { useRoute, RouterLink } from 'vue-router';

import api from '../utils/api';
import { formatoFechaTexto } from '../utils/format'

export default defineComponent({
    name: 'ValoracionComponent',
    components: { RouterLink },
    setup() {
        const alumno: any = ref(null)
        const curso: any = ref(null)
        const valoracion: any = ref(null)
        const cargando = ref(true)
        const error = ref(false)
        let pendientes = 0
        let fallaron = 0

        const route:any = useRoute();

        const alTerminar = () => {
            pendientes -= 1
            if (pendientes <= 0) {
                cargando.value = false
                error.value = fallaron === 3
            }
        }

        onMounted(() => {
            const id = route.params.id;
            pendientes = 3
            getValoracionPorId(id)
            getValoracionPorIdCurso(id)
            getValoracionPorIdUsuario(id)
        });

        const getValoracionPorId = (id:string)  => {
            api.get(`valoraciones/${id}`).then(response => {
                valoracion.value = response.data
            }).catch(error => {
                console.log(error)
                fallaron += 1
            }).finally(alTerminar)     
        }
        const getValoracionPorIdCurso = (id:string) => {
            api.get(`valoraciones/${id}/curso`).then(response => {
                curso.value = response.data
            }).catch(error => {
                console.log(error)
                fallaron += 1
            }).finally(alTerminar) 
        }
        const getValoracionPorIdUsuario = (id:string) => {
            api.get(`valoraciones/${id}/estudiante`).then(response => {
                alumno.value = response.data
            }).catch(error => {
                console.log(error)
                fallaron += 1
            }).finally(alTerminar) 
        }

        return {
            alumno,
            valoracion,
            curso,
            cargando,
            error,
            formatoFechaTexto
        }
    }
})

</script>