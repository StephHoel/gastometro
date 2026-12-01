# Mini-spec: Avaliação da migração do Android para Kotlin nativo com preservação da versão web

Número: 24
Status: planejado

## Problema

O Gastômetro utiliza atualmente uma única base Expo/React Native com TypeScript para entregar o aplicativo Android e a versão web estática publicada no GitHub Pages. Essa abordagem permite compartilhar telas, regras de negócio e boa parte da implementação, mas também mantém a experiência Android condicionada às abstrações e limitações do React Native/Expo.

Existe interesse em avaliar uma versão Android implementada nativamente em Kotlin, preferencialmente com Jetpack Compose, sem perder nem interromper a versão web atualmente publicada em:

- https://stephhoel.github.io/gastometro/

A mudança pode representar uma evolução de experiência e integração com o Android, mas também pode criar duas implementações para as mesmas funcionalidades. Sem uma arquitetura de compartilhamento bem definida, corre-se o risco de duplicar regras, correções, testes, documentação, modelos e esforço de manutenção.

Ainda não está decidido se a solução deve permanecer em um único repositório ou ser dividida em repositórios independentes, nem se a versão web continuará em React Native Web/Expo ou será migrada para alguma tecnologia Kotlin.

## Objetivo

Produzir uma análise técnica e um plano de migração que respondam se é viável manter:

1. Um aplicativo Android nativo em Kotlin, com interface e integrações próprias da plataforma.
2. Uma versão web independente, estática e publicável no GitHub Pages.
3. Uma fonte de verdade coerente para regras de negócio, modelos, validações e formatos de dados, reduzindo ao máximo a duplicação e o retrabalho entre as plataformas.

A análise deve comparar arquiteturas, estratégias de compartilhamento de código, organização dos repositórios, etapas de migração, riscos, custos de manutenção e impacto sobre os dados existentes. Esta mini-spec não autoriza iniciar a migração nem escolher antecipadamente uma arquitetura.

## Perguntas que a investigação deve responder

### Organização dos repositórios

- É melhor manter Android Kotlin e Web no repositório atual, adotando uma estrutura de monorepo, ou criar um segundo repositório?
- Quais seriam as vantagens e desvantagens de cada alternativa para desenvolvimento individual, versionamento, revisão, automação, releases e manutenção?
- Como organizar diretórios, módulos e responsabilidades em cada alternativa?
- Como manter documentação, issues, versões, changelog e decisões arquiteturais sem duplicação ou divergência?
- Se forem usados dois repositórios, como compartilhar módulos, contratos, schemas, testes ou artefatos sem criar dependência frágil entre pipelines?
- Como manter o GitHub Pages apontando para a aplicação web e garantir que mudanças no Android não provoquem deploy web desnecessário (e vice-versa)?
- Há alguma razão técnica concreta que justifique dois repositórios, em vez de separação por módulos dentro do mesmo repositório?

### Compartilhamento de código e prevenção de retrabalho

Comparar, no mínimo, as seguintes possibilidades:

1. **Android Kotlin nativo + Web atual em React Native/Expo:** duas interfaces e duas implementações de runtime, avaliando como compartilhar regras e contratos sem reescrever a web.
2. **Android e Web com Kotlin Multiplatform:** compartilhar lógica de domínio e dados em um módulo Kotlin, mantendo interfaces específicas por plataforma.
3. **Kotlin Multiplatform com Kotlin/JS:** avaliar a integração do código Kotlin compartilhado com a aplicação web TypeScript/JavaScript existente e os custos de interoperabilidade.
4. **Kotlin Multiplatform com Kotlin/Wasm e Compose Multiplatform:** avaliar a possibilidade de compartilhar também a interface, considerando maturidade, compatibilidade de navegadores, acessibilidade, integração com DOM, SEO, tamanho do bundle e limitações para hospedagem estática.
5. **Android Kotlin nativo + Web reescrita separadamente:** avaliar como última alternativa, explicitando o custo de manter duas aplicações sem compartilhamento direto de implementação.

