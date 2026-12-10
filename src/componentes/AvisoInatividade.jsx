// "Você ainda está aí?" (Lote 3, 09/12/2026): aparece 2 minutos antes da saída automática
// (aos 13 minutos sem uso para o aluno, aos 28 para o professor). Qualquer movimento fecha o aviso.
// IndicadorTempo: no topo, mostra ao aluno em qual disciplina o tempo de estudo está contando.
import { useEffect, useState } from "react";
import { aoMudarContagem } from "../lib/frequencia";
import { disciplinaPorId } from "../dados/disciplinas";

export function AvisoInatividade({ restam, continuar, limiteMin }) {
  if (restam == null) return null;
  const m = Math.floor(restam / 60), s = String(restam % 60).padStart(2, "0");
  return (
    <div className="tut-fundo" style={{ zIndex: 400 }} role="alertdialog" aria-labelledby="inat-tit" aria-describedby="inat-txt">
      <div className="cartao" style={{ maxWidth: 420, textAlign: "center", alignItems: "center" }}>
        <h2 id="inat-tit" style={{ margin: 0 }}>Você ainda está aí?</h2>
        <p id="inat-txt" className="suave" style={{ margin: 0 }}>
          Por segurança, o CTC sai sozinho depois de {limiteMin} minutos sem uso. Saída em <strong className="mono">{m}:{s}</strong>.
        </p>
        <button type="button" className="botao" autoFocus onClick={continuar}>Continuar no CTC</button>
      </div>
    </div>
  );
}

export function IndicadorTempo() {
  const [d, setD] = useState(null);
  useEffect(() => aoMudarContagem(setD), []);
  const sigla = d && (disciplinaPorId(d)?.sigla || d.toUpperCase());
  return (
    <span className={`selo ${d ? "verde" : "cinza"}`} title={d ? "O seu tempo de estudo conta para a frequência desta disciplina enquanto você usa o CTC" : "Abra uma disciplina em \"Minhas disciplinas\" para o tempo de estudo contar na frequência"}>
      ⏱ {d ? `Frequência: contando em ${sigla}` : "Abra uma disciplina para contar a frequência"}
    </span>
  );
}
