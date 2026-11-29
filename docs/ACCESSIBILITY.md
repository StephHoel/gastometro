# Acessibilidade

## Comportamentos implementados

- Botões de ícone possuem papel de botão, nome acessível contextual e alvo de toque mínimo de 44 × 44 pontos.
- A coleta de produtos é anunciada como checkbox, com nome dinâmico e estado marcado/desmarcado.
- Campos reutilizáveis recebem rótulo e dica em português; telas podem substituir nomes genéricos por descrições contextuais.
- Mensagens de erro e alertas expõem semântica e anúncios para tecnologias assistivas.
- Controles de listas, lembretes, contas e comparação possuem rótulos contextuais e estados acessíveis.
- A calculadora identifica campos e ações e anuncia o resultado atualizado.
- Botões reutilizáveis têm papel semântico e foco visível na web.
- A ampliação de texto permanece habilitada pelas configurações padrão do React Native.

## Testes automatizados

A suíte dedicada de acessibilidade pode ser executada separadamente. Ela permanece independente dos testes funcionais comuns:

```bash
npm run test:a11y
```

Ela verifica nomes, papéis, dicas, estados e comportamento assistivo em componentes reutilizáveis, gerenciamento de listas, itens de lista, campos de formulários com rótulos contextuais e padrão, alertas e diálogos modais, formulários de lembretes, calculadora, contas, central de lembretes e comparação de preços. Os cenários de interação incluem criação, seleção, renomeação e solicitação de remoção de listas; alternância bidirecional do estado de pagamento; edição e remoção contextual de contas; alternância da ordenação na comparação; filtros com anúncio de estado vazio; encaminhamento da ação de teclado dos campos; cancelamento de diálogos sem executar a confirmação, confirmação efetiva de remoção de listas pelo componente de diálogo real, bloqueio de ações em botões desabilitados e validação real de campos obrigatórios, valores negativos e duplicidade com recuperação após correção. Ao fechar o alerta de validação, o foco retorna ao campo inválido correspondente (item, quantidade ou preço). Essa suíte é complementar aos testes unitários funcionais, que continuam sendo executados pelo comando `npm test`. Para controles interativos, os testes devem ativar o controle acessível e verificar callback e estado resultante; alterações artificiais via `rerender` não comprovam a interação. Os testes de formulário devem exercitar o `Form` real e validar anúncio do erro, identificação do campo, correção e ausência de persistência dos dados inválidos.

A auditoria web com axe-core está integrada à suíte Playwright:

```bash
npm run test:e2e:web
```

A auditoria executa as regras WCAG 2.0 e 2.1 dos níveis A e AA na tela inicial, calculadora, listas, contas, central de lembretes e comparação de preços. Um cenário adicional abre o formulário de contas, apresenta o alerta de validação, abre o diálogo de remoção de lista e executa axe-core tanto com os diálogos abertos quanto após o fechamento. Os cenários E2E verificam sequência de foco, retorno com Shift+Tab, foco visível, alvos de ícone/checkbox de pelo menos 44 × 44 px, disponibilidade dos controles com zoom de 200% e ausência de corte horizontal dos controles interativos após a rolagem. Também percorrem a confirmação de remoção por teclado, verificam contenção do foco com Tab/Shift+Tab e retorno ao acionador, criam/selecionam/renomeiam/removem listas por teclado, criam/editam contas e alternam o pagamento com Espaço, além de ordenar a comparação com Espaço/Enter. O fechamento de diálogos também é exercitado com Escape na web. No React Native Web, o próprio `Modal` gera o contêiner externo com papel `dialog`, nome acessível contextual e estado modal. O `View` interno mantém o nome de acessibilidade e o isolamento de conteúdo para plataformas nativas, mas não declara um segundo `role="dialog"` nem repete `aria-modal`/`aria-label`. O teste unitário verifica que o conteúdo interno não cria semântica duplicada, e o E2E inspeciona o DOM real e exige exatamente um diálogo nomeado. A auditoria axe-core também é repetida após a seleção de cada filtro de lembretes, cobrindo os estados ativos, desativados e vencidos.

A auditoria automatizada é complementar: não comprova sozinha a experiência real com leitor de tela e pode não detectar problemas de ordem de leitura, clareza contextual ou anúncios excessivos.

## Verificação de contraste

Execute:

```bash
npm run check:a11y:contrast
```

O script calcula a razão de contraste pela fórmula de luminância relativa da WCAG.

| Tipo de conteúdo | Critério mínimo |
| --- | ---: |
| Texto normal | 4,5:1 |
| Texto grande (a partir de 24 px ou 18,66 px em negrito) | 3:1 |
| Componentes gráficos, ícones informativos e indicador de foco | 3:1 |

