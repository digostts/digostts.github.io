const projects = projectData.map(project => [project.id, project.title, project.category, project.summary, project.image, project.tags]);
const $ = id => document.getElementById(id);
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger?.addEventListener('click', () => {
  navMenu.classList.toggle('active');
  hamburger.setAttribute('aria-expanded', navMenu.classList.contains('active'));
});
navMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navMenu.classList.remove('active');
  hamburger?.setAttribute('aria-expanded', 'false');
}));

const id = new URLSearchParams(location.search).get('id');
const index = projects.findIndex(project => project[0] === id);
const selectedIndex = index >= 0 ? index : 0;
const p = projects[selectedIndex];
const project = projectData.find(item => item.id === p[0]);
if (project && project.url) { window.location.replace(project.url); }

const caseDetails = {
  'obitos-predicao': {
    status: 'Beta 01 · Pipeline exploratório',
    dataBadge: 'Série 100% sintética',
    overviewHeading: 'Da série histórica à projeção exploratória',
    imageCaption: 'Representação ilustrativa do pipeline: histórico sintético, validação temporal e horizonte projetado. Os traçados não representam dados reais.',
    overview: 'Este projeto demonstra um pipeline analítico para estudar a evolução mensal de uma contagem fictícia. A implementação valida a base, preserva a ordem cronológica, separa os últimos seis meses para avaliação e ajusta uma tendência linear sobre o período anterior. Ao final, gera uma projeção exploratória para três meses e exporta os resultados em CSV e gráfico. O repositório também documenta como o fluxo poderia ser organizado no Alteryx; nesta versão beta, o processamento executável está implementado em Python.',
    goal: 'Construir uma demonstração reproduzível de preparação e análise de série temporal, mostrando como transformar registros mensais em uma leitura de tendência e em uma projeção de curto prazo. O foco está no desenho do processo analítico e na validação básica, não na produção de estimativas epidemiológicas.',
    kpis: [['36', 'meses artificiais'], ['6', 'meses reservados para teste'], ['3', 'meses projetados']],
    indicators: [
      '36 observações mensais fictícias, de janeiro de 2023 a dezembro de 2025.',
      '30 observações utilizadas no ajuste da tendência e seis mantidas fora do treino para avaliação temporal.',
      'Erro absoluto médio (MAE) calculado sobre a janela de teste, sem embaralhar a série.',
      'Projeção linear dos três meses imediatamente posteriores ao último registro.'
    ],
    flow: [
      'Leitura do CSV, conversão das datas e ordenação cronológica dos registros.',
      'Validação de campos obrigatórios e de contagens não negativas.',
      'Criação de índice temporal, separação treino/teste e ajuste de regressão linear simples.',
      'Cálculo do MAE, geração do horizonte de três meses e exportação de tabela e gráfico.'
    ],
    challenges: 'O principal cuidado é respeitar a dimensão temporal: observações futuras não podem participar do ajuste usado para avaliar o passado. Outra decisão importante é manter o modelo simples e explicar que uma tendência linear pode não representar sazonalidade, mudanças de perfil, sub-registro ou alterações de contexto.',
    insights: 'O protótipo demonstra o encadeamento entre preparação, validação e projeção. A janela de teste permite observar o erro em um trecho não utilizado no ajuste, enquanto a visualização ajuda a separar a série observada da continuação estimada. O resultado serve como exercício de análise, não como previsão oficial.',
    technologies: ['Python 3.10+', 'Pandas para leitura e preparação da série', 'NumPy para ajuste linear e operações numéricas', 'Matplotlib para visualização', 'Alteryx: documentação conceitual de workflow, sem arquivo .yxmd executável nesta versão'],
    deliverables: ['data/dados_sinteticos.csv: série mensal fictícia', 'src/main.py: pipeline executável', 'outputs/previsao_obitos.csv: projeção dos três meses', 'outputs/tendencia_obitos.png: gráfico de histórico e projeção', 'docs/fluxo-alteryx.md: roteiro conceitual das etapas no Alteryx'],
    dataDescription: 'A base foi criada artificialmente para este portfólio e contém apenas mês de referência e uma contagem fictícia. Não utiliza dados de empresa, secretaria, unidade, município, pessoa ou qualquer sistema institucional. Os valores não representam estatísticas oficiais.',
    limitations: 'A abordagem usa uma regressão linear univariada e um único recorte de validação. Não considera sazonalidade, população, estrutura etária, variáveis externas, mudanças de definição ou incerteza estatística. O MAE calculado é apenas uma referência didática para esta série sintética.',
    nextSteps: [
      'Comparar a tendência linear com média móvel e modelos sazonais simples.',
      'Avaliar o desempenho em mais de uma janela temporal de validação.',
      'Adicionar intervalos de incerteza e diagnóstico dos resíduos.',
      'Implementar e validar um workflow Alteryx executável em uma etapa futura.'
    ],
    disclaimer: 'Aviso: projeto demonstrativo com dados sintéticos. Não é sistema de vigilância epidemiológica, não produz estimativas oficiais e não deve ser utilizado para decisões clínicas ou de gestão em saúde.'
  },
  'previsao-gasto-empresa': {
    status: 'Beta 01 · Planejamento orçamentário',
    dataBadge: 'Cenário financeiro fictício',
    overviewHeading: 'Consolidação de despesas e cenários',
    imageCaption: 'Visualização conceitual da consolidação mensal e da faixa de cenários. Categorias e valores são inteiramente fictícios.',
    overview: 'Este protótipo organiza lançamentos sintéticos em uma série mensal consolidada e aplica uma tendência linear para estimar os três meses seguintes. Antes do ajuste, os seis meses finais são reservados para uma avaliação temporal simples. A projeção central é acompanhada de duas trajetórias de sensibilidade, construídas com variação fixa de -5% e +5%, para ilustrar como hipóteses diferentes alteram o planejamento.',
    goal: 'Demonstrar uma etapa inicial de análise orçamentária: transformar registros fictícios por categoria em uma visão mensal, avaliar uma tendência de curto prazo e apresentar cenários que facilitem a discussão de planejamento. O protótipo não reproduz plano de contas, orçamento ou estrutura de uma empresa real.',
    kpis: [['36', 'meses de histórico fictício'], ['4', 'categorias demonstrativas'], ['±5%', 'sensibilidade ilustrativa']],
    indicators: [
      '144 lançamentos sintéticos distribuídos ao longo de 36 meses e quatro categorias genéricas.',
      'Consolidação mensal do valor total, independentemente da categoria.',
      'MAE calculado sobre os seis meses finais reservados para teste.',
      'Três meses projetados em cenário conservador, central e cenário alto, com variação de 5%.'
    ],
    flow: [
      'Leitura da base e validação de mês, categoria e valores não negativos.',
      'Agrupamento dos lançamentos por mês para formar a série mensal consolidada.',
      'Separação cronológica entre treino e teste e ajuste de tendência linear.',
      'Geração da projeção central e aplicação de fatores de sensibilidade de 0,95 e 1,05.'
    ],
    challenges: 'O desafio é distinguir o comportamento geral da série de oscilações pontuais e deixar claras as hipóteses usadas para simular cenários. A faixa de ±5% foi escolhida como parâmetro didático, e não foi estimada a partir de uma distribuição de erros ou de um intervalo de confiança.',
    insights: 'A consolidação facilita uma leitura executiva da trajetória total, enquanto os cenários tornam visível o efeito de pequenas variações sobre os valores projetados. Em uma aplicação real, seria importante separar despesas recorrentes e extraordinárias, considerar inflação, calendário orçamentário e mudanças operacionais.',
    technologies: ['Python 3.10+', 'Pandas para validação, agrupamento e consolidação mensal', 'NumPy para regressão linear e cálculo dos cenários', 'Matplotlib para comparação entre histórico e projeção'],
    deliverables: ['data/gastos_sinteticos.csv: lançamentos mensais fictícios por categoria', 'src/main.py: consolidação, validação e projeção', 'outputs/previsao_gastos.csv: cenários mensais exportados', 'outputs/previsao_gastos.png: gráfico da série e da faixa de sensibilidade', 'docs/metodologia.md: premissas e etapas do cálculo'],
    dataDescription: 'A base é inteiramente artificial e contém quatro categorias genéricas: operacional, tecnologia, administrativo e logística. Os valores são unidades monetárias ilustrativas, sem vínculo com receita, despesa, centro de custo, fornecedor, contrato ou orçamento de qualquer organização.',
    limitations: 'O modelo assume tendência linear e não trata sazonalidade, inflação, alterações de volume, eventos extraordinários ou dependências entre categorias. A variação de ±5% é uma hipótese fixa de sensibilidade, não um intervalo estatístico nem uma medida de confiança da previsão.',
    nextSteps: [
      'Separar despesas recorrentes, sazonais e não recorrentes.',
      'Comparar a tendência linear com médias móveis e métodos sazonais.',
      'Permitir que os parâmetros dos cenários sejam configurados pelo usuário.',
      'Adicionar métricas de erro por categoria e análise de desvios.'
    ],
    disclaimer: 'Aviso: protótipo educacional com dados financeiros sintéticos. Os resultados não representam orçamento real, não substituem análise financeira e não devem ser tratados como previsão oficial.'
  },
  'previsao-valor-acao': {
    status: 'Beta 01 · Simulação quantitativa',
    dataBadge: 'Ativo e preços fictícios',
    overviewHeading: 'Retornos, volatilidade e trajetórias hipotéticas',
    imageCaption: 'Simulação de três trajetórias derivadas de estatísticas de uma série fictícia. As linhas não são cotações nem previsões de mercado.',
    overview: 'Este protótipo explora o comportamento de uma série sintética de preços. O pipeline calcula retornos percentuais diários, média móvel de dez observações, retorno médio e desvio-padrão amostral. Com essas estatísticas, constrói três trajetórias compostas para vinte pregões: conservadora, central e otimista. A proposta é demonstrar conceitos quantitativos de forma transparente, sem utilizar ticker ou cotação real.',
    goal: 'Demonstrar o cálculo de retornos e volatilidade e utilizar essas medidas para construir cenários hipotéticos. O foco está na interpretação da sensibilidade das trajetórias e na documentação das premissas, não em estimar o preço futuro de uma ação negociada no mercado.',
    kpis: [['90', 'observações sintéticas'], ['10', 'períodos na média móvel'], ['20', 'pregões simulados']],
    indicators: [
      '90 observações em dias úteis, com preços de fechamento gerados artificialmente.',
      'Retornos percentuais calculados entre observações consecutivas.',
      'Média móvel de dez observações para suavização visual da série.',
      'Média e desvio-padrão amostral dos retornos usados para compor três trajetórias de vinte períodos.'
    ],
    flow: [
      'Leitura da série e validação de datas e preços positivos.',
      'Cálculo dos retornos percentuais e da média móvel de dez períodos.',
      'Estimativa da média e do desvio-padrão amostral dos retornos diários.',
      'Composição dos cenários por capitalização diária e exportação do comparativo.'
    ],
    challenges: 'É essencial diferenciar uma simulação de sensibilidade de uma previsão probabilística. As trajetórias dependem diretamente da média e da volatilidade observadas na série sintética e supõem que essas estatísticas permaneçam constantes durante o horizonte simulado.',
    insights: 'A distância entre as três trajetórias evidencia como a volatilidade altera o resultado de uma capitalização composta. A simulação também oferece uma base didática para discutir retorno, risco, janelas móveis e a fragilidade de extrapolações baseadas apenas no comportamento passado.',
    technologies: ['Python 3.10+', 'Pandas para manipulação de séries e cálculo de retornos', 'NumPy para estatísticas e composição das trajetórias', 'Matplotlib para visualização comparativa'],
    deliverables: ['data/ativo_sintetico.csv: série fictícia de preços', 'src/main.py: cálculo de retornos, volatilidade e cenários', 'outputs/cenarios_ativo.csv: trajetórias para vinte pregões', 'outputs/cenarios_ativo.png: gráfico comparativo do histórico e dos cenários', 'docs/metodologia.md: premissas da simulação'],
    dataDescription: 'A série foi gerada artificialmente para o protótipo. Não representa ativo listado, empresa, ticker, bolsa, cotação ou intervalo histórico real. Nenhuma fonte de mercado ou informação empresarial é utilizada.',
    limitations: 'O cálculo utiliza média e desvio-padrão históricos como parâmetros constantes e não incorpora correlação, eventos de mercado, custos, liquidez, dividendos, mudanças de regime ou caudas extremas. Os três cenários não são intervalos de confiança nem probabilidades de ocorrência.',
    nextSteps: [
      'Comparar a simulação com métodos alternativos de séries temporais.',
      'Avaliar volatilidade em janelas móveis e em diferentes horizontes.',
      'Adicionar métricas descritivas de risco e análise de drawdown.',
      'Testar choques hipotéticos e comparar seus efeitos nas trajetórias.'
    ],
    disclaimer: 'Aviso: projeto estritamente educacional e quantitativo. Não constitui recomendação de compra ou venda, análise de ativo real ou aconselhamento financeiro.'
  },
  'flowproject': {
    status: 'Versão beta · Aplicação web',
    dataBadge: 'Gestão de projetos e demandas',
    overviewHeading: 'Um workspace para organizar o fluxo de trabalho',
    imageCaption: 'Representação ilustrativa da interface do FlowProject, com indicadores, projetos e etapas do quadro Kanban.',
    overview: 'O FlowProject é uma aplicação web para centralizar projetos e demandas de Business Intelligence, análise de dados, ciência de dados, automação e desenvolvimento. A interface reúne uma visão geral do workspace, cadastro de projetos, acompanhamento de atividades, prioridades, responsáveis e prazos. O objetivo é oferecer um espaço simples para acompanhar o trabalho sem espalhar informações entre várias planilhas e listas.',
    goal: 'Facilitar a organização de iniciativas e entregas de dados e tecnologia, oferecendo uma visão compartilhada do que existe, do que está em andamento, do que é prioritário e do que já foi concluído. Nesta versão, a aplicação funciona no navegador e foi estruturada para publicação como site estático.',
    kpis: [['3', 'tecnologias base'], ['5', 'etapas no Kanban'], ['JSON', 'backup exportável']],
    indicators: [
      'Projetos organizados por área, status, responsável e prazo previsto.',
      'Demandas vinculadas a projetos, com prioridade, responsável, status e data de entrega.',
      'Cinco etapas de acompanhamento: Backlog, A fazer, Em andamento, Em revisão e Concluído.',
      'Resumo visual de projetos, demandas abertas, atividades em andamento, prioridades e prazos próximos.'
    ],
    flow: [
      'Cadastro do projeto com nome, área, descrição, responsável, status e período previsto.',
      'Criação de demandas e associação opcional a um projeto, com prioridade e prazo.',
      'Acompanhamento das tarefas no quadro Kanban, com movimentação entre etapas por arrastar e soltar.',
      'Consulta alternativa em lista, com filtros por projeto, status, prioridade e pesquisa textual.',
      'Exportação e importação de backup em JSON para preservar ou transportar os registros.'
    ],
    challenges: 'Um dos principais cuidados foi manter uma experiência direta sem exigir instalação de dependências ou configuração de servidor para a versão inicial. A persistência local simplifica o uso e a publicação, mas exige deixar explícito que os dados ficam no navegador utilizado e não são sincronizados automaticamente entre dispositivos.',
    insights: 'Um fluxo visual ajuda a identificar gargalos e próximos passos, enquanto os filtros permitem focar em uma iniciativa ou prioridade específica. O dashboard transforma os registros cadastrados em uma leitura rápida da carga de trabalho e do andamento das entregas.',
    technologies: [
      'HTML5 para a estrutura das páginas e formulários',
      'CSS3 para identidade visual e layout responsivo',
      'JavaScript Vanilla para regras de negócio, filtros, Kanban e interações',
      'LocalStorage API para persistência dos dados no navegador',
      'JSON para exportação e importação de backups',
      'GitHub Pages como opção de publicação da aplicação estática'
    ],
    deliverables: [
      'Dashboard com indicadores e resumo do workspace',
      'Cadastro, edição e exclusão de projetos e demandas',
      'Quadro Kanban com movimentação por arrastar e soltar',
      'Visualização em lista e filtros de pesquisa',
      'Backup manual por exportação e importação de arquivo JSON',
      'Interface responsiva para desktop e dispositivos móveis'
    ],
    dataDescription: 'A primeira abertura apresenta projetos e demandas demonstrativos para facilitar a exploração das telas. Os registros criados ou editados pelo usuário são armazenados no LocalStorage do navegador. A aplicação não envia esses registros para um servidor nesta versão.',
    limitations: 'Esta versão beta não possui autenticação, banco de dados remoto, colaboração em tempo real ou sincronização automática entre navegadores e dispositivos. Os dados permanecem no navegador utilizado; limpar os dados do site pode removê-los. Para transferir informações, é necessário exportar e importar um backup JSON.',
    nextSteps: [
      'Adicionar backend e banco de dados remoto para sincronização entre dispositivos.',
      'Implementar autenticação, perfis de acesso e colaboração entre usuários.',
      'Criar histórico de alterações, comentários e notificações de prazo.',
      'Ampliar os indicadores e permitir relatórios por projeto, área e período.'
    ],
    disclaimer: 'Aviso: versão beta com armazenamento local no navegador. Não há sincronização em nuvem nem controle de acesso multiusuário nesta versão. Faça backups periódicos dos dados.'
  },
  'zapflow': {
    status: 'Beta · Automação de comunicação',
    dataBadge: 'Fluxo baseado em planilha',
    overviewHeading: 'Da planilha à comunicação pelo WhatsApp Web',
    imageCaption: 'Fluxo conceitual do ZapFlow: dados organizados em planilha como ponto de partida para comunicação em escala pelo WhatsApp Web. A imagem não representa uma captura da interface.',
    overview: 'O ZapFlow é apresentado como um aplicativo voltado à comunicação em escala pelo WhatsApp Web, utilizando planilhas como origem das informações. A proposta é reduzir tarefas repetitivas ao conectar uma lista estruturada de destinatários e conteúdos ao fluxo de comunicação. Esta página descreve o escopo conhecido do projeto sem atribuir funcionalidades adicionais que não estejam documentadas.',
    goal: 'Facilitar a execução de comunicações em escala a partir de informações organizadas em planilhas, tornando o processo mais estruturado do que a operação manual contato a contato.',
    kpis: [['Excel', 'Origem dos dados'], ['WhatsApp Web', 'Canal de comunicação'], ['Em escala', 'Objetivo do fluxo']],
    indicators: [
      'Planilha como fonte de dados estruturados para a operação.',
      'WhatsApp Web como canal utilizado no processo de comunicação.',
      'Foco em reduzir atividades repetitivas associadas ao envio manual em sequência.',
      'Escopo apresentado em nível funcional, sem métricas de volume ou desempenho não verificadas.'
    ],
    flow: [
      'Organização das informações necessárias na planilha de entrada.',
      'Utilização do aplicativo para apoiar o fluxo de comunicação a partir desses dados.',
      'Interação com o WhatsApp Web como canal de envio.',
      'Acompanhamento operacional do processo conforme os recursos efetivamente disponíveis na versão do projeto.'
    ],
    challenges: 'O principal cuidado desse tipo de automação é manter a correspondência correta entre os dados da planilha e cada comunicação, além de considerar as regras de uso e os limites operacionais do WhatsApp. A documentação pública disponível para esta integração não permite afirmar detalhes de validação, tratamento de falhas ou controles de envio.',
    insights: 'A combinação de planilhas com um canal de comunicação amplamente utilizado pode simplificar rotinas repetitivas. O valor do protótipo está em estruturar o ponto de partida da comunicação e demonstrar uma possibilidade de automação, mantendo explícitas as limitações e a necessidade de uso responsável.',
    technologies: ['Planilhas / Excel como fonte de dados', 'WhatsApp Web como canal de comunicação', 'Automação de tarefas repetitivas'],
    deliverables: ['Aplicativo ZapFlow no repositório GitHub', 'Fluxo de comunicação em escala a partir de planilhas', 'Documentação e implementação disponíveis no repositório, conforme o conteúdo publicado'],
    dataDescription: 'A descrição deste case não utiliza listas de contatos, mensagens, dados pessoais ou informações de qualquer empresa. A planilha é tratada apenas como formato de entrada do fluxo. Não são exibidos destinatários, números de telefone ou conteúdos reais.',
    limitations: 'Não foram incluídas métricas de produtividade, quantidade de mensagens, taxas de entrega ou funcionalidades específicas sem confirmação na documentação do código. O funcionamento depende do WhatsApp Web e deve respeitar os termos de uso, as políticas antispam e o consentimento dos destinatários.',
    nextSteps: [
      'Documentar o formato esperado da planilha e os campos obrigatórios.',
      'Detalhar os mecanismos de validação e tratamento de erros existentes.',
      'Adicionar evidências de testes com dados fictícios e contatos de teste autorizados.',
      'Documentar limites operacionais e práticas de comunicação responsável.'
    ],
    disclaimer: 'Aviso: projeto demonstrativo de automação de comunicação. Utilize apenas contatos e conteúdos autorizados, respeitando consentimento, privacidade, políticas antispam e termos aplicáveis do WhatsApp.'
  },
  'rs-solucoes': {
    status: 'Empresa própria · Desde junho de 2026',
    dataBadge: 'Salvador, Bahia',
    overviewHeading: 'Menos trabalho manual. Mais inteligência para gerir.',
    imageCaption: 'Identidade visual da RS Soluções e suas três frentes de atuação: automação de rotinas, painéis de BI e desenvolvimento de softwares e aplicativos.',
    overview: 'A RS Soluções é a empresa que fundei em junho de 2026, em Salvador, Bahia, onde atuo como fundador e CEO. Ela reúne em um só negócio as frentes que desenvolvi ao longo da minha trajetória em dados: automação de rotinas, painéis de BI e desenvolvimento de softwares e aplicativos. O foco são pequenas e médias empresas que ainda dependem de tarefas manuais, planilhas atualizadas na mão e informações espalhadas para gerir o negócio.',
    goal: 'Ajudar pequenas e médias empresas a trocar trabalho manual repetitivo por processos automáticos e informação organizada para decidir, com soluções proporcionais ao tamanho e ao momento de cada negócio.',
    kpis: [['3', 'frentes de atuação'], ['PME', 'público atendido'], ['Realume', 'primeiro produto próprio']],
    indicators: [
      'Diagnóstico de automação: leitura da rotina da empresa para identificar tarefas manuais que podem ser automatizadas.',
      'Planilha que Trabalha Sozinha: relatórios e controles que se atualizam sem retrabalho manual.',
      'WhatsApp Organizado: estruturação do atendimento e das cobranças pelo WhatsApp da empresa.',
      'Painel do Dono: indicadores do negócio reunidos em um painel único para acompanhar resultados.'
    ],
    flow: [
      'Diagnóstico da rotina e dos dados disponíveis na empresa.',
      'Definição da solução proporcional ao problema: automação, painel ou sistema.',
      'Construção e validação da entrega junto ao cliente.',
      'Acompanhamento e evolução conforme o uso no dia a dia.'
    ],
    challenges: 'O desafio de atender pequenas e médias empresas é traduzir tecnologia em resultado que o dono entende: tempo economizado, menos erros e mais controle sobre o negócio. Cada solução precisa caber na rotina real da empresa, sem exigir equipe técnica própria nem processos complexos de adoção.',
    insights: 'A RS Soluções também funciona como laboratório dos meus próprios produtos. O Realume, aplicativo de controle financeiro pessoal, é o primeiro produto próprio da empresa e reúne, em um produto digital, o que aprendi construindo painéis e automações para transformar dados em decisão.',
    technologies: ['Automação de rotinas e de relatórios', 'Qlik Sense e Power BI para painéis de BI', 'Desenvolvimento de softwares e aplicativos', 'Integrações com planilhas, WhatsApp e sistemas da empresa'],
    deliverables: ['Diagnóstico de automação da rotina', 'Automações de relatórios e planilhas', 'Organização do atendimento no WhatsApp', 'Painel de indicadores do negócio', 'Softwares e aplicativos sob medida', 'Realume, aplicativo de controle financeiro pessoal (primeiro produto próprio)'],
    dataDescription: 'Os projetos da RS Soluções trabalham com os dados operacionais de cada cliente, tratados dentro do escopo contratado. Nenhum dado de cliente é exibido neste portfólio.',
    limitations: 'A empresa está em fase inicial de operação, com atendimento concentrado em Salvador e também de forma remota. Os serviços são dimensionados para pequenas e médias empresas; demandas fora desse escopo são avaliadas caso a caso.',
    nextSteps: [
      'Ampliar o portfólio de automações para pequenas e médias empresas.',
      'Lançar o Realume na Google Play.',
      'Publicar novos cases com resultados de projetos.'
    ],
    disclaimer: 'Acompanhe a RS Soluções no Instagram (instagram.com/rssolucoes.dados) e no LinkedIn (linkedin.com/company/rs-solucoes-dados).'
  },
  'realume': {
    status: 'Em lançamento · Teste fechado na Google Play',
    dataBadge: 'Aplicativo Android',
    overviewHeading: 'Clareza para enxergar o seu dinheiro',
    imageCaption: 'Representação ilustrativa da tela inicial do Realume, com saldo do mês, receitas, despesas e fatura do cartão. A imagem é uma ilustração conceitual, sem valores reais.',
    overview: 'O Realume é um aplicativo Android de controle financeiro pessoal desenvolvido pela RS Soluções, o primeiro produto próprio da empresa. O nome junta real, a moeda, com lume, luz: clareza para enxergar o dinheiro e cuidar dele em dia. O app reúne em um só lugar o painel do mês com saldo, receitas e despesas, o registro de lançamentos e o controle de cartões de crédito e faturas. Funciona no aparelho, com uso local gratuito, e oferece recursos online no plano Premium.',
    goal: 'Dar ao usuário uma visão clara e atualizada do próprio dinheiro: quanto entrou, quanto saiu, o que está pendente e quanto a fatura do cartão vai cobrar, sem depender de planilhas atualizadas na mão.',
    kpis: [['1', 'painel mensal completo'], ['100%', 'uso local gratuito'], ['Premium', 'backup online e exportações']],
    indicators: [
      'Painel mensal com receitas, despesas, saldo de hoje e pendências do mês.',
      'Lançamentos de receitas, despesas e transferências entre contas, organizados por categorias e pastas.',
      'Cartões de crédito com limite, dia de fechamento e vencimento, e faturas acompanhadas mês a mês.',
      'Orçamento por categoria com alertas, meta de reserva e a leitura de quanto sobrou no mês.'
    ],
    flow: [
      'Cadastro das contas, dos cartões e das categorias pelo próprio usuário.',
      'Registro dos lançamentos de receitas e despesas ao longo do mês.',
      'Acompanhamento do painel: saldo, pendências e fatura do cartão em formação.',
      'Fechamento do mês com a leitura do que foi economizado e do que ficou pendente.'
    ],
    challenges: 'O maior cuidado técnico é a fidelidade dos cálculos: saldo acumulado até o fim do mês exibido, fatura do cartão aparecendo uma única vez no mês do vencimento e lançamentos pagos antecipadamente entrando no mês do pagamento. Cada regra foi conferida contra o comportamento esperado antes de virar versão pública de teste.',
    insights: 'Construir o Realume mostrou que controle financeiro pessoal depende menos de gráficos sofisticados e mais de regras de data e de fatura corretas. O projeto também virou o primeiro ciclo completo de produto da RS Soluções: desenvolvimento, testes com usuários reais e preparação para publicação em loja.',
    technologies: ['Android', 'HTML, CSS e JavaScript na interface do aplicativo', 'Dados locais no aparelho, com funcionamento offline', 'Backup e sincronização online no plano Premium', 'Google Play: teste fechado em andamento'],
    deliverables: ['Aplicativo Android de controle financeiro pessoal', 'Painel mensal com saldo, receitas, despesas e pendências', 'Controle de cartões de crédito e faturas', 'Orçamento por categoria, meta de reserva e busca global', 'Backup online, notificações e exportações no plano Premium'],
    dataDescription: 'Os dados financeiros são do próprio usuário e ficam no aparelho no uso local. No plano Premium, o backup online guarda uma cópia sincronizada vinculada à conta do usuário, que só acessa os próprios dados. Nenhum dado financeiro real é exibido neste portfólio.',
    limitations: 'O aplicativo está em fase de lançamento: hoje ele roda em teste fechado na Google Play, com um grupo de testadores, antes da publicação aberta. O uso local é gratuito e completo; backup e sincronização online, notificações e exportações avançadas fazem parte do plano Premium.',
    nextSteps: [
      'Concluir o período de teste fechado na Google Play.',
      'Publicar a versão aberta na Google Play.',
      'Evoluir relatórios e exportações a partir do uso dos testadores.'
    ],
    disclaimer: 'Aviso: o Realume está em teste fechado na Google Play. A página pública do aplicativo será divulgada aqui quando a versão aberta for publicada.'
  },
};

