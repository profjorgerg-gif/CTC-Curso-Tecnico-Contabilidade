// mock de autenticação para a gravação dos tutoriais: o "Continuar com o Google" entra com o usuário
// guardado em localStorage "mockpopup" (sem janela do Google)
const ler = () => { try { return JSON.parse(localStorage.getItem("mockuser") || "null"); } catch { return null; } };
const ouvintes = new Set();
export const auth = { get currentUser() { return ler(); } };
export const getAuth = () => auth;
export class GoogleAuthProvider { setCustomParameters() {} addScope() {} }
export function onAuthStateChanged(a, cb) { ouvintes.add(cb); setTimeout(() => cb(ler()), 0); return () => ouvintes.delete(cb); }
export async function signInWithPopup() {
  let u = ler();
  if (!u) { u = JSON.parse(localStorage.getItem("mockpopup") || "null"); localStorage.setItem("mockuser", JSON.stringify(u)); }
  setTimeout(() => ouvintes.forEach((cb) => cb(u)), 0);
  return { user: u };
}
export async function signOut() { localStorage.removeItem("mockuser"); ouvintes.forEach((cb) => cb(null)); }