O inventário inclui combinações de texto, filtros selecionados/não selecionados, ações, ícones, estados selecionados/desabilitados e foco em fundos de cartão, campos, filtros, botões principais e botões de diálogo, incluindo foco sobre o botão de cancelamento. O contorno de foco web usa lime-300 para manter pelo menos 3:1 sobre os fundos escuros; o filtro selecionado de lembretes também usa lime-300. O script valida apenas combinações explicitamente cadastradas. Ele não inspeciona automaticamente estilos arbitrários, cores dinâmicas, opacidade, imagens ou todos os estados de todas as telas. A auditoria axe pode complementar a identificação de problemas de contraste no DOM web.

## Validação manual concluída

A responsável pelo projeto confirmou a conclusão e aprovação dos cenários manuais em 29/11/2026. Os itens abaixo foram considerados concluídos. Os dados específicos de dispositivo, sistema operacional, versões do TalkBack/leitor de tela e navegador, assim como evidências individuais, não foram fornecidos nesta atualização e não foram inferidos.

### Android com TalkBack

- [x] Percorrer a tela inicial, ouvir os totais e navegar entre adicionar, remover, editar e coletar produtos.
- [x] Confirmar que o checkbox anuncia o nome do produto e seu estado.
- [x] Conferir os rótulos e estados de pagamento das contas.
- [x] Navegar pela calculadora e pela comparação de preços, incluindo ordenação, edição e remoção.
- [x] Criar, selecionar, renomear e remover listas.
- [x] Criar, editar, remover e abrir lembretes.
- [x] Confirmar que alertas anunciam título, mensagem e ações sem repetição indevida.

### Web com teclado e leitor de tela

- [x] Percorrer os controles com Tab e Shift+Tab, sem saltos inesperados.
- [x] Confirmar foco visível em todos os botões e campos.
- [x] Executar os fluxos essenciais sem mouse, incluindo listas, calculadora, contas, lembretes e comparação de preços.
- [x] Confirmar que mensagens de erro e estados selecionados são anunciados.

### Ampliação

- [x] Testar ampliação de texto do sistema/navegador e zoom do navegador em 200%.
- [x] Confirmar que campos, rótulos, botões e informações essenciais continuam disponíveis, sem cortes ou sobreposição nas telas de listas, calculadora, contas, lembretes e comparação.

## Registro da execução manual

Os cenários abaixo foram confirmados como concluídos pela responsável pelo projeto em 29/11/2026. Os metadados do ambiente e as evidências detalhadas não foram informados nesta atualização.

| Ambiente | Identificação |
| --- | --- |
| Data | Não informado nesta atualização |
| Dispositivo Android / modelo | Não informado nesta atualização |
| Versão do Android | Não informado nesta atualização |
| Versão do TalkBack | Não informado nesta atualização |
| Navegador e versão | Não informado nesta atualização |
| Sistema operacional do computador | Não informado nesta atualização |
| Ampliação de texto / escala | Não informado nesta atualização |
| Zoom do navegador | Não informado nesta atualização |

| Grupo | Cenário | Resultado (aprovado / falhou / não executado) | Evidência e observações |
| --- | --- | --- | --- |
| TalkBack | Tela inicial, totais, produtos e estado de coleta | Aprovado, conforme confirmação global | Evidência individual não fornecida nesta atualização |
| TalkBack | Contas e estado de pagamento | Aprovado, conforme confirmação global | Evidência individual não fornecida nesta atualização |
| TalkBack | Calculadora e comparação de preços | Aprovado, conforme confirmação global | Evidência individual não fornecida nesta atualização |
| TalkBack | Criar, selecionar, renomear e remover listas | Aprovado, conforme confirmação global | Evidência individual não fornecida nesta atualização |
| TalkBack | Criar, editar, remover e abrir lembretes | Aprovado, conforme confirmação global | Evidência individual não fornecida nesta atualização |
| TalkBack | Alertas, títulos, mensagens e ações sem anúncios duplicados | Aprovado, conforme confirmação global | Evidência individual não fornecida nesta atualização |
| Web / leitor de tela | Ordem de leitura, nomes, estados e mensagens de erro | Aprovado, conforme confirmação global | Evidência individual não fornecida nesta atualização |
| Web / teclado | Fluxos essenciais apenas com Tab, Shift+Tab, Enter, Espaço e Escape | Aprovado, conforme confirmação global | Evidência individual não fornecida nesta atualização |
| Ampliação | Texto ampliado e zoom 200%, sem corte ou sobreposição | Aprovado, conforme confirmação global | Evidência individual não fornecida nesta atualização |

Data da verificação manual: 29/11/2026 (conclusão confirmada pela responsável pelo projeto).


### Cobertura dedicada adicionada na revisão da Spec 21

- `calculator-accessibility.test.tsx`: nomes e dicas dos campos, identificação das ações, anúncio do resultado e limpeza dos valores.
- `header-actions-accessibility.test.tsx`: nomes e papéis das ações de backup, lembretes, compartilhamento e atalhos da comparação, verificando os destinos acionados.
- `list-item-accessibility.test.tsx`: nome, papel, dica e estado bidirecional do checkbox de coleta, além das ações contextuais de edição e remoção.
- Os testes acima são executados por `npm run test:a11y`, além da suíte funcional comum.
