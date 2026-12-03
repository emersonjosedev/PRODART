# 09 — Resultados e limitações

## Resultados observáveis

- Interface e API integradas; o navegador consome feiras, perfis, oportunidades e histórico por HTTP.
- Banco SQLite criado por DDL, com dados fictícios inseridos por script.
- Cadastro de teste, código de acesso, consentimento e candidatura com protocolo persistente.
- Restrição de duplicidade, verificação de categoria, vínculo à versão do edital e trilha de auditoria.
- Teste integrado aprovado com persistência após reinício do servidor.

Esses resultados demonstram funcionamento técnico do MVP. Não demonstram aumento de visitação, vendas, satisfação ou equidade de seleção. Não há usuários reais nem linha de base medida.

## Limitações

- As feiras, pessoas, vagas e regras são fictícias; o mapa é ilustrativo.
- O rodízio informa apenas pontuação individual hipotética. Não seleciona nem convoca artesãos.
- O código de acesso é simples e não possui recuperação nem proteção contra tentativas repetidas. A aplicação é local e não usa HTTPS.
- Não existe painel gestor para edital, decisão, recurso, escala ou presença confirmada.
- O banco é local; backup, restauração, infraestrutura e proteção de dados exigem planejamento para uso real.
- Não foi realizada validação com artesãos ou equipe do PRODART. O grupo precisa confirmar composição, publicação do repositório e apresentação.

## Próximos passos

Testar com participantes autorizados, revisar as regras com a gestão, implementar autenticação e papéis, criar fluxo administrativo e medir indicadores com linha de base. Qualquer implantação pública exige aprovação institucional.