A análise deve identificar quais partes podem ser compartilhadas de forma realista e quais continuarão específicas de cada plataforma:

- Modelos de domínio e contratos de dados.
- Regras de cálculo, normalização, ordenação e validação.
- Regras de listas, itens coletados, contas a pagar e comparação de preços.
- Regras de lembretes e agendamento.
- Backup, restauração, integridade, migração e recuperação de dados.
- Formatação de moeda, números, datas, localização e internacionalização.
- Persistência local e abstrações de armazenamento.
- Navegação, estado, componentes visuais e acessibilidade.
- Integrações com sistema operacional, navegador e compartilhamento.

Não considerar que compartilhar a interface é sempre melhor. A análise deve separar compartilhamento de domínio, infraestrutura e UI, indicando o benefício e o custo de cada nível.

### Migração do aplicativo Android

Levantar o que seria necessário para substituir a implementação Android atual por Kotlin nativo, incluindo:

- Criação e organização do projeto Gradle, módulos, pacotes e convenções.
- Definição da arquitetura Android (por exemplo, camadas de UI, domínio e dados).
- Jetpack Compose, navegação, gerenciamento de estado e ciclo de vida.
- Persistência local, incluindo escolha entre Room, DataStore ou outra solução adequada.
- Migração dos dados existentes no AsyncStorage para o novo armazenamento, sem perda de listas, itens, lembretes, contas, comparações e dados auxiliares.
- Migração e preservação dos formatos de backup e restauração existentes.
- Notificações locais, permissões, canais, agendamento, cancelamento e tratamento de toque.
- Clipboard, compartilhamento, importação de texto e arquivos, abertura de links e demais integrações nativas.
- Internacionalização, regionalização, tema, fontes, ícones e recursos.
- Acessibilidade e equivalência dos fluxos atuais.
- Testes unitários, de integração, UI e cobertura de regras críticas.
- Build debug/release, assinatura, APK/AAB, versionamento e distribuição.
- CI/CD, cache Gradle, validação, análise estática, testes e publicação de artefatos.
- Requisitos mínimos de Android e compatibilidade com os dispositivos atualmente suportados.

A migração deve preservar o comportamento funcional atual, salvo mudanças explicitamente aprovadas em outra especificação.

### Preservação da versão web

- A versão web deve continuar funcionando e sendo publicada no GitHub Pages durante toda a migração Android.
- Avaliar se a web atual pode permanecer em Expo/React Native Web sem mudanças estruturais.
- Se houver compartilhamento de lógica Kotlin, avaliar como o bundle web será produzido e publicado como arquivos estáticos.
- Validar compatibilidade com o caminho base `/gastometro/`, rotas SPA, fallback `404.html`, navegação direta e refresh de rotas profundas.
- Preservar Service Worker, cache offline, armazenamento local, compartilhamento via WhatsApp, Clipboard API e limitações documentadas da web.
- Garantir que o pipeline web não dependa de ambiente Android/Gradle, e que o pipeline Android não dependa da build web.
- Definir estratégia para que releases e versões das plataformas não causem incompatibilidade de dados ou documentação.

### Dados e compatibilidade entre plataformas

- Mapear todos os stores e schemas atuais, suas chaves de armazenamento, versões, migrações e mecanismos de recuperação.
- Definir contratos independentes da UI e do mecanismo de persistência.
- Avaliar se Android e Web continuarão com dados locais independentes, como hoje, sem introduzir sincronização remota nesta migração.
- Preservar compatibilidade dos arquivos JSON de backup entre as versões atual e futura.
- Definir política de compatibilidade retroativa e futura para dados e backups.
- Evitar migração destrutiva ou substituição silenciosa de dados.
- Considerar que AsyncStorage no Android e armazenamento web são ambientes distintos; não presumir que os dados serão automaticamente compartilhados.
- Identificar quais formatos devem ser compartilhados entre Kotlin e TypeScript e como impedir divergências (por exemplo, schemas versionados, fixtures comuns e testes de contrato).

