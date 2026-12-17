-- BRASA CSU Board — dados iniciais (Gestão 2026–2027)
-- Emails NÃO ficam aqui: são cadastrados pela tela Admin.

insert into public.roles (key, title_pt, title_en, sort, objective, focus, responsibilities, planning) values
('president', 'Presidente', 'President', 1,
 'Liderar a BRASA CSU, estabelecer a visão e os objetivos da organização e garantir que todos os departamentos estejam trabalhando de maneira organizada e alinhada.',
 'Liderança estratégica, crescimento organizacional, representação institucional e desenvolvimento da BRASA.',
 array['Liderar e supervisionar todos os departamentos e integrantes da diretoria.','Definir os objetivos e as prioridades de cada semestre.','Conduzir as reuniões da diretoria e coordenar as principais decisões.','Acompanhar o desempenho e o cumprimento das responsabilidades de cada integrante.','Representar oficialmente a BRASA CSU perante a universidade, outras organizações estudantis e parceiros externos.','Desenvolver relacionamentos estratégicos com departamentos da CSU, empresas, patrocinadores e organizações.','Supervisionar os principais eventos, projetos e iniciativas da organização.','Garantir que o capítulo esteja alinhado às diretrizes da organização BRASA.','Identificar oportunidades de crescimento, reconhecimento e expansão da BRASA.','Coordenar a transição entre gestões e garantir a continuidade dos projetos.'],
 array['Estabelecer as principais metas da BRASA para o semestre.','Planejar o calendário geral de eventos e atividades.','Definir metas de crescimento do número de membros.','Identificar oportunidades de colaboração com outras universidades.','Desenvolver relacionamentos com departamentos da CSU.','Planejar reuniões de avaliação e acompanhamento da diretoria.','Identificar oportunidades de financiamento, patrocínio e apoio institucional.','Avaliar o desenvolvimento geral da organização e identificar áreas que precisam melhorar.']),
('vice_president', 'Vice-presidente', 'Vice President', 2,
 'Auxiliar a presidente na administração da BRASA e garantir que os projetos, decisões e atividades planejadas sejam executados.',
 'Administração interna, coordenação de departamentos, execução e acompanhamento de projetos.',
 array['Auxiliar a presidente na administração geral da BRASA.','Acompanhar o andamento das atividades de todos os departamentos.','Garantir que os integrantes estejam cumprindo suas responsabilidades.','Acompanhar tarefas, prazos e projetos em andamento.','Coordenar a comunicação e a colaboração entre os departamentos.','Auxiliar na organização dos projetos e eventos do semestre.','Identificar problemas operacionais e ajudar a encontrar soluções.','Conduzir reuniões na ausência da presidente.','Acompanhar o planejamento e a execução das iniciativas da organização.','Ajudar a desenvolver processos para tornar a diretoria mais eficiente.'],
 array['Criar um calendário compartilhado com todas as atividades da diretoria.','Desenvolver um sistema para acompanhar tarefas e prazos.','Organizar a divisão de responsabilidades nos eventos.','Acompanhar o progresso dos projetos de cada integrante.','Criar um planejamento mensal de atividades.','Identificar possíveis dificuldades na organização interna.','Ajudar a estruturar um processo de integração para novos membros da equipe.']),
('secretary', 'Secretária', 'Secretary', 3,
 'Manter toda a documentação, comunicação administrativa e organização interna da BRASA em ordem, garantindo que as informações importantes sejam registradas e estejam disponíveis para a diretoria.',
 'Organização administrativa, documentação, registros oficiais e comunicação interna.',
 array['Registrar as atas das reuniões e documentar decisões importantes.','Manter os documentos oficiais da organização atualizados.','Organizar o calendário de reuniões e compromissos.','Enviar lembretes sobre reuniões, atividades e prazos.','Registrar a presença dos integrantes nas reuniões.','Manter atualizados os registros dos membros e da diretoria.','Organizar formulários, inscrições e documentos exigidos pela CSU.','Registrar decisões, projetos e informações importantes para consultas futuras.','Organizar arquivos digitais e documentos compartilhados.','Auxiliar na preparação de relatórios e documentos institucionais.'],
 array['Criar uma pasta organizada com todos os documentos da BRASA.','Atualizar a lista de integrantes e informações de contato.','Criar um modelo padrão para atas de reuniões.','Organizar um calendário com todas as datas importantes.','Criar um arquivo histórico dos eventos e projetos realizados.','Organizar documentos necessários para a renovação e manutenção do reconhecimento da organização na CSU.']),