const detail = caseDetails[id];
const isCaseStudy = Boolean(detail);

if (isCaseStudy) {
  document.body.classList.add('case-study-data');
  $('caseMeta').hidden = false;
  $('caseTechnicalSection').hidden = false;
} else {
  $('caseMeta').hidden = true;
  $('caseTechnicalSection').hidden = true;
  $('caseActions').hidden = true;
  document.querySelectorAll('.case-card-label').forEach(label => { label.hidden = true; });
  $('caseOverviewHeading').textContent = 'Uma solução orientada por dados';
  const legacyHeadings = document.querySelectorAll('.case-content h2');
  ['Objetivo', 'Principais indicadores', 'Processo de construção', 'Desafios', 'Insights gerados']
    .forEach((heading, i) => { if (legacyHeadings[i]) legacyHeadings[i].textContent = heading; });
}

document.title = p[1] + ' | Rodrigo Santos';
$('caseCategory').textContent = p[2];
$('caseTitle').textContent = p[1];
$('caseSummary').textContent = p[3];
$('caseImage').src = p[4];
$('caseImage').alt = detail ? detail.imageCaption : 'Ilustração do projeto ' + p[1];
$('caseTags').innerHTML = p[5].map(tag => '<span class="tag">' + tag + '</span>').join('');

