<template>
    <div class="container pagina-datos">
        <h1>Búsqueda de nuestros cursos: <span class="destacar-palabra">{{ query_string }}</span></h1>
        <output v-if="cargando" class="status-bloque sin-resultados">Cargando…</output>
        <output v-else-if="error" class="sin-resultados status-bloque">No se han podido completar la búsqueda.
            <button type="button" class="btn btn-link p-0" @click="buscarCursosPorTexto(query_string)">Reintentar</button>
        </output>
        <div v-else-if="!cursos || cursos.length < 1" class="sin-resultados">
            No hay resultados para el texto indicado, revise o refine la palabra de búsqueda…
            <p>
                <RouterLink to="/home">Volver al inicio</RouterLink>
            </p>
        </div>
        <div v-if="cursos && cursos.length > 0" class="row gy-4">
            <div class="col-lg-4 col-md-6" v-for="curso in cursos" :key="curso.id">
                <section class="ui-card listado-categorias">
                    <h2>{{ curso.titulo }}</h2>
                    <p class="description">{{ curso.descripcion }}</p>
                    <p class="description ui-card-meta">
                        <span class="ui-chip ui-chip--rating" v-if="curso.valoracionMedia !== undefined && curso.valoracionMedia !== null"><i class="bi bi-star-fill" aria-hidden="true"></i> Valoración media: <b>{{ curso.valoracionMedia }}/5</b></span>
                        <span class="ui-chip ui-chip--price" v-if="curso.precio !== undefined && curso.precio !== null"><i class="bi bi-tag" aria-hidden="true"></i> precio: {{ formatoMonedaTexto(curso.precio) }}</span>
                    </p>
                    <RouterLink :to="`/curso/${curso.id}`" class="ui-link-arrow"><span>Detalle del curso</span><i class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
                </section>
            </div>
        </div>

    </div>
</template>
  
<script lang="ts">
import { defineComponent, onMounted, computed, ref } from 'vue';

import { useRoute } from 'vue-router';
import api from '../utils/api';
import { formatoMonedaTexto } from '../utils/format';


export default defineComponent({
    name: 'BusqueComponent',
    setup() {
        const route = useRoute()
        const query_string:any = ref(route.params.search);
        const cursos = ref()
        const cargando = ref(true)
        const error = ref(false)

        const buscarCursosPorTexto = (texto: string) => {
            cargando.value = true
            error.value = false
            api.get(`cursos/search/findByTituloContaining?titulo=${encodeURIComponent(texto)}`).then(response => {
                cursos.value = response.data._embedded.cursos
            }).catch((err: unknown) => {
                console.log(err)
                error.value = true
            }).finally(() => {
                cargando.value = false
            })
        }
        
        onMounted(() => {
            buscarCursosPorTexto(query_string.value)
        });
        

        return {
            query_string,
            cursos,
            cargando,
            error,
            buscarCursosPorTexto,
            formatoMonedaTexto
        }

    }
})
</script>