('treasurer', 'Tesoureiro', 'Treasurer', 4,
 'Administrar os recursos financeiros da BRASA, organizar o orçamento e garantir que todas as receitas e despesas sejam registradas de maneira transparente e responsável.',
 'Gestão financeira, orçamento, controle de despesas e planejamento de recursos.',
 array['Administrar o orçamento da organização.','Registrar todas as receitas e despesas.','Manter comprovantes e registros financeiros organizados.','Elaborar orçamentos para eventos e atividades.','Acompanhar os recursos disponíveis para projetos futuros.','Monitorar os valores arrecadados em campanhas e iniciativas.','Organizar solicitações de reembolso conforme as regras da CSU.','Apresentar atualizações financeiras durante as reuniões da diretoria.','Trabalhar com a presidente na definição das prioridades financeiras.','Garantir que os gastos estejam de acordo com as políticas da universidade.'],
 array['Elaborar um orçamento semestral.','Estimar os custos dos eventos planejados.','Criar uma planilha de controle financeiro.','Identificar oportunidades de financiamento e apoio financeiro.','Pesquisar possibilidades de patrocínio para eventos.','Planejar os recursos necessários para atividades culturais e sociais.','Avaliar como reduzir custos sem prejudicar a qualidade dos eventos.','Criar relatórios financeiros periódicos para a diretoria.']),
('community', 'Diretora de Comunidade e Integração Social', 'Community & Social Engagement Chair', 5,
 'Desenvolver uma comunidade brasileira acolhedora e ativa dentro da CSU, criando oportunidades para que os estudantes se conheçam, construam amizades e participem das atividades da BRASA.',
 'Comunidade interna, integração, experiências sociais e participação dos membros.',
 array['Planejar encontros sociais e atividades de integração.','Organizar confraternizações, encontros informais e atividades recreativas.','Desenvolver iniciativas para receber e integrar novos estudantes brasileiros.','Criar oportunidades para que estudantes novos e antigos interajam.','Incentivar a participação dos membros nos eventos da BRASA.','Identificar atividades que possam fortalecer o sentimento de comunidade.','Planejar experiências sociais durante eventos maiores.','Buscar maneiras de manter os membros envolvidos ao longo do semestre.','Trabalhar em conjunto com os demais departamentos na organização de atividades.','Identificar os interesses dos estudantes para desenvolver atividades relevantes.'],
 array['Planejar encontros mensais para estudantes brasileiros.','Criar atividades de boas-vindas para novos estudantes.','Organizar churrascos, noites de jogos, piqueniques e encontros temáticos.','Planejar atividades durante feriados e datas comemorativas brasileiras.','Desenvolver iniciativas para aproximar estudantes brasileiros que ainda não conhecem a BRASA.','Pesquisar restaurantes brasileiros e latino-americanos em Fort Collins, Loveland, Denver e cidades próximas.','Pensar em possíveis parcerias com restaurantes para noites gastronômicas, descontos para membros ou eventos especiais.','Pensar em maneiras de aumentar a participação dos membros.','Identificar o que os estudantes gostariam de encontrar na BRASA.','Criar oportunidades para que novos membros se sintam acolhidos e incluídos.']),
('partnerships', 'Diretor de Parcerias Estratégicas e Relações Comunitárias', 'Director of Strategic Partnerships & Community Relations', 6,
 'Desenvolver relacionamentos estratégicos entre a BRASA CSU e outras organizações, empresas, instituições e comunidades, ampliando a presença da BRASA.',
 'Desenvolvimento de parcerias estratégicas, relações externas, colaboração institucional e expansão da presença da BRASA.',
 array['Identificar e desenvolver parcerias com outras organizações estudantis da CSU.','Estabelecer contato com capítulos da BRASA em outras universidades.','Desenvolver relacionamentos com empresas, restaurantes e negócios locais.','Identificar oportunidades de colaboração para eventos e projetos.','Buscar parcerias com organizações de estudantes internacionais.','Desenvolver iniciativas em conjunto com instituições e organizações comunitárias.','Identificar oportunidades de participação da BRASA em eventos externos.','Manter contato com parceiros e acompanhar o desenvolvimento das colaborações.','Representar a BRASA em reuniões e iniciativas externas, quando necessário.','Identificar oportunidades de apoio, divulgação e benefícios para os membros.'],
 array['Entrar em contato com a BRASA Boulder para desenvolver eventos colaborativos.','Explorar possibilidades de colaboração com a BRASA Denver e outros capítulos próximos.','Planejar eventos conjuntos, como Carnaval, festas brasileiras e encontros universitários.','Pesquisar organizações de estudantes internacionais da CSU.','Explorar colaborações com grupos de empreendedorismo, negócios e diversidade cultural.','Pesquisar empresas locais interessadas em apoiar a comunidade brasileira.','Buscar possíveis descontos, benefícios ou patrocínios para os membros e eventos.','Criar uma lista organizada de parceiros atuais e potenciais.','Identificar oportunidades de voluntariado e projetos comunitários.']),