const defaultDetail = {
  status: 'Estudo de caso',
  dataBadge: 'Projeto de portfólio',
  overviewHeading: 'Uma solução orientada por dados',
  imageCaption: 'Visão ilustrativa do projeto.',
  overview: 'O case reúne dados e contexto operacional em uma experiência clara, permitindo que a equipe acompanhe prioridades e atue com mais confiança.',
  goal: 'Disponibilizar uma solução objetiva para transformar dados em informações acionáveis no contexto de ' + p[1] + '.',
  kpis: [['Dados', 'consolidados'], ['Indicadores', 'monitorados'], ['Decisões', 'apoiadas']],
  indicators: ['Evolução dos indicadores-chave', 'Recortes por período e perfil', 'Informações para priorização de ações'],
  flow: ['Entendimento do contexto e das perguntas de negócio', 'Mapeamento, tratamento e validação das fontes de dados', 'Construção da solução e dos indicadores prioritários', 'Validação e refinamento da experiência'],
  challenges: 'Consolidar dados de diferentes origens e traduzir necessidades operacionais em indicadores fáceis de acompanhar.',
  insights: 'Uma visão centralizada facilita a identificação de prioridades, desvios e oportunidades de melhoria.',
  technologies: p[5],
  deliverables: ['Detalhes e materiais disponíveis no repositório do projeto.'],
  dataDescription: 'Consulte a documentação do projeto para conhecer as fontes e o escopo dos dados.',
  limitations: 'Os resultados devem ser interpretados de acordo com o escopo e as regras documentadas no projeto.',
  nextSteps: ['Evoluir a documentação', 'Ampliar validações e testes'],
  disclaimer: ''
};
const d = detail || defaultDetail;

