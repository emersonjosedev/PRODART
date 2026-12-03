# 10 — Entrega AV2 e roteiro de demonstração

## Matriz do edital de convocação nº 02/2026.2

| Exigência | Evidência do projeto | Estado |
|---|---|---|
| Código-fonte em repositório GitHub ou GitLab | Código preparado neste diretório; remoto do grupo identificado em `ENTREGA.md` | Publicação desta versão pendente de conferência |
| Scripts de criação e inserção | `data/schema.sql` e `data/seed.sql` | Implementado |
| Documentação técnica da arquitetura | `docs/06-arquitetura-e-tecnologias.md` e `README.md` | Implementado |
| Endpoints e conexão com o banco | `src/api.js`, `src/db.js` | Implementado |
| Front-end consumindo back-end | `app.js` usando `fetch` | Implementado |
| Aplicação funcional e persistência | Cadastro → candidatura → protocolo → histórico; `npm test` | Implementado localmente |
| Pitch e demonstração ao vivo | Roteiro abaixo | A realizar pelo grupo |

## Roteiro de pitch técnico em cinco minutos

1. **Problema (40 s):** explicar dificuldade de acompanhar oportunidades e encontrar feiras, sem apresentar hipóteses como dados medidos.
2. **Dados (50 s):** mostrar artesão, feira, categoria, edital versionado, candidatura e auditoria em `data/schema.sql`.
3. **Guia (40 s):** filtrar feira e mostrar perfil com consentimento.
4. **Portal (100 s):** entrar com perfil fictício, consultar oportunidade, candidatar, copiar protocolo, atualizar página e ver histórico.
5. **Integridade (40 s):** repetir candidatura e mostrar bloqueio; apontar chaves e transação no banco.
6. **Limites (30 s):** declarar dados fictícios, ausência de seleção oficial e próximos passos para piloto.

Antes da apresentação, execute `npm test`, inicie `npm start`, teste a porta 3000 e use banco recém-criado ou saiba quais candidaturas de demonstração já existem. O código `DEMO-ANA-2026` é apenas da conta fictícia. A equipe deve confirmar os cinco integrantes e distribuir a fala; a atribuição de papéis não foi informada e não é inventada aqui.

## Critérios de avaliação

O edital atribui 3,0 pontos à funcionalidade e aderência, 3,0 à qualidade do código, 2,0 à estrutura e persistência de dados e 2,0 ao pitch e domínio técnico. Esta documentação indica onde a equipe pode demonstrar cada critério; não prevê nota.
