# Mini-spec: Acessibilidade e usabilidade assistiva

Número: 21
Status: concluída

## Problema

O app possui diversos controles de interação construídos com componentes como TouchableOpacity, Pressable e botões contendo apenas ícones. Nem todos os pontos de interação declaram explicitamente papel, nome acessível, estado ou dica para tecnologias assistivas. Isso pode tornar ações de adicionar, editar, excluir, marcar como coletado e navegar pouco compreensíveis para usuários de leitores de tela.

A experiência também precisa ser avaliada com ampliação de texto, foco e navegação por teclado na web, contraste e tamanho das áreas de toque.

## Objetivo

Estabelecer uma experiência consistente e verificável para leitores de tela e recursos de acessibilidade do Android e dos navegadores, preservando a identidade visual escura do Gastômetro.

## Comportamento esperado

- Todo controle interativo deve expor nome acessível claro e papel semântico adequado.
- Botões somente com ícone devem anunciar a ação e, quando aplicável, o contexto do item/lista.
- Checkboxes de coleta devem anunciar nome do produto e estado marcado/desmarcado.
- Estados selecionados, desabilitados, expandidos e mensagens de validação devem ser comunicados às tecnologias assistivas.
- A ordem de foco deve acompanhar a ordem visual e lógica da tela.
- A navegação web deve permitir uso por teclado, com foco visível.
- Textos devem respeitar configurações de ampliação sem cortes ou sobreposição de ações essenciais.
- Contraste de texto, ícones e estados interativos deve atender ao nível AA aplicável da WCAG.
- Áreas de toque devem ser dimensionadas para interação confortável, especialmente em ações frequentes na lista.
- Alertas e erros devem ser anunciados sem exigir que o usuário descubra visualmente a mensagem.
- Diálogos web devem expor papel `dialog`, nome acessível contextual e estado modal para a árvore de acessibilidade do navegador.

## Telas e componentes afetados

- Home/lista de compras e itens da lista.
- Gerenciamento de múltiplas listas.
- Contas a pagar.
- Comparação de preços entre lugares e itens.
- Calculadora.
- Formulários de criação e edição de produtos.
- Central de lembretes e telas de lembretes por lista.
- Componentes reutilizáveis em src/components.

## Dados e persistência

- Não exige alteração do modelo persistido.
- Não altera formato de compartilhamento/importação.
- Preferências de acessibilidade devem respeitar as configurações do sistema operacional/navegador; persistência própria só deve ser adicionada se houver decisão explícita.

## Regras de validação

- Não usar apenas cor, posição ou ícone para comunicar estado.
- Evitar rótulos genéricos como “botão” ou “ação” quando o contexto puder ser informado.
- Não duplicar anúncios de leitores de tela em controles compostos.
- Garantir que mensagens de erro e confirmação tenham leitura compreensível.
- Manter suporte a Android como plataforma principal e web estática.

## Critérios de aceite

- Todos os controles interativos principais possuem nome e papel acessíveis.
- Ações icon-only anunciam a ação e o contexto correto.
- Estado de coleta de produtos é anunciado corretamente.
- Fluxos de criar, editar, remover e selecionar listas podem ser concluídos com leitor de tela.
- Fluxos essenciais da web podem ser concluídos por teclado.
- Ampliação de texto não oculta campos, botões ou informações essenciais nas telas cobertas.
- Contraste é verificado com ferramenta apropriada e atende WCAG AA para os elementos aplicáveis.
- Testes automatizados específicos verificam nomes, papéis, dicas, estados e anúncios nos componentes críticos, além dos testes unitários funcionais.
- Auditoria automatizada axe-core cobre WCAG A/AA nas principais telas web.
- Navegação por teclado, foco visível e ampliação de 200% são cobertos pela suíte E2E.
- Uma verificação manual documentada é executada com TalkBack no Android e teclado/leitor de tela em navegador.

## Fora de escopo

- Redesign visual completo.
- Tema claro ou personalização de cores.
- Tradução para novos idiomas.
- Recursos de acessibilidade que dependam de serviço externo.

## Decisões de implementação