('liaison', 'Representante de Ligação com a BRASA', 'BRASA Liaison', 7,
 'Ser o principal elo de comunicação entre a BRASA CSU e a organização BRASA, garantindo que o capítulo esteja informado sobre iniciativas, oportunidades, diretrizes e atividades gerais.',
 'Comunicação institucional, relacionamento com a organização BRASA e integração entre capítulos.',
 array['Manter comunicação frequente com os representantes da organização BRASA.','Ser o principal ponto de contato entre a BRASA CSU e a organização.','Compartilhar comunicados, novidades e oportunidades com a diretoria.','Transmitir informações sobre as atividades e conquistas da BRASA CSU.','Coordenar a participação do capítulo em programas e iniciativas gerais da organização.','Acompanhar orientações e diretrizes importantes.','Compartilhar oportunidades de colaboração com outros capítulos.','Manter a diretoria atualizada sobre eventos, reuniões e iniciativas da BRASA.','Auxiliar na integração da BRASA CSU com a rede de capítulos.'],
 array['Manter contato regular com os representantes da BRASA.','Identificar eventos e encontros organizados pela rede BRASA.','Pesquisar oportunidades de participação em conferências e programas.','Facilitar a comunicação com outros capítulos.','Compartilhar oportunidades de colaboração e projetos entre universidades.','Manter um registro das principais comunicações e iniciativas da organização.']),
('design', 'Diretor(a) de Comunicação Visual e Design', 'Visual Communication & Design Chair', 8,
 'Desenvolver e manter a identidade visual da BRASA CSU, garantindo que todos os materiais gráficos, campanhas e publicações tenham uma apresentação consistente e profissional.',
 'Design gráfico, identidade visual, criatividade e comunicação visual.',
 array['Desenvolver materiais gráficos para os eventos e projetos da BRASA.','Criar cartazes, flyers, convites, banners e materiais promocionais.','Desenvolver artes para publicações nas redes sociais.','Manter a identidade visual e os padrões gráficos da organização.','Desenvolver apresentações e materiais institucionais.','Criar elementos visuais para camisetas, produtos e materiais da BRASA.','Trabalhar em conjunto com a pessoa responsável pela produção audiovisual.','Garantir que os materiais sejam entregues dentro dos prazos de divulgação.','Manter os arquivos de design organizados e disponíveis para a diretoria.'],
 array['Desenvolver e organizar um guia de identidade visual da BRASA.','Definir padrões de cores, fontes, elementos gráficos e modelos de publicação.','Criar modelos reutilizáveis para eventos e comunicados.','Criar os materiais de divulgação dos eventos.','Desenvolver artes para Carnaval, churrascos, encontros e atividades culturais.','Planejar possíveis novos modelos de camisetas e produtos da BRASA.','Criar banners e materiais para feiras e eventos da CSU.','Desenvolver materiais para possíveis patrocinadores e parceiros.','Manter uma biblioteca organizada de materiais gráficos.']),
('media', 'Diretor(a) de Mídia Digital e Produção de Conteúdo', 'Digital Media & Content Production Chair', 9,
 'Produzir conteúdos audiovisuais que apresentem a BRASA, valorizem a cultura brasileira e mostrem as experiências dos estudantes brasileiros na CSU.',
 'Produção audiovisual, fotografia, edição de vídeos, criação de conteúdo e presença digital.',
 array['Planejar e produzir vídeos para as redes sociais da BRASA.','Gravar e editar vídeos de divulgação dos eventos.','Organizar a cobertura audiovisual de eventos e atividades.','Produzir vídeos curtos, entrevistas e conteúdos sobre a comunidade brasileira.','Fotografar eventos, encontros e atividades da organização.','Desenvolver ideias de conteúdo que aumentem o alcance e o engajamento.','Criar vídeos de apresentação da BRASA e de seus integrantes.','Organizar e armazenar fotos e vídeos dos eventos.','Acompanhar o desempenho dos conteúdos publicados e identificar formatos que funcionam melhor.'],
 array['Criar vídeos apresentando a BRASA e seus integrantes.','Produzir vídeos de divulgação antes dos eventos.','Desenvolver entrevistas com estudantes brasileiros da CSU.','Criar vídeos sobre cultura, gastronomia, música e tradições brasileiras.','Organizar a cobertura fotográfica dos eventos.','Criar um arquivo de fotos e vídeos da organização.','Planejar ideias de vídeos para Instagram e TikTok.','Desenvolver séries de conteúdo recorrentes.','Acompanhar visualizações, alcance, compartilhamentos e engajamento.']),