$('caseStatus').textContent = d.status;
$('caseDataBadge').textContent = d.dataBadge;
$('caseOverviewHeading').textContent = d.overviewHeading;
$('caseImageCaption').textContent = d.imageCaption;
$('caseOverview').textContent = d.overview;
$('caseGoal').textContent = d.goal;
$('caseChallenges').textContent = d.challenges;
$('caseInsights').textContent = d.insights;
$('caseDataDescription').textContent = d.dataDescription;
$('caseLimitations').textContent = d.limitations;
$('caseDisclaimer').textContent = d.disclaimer || '';
$('caseDisclaimer').hidden = !d.disclaimer;

['One', 'Two', 'Three'].forEach((suffix, i) => {
  $('kpi' + suffix).textContent = d.kpis[i][0];
  $('kpi' + suffix + 'Label').textContent = d.kpis[i][1];
});

const fillList = (elementId, items) => {
  $(elementId).innerHTML = items.map(item => '<li>' + item + '</li>').join('');
};
fillList('caseIndicators', d.indicators);
fillList('caseFlow', d.flow);
fillList('caseTechStack', d.technologies);
fillList('caseDeliverables', d.deliverables);
fillList('caseNextSteps', d.nextSteps);

if (isCaseStudy && project && project.repository) {
  $('caseActions').hidden = false;
  const link = document.createElement('a');
  link.href = project.repository;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'case-repo-button';
  link.innerHTML = '<i class="fab fa-github"></i><span>Explorar código e documentação</span><i class="fas fa-arrow-up-right-from-square"></i>';
  $('caseActions').append(link);
}

