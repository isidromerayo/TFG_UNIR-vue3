const sinNBSP = (t: string) => t.replace(/[\u00A0\u202F\s]+/g, ' ');

import { describe, it, expect } from 'vitest'
import { formatoMonedaTexto, formatoFechaTexto } from '@/utils/format'

describe('helpers de formato es-ES (F4)', () => {
  it('formatea moneda con 0, decimales y miles', () => {
    expect(sinNBSP(formatoMonedaTexto(0))).toBe('0,00 €')
    expect(sinNBSP(formatoMonedaTexto(12.5))).toBe('12,50 €')
    expect(sinNBSP(formatoMonedaTexto(1234.56))).toBe('1.234,56 €')
    expect(sinNBSP(formatoMonedaTexto('49.9'))).toBe('49,90 €')
  })

  it('moneda devuelve vacio para null/undefined/NaN', () => {
    expect(sinNBSP(formatoMonedaTexto(null))).toBe('')
    expect(sinNBSP(formatoMonedaTexto(undefined))).toBe('')
    expect(sinNBSP(formatoMonedaTexto(''))).toBe('')
    expect(sinNBSP(formatoMonedaTexto('texto'))).toBe('')
  })

  it('formatea fechas ISO y Date', () => {
    expect(formatoFechaTexto('2026-03-05')).toBe(new Intl.DateTimeFormat('es-ES').format(new Date('2026-03-05')))
    expect(formatoFechaTexto(new Date('2026-12-01T00:00:00'))).toContain('2026')
  })

  it('fecha devuelve vacio para vacio/invalido', () => {
    expect(formatoFechaTexto(null)).toBe('')
    expect(formatoFechaTexto(undefined)).toBe('')
    expect(formatoFechaTexto('no-es-fecha')).toBe('')
  })
})
