<template>

    <section id="hero" class="hero d-flex align-items-center">
    <div class="container">
      <div class="row gy-4 d-flex justify-content-between">
        <div class="col-lg-6 order-2 order-lg-1 d-flex flex-column justify-content-center">
          <!-- F2.2: titular del hero = único <h1> del home -->
          <h1>Encuentra tu curso</h1>
          <p>Compara valoraciones, precios y contenidos de los cursos y encuentra el que mejor encaja con
            lo que buscas.</p>
          <form action="" @submit.prevent="buscarCursos" class="form-search d-flex align-items-stretch mb-3">
            <input type="search" class="form-control" v-model="search" placeholder="ej. Angular…" name="q" autocomplete="off" aria-label="buscador de cursos" />
            <button type="submit" class="btn btn-primary">Buscar</button>
          </form>
          <div class="row gy-4">

          </div>
        </div>

        <div class="col-lg-5 order-1 order-lg-2 hero-img">
          <img src="@/assets/img/hero-img.svg" class="img-fluid mb-3 mb-lg-0" alt="Ilustración de cursos online" width="500" height="400" fetchpriority="high">
        </div>

      </div>
    </div>
  </section><!-- End Hero Section -->

</template>

<script lang="ts">
import { useRouter } from 'vue-router';
import { ref, defineComponent } from 'vue';

export default defineComponent({
    name: "SliderComponent",
    setup() {
      const search = ref('');
      const router = useRouter();

      const buscarCursos = () => {
        if (!search.value.trim()) {
          return
        }
        void router.push("/buscar/" + encodeURIComponent(search.value.trim()))
      }

      return {
        search,
        buscarCursos
      }
    },

})
</script>