('advisor', 'Conselheira', 'Advisor', 10,
 'Oferecer orientação e apoio institucional à diretoria, contribuindo para o desenvolvimento, a continuidade e a boa administração da BRASA CSU.',
 'Orientação institucional, continuidade organizacional e desenvolvimento da liderança.',
 array['Orientar a presidente e os demais integrantes da diretoria.','Auxiliar na compreensão das políticas e procedimentos da CSU.','Oferecer sugestões e orientações sobre decisões importantes.','Apoiar o desenvolvimento da liderança dos integrantes.','Auxiliar na resolução de conflitos quando necessário.','Ajudar a garantir que a organização permaneça regularizada perante a universidade.','Compartilhar conhecimentos e experiências que contribuam para o crescimento da BRASA.','Apoiar a transição entre diferentes gestões.','Auxiliar a diretoria na identificação de oportunidades institucionais.'],
 array['Acompanhar as exigências da CSU para organizações estudantis.','Auxiliar na manutenção do reconhecimento oficial da BRASA.','Orientar a diretoria sobre procedimentos administrativos.','Apoiar o planejamento de longo prazo da organização.','Ajudar a preparar a próxima transição de liderança.']);

insert into public.members (name, role_id, color, is_admin)
select v.name, r.id, v.color, v.is_admin
from (values
  ('Laura', 'president', '#16a34a', true),
  ('João Pedro', 'vice_president', '#2563eb', true),
  ('Renata', 'secretary', '#9333ea', false),
  ('Gustavo', 'treasurer', '#ca8a04', false),
  ('Bianca', 'community', '#db2777', false),
  ('Pedro', 'partnerships', '#0891b2', false),
  ('Luana', 'liaison', '#ea580c', false),
  ('Pessoa 1', 'design', '#4f46e5', false),
  ('Pessoa 2', 'media', '#dc2626', false),
  ('Mayumi', 'advisor', '#0d9488', false)
) as v(name, role_key, color, is_admin)
join public.roles r on r.key = v.role_key;

-- Metas do semestre ---------------------------------------------------------
insert into public.goals (title, description, role_id, owner_id, target_date)
select v.title, v.descr, r.id, m.id, v.target::date
from (values
  ('Crescer a BRASA para 80 membros ativos', 'Meta de crescimento do número de membros no semestre de primavera 2027.', 'president', '2027-05-01'),
  ('Board organizado e com tarefas em dia', 'Todo o board usando o sistema, sem tarefas atrasadas há mais de 1 semana.', 'vice_president', '2027-02-28'),
  ('Orçamento do semestre aprovado', 'Orçamento semestral aprovado e planilha de controle em uso.', 'treasurer', '2027-01-31'),
  ('1 encontro social por mês', 'Manter a comunidade ativa com pelo menos um encontro mensal.', 'community', '2027-05-01'),
  ('3 parcerias ativas', 'Fechar pelo menos 3 parcerias (BRASAs vizinhas, organizações da CSU ou empresas).', 'partnerships', '2027-04-15'),
  ('Identidade visual unificada', 'Guia de identidade visual pronto e modelos reutilizáveis em uso.', 'design', '2027-02-15')
) as v(title, descr, role_key, target)
join public.roles r on r.key = v.role_key
join public.members m on m.role_id = r.id;

-- Tarefas iniciais (do "Planejamento para o próximo semestre") ---------------
insert into public.tasks (title, description, owner_id, status, priority, start_date, due_date, goal_id)
select v.title, v.descr, m.id, v.status::public.task_status, v.priority::public.task_priority,
       nullif(v.start, '')::date, v.due::date,
       (select g.id from public.goals g where g.role_id = r.id order by g.created_at limit 1)
