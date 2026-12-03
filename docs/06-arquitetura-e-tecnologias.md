# 06 — Arquitetura e disciplina de dados

## Componentes

```text
Navegador → API HTTP Node.js → SQLite
  guia       validação          schema.sql
  portal     regras             seed.sql
             auditoria          prodart.sqlite
```

A interface em HTML, CSS e JavaScript chama a API por `fetch`. O servidor usa `node:http`, `node:crypto` e `node:sqlite`, todos nativos do Node.js 24. O SQLite reduz a instalação para a demonstração. `src/api.js` concentra validação, acesso aos dados e respostas HTTP; `src/db.js` inicializa o esquema e a carga. A aplicação e o banco compartilham um único processo local, adequado ao MVP acadêmico.

## Modelo lógico

```mermaid
erDiagram
  ARTISANS ||--o{ APPLICATIONS : envia
  FAIRS ||--o{ APPLICATIONS : recebe
  FAIRS ||--o{ FAIR_CATEGORIES : aceita
  FAIRS ||--o{ FAIR_PARTICIPANTS : programa
  ARTISANS ||--o{ FAIR_PARTICIPANTS : participa
  FAIRS ||--|| EDICTS : possui
  EDICTS ||--o{ APPLICATIONS : versiona
```

O script [schema.sql](../data/schema.sql) define todas as chaves, restrições e índices. O [seed.sql](../data/seed.sql) insere dados fictícios. As datas das feiras são relativas à primeira inicialização para manter a demonstração utilizável; executar novamente não altera um banco já preenchido.

## Regras e qualidade

1. `artisans`: categoria permitida, consentimento booleano, produtos em JSON válido e código de acesso armazenado apenas como hash.
2. `fairs`: capacidade positiva, posição do mapa entre 0 e 100 e status controlado.
3. `edicts`: uma versão demonstrativa imutável por edição de feira. Triggers impedem alteração ou exclusão; a candidatura grava `edict_id` e `edict_version` para reproduzir a regra vista no envio. Uma nova edição exigiria outro ID de feira.
4. `applications`: chave única por artesão e feira. A API também verifica elegibilidade e prazo antes de inserir.
5. `audit_log`: criação de cadastro e candidatura registrada na mesma transação do evento principal.

O guia consulta apenas `consent_public = 1`. O histórico usa um código Bearer; o servidor calcula seu hash para localizar o artesão. O fluxo não possui recuperação de acesso, limites de tentativa, autenticação municipal, HTTPS ou gestão de permissões administrativas; por isso não deve receber dados reais.

## Próxima arquitetura para piloto real

Um piloto institucional precisará de identidade validada, papéis de gestão, controle de edital imutável, decisão e recurso auditáveis, confirmação de presença, backup/restauração testados, HTTPS e avaliação de LGPD. SQLite pode ser substituído por banco gerenciado conforme volume e operação definidos pela equipe responsável.
