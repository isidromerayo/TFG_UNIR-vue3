<template>
    <div class="container pagina-datos">
        <h1 class="ui-section-title">Categoría <span v-if="categoria?.nombre" class="destacar-palabra">{{ categoria.nombre }}</span><span v-else>…</span></h1>
        <div v-if="cursos && cursos.length > 0" class="row gy-4">
            <div class="col-lg-4 col-md-6" v-for="curso in cursos" :key="curso.id">
                <section class="ui-card listado-categorias">
                    <h2>{{ curso.titulo }}</h2>
                    <p class="description" v-if="curso.descripcion">{{ curso.descripcion }}</p>
                    <p class="description ui-card-meta">
                        <span class="ui-chip ui-chip--rating" v-if="curso.valoracionMedia !== undefined && curso.valoracionMedia !== null"><i class="bi bi-star-fill" aria-hidden="true"></i> Valoración media: <b>{{ curso.valoracionMedia }}/5</b></span>
                        <span class="ui-chip ui-chip--price" v-if="curso.precio !== undefined && curso.precio !== null"><i class="bi bi-tag" aria-hidden="true"></i> precio: {{ formatoMonedaTexto(curso.precio) }}</span>
                    </p>
                    <RouterLink :to="`/curso/${curso.id}`" class="ui-link-arrow"><span>Detalle del curso</span><i
                    class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
                </section>
            </div>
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