- Os componentes reutilizáveis de texto, botões e botões de ícone expõem papéis, rótulos, dicas e estados de acessibilidade.
- Campos de formulário usam rótulos em português, com possibilidade de contextualização quando o nome genérico do campo for insuficiente.
- A calculadora identifica as ações de limpar e calcular e anuncia o resultado atualizado por região viva.
- Ações icon-only informam o contexto do item ou da lista; checkboxes anunciam o nome do produto e seu estado de coleta.
- Os alvos de toque principais usam dimensão mínima de 44 × 44 pontos; botões textuais usam altura mínima de 48 pontos.
- Controles navegáveis por teclado exibem indicador de foco com contorno lime.
- Ações `TouchableOpacity` da tela de gerenciamento de listas declaram `focusable` explicitamente no React Native Web, garantindo participação na ordem sequencial de tabulação; o E2E parte de campos nativos e valida o acesso às ações com Tab/Enter, sem depender de foco programático nos botões. Os botões de ação do `CustomAlert` também declaram `focusable`. Como o React Native Web não encaminha handlers `onKeyDown`/`onKeyUp` personalizados de `TouchableOpacity` ao elemento DOM e o controle pode interromper a propagação normal, a ativação e o cancelamento por teclado são tratados por listeners temporários na fase de captura do `document`, ativos somente enquanto o diálogo está aberto e restritos a eventos originados dentro dele. Escape fecha o diálogo no `keydown`, Enter ativa a ação focada no `keydown` e Espaço no `keyup`, antes dos handlers internos do controle. O contêiner mantém handlers de captura equivalentes, usando as mesmas rotinas, para a cobertura unitária. A suíte unitária exercita os handlers do contêiner, e o E2E valida a confirmação real pelo teclado e o fechamento do diálogo.
- Mensagens de validação e alertas usam regiões vivas; diálogos declaram contexto modal e botões identificáveis. Ao fechar um alerta de validação do formulário de produto, o foco é direcionado ao campo inválido correspondente.
- A ampliação de texto permanece habilitada pelo comportamento padrão do React Native, sem limitar o fator de escala.
- A verificação de contraste usa a fórmula de luminância relativa da WCAG e pode ser executada por npm run check:a11y:contrast; o job dedicado Validar Acessibilidade executa essa verificação em pull requests.
- Nenhuma preferência de acessibilidade é persistida pelo app.
- A suíte dedicada tests/accessibility/ valida nomes, papéis, dicas, estados e comportamento assistivo em componentes reutilizáveis, itens de lista, calculadora, contas, central de lembretes, lembretes individuais, formulários, alertas e comparação de preços, separadamente dos testes unitários funcionais.
- Os testes dedicados verificam interações, incluindo alternância de pagamento, criação/seleção/renomeação/remoção confirmada de listas, ordenação de comparação, filtros vazios anunciados por região viva, ações de teclado em campos, bloqueio de botões desabilitados e cancelamento de diálogos.
- A suíte E2E web verifica avanço de foco com Tab e retorno com Shift+Tab nas telas principais, limites horizontais dos controles interativos após rolagem com zoom de 200%, dimensões mínimas de alvos, foco visível e axe-core. Também percorre por teclado a criação, seleção, renomeação e remoção de listas, além da criação, edição e alternância de pagamento de contas. Nos diálogos, valida foco inicial, contenção bidirecional de Tab/Shift+Tab, ativação de cancelamento pelo teclado e retorno ao acionador. Também verifica alternância de pagamento e ordenação por teclado.
- O inventário de contraste cobre explicitamente combinações de texto, filtros, ações, ícones, estados selecionados e foco; o contorno de foco web e o filtro selecionado usam lime-300 para manter contraste mínimo de 3:1 sobre fundos escuros. O inventário não representa inspeção automática de todos os estilos em runtime.
- A suíte E2E web usa axe-core para auditar critérios WCAG 2.0/2.1 A e AA nas telas principais e após cada filtro de lembretes, além de cobrir navegação por teclado, foco e ampliação de 200%.
- No React Native Web, o contêiner externo gerado pelo `Modal` de confirmação expõe papel `dialog`, `aria-modal="true"` e nome acessível derivado do título. O `View` interno não declara um segundo papel `dialog`, evitando duplicidade na árvore de acessibilidade. Testes unitários garantem que o conteúdo interno não repita a semântica; o E2E confirma a existência de exatamente um diálogo nomeado no DOM web.
- O E2E valida o indicador de foco por largura, estilo e cor não transparente, além da disponibilidade dos controles em ampliação de 200%.
- A verificação manual com TalkBack, leitor de tela, teclado e ampliação foi concluída e aprovada, conforme confirmação da responsável pelo projeto em 29/11/2026.

## Matriz de rastreabilidade da cobertura assistiva

A tabela diferencia os testes dedicados de acessibilidade dos testes funcionais comuns. Os caminhos listados correspondem aos arquivos presentes na suíte dedicada.

