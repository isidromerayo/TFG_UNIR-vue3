const cursosFixture = {
  _embedded: {
    cursos: [
      {
        id: 1,
        titulo: 'Curso de Angular',
        descripcion: 'Aprende Angular desde cero',
        valoracionMedia: 4.5,
        precio: 20,
      },
      {
        id: 2,
        titulo: 'Angular Avanzado',
        descripcion: 'Conceptos avanzados de Angular',
        valoracionMedia: 4.8,
        precio: 35,
      },
    ],
  },
}

const cursoDetalleFixture = {
  id: 1,
  titulo: 'Curso de Angular',
  descripcion: 'Aprende Angular desde cero',
  valoracionMedia: 4.5,
  precio: 20,
  fechaCreacion: '2026-01-10T10:00:00',
  fechaActualizacion: '2026-02-15T10:00:00',
}

describe('Búsqueda de cursos', () => {
  it('muestra los resultados y navega desde el enlace al detalle del curso', () => {
    cy.intercept('GET', '**/api/cursos/search/findByTituloContaining*', { body: cursosFixture }).as('buscar')
    cy.intercept('GET', /\/api\/cursos\/1(\?.*)?$/, { body: cursoDetalleFixture }).as('curso')

    cy.visit('/buscar/angular')

    cy.wait('@buscar')
    cy.get('h1').should('contain.text', 'Búsqueda de nuestros cursos')
    cy.get('h1').should('contain.text', 'angular')
    cy.get('.listado-categorias').should('have.length', 2)
    cy.get('a.ui-link-arrow').should('have.length', 2)
    cy.get('a.ui-link-arrow').eq(0).should('have.attr', 'href', '/curso/1')
    cy.get('a.ui-link-arrow').eq(1).should('have.attr', 'href', '/curso/2')

    cy.get('a.ui-link-arrow').eq(0).click()

    cy.wait('@curso')
    cy.location('pathname').should('equal', '/curso/1')
    cy.get('.detalle-curso').should('contain.text', 'Aprende Angular desde cero')
  })

  it('muestra el mensaje sin resultados con enlace real a /home', () => {
    cy.intercept('GET', '**/api/cursos/search/findByTituloContaining*', {
      body: { _embedded: { cursos: [] } },
    }).as('buscarVacio')

    cy.visit('/buscar/sinresultados')

    cy.wait('@buscarVacio')
    cy.get('.sin-resultados').should('contain.text', 'No hay resultados para el texto indicado')
    cy.contains('a', 'Volver al inicio').should('have.attr', 'href', '/home')
  })
})
