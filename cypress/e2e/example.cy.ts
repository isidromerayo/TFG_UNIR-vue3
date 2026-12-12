// https://on.cypress.io/api

describe('My First Test', () => {
  it('visits the app root url', () => {
    cy.visit('/')
    // The root URL redirects to /home. F2.2: the hero holds the only h1 of the
    // page; section titles are h2 (static markup, independent of the API).
    cy.contains('h1', 'Encuentra tu curso')
    cy.contains('h2', 'Cursos destacados')
  })
})
