<template>
    <div class="container pagina-datos">
    <h1>Opinión</h1>
    <section class="detalle_opinion">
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
import { useRoute } from 'vue-router';

import api from '../utils/api';
import { formatoFechaTexto } from '../utils/format'

export default defineComponent({
    name: 'ValoracionComponent',
    setup() {
        const alumno: any = ref(null)
        const curso: any = ref(null)
        const valoracion: any = ref(null)

        const route:any = useRoute();

        onMounted(() => {
            const id = route.params.id;
            getValoracionPorId(id)
            getValoracionPorIdCurso(id)
            getValoracionPorIdUsuario(id)
        });

        const getValoracionPorId = (id:string)  => {
            api.get(`valoraciones/${id}`).then(response => {
                valoracion.value = response.data
            }).catch(error => {
                console.log(error)
            })     
        }
        const getValoracionPorIdCurso = (id:string) => {
            api.get(`valoraciones/${id}/curso`).then(response => {
                curso.value = response.data
            }).catch(error => {
                console.log(error)
            }) 
        }
        const getValoracionPorIdUsuario = (id:string) => {
            api.get(`valoraciones/${id}/estudiante`).then(response => {
                alumno.value = response.data
            }).catch(error => {
                console.log(error)
            }) 
        }

        return {
            alumno,
            valoracion,
            curso,
            formatoFechaTexto
        }
    }
})

</script>