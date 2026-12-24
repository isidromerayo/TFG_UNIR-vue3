import { describe, it, expect, beforeEach } from 'vitest'
import { setToken, getToken, removeToken, setUser, getUser, getUserId, removeUser, clearSession } from '@/services/session'
import { TOKEN, USER } from '@/utils/constants'

describe('session service', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('manages token correctly', () => {
    setToken('test-token')
    expect(localStorage.getItem(TOKEN)).toBe('test-token')
    expect(getToken()).toBe('test-token')
    
    removeToken()
    expect(localStorage.getItem(TOKEN)).toBeNull()
    expect(getToken()).toBeNull()
  })

  it('manages user correctly', () => {
    setUser('test-user')
    expect(localStorage.getItem(USER)).toBe('test-user')
    expect(getUser()).toBe('test-user')
    
    removeUser()
    expect(localStorage.getItem(USER)).toBeNull()
    expect(getUser()).toBe('')
  })

  it('returns empty string when user is not in localStorage', () => {
    expect(getUser()).toBe('')
  })

  it('getUserId parsea el id del usuario persistido', () => {
    setUser(JSON.stringify({ id: 7, username: 'ana' }))
    expect(getUserId()).toBe(7)
  })

  it('getUserId devuelve null si no hay usuario, el JSON es inválido o no tiene id numérico', () => {
    expect(getUserId()).toBeNull()
    setUser('no-es-json')
    expect(getUserId()).toBeNull()
    setUser(JSON.stringify({ id: '7' }))
    expect(getUserId()).toBeNull()
  })

  it('clearSession removes token and user at once', () => {
    setToken('test-token')
    setUser('test-user')

    clearSession()

    expect(localStorage.getItem(TOKEN)).toBeNull()
    expect(localStorage.getItem(USER)).toBeNull()
  })
})
