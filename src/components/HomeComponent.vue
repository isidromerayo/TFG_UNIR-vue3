<template>
  <SliderComponent />
  <section class="featured-services portada-cards">
    <div class="container">

      <div class="row gy-4 cursos-destacados">
        <div>
          <h2 class="ui-section-title">Cursos destacados</h2>
        </div>
        <output v-if="cargandoCursos" class="status-bloque sin-resultados">Cargando…</output>
        <output v-else-if="errorCursos" class="sin-resultados status-bloque">No se han podido cargar los cursos destacados.
          <button type="button" class="btn btn-link p-0" @click="cargarCursos">Reintentar</button>
        </output>
        <div v-else-if="cursos.length === 0" class="sin-resultados">Sin cursos destacados por ahora.</div>
        <div class="col-lg-4 col-md-6 service-item d-flex" v-for="curso in cursos" :key="curso.id">
          <div class="ui-card">
            <h3>{{ curso.titulo }}</h3>
            <p class="description">{{ curso.descripcion }}</p>
            <p class="description ui-card-meta">
              <span class="ui-chip ui-chip--rating"><i class="bi bi-star-fill" aria-hidden="true"></i> valoración media: <b>{{ curso.valoracionMedia }}/5</b></span>
              <span class="ui-chip ui-chip--date"><i class="bi bi-calendar3" aria-hidden="true"></i> actualizado: {{ formatoFechaTexto(curso.fechaActualizacion) }}</span>
            </p>
              <RouterLink :to="`/curso/${curso.id}`"><span>Ver detalle</span><i
                    class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
          </div>
        </div>

      </div>

    </div>
  </section>

  <section class="featured-services portada-cards">
    <div class="container">

      <div class="row gy-4 cursos-opiniones">
        <div>
          <h2 class="ui-section-title">Opiniones</h2>
        </div>
        <output v-if="cargandoOpiniones" class="status-bloque sin-resultados">Cargando…</output>
        <output v-else-if="errorOpiniones" class="sin-resultados status-bloque">No se han podido cargar las opiniones.
          <button type="button" class="btn btn-link p-0" @click="cargarOpiniones">Reintentar</button>
        </output>
        <div v-else-if="opiniones.length === 0" class="sin-resultados">Sin opiniones por ahora.</div>
        <div class="col-lg-4 col-md-6 service-item d-flex" v-for="valoracion in opiniones" :key="valoracion.id">
          <div class="ui-card">
            <p class="description ui-card-meta"><span class="ui-chip ui-chip--rating"><i class="bi bi-star-fill" aria-hidden="true"></i> Valoración: <b>{{ valoracion.puntuacion }}/5</b></span></p>
            <p class="description">{{ valoracion.comentario }}</p>
            <RouterLink :to="`/valoracion/${valoracion.id}`"><span>Detalle</span><i class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
          </div>
        </div>

      </div>
    </div>
  </section>

  <section class="featured-services portada-cards">
    <div class="container">

      <div class="row gy-4 cursos-actualizaciones">
        <div>
          <h2 class="ui-section-title">Últimas actualizaciones</h2>
        </div>
        <output v-if="cargandoActualizaciones" class="status-bloque sin-resultados">Cargando…</output>
        <output v-else-if="errorActualizaciones" class="sin-resultados status-bloque">No se han podido cargar las actualizaciones.
          <button type="button" class="btn btn-link p-0" @click="cargarActualizaciones">Reintentar</button>
        </output>
        <div v-else-if="actualizaciones.length === 0" class="sin-resultados">Sin actualizaciones recientes.</div>
        <div class="col-lg-4 col-md-6 service-item d-flex" v-for="actualizacion in actualizaciones" :key="actualizacion.id">
          <div class="ui-card">
            <p class="description ui-card-meta"><span class="ui-chip ui-chip--date"><i class="bi bi-calendar3" aria-hidden="true"></i> actualizado: <b>{{ formatoFechaTexto(actualizacion.fechaActualizacion) }}</b></span></p>
            <h3>{{ actualizacion.titulo }} </h3>
            <p class="description">{{ actualizacion.descripcion }}</p>
            <RouterLink :to="`/curso/${actualizacion.id}`"><span>Detalle</span><i
                    class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>

          </div>
        </div>

      </div>
    </div>
  </section>
</template>

<script lang="ts">

import SliderComponent from './SliderComponent.vue'
import { RouterLink } from 'vue-router'
import api from '../utils/api';
import { formatoFechaTexto } from '../utils/format'
import type { Curso } from '../types/models'

export default {
  name: "HomeComponent",
  components: { SliderComponent, RouterLink },
  data() {
    return ({
      cursos: [] as Curso[],
      opiniones: [] as any[],
      actualizaciones: [] as Curso[],
      // F2.13 (M14): estados cargando/error/vacío por sección
      cargandoCursos: true,
      errorCursos: false,
      cargandoOpiniones: true,
      errorOpiniones: false,
      cargandoActualizaciones: true,
      errorActualizaciones: false
    })
  },
  mounted() {
    this.cargarCursos()
    this.cargarOpiniones()
    this.cargarActualizaciones()
  },
  methods: {
    formatoFechaTexto,
    cargarCursos() {
      this.cargandoCursos = true
      this.errorCursos = false
      api.get(`cursos/search/selectMorePoints`).then(response => {
        this.cursos = response.data._embedded.cursos
      }).catch(error => {
        console.log(error)
        this.errorCursos = true
      }).finally(() => {
        this.cargandoCursos = false
      })
    },
    cargarOpiniones() {
      this.cargandoOpiniones = true
      this.errorOpiniones = false
      api.get(`valoraciones/search/selectLastOpinions`).then(response => {
        this.opiniones = response.data._embedded.valoraciones
      }).catch(error => {
        console.log(error)
        this.errorOpiniones = true
      }).finally(() => {
        this.cargandoOpiniones = false
      })
    },
    cargarActualizaciones() {
      this.cargandoActualizaciones = true
      this.errorActualizaciones = false
      api.get(`cursos/search/selectLastUpdates`).then(response => {
        this.actualizaciones = response.data._embedded.cursos;
      }).catch(error => {
        console.log(error)
        this.errorActualizaciones = true
      }).finally(() => {
        this.cargandoActualizaciones = false
      })
    }
  }
}
</script>
