# 05 — Interface integrada

O antigo protótipo local da AV1 foi integrado ao servidor. Inicie o projeto conforme o [README](../README.md) e abra `http://127.0.0.1:3000`. Abrir `index.html` diretamente não fornece a API nem o banco.

| Área | Fluxo demonstrado |
|---|---|
| Guia | Busca e filtro de feiras futuras, mapa ilustrativo, detalhes e perfis com consentimento. |
| Portal | Cadastro de teste, código de acesso, oportunidades, candidatura e histórico persistente. |
| Rodízio | Pontuação individual ilustrativa e versão dos critérios. Não há classificação oficial. |
| Plano de dados | Documento em `documento/plano-prodart.html`, acessível pelo site. |

Para demonstrar rapidamente, use o botão **Entrar com perfil fictício**. A candidatura é gravada no SQLite e continua visível depois de recarregar a página. O cenário completo está no [roteiro da AV2](10-av2-entrega.md).
