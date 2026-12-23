import { defineComponent, h } from 'vue'
import { createRouter, createMemoryHistory, RouterView } from 'vue-router'
import BusquedaComponent from '../../src/components/BusquedaComponent.vue'

// vite-plugin-vue-devtools puede lanzar un rechazo no capturado al desmontar
// la app entre tests de componente; es ruido del plugin, no de la aplicación.
Cypress.on('uncaught:exception', (err) => {
  if (err.stack?.includes('devtools-kit') && err.message.includes("reading 'app'")) {
    return false
  }
})

const cursosFixture = {
  _embedded: {
    cursos: [
      { id: 1, titulo: 'Curso de Angular', descripcion: 'Aprende Angular desde cero' },
      { id: 2, titulo: 'Angular Avanzado', descripcion: 'Conceptos avanzados de Angular' },
    ],
  },
}

const AppHost = defineComponent({
  name: 'AppHost',
  render: () => h(RouterView),
})

const DetalleCursoStub = defineComponent({
  name: 'DetalleCursoStub',
  render: () => h('div', { 'data-cy': 'detalle-curso' }, 'Detalle del curso'),
})

const HomeStub = defineComponent({
  name: 'HomeStub',
  render: () => h('div', { 'data-cy': 'home' }, 'Home'),
})

function crearRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/buscar/:search', name: 'busqueda', component: BusquedaComponent },
      { path: '/curso/:id', name: 'curso', component: DetalleCursoStub },
      { path: '/home', name: 'home', component: HomeStub },
    ],
  })
}

/** Monta la app con un router real (sin stubs de RouterLink) y espera a la ruta indicada. */
function montarEnRuta(ruta: string, router: ReturnType<typeof crearRouter>) {
  cy.then(async () => {
    await router.push(ruta)
    await router.isReady()
    cy.mount(AppHost, { global: { plugins: [router] } })
  })
}

describe('BusquedaComponent (integración con vue-router real)', () => {
  it('muestra los resultados con enlaces reales y navega a /curso/:id', () => {
    cy.intercept('GET', '**/api/cursos/search/findByTituloContaining*', { body: cursosFixture }).as('buscar')
    const router = crearRouter()
    montarEnRuta('/buscar/angular', router)

    cy.wait('@buscar')
    cy.get('h1').should('contain.text', 'angular')
    cy.get('.listado-categorias').should('have.length', 2)
    cy.get('a.ui-link-arrow').should('have.length', 2)
    cy.get('a.ui-link-arrow').eq(0).should('have.attr', 'href', '/curso/1')
    cy.get('a.ui-link-arrow').eq(1).should('have.attr', 'href', '/curso/2')

    cy.get('a.ui-link-arrow').eq(0).click()
    cy.get('[data-cy="detalle-curso"]').should('be.visible')
    cy.then(() => {
      expect(router.currentRoute.value.path).to.equal('/curso/1')
    })
  })

  it('muestra el enlace real a /home cuando no hay resultados', () => {
    cy.intercept('GET', '**/api/cursos/search/findByTituloContaining*', {
      body: { _embedded: { cursos: [] } },
    }).as('buscarVacio')
    const router = crearRouter()
    montarEnRuta('/buscar/sinresultados', router)

    cy.wait('@buscarVacio')
    cy.get('.sin-resultados').should('contain.text', 'No hay resultados para el texto indicado')
    cy.contains('a', 'Volver al inicio').should('have.attr', 'href', '/home').click()
    cy.get('[data-cy="home"]').should('be.visible')
    cy.then(() => {
      expect(router.currentRoute.value.path).to.equal('/home')
    })
  })
})