## Etapas esperadas da investigação

1. **Inventário da implementação atual:** mapear funcionalidades, telas, rotas, serviços, stores, persistência, integrações nativas, limitações web, workflows e critérios de qualidade.
2. **Mapa de domínio:** separar regras puras, contratos, infraestrutura e UI; classificar o potencial de compartilhamento de cada parte.
3. **Comparação arquitetural:** avaliar as alternativas de repositório e compartilhamento descritas nesta spec, incluindo maturidade e compatibilidade das ferramentas.
4. **Prova de conceito técnica:** propor uma POC pequena e reversível para validar a alternativa mais promissora. A POC deve demonstrar pelo menos uma regra de domínio compartilhada entre Android Kotlin e Web, ou comprovar objetivamente por que o compartilhamento não compensa.
5. **Plano de migração incremental:** definir ordem das funcionalidades, coexistência temporária com Expo, critérios para trocar a implementação Android padrão e estratégia de rollback.
6. **Plano de dados:** definir migração do armazenamento Android, compatibilidade dos backups e testes de preservação.
7. **Plano de CI/CD e releases:** descrever workflows independentes, dependências entre jobs, artefatos, versionamento e deploy do GitHub Pages.
8. **Estimativa e recomendação:** comparar esforço inicial, esforço de manutenção, riscos, complexidade operacional e custo de evolução das alternativas.

A POC não deve substituir a aplicação atual, alterar o deploy público, remover arquivos ou migrar dados reais. Deve ser isolada e descartável até aprovação explícita.

## Critérios de avaliação

A análise deve atribuir justificativas e, quando possível, estimativas comparáveis para:

- Percentual e tipos de código que podem ser compartilhados.
- Quantidade de implementações duplicadas que permaneceriam.
- Esforço inicial de migração.
- Esforço para implementar uma funcionalidade nova nas duas plataformas.
- Esforço de correção de bugs e manutenção de contratos.
- Maturidade e estabilidade das tecnologias.
- Compatibilidade com Android e navegadores suportados.
- Tamanho de APK/AAB e bundle web.
- Tempo e complexidade de build local e CI.
- Facilidade de testes e depuração.
- Risco de perda ou incompatibilidade de dados.
- Independência dos ciclos de release.
- Complexidade de manter um ou dois repositórios.
- Facilidade de contribuição e manutenção futura por uma única pessoa.

Não apresentar percentuais de compartilhamento ou estimativas de prazo como fatos sem uma base verificável. Separar dados medidos, estimativas e hipóteses.

## Critérios de aceite

- [ ] O inventário da aplicação atual cobre as funcionalidades, telas, rotas, stores, serviços, dados e integrações relevantes.
- [ ] As alternativas de um repositório e dois repositórios foram comparadas com vantagens, desvantagens e consequências operacionais.
- [ ] As opções de Kotlin Multiplatform, Kotlin/JS e Kotlin/Wasm/Compose Multiplatform foram avaliadas com documentação oficial atualizada.
- [ ] A possibilidade de manter a Web atual em Expo/React Native Web foi avaliada explicitamente.
- [ ] A análise identifica o que pode ser compartilhado entre Kotlin e TypeScript sem criar uma camada de interoperabilidade mais cara que a duplicação que pretende evitar.
- [ ] Existe um mapa de funcionalidades e regras classificadas como compartilháveis, específicas do Android ou específicas da Web.
- [ ] A migração Android contempla arquitetura, UI, persistência, integrações, testes, build, assinatura, CI/CD e distribuição.
- [ ] A migração de dados contempla AsyncStorage, stores, schemas, lembretes, backup/restauração e recuperação sem perda.
- [ ] A continuidade do GitHub Pages contempla base path, SPA routing, fallback, Service Worker, modo offline e pipeline independente.
- [ ] Os impactos sobre versionamento, compatibilidade de dados, backups e releases independentes estão documentados.
- [ ] A POC proposta é pequena, reversível e capaz de validar a principal hipótese arquitetural.
- [ ] Existe um plano de migração incremental, com etapas, dependências, riscos, critérios de saída e estratégia de rollback.
- [ ] A recomendação final justifica a quantidade de repositórios e a estratégia de compartilhamento de código.
- [ ] A recomendação compara custo de implementação inicial e custo de manutenção contínua, considerando o cenário de manutenção por uma pessoa.
- [ ] Nenhuma migração de produção, alteração do deploy público ou remoção da implementação atual é realizada como parte desta investigação.

