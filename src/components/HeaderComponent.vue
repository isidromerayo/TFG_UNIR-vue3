<template>
  <header id="header" data-cy="header" class="header d-flex align-items-center fixed-top color-vue-verde">
    <div class="container-fluid container-xl d-flex align-items-center justify-content-between">

      <router-link to="/home" data-cy="logo-link" class="logo d-flex fix-home-menu align-items-center">
        <img alt="Vue logo" src="@/assets/logo.svg" class="unir-logo" width="40" height="40" />
        <img src="@/assets/img/Unir_2021_logo.svg" alt="Logo UNIR" class="unir-logo" width="100" height="40" />
        <!-- F2.2: el logo no compite con el encabezado principal de la página -->
        <span class="logo-text">TFG - FFJ: AEP</span>
      </router-link>

      <!-- F2.1 (design D2): botón accesible con el estado en el componente;
           el vendor solo aporta el posicionamiento/swap visual por clases -->
      <button ref="btnAbrir" type="button" class="mobile-nav-toggle mobile-nav-show" data-cy="mobile-nav-toggle"
        :class="{ 'd-none': navAbierto }" aria-controls="navbar" :aria-expanded="navAbierto ? 'true' : 'false'"
        :aria-label="navAbierto ? 'Cerrar menú' : 'Abrir menú'" @click="toggleNav">
        <i class="bi bi-list" aria-hidden="true"></i>
      </button>
      <button ref="btnCerrar" type="button" class="mobile-nav-toggle mobile-nav-hide" data-cy="mobile-nav-close"
        :class="{ 'd-none': !navAbierto }" aria-controls="navbar" :aria-expanded="navAbierto ? 'true' : 'false'" aria-label="Cerrar menú"
        @click="toggleNav">
        <i class="bi bi-x" aria-hidden="true"></i>
      </button>
      <nav id="navbar" data-cy="navbar" class="navbar" aria-label="Navegación principal">
        <ul>
          <li><router-link to="/home" active-class="active">Home</router-link></li>
          <li class="dropdown"><router-link to="/categorias" active-class="active"><span>Categorías</span><i
                class="bi bi-chevron-down dropdown-indicator" aria-hidden="true"></i></router-link>
            <ul>
              <template v-for="categoria in categorias" :key="categoria.id">
                <li><router-link :to="{ name: 'categoria', params: { id: categoria.id } }">{{ categoria.nombre
                  }}</router-link>
                </li>
              </template>
              <li><router-link to="/categorias">Ver todas</router-link></li>
            </ul>
          </li>
          <!-- F2.3: texto accesible fuera del icono; sin title con errata -->
          <li><router-link to="/carrito" data-cy="carrito-link" active-class="active" title="Carrito de la compra"><span>Carrito</span><i
                class="bi bi-cart4" aria-hidden="true"></i></router-link></li>
          <li><router-link to="/registro" v-if="!isLoggedIn"
            active-class="active">Registro</router-link></li>
          <li><router-link to="/acceso" v-if="!isLoggedIn" class="get-a-quote" active-class="active">Acceso</router-link>
          </li>
          <template v-if="isLoggedIn">
            <li class="dropdown">
              <router-link to="/mis-datos" active-class="active">
                <span><i class="bi bi-file-person iconos-menu" aria-hidden="true"></i> Privado</span>
                <i class="bi bi-chevron-down dropdown-indicator" aria-hidden="true"></i></router-link>
              <ul>
                <li><router-link to="/mis-datos" active-class="active">Mis datos</router-link></li>
                <li><router-link to="/mis-cursos" active-class="active">Mis cursos</router-link></li>
                <!-- F2.9/M7: logout como botón con confirmación -->
                <li><button type="button" class="logout-enlace" data-cy="logout" @click="logout()">Desconectar</button>
                </li>
              </ul>
            </li>
          </template>

        </ul>
      </nav><!-- .navbar -->
    </div>
  </header><!-- End Header -->
</template>

<script lang="ts">

import { RouterLink, useRouter, useRoute } from 'vue-router';
import api from '../utils/api';
import { ref, defineComponent, onMounted, onUpdated, onBeforeUnmount, nextTick, watch } from 'vue';
import Swal from 'sweetalert2';
import { removeToken, getToken, removeUser } from '../services/session'
import type { Categoria } from '../types/models'


export default defineComponent({
  name: 'HeaderComponent',
  setup() {
    const router = useRouter()
    const route = useRoute()
    const categorias = ref<Array<Categoria>>([])
    const isLoggedIn = ref(false);
    const navAbierto = ref(false)

    // F2.1 (design D2): el componente es el único dueño del estado del menú.
    // stopImmediatePropagation neutraliza el listener de assets/js/main.js,
    // que en SPA puede bindarse sobre este botón tras el montaje; si no llegó
    // a bindarse (mount posterior a DOMContentLoaded), el toggle propio lo
    // sustituye con las mismas clases que consume el CSS vendido.
    const btnAbrir = ref<HTMLButtonElement | null>(null)
    const btnCerrar = ref<HTMLButtonElement | null>(null)

    function toggleNav(event: MouseEvent) {
      event.preventDefault()
      event.stopImmediatePropagation()
      const activo = document.body.classList.toggle('mobile-nav-active')
      navAbierto.value = activo
      // F6: conservar el foco en el control visible tras el swap show/hide
      nextTick(() => {
        const objetivo = activo ? btnCerrar.value : btnAbrir.value
        objetivo?.focus()
      })
    }

    // F6: el drawer móvil se cierra con Escape (convención de drawers)
    function alTeclado(event: KeyboardEvent) {
      if (event.key === 'Escape' && navAbierto.value) {
        document.body.classList.remove('mobile-nav-active')
        navAbierto.value = false
        nextTick(() => btnAbrir.value?.focus())
      }
    }

    // Al navegar, el panel móvil debe cerrarse (el vendido lo hacía solo con
    // enlaces con hash; aquí no los hay).
    watch(() => route.fullPath, () => {
      if (navAbierto.value) {
        document.body.classList.remove('mobile-nav-active')
        navAbierto.value = false
      }
    })

    onMounted(() => {
      document.addEventListener('keydown', alTeclado)
      isLoggedIn.value = (getToken()) ? true : false;
      api.get(`categorias?sort=nombre&size=5`).then(response => {
        categorias.value = response.data._embedded.categorias
      }).catch(error => {
        console.log(error)
      })


    })
    onBeforeUnmount(() => {
      document.removeEventListener('keydown', alTeclado)
    })
    onUpdated(() => {
      isLoggedIn.value = (getToken()) ? true : false;
    })

    // F2.9 (M7): cerrar sesión requiere confirmación explícita.
    const logout = () => {
      Swal.fire({
        title: '¿Cerrar sesión?',
        showCancelButton: true,
        confirmButtonText: 'Cerrar sesión',
        cancelButtonText: 'Cancelar'
      }).then((result) => {
        if (!result.isConfirmed) {
          return
        }
        removeToken()
        removeUser()
        isLoggedIn.value = false
        Swal.fire('Acceso', 'Cierre de sesión correcta');
        void router.replace('/home')
      }).catch((error) => {
        console.log(error)
      })
    }

    return {
      categorias,
      logout,
      isLoggedIn,
      navAbierto,
      toggleNav
    }
  }
})
</script>
