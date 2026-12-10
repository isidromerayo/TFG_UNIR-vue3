<template>

    <section id="hero" class="hero d-flex align-items-center">
    <div class="container">
      <div class="row gy-4 d-flex justify-content-between">
        <div class="col-lg-6 order-2 order-lg-1 d-flex flex-column justify-content-center">
          <!-- F2.2: titular del hero = único <h1> del home -->
          <h1>Encuentra tu curso</h1>
          <p>Facere distinctio molestiae nisi fugit tenetur repellat non praesentium nesciunt optio quis sit odio nemo
            quisquam. eius quos reiciendis eum vel eum voluptatem eum maiores eaque id optio ullam occaecati odio est
            possimus vel reprehenderit</p>
          <form action="" @submit.prevent="buscarCursos" class="form-search d-flex align-items-stretch mb-3">
            <input type="text" class="form-control" v-model="search" placeholder="nombre del curso" name="q" autocomplete="off" aria-label="buscador de cursos" />
            <button type="submit" class="btn btn-primary">Buscar</button>
          </form>
          <div class="row gy-4">

          </div>
        </div>

        <div class="col-lg-5 order-1 order-lg-2 hero-img">
          <img src="@/assets/img/hero-img.svg" class="img-fluid mb-3 mb-lg-0" alt="">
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
        void router.push("/buscar/"+search.value)
      }

      return {
        search,
        buscarCursos
      }
    },

})
</script>