## Fora de escopo

- Iniciar a implementação integral do aplicativo Android em Kotlin.
- Remover Expo, React Native ou TypeScript antes de uma decisão aprovada.
- Reescrever a versão web apenas para usar Kotlin.
- Migrar ou alterar dados reais de usuários durante a investigação.
- Criar backend, login, sincronização em nuvem ou conta de usuário.
- Alterar o comportamento funcional do produto sem especificação própria.
- Publicar uma nova aplicação ou substituir a URL atual do GitHub Pages.
- Criar um segundo repositório antes da conclusão e aprovação da análise.

## Observações para IA

- Inspecionar o estado real do repositório e os workflows atuais antes de elaborar a recomendação; não assumir que a documentação reflete integralmente o código.
- Usar documentação oficial atualizada de Kotlin, Android, Kotlin Multiplatform, Kotlin/JS, Kotlin/Wasm, Compose Multiplatform, Expo e GitHub Pages.
- Registrar a data de consulta e distinguir recursos estáveis, beta e experimentais.
- Não tratar Kotlin Multiplatform como sinônimo de Compose Multiplatform: compartilhar lógica não exige compartilhar UI.
- Não tratar Kotlin/JS, Kotlin/Wasm e uma aplicação React Native Web como opções equivalentes; explicar o papel de cada tecnologia e seus custos de integração.
- Considerar que o Kotlin/JS pode ser uma ponte para compartilhar lógica com TypeScript, enquanto Kotlin/Wasm/Compose pode implicar uma substituição maior da UI web e deve ser avaliado quanto à maturidade e compatibilidade.
- Priorizar uma arquitetura que minimize o custo de manter duas plataformas, não apenas a quantidade teórica de código compartilhado.
- Não propor dois repositórios apenas por serem tecnologias ou linguagens diferentes.
- Não introduzir sincronização remota como requisito para compartilhar código ou manter as plataformas.
- Preservar o funcionamento offline-first e os contratos de backup existentes.
- Toda conclusão deve apontar evidências, limitações e consequências práticas para desenvolvimento, testes, releases e manutenção.
- Manter a mini-spec, decisões e documentação em pt-BR.

## Referências técnicas iniciais

As referências abaixo são pontos de partida. A investigação deve confirmar a documentação e o estado de suporte na data em que for realizada.

- [Kotlin Multiplatform — visão geral](https://kotlinlang.org/docs/multiplatform/kmp-overview.html)
- [Kotlin — desenvolvimento para Web](https://kotlinlang.org/docs/web-overview.html)
- [Kotlin/Wasm — visão geral e requisitos de navegador](https://kotlinlang.org/docs/wasm-overview.html)
- [Estrutura recomendada de projetos Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/multiplatform-project-recommended-structure.html)
- [Android Developers — introdução ao Kotlin Multiplatform](https://developer.android.com/codelabs/kmp-get-started)
- [Expo — desenvolvimento para Web](https://docs.expo.dev/workflow/web/)
- [GitHub Pages — documentação oficial](https://docs.github.com/pages)
