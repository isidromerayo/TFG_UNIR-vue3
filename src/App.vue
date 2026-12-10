<script setup lang="ts">
import { RouterView } from 'vue-router'
import HeaderComponent from './components/HeaderComponent.vue'
import FooterComponent from './components/FooterComponent.vue'
</script>

<template>
  <!-- F2.7: primer enfocable de la página; lleva el foco al contenido -->
  <a class="skip-link" href="#main">Saltar al contenido</a>
  <HeaderComponent />
  <main id="main" tabindex="-1">
    <RouterView />
  </main>
  <FooterComponent />
</template>

<style>
/* Estilos globales si son necesarios */
</style>
