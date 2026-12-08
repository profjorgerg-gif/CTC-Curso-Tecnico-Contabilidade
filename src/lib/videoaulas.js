// Vídeo-aulas por disciplina e módulo (aprovado em 02/12/2026).
// Os vídeos ficam no YouTube (de preferência "não listado") ou no Google Drive ("qualquer pessoa com o link");
// o CTC guarda só título e link. Só o administrador cadastra; todos os usuários confirmados assistem.
// Firestore: videoaulas/{disciplinaId} = { modulos: { "00": [vídeos gerais], "01": [...], ... }, atualizadoEm }
//   vídeo = { id, titulo, url, descricao }
import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc } from "./firestoreProtegido";
import { db } from "../firebase";
import { auditar } from "./auditoria";

export const GERAL = "00";
export const chaveModulo = (n) => String(n).padStart(2, "0");

// link do YouTube ou do Google Drive → endereço do player; null se não reconhecer
export function enderecoDoPlayer(url) {
  const u = String(url || "").trim();
  let m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0`;
  m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?(?:.*&)?id=|uc\?(?:.*&)?id=)([\w-]{20,})/i);
  if (m) return `https://drive.google.com/file/d/${m[1]}/preview`;
  return null;
}
export const origemDoVideo = (url) => (/drive\.google/i.test(url || "") ? "Google Drive" : "YouTube");

export async function lerVideos(disciplinaId) {
  const s = await getDoc(doc(db, "videoaulas", disciplinaId));
  return s.exists() ? s.data().modulos || {} : {};
}

export async function salvarVideos(disciplinaId, modulos, resumo) {
  await setDoc(doc(db, "videoaulas", disciplinaId), { modulos, atualizadoEm: serverTimestamp() });
  auditar("Vídeo-aulas", `${disciplinaId.toUpperCase()}: ${resumo}`);
}

export const novoIdVideo = () => `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

// quantos vídeo-aulas cada disciplina tem (para a trilha do Início) — { cb: 3, rh: 0, ... }
export async function contarVideoaulas() {
  const s = await getDocs(collection(db, "videoaulas"));
  const r = {};
  s.forEach((d) => { r[d.id] = Object.values(d.data().modulos || {}).reduce((t, l) => t + l.length, 0); });
  return r;
}
