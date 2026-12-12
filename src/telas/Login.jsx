import { useState } from "react";
import { entrarComGoogle, traduzirErro } from "../lib/sessao";
import { DISCIPLINAS } from "../dados/disciplinas";
import Simbolo from "../componentes/Simbolo";
import { CHAVE_SAIU_INATIVO, INATIVIDADE_MIN } from "../lib/seguranca";

// aviso quando a pessoa saiu sozinha por ficar parada
function saiuPorInatividade() {
  try { const v = sessionStorage.getItem(CHAVE_SAIU_INATIVO); sessionStorage.removeItem(CHAVE_SAIU_INATIVO); return v ? (Number(v) > 1 ? Number(v) : INATIVIDADE_MIN) : 0; } catch { return 0; }
}

// Tela de entrada (opção 7 — Monograma + Trilha, aprovado em 04/10/2026; desde 02/12/2026 com o escudo C·T·C no lugar do caduceu)
// os três pilares do nome (aprovados em 02/12/2026)
export const PILARES = [
  ["C", "Conhecimento", "o saber", "conceitos, regras, a teoria."],
  ["T", "Técnica", "o saber fazer", "o procedimento, o passo a passo."],
  ["C", "Competência", "o saber agir", "juntar o conhecimento e a técnica para resolver uma situação real, com autonomia e responsabilidade."],
];

export default function Login() {
  const [erro, setErro] = useState("");
  const [inativo] = useState(saiuPorInatividade);
  const [aguarde, setAguarde] = useState(false);
  // perfil de acesso: só muda a orientação (quem é professor é reconhecido pelo e-mail, não por esta escolha)
  const [perfil, setPerfil] = useState(() => { try { return localStorage.getItem("ctc-perfil-entrada") || "aluno"; } catch { return "aluno"; } });
  const escolher = (p) => { setPerfil(p); try { localStorage.setItem("ctc-perfil-entrada", p); } catch { /* sem armazenamento */ } };

  const entrar = async () => {
    setErro(""); setAguarde(true);
    try { await entrarComGoogle(); } catch (e) { setErro(traduzirErro(e)); }
    setAguarde(false);
  };

  return (
    <div className="login-dividido">
      <section className="login-apresentacao" aria-label="Sobre o CTC">
        <div className="login-marca">
          <Simbolo className="login-simbolo" titulo="CTC" />
          <div className="login-titulo">
            <h1>Conhecimento, Técnica e Competência</h1>
            <p className="login-slogan">aprendizado na prática</p>
            <p>Plataforma didática dos cursos técnicos de Gestão e Negócios: teoria, prática e avaliação na mesma empresa.</p>
          </div>
        </div>

        <ul className="login-pilares" aria-label="O que significa CTC">
          {PILARES.map(([l, nome, saber, texto]) => (
            <li key={nome}><span className="login-pilar-letra">{l}</span><div><strong>{nome}</strong> é <em>{saber}</em>: {texto}</div></li>
          ))}
        </ul>

        <ol className="login-trilha">
          {DISCIPLINAS.map((d) => (
            <li key={d.id}>
              <span className="login-numero">{String(d.etapa).padStart(2, "0")}</span>
              <span className="login-sigla">{d.sigla}</span>
              <span>{d.nome}</span>
            </li>
          ))}
        </ol>
      </section>

      <main className="login-lado">
        <div className="login-cartao">
          <div className="login-cartao-topo">
            <span className="login-cadeado" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24">
                <rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="var(--destaque)" strokeWidth="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="var(--destaque)" strokeWidth="2" />
              </svg>
            </span>
            <h2>Entrar no CTC</h2>
          </div>
          <p className="login-texto">Entre com sua conta Google para acessar a plataforma.</p>
          <div className="login-perfil" role="radiogroup" aria-label="Perfil de acesso">
            <span className="login-perfil-rotulo">Perfil de acesso</span>
            {[["aluno", "Aluno(a)"], ["professor", "Professor(a)"]].map(([id, r]) => (
              <button key={id} type="button" role="radio" aria-checked={perfil === id} className={`login-perfil-opcao${perfil === id ? " ativo" : ""}`} onClick={() => escolher(id)}>{r}</button>
            ))}
          </div>
          {inativo > 0 && <div className="aviso atencao" role="status">Você saiu automaticamente depois de {inativo} minutos sem usar o CTC. Se havia algo digitado e não salvo, ele ficou guardado neste computador: ao entrar de novo, use "Restaurar".</div>}
          <button className="botao login-botao" onClick={entrar} disabled={aguarde}>
            <span className="login-g" aria-hidden="true">G</span>
            {aguarde ? "Abrindo o Google…" : "Continuar com o Google"}
          </button>
          {erro && <div className="aviso erro" role="alert">{erro}</div>}
          <div className="login-divisor" />
          <div className="login-avisos">
            {perfil === "aluno"
              ? <p>Depois do Google, confirme a sua <strong>matrícula</strong> (a que está na lista do seu professor). Use sempre a mesma conta Google.</p>
              : <p>Depois do Google, digite a sua <strong>senha do CTC</strong>. O acesso de professor é liberado pelo administrador a partir do seu e-mail Google.</p>}
          </div>
        </div>
      </main>
    </div>
  );
}