| Fluxo/tela | Testes específicos de acessibilidade | Auditoria web axe-core | Teclado/zoom | Validação manual |
| --- | --- | --- | --- | --- |
| Tela inicial e lista ativa | `critical-flows-accessibility.test.tsx` | Rota inicial e telas principais | Fluxos E2E web | TalkBack e leitor de tela |
| Gerenciamento de listas | `lists-accessibility.test.tsx` | Rota de listas | Fluxos E2E web | TalkBack e teclado |
| Calculadora | `critical-flows-accessibility.test.tsx` | Rota da calculadora | Fluxos E2E web | TalkBack e teclado |
| Contas | `bills-accessibility.test.tsx` | Rota de contas | Fluxos E2E web | TalkBack e teclado |
| Central de lembretes | `reminders-accessibility.test.tsx` | Rota de lembretes | Fluxos E2E web | TalkBack e teclado |
| Itens de lembrete | `reminder-items-accessibility.test.tsx` | Fluxos de lembretes | Fluxos E2E web | TalkBack e teclado |
| Formulários | `forms-accessibility.test.tsx` | Formulários e estados de validação abertos | Fluxos E2E web | TalkBack e teclado |
| Comparação de preços | `price-comparison-accessibility.test.tsx` | Rota de comparação | Fluxos E2E web | TalkBack e teclado |
| Alertas e diálogos | `alerts-accessibility.test.tsx` | Diálogos abertos | Foco inicial, contenção de Tab/Shift+Tab e retorno ao acionador | TalkBack e leitor de tela |
| Componentes reutilizáveis | `critical-flows-accessibility.test.tsx` | Em cada tela consumidora | Em cada tela consumidora | TalkBack e leitor de tela |
| Calculadora: campos, ações e anúncio do resultado | `calculator-accessibility.test.tsx`, `critical-flows-accessibility.test.tsx` | Rota da calculadora | Fluxo de cálculo, limpeza, foco e zoom | TalkBack e teclado |
| Ações do cabeçalho: backup, lembretes, comparação e retorno | `header-actions-accessibility.test.tsx` | Telas que exibem o cabeçalho | Ativação por teclado nos fluxos E2E correspondentes | TalkBack e teclado |
| Item da lista: coleta, edição e remoção | `list-item-accessibility.test.tsx`, `critical-flows-accessibility.test.tsx` | Tela inicial e lista ativa | Alternância por teclado e foco visível | TalkBack e teclado |
| Confirmação de remoção e botões desabilitados | `lists-accessibility.test.tsx`, `critical-flows-accessibility.test.tsx` | Fluxos com diálogos abertos | Fluxos E2E web | TalkBack e teclado |
| Validação dos formulários de produto | `forms-accessibility.test.tsx` e testes de fluxo de formulário | Formulário com erro visível e anunciado | Fluxos E2E web | TalkBack e teclado |

A cobertura unitária específica deve verificar nome, papel, dica, estado e comportamento assistivo aplicável. A mera renderização do componente não caracteriza cobertura de acessibilidade. Para controles interativos, a suíte deve disparar a interação pelo elemento acessível e verificar callback, mudança de estado e resultado observável. Para diálogos, deve usar o componente real, e não executar callbacks internos diretamente.

A auditoria automatizada é complementar à validação manual. A conclusão dos cenários manuais foi confirmada pela responsável pelo projeto em 29/11/2026; os detalhes de dispositivo, sistema operacional, versões das tecnologias assistivas e evidências não foram fornecidos nesta atualização.

## Revisão complementar da cobertura

A matriz de rastreabilidade aponta para suítes dedicadas existentes em `tests/accessibility/`, incluindo agora `calculator-accessibility.test.tsx`, `header-actions-accessibility.test.tsx` e `list-item-accessibility.test.tsx`. Elas complementam `critical-flows-accessibility.test.tsx` e os testes funcionais comuns.

A suíte E2E inclui fluxo de teclado para criação, coleta/descoleta, edição e remoção de produtos, além dos fluxos já descritos de listas e contas. A validação de leitores de tela e ampliação em dispositivos reais foi concluída, conforme confirmação da responsável pelo projeto em 29/11/2026.


## Encerramento

Status: concluída em 29/11/2026, conforme confirmação da responsável pelo projeto. Os critérios automatizados e as validações manuais foram considerados concluídos. Os metadados detalhados dos ambientes e as evidências individuais da execução manual não foram disponibilizados nesta atualização e, por isso, não foram inferidos.
