# Changelog

Todas as mudanças relevantes deste projeto devem ser registradas neste arquivo.

O formato segue, de forma simples, a ideia de "Keep a Changelog" e versionamento semântico quando aplicável.

## [2.0.6](https://github.com/oliveiraD4vi/nbr-17225-guard/compare/v2.0.5...v2.0.6) (2026-12-04)


### Fixed

* **regras:** mede borda e contorno de foco sobre o fundo onde são desenhados ([f1966ed](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/f1966eded4d2d3a5d7df75c68ddc6c1f7c47f1ea))
* **regras:** mede cada lado da borda e alinha a prévia do contorno de foco ([64e323a](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/64e323ae7fb1e90c36079b772146522a6ec39489))
* **regras:** mede contraste com cores modernas e translúcidas ([60ad002](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/60ad00264c1fe9ed984da15d10d2fe703c4a440a))

## [2.0.5](https://github.com/oliveiraD4vi/nbr-17225-guard/compare/v2.0.4...v2.0.5) (2026-12-02)


### Fixed

* **botoes:** tira a tag da mensagem do 5.8.1 ([b5da192](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/b5da192121131da2e1ba7e573fe4d597b1624a41)), closes [#35](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/35)

## [2.0.4](https://github.com/oliveiraD4vi/nbr-17225-guard/compare/v2.0.3...v2.0.4) (2026-12-02)


### Fixed

* **botoes:** aponta botão sem nome no 5.8.3 e semântica ausente no 5.8.1 ([dea82b5](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/dea82b514887cf7396548862db05719720a57e05)), closes [#28](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/28)
* **catalogo:** corrige o nível WCAG de oito itens conforme a norma ([9d01fe0](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/9d01fe0ff6b73fcef3396f19e9fc9555119bfa64)), closes [#28](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/28)
* **regioes:** aceita role="main" como semântica da região principal ([fa463c5](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/fa463c5add1965e9c9b46d7005fea88766784aec)), closes [#28](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/28)
* **tabelas:** exige scope só quando a associação de cabeçalhos é ambígua ([4b2b85c](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/4b2b85c91d20f12591d69dec2293ff9ec415ea65)), closes [#28](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/28)

## [2.0.3](https://github.com/oliveiraD4vi/nbr-17225-guard/compare/v2.0.2...v2.0.3) (2026-11-27)


### Fixed

* **painel:** ajusta o cabeçalho ao conteúdo em larguras estreitas ([68e28f8](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/68e28f8a8bfe972ce17f3809c8846a3527def91c)), closes [#24](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/24)
* **painel:** mantém as abas do painel dentro da barra em 320 px ([c3f9281](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/c3f92812bca0814daee0f6c61e3b155baa6120fa)), closes [#24](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/24)
* **painel:** etiquetas verde e vulcão atingem contraste de 4,5:1 ([50175dd](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/50175ddaabc21e235c100b3544ecf20f7c0f5ecb)), closes [#24](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/24)
* **painel:** o painel DevTools reflui em 320 px, sem a largura mínima de 360 px ([50175dd](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/50175ddaabc21e235c100b3544ecf20f7c0f5ecb)), closes [#24](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/24)
* **violações:** grupos de regras passam a ser botões de expansão, no lugar de um tablist inválido ([50175dd](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/50175ddaabc21e235c100b3544ecf20f7c0f5ecb)), closes [#24](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/24)

## [2.0.2](https://github.com/oliveiraD4vi/nbr-17225-guard/compare/v2.0.1...v2.0.2) (2026-11-27)


### Fixed

* **alvos:** não aplica a exceção de espaçamento ao tamanho aprimorado ([72c8021](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/72c8021f454f880720cff235bbf32d06ca9d3ff8)), closes [#20](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/20)
* **contraste:** mede texto grande em pontos, não em pixels ([4bf8f32](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/4bf8f326d2246be57b07aab8909e21d178ab1698)), closes [#20](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/20)
* **formularios:** reconhece o botão sem type como envio do formulário ([d15ea03](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/d15ea031063dba9cce640d9c699930c1655c8728)), closes [#20](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/20)
* **ordem:** detecta itens reordenados com order no flex e no grid ([3ffa240](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/3ffa2409d907715611245964debfa1ba7254ef3e)), closes [#20](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/20)
* **regras:** ignora conteúdo aria-hidden no nome de links e botões ([754f346](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/754f3467c34aaa1d27f898f63a937f2eec660c4a)), closes [#20](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/20)
* **regras:** não nomeia regiões e tabelas pelo próprio conteúdo ([89544ac](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/89544acadd45525c0e35beda8c8926c811f53400)), closes [#20](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/20)

## [2.0.1](https://github.com/oliveiraD4vi/nbr-17225-guard/compare/v2.0.0-beta.1...v2.0.1) (2026-11-26)


### Fixed

* **conteudo:** mostra o texto da regra no destaque sem interpretar HTML ([f534406](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/f53440614f0ae3698c8ac13184264fdf429ad6d1)), closes [#11](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/11)
* **erros:** deixa de silenciar falhas inesperadas ([729dac1](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/729dac13973b60c2bae32f5bf6ecb1f37ee38cd2)), closes [#11](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/11)
* **importacao:** valida relatório importado em tipos precisos ([75ff65b](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/75ff65b0a1649d8bc6acd749dadb1cc44c944bab)), closes [#11](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/11)
* **simulador:** nomeia o controle de intensidade ([2d03665](https://github.com/oliveiraD4vi/nbr-17225-guard/commit/2d03665eac869d3ba152461d0f320b9a48f2ddfb)), closes [#8](https://github.com/oliveiraD4vi/nbr-17225-guard/issues/8)

## [2.0.0-beta.1] - 2026-08-13

V2 Polaris Beta.

### Added

- modos de verificação automático, assistido e manual, com confiança, evidência e pergunta de revisão em cada resultado;
- escopos de auditoria de página, site e jornada, com registro de páginas e etapas da sessão;
- 34 recomendações incorporadas como verificações assistidas ou roteiros manuais, completando o catálogo de 146 itens;
- faixa de nota com limite conservador e limite sustentado por falhas automáticas ou confirmadas;
- anúncios acessíveis de status nas superfícies da extensão;
- teste end-to-end com axe para o popup, o painel DevTools e o relatório;
- Guardião Lab, extensão experimental e separada para explorar a árvore de acessibilidade do Chromium.

### Changed

- candidatos assistidos entram como revisão pendente e não contam como falha confirmada sem decisão humana;
- regras de site e jornada só são executadas no escopo correspondente.

## [1.2.0-beta.9] - 2026-07-05

### Added

- relatório em nova aba com modos detalhado e resumido para leitura, impressão e exportação;
- solicitação opcional de acesso ao site auditado quando o painel DevTools precisa executar a auditoria fora do alcance inicial da permissão da aba.

### Changed

- popup de orientação passa a concentrar links do projeto, repositório e documentação de regras;
- criação manual de violação passa a usar fluxo compacto em painel lateral;
- barra de ações do DevTools reduz espaço ocupado e revela rótulos dos botões no foco ou no hover;
- comparação de auditorias passa a usar os cards de contagem como cabeçalhos expansíveis, reduzindo repetição visual;
- resumo da nota remove blocos redundantes e mantém explicações objetivas.

### Fixed

- tratamento de contexto invalidado ao recuperar auditoria, histórico e ações dependentes do DOM;
- erro de hook na tela de resumo de violações durante validação de commit;
- mensagens de DOM indisponível ficam restritas aos casos em que a página realmente não pode ser acessada.

## [1.1.4-beta.8] - 2026-07-04

### Added

- comparação detalhada por violação, elemento, decisão de triagem e registro de revisão alterado.

### Changed

- revisão contextual passa a listar somente itens abertos;
- comparação usa o escopo comum entre auditorias e separa mudança técnica de triagem;
- interface e documentação adotam “violação” e “item encontrado” conforme o contexto;
- cabeçalho e barra de ações do DevTools ficam mais compactos;
- página Sobre passa a apresentar recursos, privacidade local e links em layout responsivo.

## [1.1.3-beta.7] - 2026-07-04

### Fixed

- painel DevTools passa a acessar o armazenamento local pelo service worker quando `chrome.storage` não está disponível em seu contexto;
- atualização de rascunhos de violações manuais deixa de depender de `chrome.storage.onChanged` no painel DevTools.

## [1.1.2-beta.6] - 2026-07-04

### Changed

- o painel DevTools passa a ser a superfície principal de auditoria e revisão;
- o popup passa a orientar a abertura do DevTools e a oferecer somente o relatório da auditoria atual;
- violações ignoradas saem das abas principais e ficam em um drawer filtrável;
- a barra de ações do DevTools usa botões compactos e destaca a abertura do relatório;
- popup, DevTools e relatório passam a compartilhar a mesma configuração visual do Ant Design.

### Fixed

- leitura de identificadores do DOM deixa de falhar quando um formulário possui campo chamado `id`;
- texto e ícone do botão primário de exportação JSON ficam legíveis no relatório.

## [1.1.1-beta.5] - 2026-07-03

### Added

- propostas editáveis de texto alternativo em violações de imagem e mapa de imagem;
- relatório em nova aba com snapshot temporário, layout de impressão e exportação JSON;
- painel do Chrome DevTools para auditar a página inspecionada sem trocar o fluxo do popup.

### Changed

- propostas de texto alternativo passam a ser preservadas em histórico, comparação, relatório e exportação JSON;
- documentação passa a comunicar V1 Farol Beta como nome da linha V1.x, sem trocar o codinome em versões menores.

## [1.1.0-beta.4] - 2026-07-03

### Added

- modelo persistente de violações com origem automática ou manual e estados aberto, confirmado e ignorado;
- possibilidade de ignorar qualquer violação com motivo obrigatório e reabri-la posteriormente;
- seleção de elementos na página para criação manual de violações vinculadas à NBR;
- ações em massa para ocorrências semelhantes, incluindo propostas de contraste compatíveis;
- pré-visualização temporária das cores propostas diretamente na página auditada;
- validação local e contínua do padrão Conventional Commits.

### Changed

- nota geral passa a penalizar cada regra uma única vez, com pesos 2 para erros e 1 para avisos;
- painel da nota passa a mostrar números absolutos e fica recolhido por padrão;
- violações abertas contam como falha, enquanto ignoradas ficam fora dos números acionáveis;
- resumo deixa de repetir título, URL e data e concentra as ações no cabeçalho do card;
- confirmação deixa de ser uma etapa obrigatória da triagem;
- simulador passa a usar linguagem orientada à percepção visual e explicita seus limites.

### Fixed

- URL da auditoria passa a ter um único ponto de exibição com ação de cópia;
- título longo da aba deixa de ultrapassar o cabeçalho do popup;
- estilos alterados pela prévia de contraste são restaurados com valor e prioridade originais.

## [1.0.3-beta.3] - 2026-07-01

### Changed

- versão do manifesto atualizada para permitir uma nova publicação na Chrome Web Store;
- metadados de distribuição alinhados ao identificador `1.0.3-beta.3` e ao repositório principal no GitHub;
- escopo funcional, regras executadas e cálculo da nota permanecem inalterados.

## [1.0.2-beta.2] - 2026-06-19

### Added

- escopo opcional para itens não automatizáveis, com filtro no resumo, na lista de violações e no cálculo da nota;
- estado do popup preservado por URL para retomar a revisão no mesmo contexto;
- timestamp nos nomes e metadados das exportações JSON, CSV e comparações;
- versão da Beta exibida na interface.

### Changed

- listas longas de ocorrências carregam 3 itens por vez e ficam colapsadas até abertura pelo usuário;
- ocorrências passam a abrir e fechar apenas pelo cabeçalho do card;
- textos da Beta deixam claro que as regras em execução são experimentais e dependem de validação assistida;
- ações de download e reexecução ficam disponíveis no topo do resumo quando a auditoria visualizada pertence à URL atual.

### Fixed

- contraste textual deixa de avaliar texto apenas assistivo ou visualmente oculto como texto visível;
- colapso das ocorrências deixa de forçar um item sempre aberto;
- regra de área acionável reduz ruído em paginações de carrossel com controle equivalente.

### Added

- catálogo centralizado de textos da interface e de parte relevante das regras;
- skeletons no lugar de spinners;
- histórico de auditorias por URL;
- comparação entre auditorias com exportação em Markdown, JSON e CSV;
- nota de requisitos baseada apenas nos requisitos do escopo v1;
- distinção explícita entre detecção automática e confirmação humana;
- herança de revisão humana, anotações e correções de contraste entre auditorias equivalentes;
- destaques visuais com foco em itens prioritários;
- verificador de cobertura das 112 regras do escopo implementado;
- matriz normativa em `RULES_NORMATIVE_MATRIX.md`;
- escopo de auditoria com alternância entre requisitos e recomendações;
- exclusão de históricos com confirmação no popup;
- filtro visual por categoria natural das regras;
- board auxiliar de contraste com simulação em tempo real, persistência da correção do usuário e restauração para o estado original da página;
- fluxo de recuperação para `QuotaExceeded`, com ações guiadas no popup;
- plano documentado para as 34 recomendações da ABNT NBR 17225 fora da V1 Farol;
- regras `5.1.16`, `5.2.6` e `5.7.13`, incorporando os requisitos obrigatórios que estavam fora do recorte inicial;
- 15 recomendações priorizadas para fechar a V1 com 96 requisitos e 16 recomendações;
- versionamento `1.0.0` como V1 Farol;
- estratégia de nomes de versão com tema de navegação, orientação e sinalização;
- links para Página do Projeto, página de regras, política de privacidade e GitHub público na tela Sobre;
- exportação de resumo simples da auditoria direto pela aba de resumo;
- classificação normativa canônica em `src/normative.ts`, baseada na própria ABNT NBR 17225;
- importação de relatórios JSON exportados pela própria extensão para retomar contexto e comparação em outro navegador ou computador;
- classificação documental da força heurística em `docs/RULES_HEURISTIC_CLASSIFICATION.md`, com priorização explícita das heurísticas mais fracas;
- links de regra por violação, abrindo a explicação completa e a rastreabilidade na Página do Projeto.
- alerta preventivo de pressão no armazenamento local, com leitura de uso e ação de compactação no próprio popup.
- restauração do ponto de revisão do popup por URL, incluindo aba ativa, histórico selecionado, lista aberta, ocorrência aberta e rolagem.

### Changed

- extração restante de textos visíveis para o catálogo centralizado, incluindo mensagens dinâmicas das regras documentais, nomes de exportação e metadados de highlight;
- categorias de automação consolidadas em constantes de domínio, reduzindo dependência de comparações por string literal;
- motor de histórico unificado com identidade consistente para URL e violações;
- fluxo de bootstrap do content script endurecido para evitar falhas de carregamento por chunk;
- popup dividido em chunks menores, com melhor comportamento de carregamento;
- UX do relatório e do popup refinada para revisão humana, histórico e comparação;
- README reestruturado para apresentar capacidades, fluxo de uso e papel do simulador de visão;
- tema visual consolidado em variáveis CSS, com tokens do Ant Design resolvidos corretamente a partir dessas variáveis;
- superfícies do Ant Design alinhadas ao tema do produto, incluindo CTAs, tags, modais, drawers, tooltips e popovers;
- matriz normativa atualizada após nova revisão técnica das heurísticas mais sensíveis;
- documentação de cobertura atualizada para refletir 112 regras implementadas e nenhum requisito obrigatório pendente;
- filtros, score e resumo passam a usar classificação normativa real, sem inferir requisito ou recomendação por severidade ou nível WCAG;
- nota do resumo passa a considerar requisitos, recomendações do escopo atual e conclusão da revisão humana;
- resumo da auditoria passa a mostrar um único próximo passo, reduzindo redundância visual;
- histórico passa a ser persistido em formato compacto, sem duplicar agrupamentos derivados nem referências de DOM no armazenamento local;
- fluxo de revisão humana passa a exigir confirmação antes da mudança de estado e a reorganizar visualmente o item entre pendentes, confirmados e descartados;
- cards de violação passam a truncar conteúdos longos com tooltip, reduzindo ruído sem ocultar contexto;
- V1 Farol passa a comunicar o escopo da Beta: regras executadas e regras documentadas fora da nota;
- interface passa a deixar explícito que “Requisitos” e “Recomendações” seguem a nomenclatura da própria ABNT NBR 17225;
- toggle de recomendações passa a comunicar estado atual e ação esperada com mais clareza.
- cards de violação passam a abrir com leitura curta mais clara e link para a explicação pública completa da regra;
- fluxo do popup passa a tornar visível que a retenção do histórico é local ao navegador e que exportação JSON é a continuidade recomendada para retenção longa.
- lista de ocorrências passa a abrir em accordion e carregar itens de 3 em 3 para reduzir rolagem em auditorias extensas;
- resumo passa a exportar relatório completo e simplificado em JSON, com ação de reexecução também no topo;

### Fixed

- variações de auditoria causadas por pontos de persistência e deduplicação inconsistentes;
- falha de acesso ao DOM causada por recursos não expostos no bundle da extensão;
- múltiplos pontos de texto degradado e inconsistências de PT-BR UTF-8, inclusive no `content.ts`;
- fundos pretos indevidos em botões, tags e overlays após a centralização do tema;
- contraste das tooltips do Ant Design corrigido no tema para evitar fundo e texto brancos;
- renderização quebrada da board de contraste dentro do popup, preservando bloqueio de propagação sem quebrar layout e hover.
- falsos positivos em imagens funcionais, links inline pequenos, botões usados como ação e idioma da página;
- ruído em heurísticas de links externos, links em nova janela, abreviações e ajuda contextual em formulários;
- título da aba ativa no cabeçalho agora é truncado em 300 caracteres sem reduzir o texto completo da seção de contexto;
- sobreposição de ruído entre `5.9.1` e `5.9.3`, separando rótulo visível de associação programática;
- duplicidade de sinal entre `5.10.2` e `5.13.6`, removendo repetição do mesmo indício de `order` em CSS.
- clique e foco inesperados em elementos atrás da board de contraste.
- contraste textual deixa de avaliar texto apenas assistivo/visualmente oculto como texto visível;
- área de acionamento passa a considerar espaçamento entre alvos e controle equivalente em carrosséis, reduzindo ruído sem ignorar controles pequenos únicos.
