<template>
  <div class="container pagina-datos">
    <h1>Carrito de la compra</h1>
    <section class="detalle-curso">
      <div v-if="carrito.length === 0" class="sin-resultados">
        No hay productos en el carrito
      </div>
      <div v-if="carrito.length !== 0">
        <h2>Cursos a comprar</h2>
        <ul>
          <li v-for="item in carrito" class="curso-carrito" :key="item.curso.id">{{ item.curso.titulo }} - {{ formatoMonedaTexto(item.precio) }} <button class="btn btn-warning borrar-curso-carrito"
              :aria-label="`Quitar del carrito ${item.curso.titulo}`"
              @click="borrarProducto(item)">Quitar</button>
          </li>
        </ul>
        <div class="total-carrito">Total: <span class="destacar-info">{{ formatoMonedaTexto(totalCompra) }}</span></div>
        <div class="boton-comprar">
          <button class="btn btn-primary" @click="comprar" :disabled="enviando">Finalizar compra</button>

        </div>
      </div>
    </section>

  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref } from 'vue';
import { useAppStore } from '../stores/app';
import Swal from 'sweetalert2';
import { getToken, getUserId } from '../services/session'
import { registrarCompra } from '../services/compra'
import { useRouter } from 'vue-router';
import { formatoMonedaTexto } from '../utils/format'


export default defineComponent({
  name: 'CarritoComponent',

  setup() {
    const store = useAppStore()

    const carrito = computed(() => store.carrito)
    const totalCompra = computed(() => store.totalCarrito)

    const router = useRouter();
    const enviando = ref(false);

    const comprar = async () => {
      if (enviando.value) return;

      // La comprobación de sesión es solo para la UX de redirección; la
      // petición de compra lleva Authorization vía interceptor de @/utils/api.
      const usuarioId = getUserId();
      if (!getToken() || !usuarioId) {
        void Swal.fire({ title: 'Debe tener iniciada sesión para comprar' })
        void router.push("/acceso");
        return;
      }

      enviando.value = true;
      try {
        const confirmacion = await Swal.fire({
          title: '¿Estás seguro de realizar la compra?',
          text: "No se puede deshacer",
          showCancelButton: true
        });
        if (!confirmacion.isConfirmed) return;

        await registrarCompra(usuarioId, store.carrito);
        store.cleanCarrito();
        await router.push("/mis-cursos");
        await Swal.fire('Compra', 'Procesada la compra correctamente');
      } catch (error) {
        console.error('Error en compra:', error);
        await Swal.fire('Compra', 'No se ha podido procesar la compra', 'error');
      } finally {
        enviando.value = false;
      }
    }
    // F2.12 (M8): la baja del carrito se confirma antes de mutar el store.
    const borrarProducto = (item:any) => {
      return Swal.fire({
        title: `¿Quitar "${item.curso.titulo}" del carrito?`,
        showCancelButton: true,
        confirmButtonText: 'Quitar',
        cancelButtonText: 'Cancelar'
      }).then((result) => {
        if (result.isConfirmed) {
          store.removeCursoCarrito(item)
        }
      }).catch((error) => {
        console.log(error)
      })
    }

    return {
      carrito,
      comprar,
      borrarProducto,
      totalCompra,
      enviando,
      formatoMonedaTexto
    }
  }

})

</script>