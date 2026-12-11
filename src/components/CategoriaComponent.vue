<template>
    <div class="container pagina-datos">
        <h1>Categoría <span v-if="categoria?.nombre" class="destacar-palabra">{{ categoria.nombre }}</span><span v-else>…</span>, sus cursos…</h1>
        <div>
            <template  v-for="curso in cursos" :key="curso.id">
            <section class="listado-categorias">
                <div>
                    <h2>{{ curso.titulo }}</h2>
                </div>
                <div>
                    Valoración media: {{ curso.valoracionMedia }} / precio: {{ formatoMonedaTexto(curso.precio) }}
                </div>
                <div>
                    <RouterLink :to="`/curso/${curso.id}`"><span>Detalle del curso</span><i
                    class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
                </div>
            </section>
            </template>
        </div>
        <div class="sin-resultados" v-if="cursosCargados && !cursosError && cursos.length === 0">
            Sin cursos en esta categoría
        </div>
        <output v-else-if="cursosError" class="sin-resultados status-bloque">
            No se han podido cargar los cursos de la categoría.
            <button type="button" class="btn btn-link p-0" @click="reintentarCursos">Reintentar</button>
        </output>
    </div>
</template>

<script lang="ts">
import { defineComponent,ref,onMounted } from 'vue';
import api from '../utils/api';
import { useRoute } from 'vue-router';
import { formatoMonedaTexto } from '../utils/format'
import type { Curso, Categoria } from '../types/models'

export default defineComponent({
    name: "CategoriaComponent",
    watch: {
    $route(to, from) {
            this.getCategoriaId(to.params.id)
            this.getCursosCategoriaId(to.params.id)
        },
    },
    setup() {
        const categoria = ref<Categoria>()
        const cursos = ref<Array<Curso>>([])
        const cursosCargados = ref(false)
        const cursosError = ref(false)

        const { params}:{params:any} = useRoute();


        onMounted(() => {
            getCategoriaId(params.id)
            getCursosCategoriaId(params.id)
        });

        const getCategoriaId = (categoria_id:number) => {
            api.get(`categorias/${categoria_id}`).then(response => {
                categoria.value = response.data
            }).catch(error => {
                console.log(error)
            })
        }

        const getCursosCategoriaId = (categoria_id:number) => {
            cursosCargados.value = false
            cursosError.value = false
            api.get(`categorias/${categoria_id}/cursos`).then(response => {
                cursos.value = response.data._embedded.cursos
            }).catch(error => {
                console.log(error)
                cursosError.value = true
            }).finally(() => {
                cursosCargados.value = true
            })
        }

        const reintentarCursos = () => {
            getCursosCategoriaId(params.id)
        }

        return {
            categoria,
            cursos,
            cursosCargados,
            cursosError,
            reintentarCursos,
            formatoMonedaTexto,
            getCursosCategoriaId,
            getCategoriaId
        }
    }
});
</script>