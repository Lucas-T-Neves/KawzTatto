-- =========================================================
-- Kawz Tattoo - Dados mockados para desenvolvimento (H2)
-- =========================================================
-- Dados fictícios para validar o login e as telas do estúdio.
-- Telefones e CPFs são inválidos de propósito. As pastas usam .example.
--
-- Login de demonstracao:
--   email: demo@kawz.local
--   senha: demo12345
-- =========================================================

-- ---------------------------
-- Limpeza (reexecucao segura)
-- ---------------------------
DELETE FROM atividade WHERE id BETWEEN 7951 AND 7999;
DELETE FROM follow_up WHERE id BETWEEN 7901 AND 7949;
DELETE FROM movimentacao_financeira WHERE id BETWEEN 7801 AND 7899;
DELETE FROM anamnese WHERE id BETWEEN 7251 AND 7299;
DELETE FROM sessao WHERE id BETWEEN 7601 AND 7699;
DELETE FROM orcamento WHERE id BETWEEN 7701 AND 7799;
DELETE FROM projeto WHERE id BETWEEN 7501 AND 7599;
DELETE FROM cliente WHERE id BETWEEN 7201 AND 7249;
DELETE FROM caracteristicas_projeto WHERE id BETWEEN 7401 AND 7449;
DELETE FROM preferencias_cliente WHERE id BETWEEN 7101 AND 7149;
DELETE FROM tatuador WHERE id = 7001 OR LOWER(email) = 'demo@kawz.local';

-- ---------------------------
-- Tatuador (login)
-- ---------------------------
-- senha plain text: demo12345
INSERT INTO tatuador (id, nome, email, senha)
VALUES (
    7001,
    'Renata Duarte',
    'demo@kawz.local',
    'pbkdf2$210000$a2F3em1vY2tzZWVkMTIzNA==$KZ/x5fCpCZtarsOPI0Rzpd4sqYhZfsruuUa/iPt8SAQ='
);

-- ---------------------------
-- Preferencias + clientes
-- ---------------------------
INSERT INTO preferencias_cliente (
    id, musica_favorita, comida_favorita, estilo_tatuagem_favorita,
    faixa_media_orcamento, faixa_orcamento, habitos,
    disponibilidade_horarios, observacoes_gerais
) VALUES
    (7101, 'Rock alternativo', 'Hambúrguer', 'Blackwork', 4200.00, 'R$ 3.000 a R$ 5.000', 'Treina três vezes por semana', 'Sexta à tarde', 'Prefere sessões de até três horas e avisa quando precisa de uma pausa.'),
    (7102, 'Lo-fi', 'Açaí', 'Minimalista', 1700.00, 'Até R$ 2.000', 'Trabalha em escala', 'Segunda de manhã', 'Primeira tatuagem. Quer comparar dois tamanhos antes de aprovar o desenho.'),
    (7103, 'Eletrônica', 'Sushi', 'Oriental', 5600.00, 'Acima de R$ 5.000', 'Pedala aos fins de semana', 'Sábado de manhã', 'Prefere confirmar o horário por mensagem dois dias antes da sessão.'),
    (7104, 'MPB', 'Café', 'Fine line', 2300.00, 'R$ 2.000 a R$ 3.000', 'Trabalha em horário comercial', 'À noite ou aos sábados', 'Trouxe fotos das plantas da avó como referência para o desenho.');

