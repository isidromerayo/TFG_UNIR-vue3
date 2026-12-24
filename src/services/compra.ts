import api from '../utils/api'
import { API_URL } from '../utils/constants'

type ItemCarrito = { curso: { id: number } }

/**
 * Registra la compra en el backend con una URI de curso por línea
 * (`text/uri-list`), sin repetir ids aunque el carrito tenga duplicados.
 */
export async function registrarCompra(usuarioId: number, carrito: ItemCarrito[]): Promise<void> {
  const ids = Array.from(new Set(carrito.map((item) => item.curso.id)))
  const uriList = ids.map((id) => `${API_URL}cursos/${id}`).join('\n')
  await api.post(`usuarios/${usuarioId}/misCursosComprados`, uriList, {
    headers: { 'Content-Type': 'text/uri-list' }
  })
}
