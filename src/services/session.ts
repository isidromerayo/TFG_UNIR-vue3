import { TOKEN, USER } from '../utils/constants'

type Nullable<T> = T | undefined | null;

export function setToken(token: string):void {
    localStorage.setItem(TOKEN, token)
}
export  function getToken():Nullable<string> {
    return localStorage.getItem(TOKEN);
}
export function removeToken():void {
    localStorage.removeItem(TOKEN);
}

export function setUser(user: string):void {
    localStorage.setItem(USER, user)
}
export function getUser():string {
    const usrTmp = localStorage.getItem(USER);
    if ( usrTmp === undefined || usrTmp === null) {
        return '';
    }
    return usrTmp;
}

/** Devuelve el id numérico del usuario persistido, o null si falta/corrupto. */
export function getUserId(): number | null {
    const raw = getUser();
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw) as { id?: unknown };
        return typeof parsed.id === 'number' ? parsed.id : null;
    } catch {
        return null;
    }
}
export function removeUser():void {
    localStorage.removeItem(USER);
}

/** Elimina toda la sesión persistida (token y usuario). */
export function clearSession():void {
    removeToken();
    removeUser();
}