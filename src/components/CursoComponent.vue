<template>
    <div class="container pagina-datos">
        <h1 class="ui-section-title">{{ curso?.titulo || (error ? 'Curso no disponible' : 'Curso') }}</h1>
        <output v-if="!curso?.titulo && !error" class="sin-resultados status-bloque">Cargando…</output>
        <p v-else-if="error" class="sin-resultados">No se ha podido cargar el curso. <RouterLink to="/home">Volver al inicio</RouterLink></p>
        <section v-else class="detalle-curso">
            <p class="detalle-descripcion">{{ curso?.descripcion }}</p>
            <div class="detalle-meta">
                <span class="ui-chip ui-chip--rating"><i class="bi bi-star-fill" aria-hidden="true"></i> Valoración: <b>{{ curso?.valoracionMedia }}/5</b></span>
                <span class="ui-chip ui-chip--price"><i class="bi bi-tag" aria-hidden="true"></i> Precio {{ formatoMonedaTexto(curso?.precio) }}</span>
                <span class="ui-chip ui-chip--date"><i class="bi bi-calendar3" aria-hidden="true"></i> Creado: {{ formatoFechaTexto(curso?.fechaCreacion) }}</span>
                <span class="ui-chip ui-chip--date"><i class="bi bi-calendar3" aria-hidden="true"></i> actualizado: {{ formatoFechaTexto(curso?.fechaActualizacion) }}</span>
            </div>
            <p v-if="curso?.instructor" class="info-instructor detalle-instructor">
                <i class="bi bi-person-circle" aria-hidden="true"></i>
                <span><strong>Instructor:</strong> {{ curso.instructor.nombre }} {{ curso.instructor.apellidos }} <i>“{{ curso.instructor.descripcion }}”</i></span>
            </p>
            <div class="detalle-acciones">
                <button v-if="curso" type="button" class="btn btn-primary" @click="addCursoCarritoEvent(curso); mensajeOk()">Comprar
                    curso</button>
            </div>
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