INSERT INTO cliente (
    id, tatuador_id, nome, telefone, cpf, instagram, canal_aquisicao,
    link_conversa, link_pasta, localizacao, tamanho,
    ideia, status, data_criacao, preferencias_cliente_id
) VALUES
    (7201, 7001, 'Caio Freitas', '(11) 00000-1002', '000.000.000-02', NULL, 'Indicação', NULL, 'https://referencias.example/caio', 'Osasco/SP', 'Grande', 'Cobrir uma tatuagem antiga e fechar o braço esquerdo em blackwork.', 'CLIENTE', DATEADD('DAY', -65, CURRENT_DATE) + INTERVAL '10' HOUR, 7101),
    (7202, 7001, 'Marina Alves', '(11) 00000-1003', '000.000.000-03', NULL, 'Google', NULL, 'https://referencias.example/marina', 'Santo André/SP', 'Pequeno', 'Flor de lótus de traço fino no tornozelo, com cerca de 5 cm.', 'CLIENTE', DATEADD('DAY', -34, CURRENT_DATE) + INTERVAL '9' HOUR, 7102),
    (7203, 7001, 'Sofia Nunes', '(11) 00000-1005', '000.000.000-05', NULL, 'Instagram', NULL, 'https://referencias.example/sofia', 'São Paulo/SP', 'Grande', 'Dragão oriental nas costas, com nuvens e detalhes em vermelho.', 'CLIENTE', DATEADD('DAY', -120, CURRENT_DATE) + INTERVAL '15' HOUR, 7103),
    (7204, 7001, 'Laura Menezes', '(11) 00000-1001', '000.000.000-01', NULL, 'WhatsApp', NULL, NULL, 'São Paulo/SP', 'Médio', 'Ramo de lavanda e alecrim na parte interna do antebraço.', 'Interessado', DATEADD('DAY', -27, CURRENT_DATE) + INTERVAL '14' HOUR, 7104);

INSERT INTO caracteristicas_projeto (
    id, ideia_expectativa, estilo_arte, localizacao_corpo,
    tamanho, dificuldade, cores, complexidade
) VALUES
    (7401, 'Cobertura com folhagem em negativo', 'Blackwork', 'Braço esquerdo', 'Grande', 'Alta', 'Preto', 'Alta'),
    (7402, 'Flor de lótus com pétalas abertas', 'Fine line', 'Tornozelo', 'Pequeno', 'Média', 'Preto e cinza', 'Média'),
    (7403, 'Dragão em movimento entre nuvens', 'Oriental', 'Costas', 'Grande', 'Alta', 'Preto e vermelho', 'Alta'),
    (7404, 'Ramos acompanhando o antebraço', 'Fine line', 'Antebraço', 'Médio', 'Média', 'Preto', 'Média');

-- ---------------------------
-- Projetos
-- ---------------------------
INSERT INTO projeto (
    id, tatuador_id, cliente_id, nome, descricao, link_pasta,
    status_projeto, valor_total, valor_sinal, quantidade_sessoes,
    data_validade, lembrete_pre, lembrete_post,
    caracteristicas_projeto_id
) VALUES
    (7501, 7001, 7201, 'Fechamento botânico em blackwork', 'Cobertura no braço esquerdo com folhas em negativo. Contorno e primeira etapa de preenchimento concluídos.', 'https://referencias.example/caio/blackwork', 'EM_ANDAMENTO', 4200.00, 1200.00, 5, DATEADD('DAY', 30, CURRENT_DATE), 'Sim', 'Sim', 7401),
    (7502, 7001, 7202, 'Flor de lótus no tornozelo', 'Primeira tatuagem em traço fino. Testar o stencil em 4 e 5 cm antes de começar.', 'https://referencias.example/marina/lotus', 'PLANEJAMENTO', 1800.00, 500.00, 2, DATEADD('DAY', 10, CURRENT_DATE), 'Sim', 'Sim', 7402),
    (7503, 7001, 7203, 'Dragão oriental nas costas', 'Composição com nuvens e detalhes em vermelho. Retoque concluído e retorno de cicatrização previsto.', 'https://referencias.example/sofia/dragao', 'CONCLUIDO', 5600.00, 1600.00, 4, DATEADD('DAY', -65, CURRENT_DATE), 'Sim', 'Sim', 7403),
    (7504, 7001, 7204, 'Lavanda e alecrim no antebraço', 'Estudo em linha fina a partir das fotos da família. Comparar o ramo reto com uma versão curva.', NULL, 'PLANEJAMENTO', 2600.00, 800.00, 3, DATEADD('DAY', 18, CURRENT_DATE), 'Sim', 'Não', 7404);

