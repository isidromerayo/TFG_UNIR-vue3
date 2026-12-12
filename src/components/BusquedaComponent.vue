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
        <section class="listado-categorias" v-for="curso in cursos" :key="curso.id">
            <div>

                <h2>{{ curso.titulo }}</h2>
            </div>
            <div>
                {{ curso.descripcion }}
                <RouterLink :to="`/curso/${curso.id}`" class=""><span>Detalle del curso</span><i class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
            </div>
        </section>

    </div>
</template>
  
<script lang="ts">
import { defineComponent, onMounted, computed, ref } from 'vue';

import { useRoute } from 'vue-router';
import api from '../utils/api';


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
            buscarCursosPorTexto
        }

    }
})
</script>