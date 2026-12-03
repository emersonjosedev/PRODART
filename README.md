# PRODART Recife — MVP AV2

Aplicação acadêmica do Grupo 05 para o desafio **Plataforma Digital para Gestão e Promoção do Artesanato de Recife**. O MVP integra um guia público de feiras ao portal demonstrativo do artesão. Os registros são persistidos em SQLite e a interface consome uma API HTTP. **Não é um serviço oficial do PRODART. Use somente dados fictícios.**

## Integrantes

| Nome | GitHub | Função |
| --- | --- | --- |
| Ryan Filipe de Oliveira | Ryan7Filipe | |
| Ricardo Ferreira | ferreirascdb | Líder técnico / apoio DBA |
| Emerson José Souza Vieira | emersonjosedev | |
| Ystefani Mariana Gomes | | |
| Alexsandro Souza | Alexsandro83 | |

## Executar

Requer **Node.js 24 ou superior**. O projeto usa apenas módulos nativos, sem instalação de pacotes.

```powershell
npm run db:init
npm start
```

Abra `http://127.0.0.1:3000`. O banco é criado em `data/prodart.sqlite` e recebe quatro feiras e quatro artesãos fictícios na primeira execução. Para usar outro banco, defina `PRODART_DB_PATH` antes de iniciar. A porta pode ser alterada com `PORT`.

Para os testes:

```powershell
npm test
```

## Demonstração de ponta a ponta

1. No guia, filtre as feiras por bairro e categoria. A agenda e os perfis vêm da API.
2. No portal, clique em **Entrar com perfil fictício** ou use `DEMO-ANA-2026`.
3. Consulte as oportunidades e os critérios ilustrativos do rodízio.
4. Candidate-se à Feira do Marco Zero; o servidor retorna um protocolo.
5. Consulte **Inscrições**, recarregue a página e confirme que o protocolo permanece.
6. Tente a mesma candidatura: a API responde `409` e não duplica o registro.
7. Saia e crie um cadastro de teste. Escolha se o perfil pode aparecer no guia. Guarde o código de acesso exibido uma única vez e entre com ele.

Os códigos fixos existem **somente para contas fictícias**. Uma conta nova recebe um código aleatório; o banco guarda apenas seu hash SHA-256. Para um serviço real, esse acesso deve ser substituído por autenticação institucional e rotinas de recuperação.

## Arquitetura

```text
Navegador (index.html, styles.css, app.js)
        │ fetch HTTP
        ▼
Servidor Node.js (src/api.js, src/server.js)
        │ consultas parametrizadas e transações
        ▼
SQLite (data/schema.sql, data/seed.sql)
```

O banco relaciona artesãos, feiras, categorias, participantes previstos, editais versionados, candidaturas e trilha de auditoria. Há restrições de integridade para categoria, consentimento, capacidade e duplicidade. Os perfis sem consentimento não saem pela API pública. A candidatura grava a versão do edital e um evento de auditoria na mesma transação.

### Endpoints principais

| Método | Rota | Uso |
|---|---|---|
| GET | `/api/health` | Estado do servidor e banco |
| GET | `/api/fairs` | Guia de feiras futuras e participantes autorizados |
| GET | `/api/artisans` | Perfis públicos autorizados |
| GET | `/api/opportunities` | Editais demonstrativos ainda abertos |
| POST | `/api/artisans` | Cadastro de teste e código de acesso |
| POST | `/api/session` | Validação do código |
| GET | `/api/me` | Perfil do código informado |
| GET | `/api/applications` | Histórico do artesão autenticado |
| POST | `/api/applications` | Candidatura com validação e protocolo |
| GET | `/api/rotation?fairId=...` | Pontuação individual ilustrativa |

As rotas restritas usam `Authorization: Bearer <código>`. Os dados são enviados em JSON. Veja [arquitetura](docs/06-arquitetura-e-tecnologias.md), [testes](docs/08-testes-e-validacao.md), [resultados](docs/09-resultados-e-limitacoes.md) e o [plano de dados](documento/plano-prodart.html).

## Estrutura

- `src/`: API e servidor HTTP.
- `data/schema.sql`: criação e restrições do banco.
- `data/seed.sql`: carga de dados fictícios com datas futuras relativas à inicialização.
- `tests/api.test.mjs`: teste integrado HTTP com reinício do servidor.
- `docs/`: documentação do problema, proposta, requisitos, arquitetura, validação e AV2.
- `index.html`, `styles.css`, `app.js`: interface integrada.
- `documento/plano-prodart.html`: plano de dados, governança e implantação, imprimível.

## Limitações

O MVP demonstra o fluxo de inscrição, sem seleção ou convocação oficial. O mapa é ilustrativo. Não há interface administrativa, análise de recursos, confirmação real de presença, recuperação de acesso, integração municipal nem validação com artesãos reais. O servidor escuta apenas em `127.0.0.1`; para produção seriam necessários HTTPS, autenticação adequada, revisão de privacidade, backup e operação institucional. A API usa `node:sqlite`, ainda marcado como experimental no Node 24.