-- ---------------------------
-- Agenda de sessoes
-- ---------------------------
INSERT INTO sessao (
    id, projeto_id, data_horario, local_atendimento,
    status_sessao, observacoes_sessao, evento_calendario_id
) VALUES
    (7601, 7501, DATEADD('DAY', -56, CURRENT_DATE) + INTERVAL '14' HOUR, 'Estúdio Centro', 'REALIZADA', 'Contorno da folhagem e teste de cobertura', NULL),
    (7602, 7501, DATEADD('DAY', -40, CURRENT_DATE) + INTERVAL '14' HOUR, 'Estúdio Centro', 'REALIZADA', 'Preenchimento da parte externa do braço', NULL),
    (7603, 7501, DATEADD('DAY', 21, CURRENT_DATE) + INTERVAL '14' HOUR, 'Estúdio Centro', 'AGENDADA', 'Preenchimento da parte interna do braço', NULL),
    (7604, 7502, DATEADD('DAY', 12, CURRENT_DATE) + INTERVAL '10' HOUR, 'Estúdio Centro', 'AGENDADA', 'Segunda opção de data para a sessão', NULL),
    (7605, 7502, DATEADD('DAY', -9, CURRENT_DATE) + INTERVAL '10' HOUR, 'Estúdio Centro', 'CANCELADA', 'Conflito com o horário de trabalho', NULL),
    (7606, 7503, DATEADD('DAY', -77, CURRENT_DATE) + INTERVAL '9' HOUR, 'Estúdio Jardins', 'REALIZADA', 'Linhas do dragão e estudo das nuvens', NULL),
    (7607, 7503, DATEADD('DAY', -49, CURRENT_DATE) + INTERVAL '9' HOUR, 'Estúdio Jardins', 'REALIZADA', 'Sombreamento e detalhes em vermelho', NULL),
    (7608, 7504, DATEADD('DAY', -6, CURRENT_DATE) + INTERVAL '16' HOUR, 'Estúdio Jardins', 'REMARCADA', 'Cliente pediu um horário à noite', NULL);

-- Lembretes do dashboard com datas relativas ao dia da carga.
-- Esperados: 7611 e 7612 (pre-tatuagem), 7613 (pos-tatuagem).
-- Controles: 7614 fora do prazo, 7615 cancelada e 7616 realizada.
INSERT INTO sessao (
    id, projeto_id, data_horario, local_atendimento,
    status_sessao, observacoes_sessao, evento_calendario_id
) VALUES
    (7611, 7501, DATEADD('DAY', 7, CURRENT_DATE) + INTERVAL '10' HOUR, 'Estúdio Centro', 'CONFIRMADA', 'Revisar o stencil antes do preenchimento', NULL),
    (7612, 7502, DATEADD('DAY', 2, CURRENT_DATE) + INTERVAL '14' HOUR, 'Estúdio Centro', 'CONFIRMADA', 'Levar stencils de 4 e 5 cm', NULL),
    (7613, 7503, DATEADD('DAY', -15, CURRENT_DATE) + INTERVAL '11' HOUR, 'Estúdio Jardins', 'CONFIRMADA', 'Retoque nas nuvens e bordas do desenho', NULL),
    (7614, 7504, DATEADD('DAY', 3, CURRENT_DATE) + INTERVAL '10' HOUR, 'Estúdio Jardins', 'CONFIRMADA', 'Testar o desenho no antebraço', NULL),
    (7615, 7504, DATEADD('DAY', 2, CURRENT_DATE) + INTERVAL '15' HOUR, 'Estúdio Jardins', 'CANCELADA', 'Horário liberado a pedido da cliente', NULL),
    (7616, 7504, DATEADD('DAY', -15, CURRENT_DATE) + INTERVAL '16' HOUR, 'Estúdio Jardins', 'REALIZADA', 'Teste de posição e tamanho do ramo', NULL);

INSERT INTO anamnese (id, sessao_id, nome, telefone, cpf, dados_saude, preparacao_tatuagem, saude_json, procedimento_json) VALUES
    (7251, 7601, 'Caio Freitas', '(11) 00000-1002', '000.000.000-02', NULL, NULL, NULL, '{"local":"Braço esquerdo","profissional":"Renata Duarte"}'),
    (7252, 7604, 'Marina Alves', '(11) 00000-1003', '000.000.000-03', NULL, NULL, NULL, '{"local":"Tornozelo","profissional":"Renata Duarte"}'),
    (7253, 7606, 'Sofia Nunes', '(11) 00000-1005', '000.000.000-05', NULL, NULL, NULL, '{"local":"Costas","profissional":"Renata Duarte"}'),
    (7254, 7607, 'Sofia Nunes', '(11) 00000-1005', '000.000.000-05', NULL, NULL, NULL, '{"local":"Costas","profissional":"Renata Duarte"}'),
    (7255, 7608, 'Laura Menezes', '(11) 00000-1001', '000.000.000-01', NULL, NULL, NULL, '{"local":"Antebraço","profissional":"Renata Duarte"}');

