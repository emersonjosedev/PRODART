# 08 — Testes e validação

## Teste automatizado executável

`npm test` executa `tests/api.test.mjs` com um banco temporário independente. O teste verifica:

- inicialização do banco e quatro feiras fictícias;
- cadastro, código de acesso e consentimento público;
- rejeição de código inválido e de chamada sem autenticação;
- rejeição de categoria incompatível;
- candidatura com protocolo e bloqueio de duplicidade;
- cálculo ilustrativo individual;
- permanência do protocolo após fechar e reabrir servidor e banco;
- eventos de auditoria da criação do cadastro e da candidatura.

**Resultado técnico nesta versão:** 1 teste integrado aprovado, 0 falhas, executado em 03/12/2026. O comando deve ser repetido no ambiente da apresentação.

## Inspeção visual realizada

Em 03/12/2026, o site e o documento foram abertos pelo servidor local no Chrome headless. Foram conferidas a página longa em 1440 px, a seção do portal e o início da página em 500 px. O guia carregou dados da API, e não foram observados cortes ou sobreposições nesses recortes. A inspeção não substitui um teste real em celular nem navegação por teclado.

## Roteiro manual pendente

| ID | Ação | Critério |
|---|---|---|
| M01 | Buscar bairro e filtrar categoria em celular | Lista, mapa e detalhe são coerentes. |
| M02 | Criar perfil com e sem consentimento | Só o autorizado aparece no guia. |
| M03 | Candidatar e recarregar a página | O mesmo protocolo aparece no histórico. |
| M04 | Navegar por teclado | Foco, rótulos e formulários são utilizáveis. |
| M05 | Reiniciar servidor | Cadastro e candidatura continuam no banco. |

O teste automatizado e a inspeção visual parcial não substituem acessibilidade ou validação com pessoas. Não foram fornecidos participantes, entrevistas ou medições de campo; não há resultados de validação com artesãos para relatar.

## Métricas a coletar em um piloto

1. **Conclusão da tarefa:** participantes que obtêm protocolo sem ajuda ÷ participantes que iniciam o fluxo.
2. **Tempo da tarefa:** mediana de minutos entre abrir a oportunidade e receber o protocolo.
3. **Compreensão:** participantes que identificam corretamente o caráter demonstrativo e a versão dos critérios ÷ participantes entrevistados.

Registrar amostra, data, dispositivo e dificuldades. Nenhum valor é apresentado como medido antes de uma sessão real de validação.
