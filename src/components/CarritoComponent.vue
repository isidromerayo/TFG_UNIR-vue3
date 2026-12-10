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
          <button class="btn btn-primary" @click="comprar">Finalizar compra</button>

        </div>
      </div>
    </section>

  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { useAppStore } from '../stores/app';
import Swal from 'sweetalert2';
import { getToken } from '../services/session'
import { useRouter } from 'vue-router';
import { formatoMonedaTexto } from '../utils/format'


export default defineComponent({
  name: 'CarritoComponent',

  setup() {
    const store = useAppStore()

    const carrito = computed(() => store.carrito)
    const totalCompra = computed(() => store.totalCarrito)

    const router = useRouter();

    const comprar = () => {

      // La comprobación de sesión es solo para la UX de redirección; cuando la
      // compra llame a /api/usuarios/… no hará falta adjuntar el token a
      // mano: el interceptor de @/utils/api añade Authorization automáticamente.
      if (!getToken()) {
        Swal.fire({ title: 'Debe tener iniciada sesión para comprar' })
        void router.push("/acceso");
      }
      else {
        Swal.fire({
          title: '¿Estás seguro de realizar la compra?',
          text: "No se puede deshacer",
          showCancelButton: true
        }).then((result) => {
          if (result.isConfirmed) {
            console.log("inicio de transacción de compra")
            store.cleanCarrito()
            void router.push("/mis-cursos");
            Swal.fire('Compra','Procesada la compra correctamente');
          }
        }).catch((error) => {
          console.log(error)
        });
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
      formatoMonedaTexto
    }
  }

})

</script>