-- ---------------------------
-- Orcamentos
-- ---------------------------
INSERT INTO orcamento (
    id, projeto_id, cliente_id, nome, data_orcamento, status,
    valor_total, valor_sinal, quantidade_sessoes,
    forma_pagamento, data_validade, proposta_aceita
) VALUES
    (7701, 7501, 7201, 'Cobertura e fechamento do braço', DATEADD('DAY', -63, CURRENT_DATE), 'Aprovado', 4200.00, 1200.00, 5, 'PIX', DATEADD('DAY', 30, CURRENT_DATE), TRUE),
    (7702, 7502, 7202, 'Flor de lótus em traço fino', DATEADD('DAY', -12, CURRENT_DATE), 'Aprovado', 1800.00, 500.00, 2, 'Cartão', DATEADD('DAY', 10, CURRENT_DATE), TRUE),
    (7703, 7503, 7203, 'Dragão oriental com retoque', DATEADD('DAY', -110, CURRENT_DATE), 'Aprovado', 5600.00, 1600.00, 4, 'Transferência', DATEADD('DAY', -65, CURRENT_DATE), TRUE),
    (7704, 7504, 7204, 'Ramo botânico em linha fina', DATEADD('DAY', -5, CURRENT_DATE), 'Rascunho', 2600.00, 800.00, 3, 'PIX', DATEADD('DAY', 18, CURRENT_DATE), FALSE);

-- ---------------------------
-- Financeiro (receitas e despesas)
-- ---------------------------
INSERT INTO movimentacao_financeira (
    id, projeto_id, natureza_transacao, categoria, data_ocorrencia,
    valor_monetario, forma_pagamento, status_pagamento
) VALUES
    (7801, 7501, 'ENTRADA', 'sinal', DATEADD('DAY', -61, CURRENT_DATE), 1200.00, 'PIX', 'pago'),
    (7802, 7501, 'ENTRADA', 'sessao', DATEADD('DAY', -40, CURRENT_DATE), 800.00, 'Cartão', 'pago'),
    (7803, 7501, 'ENTRADA', 'sessao', DATEADD('DAY', 7, CURRENT_DATE), 700.00, 'PIX', 'pendente'),
    (7804, 7501, 'SAIDA', 'material', CURRENT_DATE, 185.90, 'Débito', 'pago'),
    (7805, 7502, 'ENTRADA', 'sinal', CURRENT_DATE, 500.00, 'PIX', 'pago'),
    (7806, 7502, 'SAIDA', 'material', DATEADD('DAY', 1, CURRENT_DATE), 68.50, 'Dinheiro', 'pendente'),
    (7807, 7503, 'ENTRADA', 'sinal', DATEADD('DAY', -103, CURRENT_DATE), 1600.00, 'PIX', 'pago'),
    (7808, 7503, 'ENTRADA', 'sessao', DATEADD('DAY', -15, CURRENT_DATE), 4000.00, 'Transferência', 'pago'),
    (7809, 7503, 'SAIDA', 'material', DATEADD('DAY', -80, CURRENT_DATE), 418.70, 'PIX', 'pago'),
    (7810, 7504, 'SAIDA', 'deslocamento', DATEADD('DAY', -6, CURRENT_DATE), 75.00, 'PIX', 'cancelado');

