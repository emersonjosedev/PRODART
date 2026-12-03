# 04 — Requisitos e critérios de aceite

| ID | Requisito | Evidência no MVP |
|---|---|---|
| RF01 | Buscar feiras por nome, bairro ou local e filtrar categoria | Guia e `GET /api/fairs` |
| RF02 | Exibir data, horário, local, categorias e última atualização | Detalhe da feira |
| RF03 | Cadastrar artesão com autorização separada para perfil público | Formulário e `POST /api/artisans` |
| RF04 | Listar oportunidades compatíveis com a categoria | Portal e `GET /api/opportunities` |
| RF05 | Gerar protocolo e impedir segunda candidatura à mesma feira | `POST /api/applications`, restrição `UNIQUE` e teste HTTP |
| RF06 | Persistir cadastro, edital e candidatura em banco compartilhado | SQLite; teste reinicia servidor e recupera registro |
| RF07 | Restringir histórico ao código de acesso | Rotas autenticadas; acesso não autorizado retorna 401 |
| RF08 | Vincular candidatura à versão do edital | Chaves e `edict_version` na tabela `applications` |
| RF09 | Registrar decisão, recurso e escala oficial | Fora do MVP; depende de validação institucional |

## Requisitos não funcionais

- **Integridade:** chaves estrangeiras, valores permitidos e unicidade de candidatura no SQL; consultas parametrizadas e transações na API.
- **Privacidade:** apenas perfis com consentimento são retornados no guia. O código de acesso é entregue uma vez e guardado como hash no banco.
- **Usabilidade:** interface responsiva e mensagens de erro em português. O mapa é ilustrativo e rotulado como tal.
- **Operação:** Node.js 24+, sem dependências externas. A base SQLite fica em arquivo local e deve receber backup antes de qualquer piloto institucional.

## Aceite demonstrativo

Os testes automatizados cobrem cadastro, consentimento, acesso, elegibilidade, protocolo, duplicidade, rodízio e persistência. O roteiro visual e de acessibilidade permanece em [08-testes-e-validacao.md](08-testes-e-validacao.md). Nenhum desses critérios comprova adequação a uso público real.
