# 07 — Planejamento e escopo do MVP

## Fluxo entregue

```text
Feira publicada → perfil de teste → elegibilidade → candidatura
→ protocolo → consulta do histórico → persistência após reinício
```

O recorte implementado atende à jornada principal da AV1 com back-end e banco. Dados e critérios são fictícios. A seleção final, a convocação, a análise de recursos, a escala oficial e a confirmação operacional exigem integração e aprovação institucional.

## Checkpoints do edital

| Data oficial | Entrega esperada | Evidência nesta versão |
|---|---|---|
| 30/10/2026 | Repositório e DDL inicial | `data/schema.sql`; a data de publicação no repositório deve ser conferida pela equipe. |
| 13/11/2026 | Endpoints e conexão com banco | `src/api.js`, `src/db.js` e teste HTTP; não há comprovação de entrega naquela data. |
| 27/11/2026 | MVP integrado | Interface usa `fetch` e API SQLite; não há comprovação de entrega naquela data. |
| 01 a 08/12/2026 | Pitch e demonstração | Roteiro em `docs/10-av2-entrega.md`; apresentação ao vivo depende do grupo. |

Esta tabela registra o estado técnico atual, sem afirmar cumprimento retroativo dos checkpoints. Papéis individuais e participação dos cinco integrantes devem ser confirmados pela equipe.
