<template>
    <div class="container pagina-datos">
        <h1>{{ curso?.titulo || (error ? 'Curso no disponible' : 'Curso') }}</h1>
        <output v-if="!curso?.titulo && !error" class="sin-resultados status-bloque">Cargando…</output>
        <p v-else-if="error" class="sin-resultados">No se ha podido cargar el curso. <RouterLink to="/home">Volver al inicio</RouterLink></p>
        <section v-else class="detalle-curso">
            <p>{{ curso?.descripcion }}</p>
            <p class="description">Valoración: <b>{{ curso?.valoracionMedia }}/5</b></p>
            <p class="description">Precio {{ formatoMonedaTexto(curso?.precio) }}</p>
            <p class="descripcion">Creado: {{ formatoFechaTexto(curso?.fechaCreacion) }} / actualizado: {{ formatoFechaTexto(curso?.fechaActualizacion) }}</p>
            <p v-if="curso?.instructor" class="info-instructor">Instructor: {{ curso.instructor.nombre }} {{
                curso.instructor.apellidos }} <i>“{{ curso.instructor.descripcion }}”</i></p>
            <p><button v-if="curso" type="button" class="btn btn-primary borrar-form" @click="addCursoCarritoEvent(curso); mensajeOk()">Comprar
                    curso</button></p>

        </section>
    </div>
</template>

<script lang="ts">
import { ref, defineComponent, onMounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { formatoMonedaTexto, formatoFechaTexto } from '../utils/format'
import api from '../utils/api';
import Swal from 'sweetalert2';
import { useAppStore } from '../stores/app'
import type { Curso } from '../types/models'

export default defineComponent({
    name: "CursoComponent",
    components: { RouterLink },
    props: ["carrito"],
    setup() {
        const route = useRoute()
        const curso_id = route.params['id'] as string;
        const curso = ref<Curso | null>(null);
        const error = ref(false);
        const cargando = ref(true);
        
        const store = useAppStore()
        
        onMounted(() => {
            getCursosId(curso_id);

        });

        const getCursosId = (curso_id: string) => {
            api.get(`cursos/${curso_id}`).then(response => {
                curso.value = response.data
            }).catch(error_ => {
                console.log(error_)
                error.value = true
            }).finally(() => {
                cargando.value = false
            })
        }
        const mensajeOk = () => {
            Swal.fire({ title: 'Curso añadido al carrito' })
        }

        const addCursoCarritoEvent = (curso:Curso) => {
            store.addCursoCarrito({ curso: curso, precio: curso.precio || 0 })
        }
        return {
            curso,
            error,
            cargando,
            formatoMonedaTexto,
            formatoFechaTexto,
            mensajeOk,
            addCursoCarritoEvent,
        }
    }

})
</script>