from (values
  -- Laura (Presidente)
  ('president', 'Definir as metas da BRASA para o semestre', 'Estabelecer as principais metas e prioridades do semestre de primavera 2027 e apresentar ao board.', 'em_andamento', 'alta', '2026-12-15', '2027-01-08'),
  ('president', 'Planejar o calendário geral de eventos', 'Calendário geral de eventos e atividades do semestre, junto com o VP.', 'pendente', 'alta', '', '2027-01-12'),
  ('president', 'Definir meta de crescimento de membros', 'Número-alvo de membros e estratégia para atingir.', 'pendente', 'media', '', '2027-01-15'),
  ('president', 'Agendar reuniões de avaliação do board', 'Planejar reuniões de avaliação e acompanhamento da diretoria ao longo do semestre.', 'pendente', 'media', '', '2027-01-20'),
  -- João Pedro (VP)
  ('vice_president', 'Colocar o sistema de gestão do board no ar', 'Calendário compartilhado + acompanhamento de tarefas e prazos para toda a diretoria.', 'em_andamento', 'alta', '2026-12-17', '2026-12-22'),
  ('vice_president', 'Criar o planejamento mensal de atividades', 'Planejamento de janeiro e fevereiro com responsáveis por cada atividade.', 'pendente', 'alta', '', '2027-01-10'),
  ('vice_president', 'Organizar a divisão de responsabilidades nos eventos', 'Modelo de divisão de tarefas por evento (quem faz o quê, até quando).', 'pendente', 'media', '', '2027-01-17'),
  ('vice_president', 'Estruturar a integração de novos membros da equipe', 'Processo de onboarding para novos integrantes do board.', 'pendente', 'baixa', '', '2027-02-05'),
  -- Renata (Secretária)
  ('secretary', 'Criar a pasta oficial de documentos da BRASA', 'Pasta organizada com todos os documentos da BRASA (Drive compartilhado).', 'em_andamento', 'alta', '2026-12-16', '2027-01-05'),
  ('secretary', 'Criar modelo padrão de ata de reunião', 'Modelo para registrar pauta, presença, decisões e próximos passos.', 'pendente', 'media', '', '2027-01-07'),
  ('secretary', 'Atualizar a lista de integrantes e contatos', 'Lista de membros e diretoria com contatos atualizados.', 'pendente', 'media', '', '2027-01-14'),
  ('secretary', 'Renovar o reconhecimento da BRASA na CSU', 'Organizar os documentos necessários para a renovação/manutenção do reconhecimento da organização na CSU.', 'pendente', 'alta', '', '2027-01-29'),
  -- Gustavo (Tesoureiro)
  ('treasurer', 'Elaborar o orçamento semestral', 'Orçamento da primavera 2027 com estimativa de custos de cada evento planejado.', 'em_andamento', 'alta', '2026-12-17', '2027-01-09'),
  ('treasurer', 'Criar planilha de controle financeiro', 'Planilha de receitas, despesas e comprovantes.', 'pendente', 'alta', '', '2027-01-06'),
  ('treasurer', 'Confirmar se o repasse da CSU caiu na conta', 'Verificar o depósito do financiamento da CSU e registrar na planilha. Atualizar aqui quando cair.', 'pendente', 'alta', '', '2027-01-13'),
  ('treasurer', 'Pesquisar patrocínios para eventos', 'Levantar opções de patrocínio e apoio financeiro (com o Pedro).', 'pendente', 'media', '', '2027-02-01'),
  -- Bianca (Comunidade)
  ('community', 'Planejar o evento de boas-vindas do semestre', 'Atividade de boas-vindas para novos estudantes brasileiros.', 'em_andamento', 'alta', '2026-12-17', '2027-01-15'),
  ('community', 'Mapear restaurantes brasileiros e latinos da região', 'Fort Collins, Loveland, Denver e cidades próximas — possíveis parceiros para noites gastronômicas.', 'pendente', 'media', '', '2027-01-20'),
  ('community', 'Montar o calendário de encontros mensais', 'Churrascos, noites de jogos, piqueniques e encontros temáticos.', 'pendente', 'media', '', '2027-01-22'),
  ('community', 'Pesquisa: o que os estudantes querem na BRASA', 'Formulário rápido para entender os interesses dos membros.', 'pendente', 'baixa', '', '2027-02-03'),
  -- Pedro (Parcerias)
  ('partnerships', 'Entrar em contato com a BRASA Boulder', 'Propor eventos colaborativos (ex.: Carnaval conjunto).', 'pendente', 'alta', '', '2027-01-08'),
  ('partnerships', 'Explorar colaboração com a BRASA Denver', 'Primeira conversa sobre eventos conjuntos e encontros universitários.', 'pendente', 'media', '', '2027-01-16'),
  ('partnerships', 'Criar lista de parceiros atuais e potenciais', 'Organizações da CSU, empresas, restaurantes e instituições locais.', 'em_andamento', 'media', '2026-12-17', '2027-01-12'),
  ('partnerships', 'Pesquisar organizações de estudantes internacionais da CSU', 'Associações culturais e grupos multiculturais para eventos conjuntos.', 'pendente', 'baixa', '', '2027-01-27'),
  -- Luana (Liaison)
  ('liaison', 'Alinhar contato regular com a BRASA nacional', 'Definir frequência e canal de comunicação com os representantes da BRASA.', 'em_andamento', 'media', '2026-12-17', '2027-01-07'),
  ('liaison', 'Levantar eventos e conferências da rede BRASA', 'Eventos, encontros e programas da rede para o semestre.', 'pendente', 'media', '', '2027-01-14'),
  ('liaison', 'Criar registro de comunicações com a BRASA', 'Documento com as principais comunicações e iniciativas da organização.', 'pendente', 'baixa', '', '2027-01-24'),
  -- Pessoa 1 (Design)
  ('design', 'Guia de identidade visual da BRASA', 'Cores, fontes, elementos gráficos e modelos de publicação.', 'em_andamento', 'alta', '2026-12-17', '2027-01-18'),
  ('design', 'Modelos reutilizáveis para eventos e comunicados', 'Templates para posts, stories e flyers.', 'pendente', 'media', '', '2027-01-25'),
  ('design', 'Arte de divulgação do evento de boas-vindas', 'Flyer + post para o evento da Bianca.', 'pendente', 'alta', '', '2027-01-11'),
  -- Pessoa 2 (Mídia)
  ('media', 'Vídeo de apresentação da BRASA e do board', 'Vídeo curto apresentando a BRASA e seus integrantes.', 'pendente', 'alta', '', '2027-01-16'),
  ('media', 'Planejar ideias de vídeos para Instagram e TikTok', 'Lista de pautas e séries recorrentes para o semestre.', 'pendente', 'media', '', '2027-01-10'),
  ('media', 'Organizar o arquivo de fotos e vídeos', 'Pasta organizada com o material dos eventos.', 'pendente', 'baixa', '', '2027-01-30'),
  -- Mayumi (Conselheira)
  ('advisor', 'Revisar exigências da CSU para organizações estudantis', 'Checklist do que a CSU exige para manter a BRASA regularizada.', 'pendente', 'media', '', '2027-01-12'),
  ('advisor', 'Apoiar o planejamento de longo prazo', 'Conversa com a presidente sobre continuidade e próxima transição.', 'pendente', 'baixa', '', '2027-02-10')
) as v(role_key, title, descr, status, priority, start, due)
join public.roles r on r.key = v.role_key
join public.members m on m.role_id = r.id;

