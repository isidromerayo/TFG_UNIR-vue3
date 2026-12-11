<template>
  <div class="container pagina-datos">
    <h1>Categorías de nuestros cursos</h1>
    <output v-if="cargando" class="status-bloque sin-resultados">Cargando…</output>
    <output v-else-if="error" class="sin-resultados status-bloque">No se han podido cargar las categorías.
      <button type="button" class="btn btn-link p-0" @click="getCategoriasOrdenadasNombre">Reintentar</button>
    </output>
    <div v-else-if="categorias.length === 0" class="sin-resultados">Sin categorías por ahora.</div>
    <section class="listado-categorias" v-for="categoria in categorias" :key="categoria.id">
      <div>
        <h2>{{ categoria.nombre }}</h2>
      </div>
      <div>
        {{ categoria.descripcion }}
        <RouterLink :to="`/categoria/${categoria.id}`"><span>Ver cursos</span><i class="bi bi-arrow-right"
            aria-hidden="true"></i>
        </RouterLink>
      </div>
    </section>

  </div>
</template>

<script lang="ts">
import { ref, defineComponent, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import api from '../utils/api';
import type { Categoria } from '../types/models';


export default defineComponent({
  name: 'CategoriasComponent',
  components: { RouterLink },
  setup() {
    const categorias = ref<Array<Categoria>>([]);
    const cargando = ref(true);
    const error = ref(false);

    onMounted(() => {
      getCategoriasOrdenadasNombre()
    });

    const getCategoriasOrdenadasNombre = () => {
      cargando.value = true
      error.value = false
      api.get(`categorias?sort=nombre`).then(response => {
        categorias.value = response.data._embedded.categorias
      }).catch(error_ => {
        console.log(error_)
        error.value = true
      }).finally(() => {
        cargando.value = false
      })
    }

    return {
      categorias,
      cargando,
      error,
      getCategoriasOrdenadasNombre
    }
  },

})
</script>