-- ---------------------------
-- Follow-ups / acompanhamentos
-- ---------------------------
INSERT INTO follow_up (
    id, cliente_id, tipo_contato, status_contato,
    data_prevista, data_realizacao, descricao_observacao, proxima_acao
) VALUES
    (7901, 7202, 'Pré-tatuagem', 'Pendente', CURRENT_DATE, NULL, 'Marina quer comparar duas versões da flor de lótus.', 'Enviar as duas versões do desenho'),
    (7902, 7202, 'Pré-tatuagem', 'Adiado', DATEADD('DAY', 1, CURRENT_DATE), NULL, 'Confirmar o horário de chegada e a duração da sessão.', 'Revisar a reserva da sala'),
    (7903, 7201, 'Pós-tatuagem', 'Realizado', DATEADD('DAY', -39, CURRENT_DATE), DATEADD('DAY', -39, CURRENT_DATE), 'Caio aprovou o preenchimento da parte externa.', 'Revisar a área interna do braço'),
    (7904, 7203, 'Retoque', 'Realizado', DATEADD('DAY', -14, CURRENT_DATE), DATEADD('DAY', -14, CURRENT_DATE), 'Sofia enviou uma foto do retoque no dia seguinte.', 'Confirmar o retorno de cicatrização'),
    (7905, 7204, 'Orçamento', 'Pendente', DATEADD('DAY', 2, CURRENT_DATE), NULL, 'Laura pediu uma versão do ramo acompanhando o pulso.', 'Enviar versão curva do ramo'),
    (7906, 7204, 'Pré-tatuagem', 'Adiado', DATEADD('DAY', 3, CURRENT_DATE), NULL, 'Confirmar a posição do stencil no antebraço.', 'Separar os dois tamanhos de stencil');

-- ---------------------------
-- Agenda (atividades)
-- ---------------------------
INSERT INTO atividade (
    id, tatuador_id, projeto_id, cliente_id,
    descricao, tipo, status, titulo,
    data_atividade, hora_inicio, hora_termino,
    local, observacoes
) VALUES
    (7951, 7001, 7501, 7201, 'Imprimir o stencil revisado e conferir a medida do braço.', 'TAREFA', 'Pendente', 'Separar stencil do blackwork', DATEADD('DAY', 6, CURRENT_DATE), TIME '16:30:00', TIME '17:00:00', 'Estúdio Centro', 'Levar uma cópia extra'),
    (7952, 7001, 7502, 7202, 'Digitalizar as versões de 4 e 5 cm para a cliente comparar.', 'TAREFA', 'Pendente', 'Revisar a arte da lótus', CURRENT_DATE, TIME '10:00:00', TIME '11:30:00', 'Estúdio Centro', 'Enviar as duas versões após a revisão'),
    (7953, 7001, 7504, 7204, 'Revisar as referências de lavanda e alecrim com a cliente.', 'EVENTO', 'Confirmado', 'Revisão do desenho com Laura', DATEADD('DAY', 1, CURRENT_DATE), TIME '17:00:00', TIME '17:30:00', 'Videochamada', 'Comparar o ramo reto com a versão curva'),
    (7954, 7001, 7503, 7203, 'Pedir uma foto recente da área retocada.', 'TAREFA', 'Pendente', 'Acompanhar cicatrização da Sofia', CURRENT_DATE, TIME '15:30:00', TIME '16:00:00', 'WhatsApp', 'Registrar o retorno no acompanhamento'),
    (7955, 7001, NULL, NULL, 'Conferir tintas, cartuchos e material de proteção.', 'ROTINA', 'Pendente', 'Organizar a bancada', DATEADD('DAY', 1, CURRENT_DATE), TIME '08:30:00', TIME '09:00:00', 'Estúdio Centro', 'Anotar o que precisa ser reposto');

-- ---------------------------
-- Ajuste dos proximos IDs
-- ---------------------------
ALTER TABLE tatuador ALTER COLUMN id RESTART WITH 8000;
ALTER TABLE preferencias_cliente ALTER COLUMN id RESTART WITH 8000;
ALTER TABLE cliente ALTER COLUMN id RESTART WITH 8000;
ALTER TABLE anamnese ALTER COLUMN id RESTART WITH 8000;
ALTER TABLE caracteristicas_projeto ALTER COLUMN id RESTART WITH 8000;
ALTER TABLE projeto ALTER COLUMN id RESTART WITH 8000;
ALTER TABLE sessao ALTER COLUMN id RESTART WITH 8000;
ALTER TABLE orcamento ALTER COLUMN id RESTART WITH 8000;
ALTER TABLE movimentacao_financeira ALTER COLUMN id RESTART WITH 8000;
ALTER TABLE follow_up ALTER COLUMN id RESTART WITH 8000;
ALTER TABLE atividade ALTER COLUMN id RESTART WITH 8000;