-- Exemplo de atualizações -----------------------------------------------------
insert into public.task_updates (task_id, author_id, kind, body)
select t.id, t.owner_id, 'atualizacao', '(Exemplo) Já falei com o escritório responsável; o repasse deve cair até o dia 10.'
from public.tasks t where t.title = 'Confirmar se o repasse da CSU caiu na conta';

-- Eventos do calendário --------------------------------------------------------
insert into public.events (title, kind, starts_at, ends_at, all_day, location, description) values
('Reunião de diretoria', 'reuniao', '2027-01-07 18:00-07', '2027-01-07 19:00-07', false, 'Online', 'Planejamento do semestre (exemplo — ajuste a data).'),
('Reunião de diretoria', 'reuniao', '2027-01-21 18:00-07', '2027-01-21 19:00-07', false, 'Lory Student Center', 'Acompanhamento quinzenal (exemplo).'),
('Início das aulas — Spring 2027', 'prazo_externo', '2027-01-19 00:00-07', null, true, 'CSU', 'Confirmar data no calendário acadêmico da CSU.'),
('Encontro de boas-vindas BRASA', 'evento', '2027-01-23 17:00-07', '2027-01-23 20:00-07', false, 'A definir', 'Evento de boas-vindas para novos estudantes (exemplo).'),
('Carnaval BRASA', 'evento', '2027-02-06 19:00-07', '2027-02-06 23:00-07', false, 'A definir', 'Possível evento conjunto com BRASA Boulder/Denver (exemplo).');