const linkFor = position => {
  const target = projectData.find(item => item.id === projects[(position + projects.length) % projects.length][0]);
  return target && target.url ? target.url : 'projeto.html?id=' + target.id;
};
$('previousProject').href = linkFor(selectedIndex - 1);
$('previousProject').querySelector('span').textContent = projects[(selectedIndex - 1 + projects.length) % projects.length][1];
$('nextProject').href = linkFor(selectedIndex + 1);
$('nextProject').querySelector('span').textContent = projects[(selectedIndex + 1) % projects.length][1];

/* Aplica a camada de vidro aos cards presentes nesta página. */
const portfolioGlassCardSelector = ".stat-item,\n  .icon-box,\n  .skill-card,\n  .method-card,\n  .experience-card,\n  .academia-section,\n  .timeline-content,\n  .projeto-card,\n  .case-visual,\n  .case-grid article,\n  .case-flow,\n  .case-kpis > div,\n  .case-technical-grid article";

document.querySelectorAll(portfolioGlassCardSelector).forEach(card => {
  card.classList.add('glass');

  if (!card.querySelector(':scope > .glass-reflection')) {
    const reflection = document.createElement('span');
    reflection.className = 'glass-reflection';
    reflection.setAttribute('aria-hidden', 'true');
    card.append(reflection);
  }
});
