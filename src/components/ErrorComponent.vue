<template>
    <div class="container pagina-datos">
        <h1>Página no encontrada…</h1>

        <div class="col-lg-5 order-1 order-lg-2 hero-img">
            <img src="@/assets/img/hero-img.svg" class="img-fluid mb-3 mb-lg-0" alt="Ilustración de cursos online" width="500" height="400">
        </div>
        <!-- F2.9 (M7): sin <pre> para mensajes y con acción de siguiente paso -->
        <p class="sin-resultados">Error 404 &mdash; la página solicitada no existe.</p>
        <p>
            <RouterLink to="/home">Volver al inicio</RouterLink>
        </p>
    </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { RouterLink } from 'vue-router'

export default defineComponent({
    name: 'ErrorComponent',
    components: { RouterLink }
})
</script>
