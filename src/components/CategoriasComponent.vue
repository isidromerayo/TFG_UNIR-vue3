<template>
  <div class="container pagina-datos">
    <h1 class="ui-section-title">Categorías de nuestros cursos</h1>
    <output v-if="cargando" class="status-bloque sin-resultados">Cargando…</output>
    <output v-else-if="error" class="sin-resultados status-bloque">No se han podido cargar las categorías.
      <button type="button" class="btn btn-link p-0" @click="getCategoriasOrdenadasNombre">Reintentar</button>
    </output>
    <div v-else-if="categorias.length === 0" class="sin-resultados">Sin categorías por ahora.</div>
    <div v-else class="row gy-4">
      <div class="col-lg-4 col-md-6" v-for="categoria in categorias" :key="categoria.id">
        <section class="ui-card listado-categorias">
          <h2>{{ categoria.nombre }}</h2>
          <p class="description">{{ categoria.descripcion }}</p>
          <RouterLink :to="`/categoria/${categoria.id}`" class="ui-link-arrow"><span>Ver cursos</span><i
              class="bi bi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
        </section>
      </div>
    </div>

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
