// Camada única de gravação no Firestore (15/11/2026). As telas e bibliotecas do CTC importam
// daqui em vez de "firebase/firestore". Tudo funciona igual, exceto quando o professor está
// visualizando um aluno (lib/visualizacao.js): aí qualquer gravação é recusada antes de sair do
// navegador, com a mensagem "Visualização do aluno: nada é gravado".
import * as fs from "firebase/firestore";
import { somenteLeitura } from "./visualizacao";

export * from "firebase/firestore";

export const MSG_SOMENTE_LEITURA = "Visualização do aluno: nada é gravado.";

function bloquear() {
  if (!somenteLeitura()) return;
  window.dispatchEvent(new Event("ctc-somente-leitura"));
  const e = new Error(MSG_SOMENTE_LEITURA);
  e.code = "ctc/somente-leitura";
  throw e;
}
const protegida = (f) => async (...a) => { bloquear(); return f(...a); };

export const setDoc = protegida(fs.setDoc);
export const updateDoc = protegida(fs.updateDoc);
export const addDoc = protegida(fs.addDoc);
export const deleteDoc = protegida(fs.deleteDoc);
export const runTransaction = protegida(fs.runTransaction);
export function writeBatch(...a) {
  const lote = fs.writeBatch(...a);
  const commit = lote.commit.bind(lote);
  lote.commit = async () => { bloquear(); return commit(); };
  return lote;
}
