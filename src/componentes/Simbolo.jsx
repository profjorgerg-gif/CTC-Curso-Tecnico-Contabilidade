// Símbolo do CTC — Conhecimento, Técnica e Competência (aprovado em 02/12/2026): as letras C·T·C
// dentro de um escudo, em traço dourado. Substitui o caduceu (símbolo da Contabilidade), para a
// plataforma ter identidade própria em todos os cursos. O mesmo desenho está em public/favicon.svg
// e no certificado (src/lib/certificados.js).
export const SIMBOLO_SVG = (cor = "currentColor") =>
  `<svg viewBox="0 0 100 100" fill="none" stroke="${cor}" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path stroke-width="4.5" d="M50 6 L88 18 V48 C88 70 72 86 50 94 C28 86 12 70 12 48 V18 Z"/><path stroke-width="5" d="M34 38 A10 10 0 1 0 34 58"/><path stroke-width="5" d="M42 38 H58 M50 38 V64"/><path stroke-width="5" d="M76 38 A10 10 0 1 0 76 58"/></svg>`;

export default function Simbolo({ className = "", cor = "var(--destaque)", titulo = "Símbolo do CTC" }) {
  return (
    <svg className={className} viewBox="0 0 100 100" role="img" aria-label={titulo} fill="none" stroke={cor} strokeLinecap="round" strokeLinejoin="round">
      <path strokeWidth="4.5" d="M50 6 L88 18 V48 C88 70 72 86 50 94 C28 86 12 70 12 48 V18 Z" />
      <path strokeWidth="5" d="M34 38 A10 10 0 1 0 34 58" />
      <path strokeWidth="5" d="M42 38 H58 M50 38 V64" />
      <path strokeWidth="5" d="M76 38 A10 10 0 1 0 76 58" />
    </svg>
  );
}
