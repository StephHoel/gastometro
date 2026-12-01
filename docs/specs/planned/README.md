# Mini-specs planejadas

Esta pasta reúne funcionalidades aprovadas para implementação, mas que ainda não foram iniciadas.

## Backlog

1. [**Spec 23 — Feedback com toast e disparo de lembretes na web**](./23-feedback-toast-e-lembretes-web.md)
   - **Status:** planejada
   - **Escopo:** introduzir feedback não bloqueante por toast e disparar avisos in-app para lembretes vencidos na web, preservando o `AlertService` e as notificações nativas do Android.

2. [**Spec 24 — Avaliação da migração para Kotlin nativo com preservação da Web**](./24-avaliacao-migracao-kotlin-nativo-web.md)
   - **Status:** planejada
   - **Escopo:** investigar a migração do Android para Kotlin nativo, comparar monorepo e dois repositórios, avaliar compartilhamento de domínio com a versão Web e definir uma estratégia incremental que preserve o GitHub Pages e minimize retrabalho.

## Fluxo de atualização

- Ao iniciar o trabalho, mova a mini-spec para `active/` e atualize seu status.
- Após a implementação e validação, mova o documento para `done/` e registre as decisões relevantes.
- Mantenha o [índice geral de mini-specs](../README.md) e as referências do projeto sincronizados com cada mudança de status.

A numeração das novas mini-specs deve ser sequencial e única em todas as pastas (`planned/`, `active/` e `done/`).
