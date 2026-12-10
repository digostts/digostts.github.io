const projects = projectData.map(project => [project.id, project.title, project.category, project.summary, project.image, project.tags]);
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
const index = Math.max(0, projects.findIndex(p => p[0] === id));
const p = projects[index];
const project = projectData.find(item => item.id === p[0]);
const $ = selector => document.querySelector(selector);
document.title = `${p[1]} | Rodrigo Santos`;
$('#caseCategory').textContent = p[2];
$('#caseTitle').textContent = p[1];
$('#caseSummary').textContent = p[3];
$('#caseImage').src = p[4];
$('#caseImage').alt = `Visão geral: ${p[1]}`;
$('#caseTags').innerHTML = p[5].map(tag => `<span class="tag">${tag}</span>`).join('');

const caseDetails = {
  'obitos-predicao': {
    overview: 'Protótipo de pipeline analítico que parte de uma série mensal inteiramente sintética, valida os registros, separa uma janela temporal de teste e ajusta uma tendência linear para gerar uma projeção exploratória de curto prazo. O fluxo foi documentado para demonstrar como as etapas poderiam ser organizadas no Alteryx; a implementação executável desta versão beta está em Python.',
    goal: 'Demonstrar um processo reproduzível de preparação e análise de uma série mensal fictícia, com validação temporal simples e projeção de três meses. O objetivo é explorar a lógica analítica, não produzir estimativas epidemiológicas.',
    indicators: ['36 observações mensais sintéticas na base de demonstração', 'MAE calculado em uma janela temporal de seis meses reservada para teste', 'Projeção exploratória dos três meses seguintes'],
    flow: ['Leitura e validação de datas e contagens não negativas', 'Criação de índice temporal e separação treino/teste sem embaralhar a série', 'Ajuste de tendência linear e cálculo do erro absoluto médio', 'Geração de projeções e exportação de CSV e gráfico'],
    challenges: 'Manter a ordem temporal na avaliação, evitar vazamento de informação entre treino e teste e comunicar as limitações de uma tendência linear aplicada a uma série que pode apresentar sazonalidade e mudanças estruturais.',
    insights: 'A série e o gráfico permitem visualizar a diferença entre histórico e tendência projetada. O MAE fornece uma referência inicial de erro no período reservado, mas não comprova capacidade preditiva para outros contextos.',
    kpis: [['36','meses sintéticos'],['6','meses de teste'],['3','meses projetados']]
  },
  'previsao-gasto-empresa': {
    overview: 'Protótipo de análise orçamentária que consolida valores fictícios por mês, compara uma tendência linear com um período reservado para teste e constrói três trajetórias de sensibilidade. Todas as categorias e cifras são artificiais e não refletem plano de contas, fornecedor ou orçamento de qualquer organização.',
    goal: 'Demonstrar como despesas mensais sintéticas podem ser consolidadas em uma série temporal e utilizadas em um exercício simples de projeção e análise de cenários para planejamento.',
    indicators: ['36 meses de registros sintéticos distribuídos em quatro categorias', 'MAE calculado nos seis meses finais reservados para teste', 'Cenários de sensibilidade de -5%, central e +5%'],
    flow: ['Validação de datas, categorias e valores não negativos', 'Consolidação das despesas por mês', 'Separação temporal de treino e teste e ajuste linear', 'Geração de cenários de sensibilidade e exportação dos resultados'],
    challenges: 'Distinguir variações recorrentes de oscilações pontuais e deixar explícito que a faixa de ±5% foi definida como hipótese didática, não como intervalo de confiança estatístico.',
    insights: 'A consolidação mensal facilita a leitura da trajetória geral e a comparação entre cenários. Em uma aplicação real, seria necessário tratar sazonalidade, eventos não recorrentes, mudanças de escopo e regras contábeis.',
    kpis: [['36','meses sintéticos'],['4','categorias fictícias'],['±5%','faixa ilustrativa']]
  },
  'previsao-valor-acao': {
    overview: 'Protótipo quantitativo que utiliza uma série de preços inteiramente sintética para calcular retornos diários, média móvel e volatilidade. A partir dessas estatísticas, simula três trajetórias hipotéticas para vinte pregões, sem representar uma ação ou cotação real.',
    goal: 'Explorar de forma transparente o cálculo de retornos e a construção de cenários de sensibilidade para uma série fictícia, documentando hipóteses e limites de interpretação.',
    indicators: ['90 observações sintéticas em dias úteis', 'Média móvel calculada em janela de dez observações', 'Três cenários simulados ao longo de vinte períodos'],
    flow: ['Leitura e validação de datas e preços positivos', 'Cálculo dos retornos percentuais e da média móvel', 'Estimativa da média e do desvio-padrão dos retornos', 'Composição das trajetórias conservadora, central e otimista'],
    challenges: 'Evitar confundir trajetórias hipotéticas com previsão de preço. O comportamento de mercado pode mudar e retornos históricos, mesmo quando reais, não garantem resultados futuros.',
    insights: 'A distância entre as trajetórias evidencia a sensibilidade da simulação à volatilidade estimada. A abordagem é intencionalmente simples e serve como ponto de partida para estudar risco e séries temporais.',
    kpis: [['90','pregões sintéticos'],['10','períodos na média móvel'],['20','períodos simulados']]
  }
};
const detail = caseDetails[id];
const predictive = p[2] === 'Predição';
const automation = p[2] === 'Automação';
const genericValues = predictive ? [['Tendência','Previsão'],['Variáveis','Análise'],['Cenários','Simulação']] : automation ? [['Etapas','Automatizadas'],['Tempo','Otimizado'],['Processo','Padronizado']] : [['Dados','Consolidados'],['Indicadores','Monitorados'],['Decisões','Apoiadas']];
const values = detail ? detail.kpis : genericValues;
['One','Two','Three'].forEach((n,i) => {
  $(`#kpi${n}`).textContent = values[i][0];
  $(`#kpi${n}Label`).textContent = values[i][1];
});
$('#caseOverview').textContent = detail?.overview || 'O case reúne dados e contexto operacional em uma experiência clara, permitindo que a equipe acompanhe prioridades e atue com mais confiança.';
$('#caseGoal').textContent = detail?.goal || `Disponibilizar uma solução confiável e objetiva para transformar dados em informações acionáveis no contexto de ${p[1]}.`;
const indicatorsByProject = {
  carnaval: ['Atendimentos por período e local', 'Perfil dos atendimentos realizados', 'Ocorrências para priorização operacional'],
  tuberculose: ['Casos acompanhados por período', 'Ações de busca ativa realizadas', 'Distribuição por território e perfil'],
  'saude-coletiva': ['Evolução dos indicadores epidemiológicos', 'Recortes por período e território', 'Tendências para apoio à gestão'],
  'planejamento-recursos': ['Pessoas planejadas, alocadas e efetivas', 'Capacidade disponível por projeto', 'Demanda e distribuição de recursos'],
  'pmo-dados': ['Projetos por status e prioridade', 'Entregas realizadas por período', 'Performance da equipe de desenvolvimento'],
  zapflow: ['Mensagens processadas por campanha', 'Status dos envios realizados', 'Tempo economizado na operação'],
  horacerta: ['Horas trabalhadas e compensadas', 'Saldo do banco de horas', 'Simulações por período'],
  flowproject: ['Demandas por status e prioridade', 'Entregas por projeto e período', 'Distribuição das atividades da equipe'],
  'governanca-acesso': ['Solicitações por status', 'Perfis e permissões concedidos', 'Pendências de aprovação'],
  'preenchimento-formularios': ['Formulários processados por lote', 'Registros concluídos e pendentes', 'Exceções identificadas no fluxo'],
  'disparo-email-massa': ['E-mails enviados por campanha', 'Status de entrega e falhas', 'Volume processado por período']
};
const indicators = detail?.indicators || indicatorsByProject[id] || ['Evolução dos indicadores-chave', 'Recortes por período e perfil', 'Alertas para priorização de ações'];
$('#caseIndicators').innerHTML = indicators.map(item => `<li>${item}</li>`).join('');
const defaultFlow = ['Entendimento do contexto e das perguntas de negócio','Mapeamento, tratamento e validação das fontes de dados','Construção da solução e dos indicadores prioritários','Validação com usuários e refinamento da experiência'];
$('#caseFlow').innerHTML = (detail?.flow || defaultFlow).map(item => `<li>${item}</li>`).join('');
$('#caseChallenges').textContent = detail?.challenges || (automation ? 'Padronizar regras e exceções do processo sem perder rastreabilidade, preservando uma experiência simples para o usuário.' : predictive ? 'Equilibrar a qualidade dos dados, a interpretação das variáveis e a comunicação responsável das projeções.' : 'Consolidar dados de diferentes origens e traduzir necessidades operacionais em indicadores fáceis de acompanhar.');
$('#caseInsights').textContent = detail?.insights || (predictive ? 'A leitura de tendências e cenários torna a conversa de planejamento mais antecipatória e orientada por evidências.' : automation ? 'A automação reduz atividades repetitivas, aumenta a consistência e libera tempo para análise e decisão.' : 'Uma visão centralizada facilita a identificação de prioridades, desvios e oportunidades de melhoria.');

if (project?.repository) {
  const link = document.createElement('a');
  link.href = project.repository;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'tag';
  link.textContent = 'Ver código no GitHub';
  $('#caseTags').append(link);
}

const linkFor = i => `projeto.html?id=${projects[(i + projects.length) % projects.length][0]}`;
$('#previousProject').href = linkFor(index-1);
$('#previousProject').querySelector('span').textContent = projects[(index-1+projects.length)%projects.length][1];
$('#nextProject').href = linkFor(index+1);
$('#nextProject').querySelector('span').textContent = projects[(index+1)%projects.length][1];
