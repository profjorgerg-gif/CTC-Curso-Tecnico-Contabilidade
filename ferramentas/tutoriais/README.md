# Tutoriais em vídeo do CTC

Produzidos com o kit "Robô de vídeos tutoriais" (voz do Alex, Kokoro `pm_alex`) do professor.
Os vídeos prontos ficam em `public/tutoriais/` e entram no catálogo `src/dados/tutoriais.js` (campo `arquivo`).

- `roteiros/` — roteiros aprovados (falas = legenda; falas_voz = pronúncia: CTC → "cê-tê-cê", DRE → "dê-erre-é").
- `demo/` — robôs de gravação (`rec_base.py` + um `rec_*.py` por vídeo), os dados fictícios da demonstração
  (`estado.json`: aluna Ana Clara Souza, turma Contabilidade 101) e o mock de login (`auth-mock.js`).

Fluxo: roteiro → aprovação do professor → voz (`gerar_voz.py` do kit) → gravação (cópia de demonstração com os mocks
do Firebase, porta 5173, Xvfb :99) → `montar.py` do kit → conferência → `public/tutoriais/`.
Nunca usar dados reais de alunos.
