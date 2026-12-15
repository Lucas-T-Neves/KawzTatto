-- Ajustes apenas para o conjunto de demonstracao da branch fix/anamnese-e-schema.
UPDATE tatuador SET nome = 'Artista Demo' WHERE id = 7001 AND nome = 'Artista Demo (FICTICIO)';
UPDATE cliente SET nome = REPLACE(nome, ' (FICTICIO)', ''),
    status = CASE WHEN EXISTS (
        SELECT 1 FROM projeto p JOIN movimentacao_financeira m ON m.projeto_id = p.id
        WHERE p.cliente_id = cliente.id AND m.natureza_transacao = 'ENTRADA'
        AND LOWER(m.categoria) = 'sinal' AND LOWER(m.status_pagamento) = 'pago'
    ) THEN 'Cliente' ELSE 'Interessado' END
WHERE tatuador_id = 7001 AND id BETWEEN 7201 AND 7204 AND nome LIKE '% (FICTICIO)';
UPDATE anamnese SET nome = REPLACE(nome, ' (FICTICIO)', '') WHERE id BETWEEN 7251 AND 7255 AND nome LIKE '% (FICTICIO)';
UPDATE projeto SET nome = CASE id
    WHEN 7501 THEN 'Blackout no braço esquerdo' WHEN 7502 THEN 'Flor minimalista no tornozelo'
    WHEN 7503 THEN 'Dragão nas costas' WHEN 7504 THEN 'Floral no antebraço' END,
    status_projeto = CASE id WHEN 7501 THEN 'Em andamento' WHEN 7503 THEN 'Finalizado' ELSE 'A iniciar' END,
    quantidade_sessoes = CASE id WHEN 7503 THEN 2 ELSE quantidade_sessoes END,
    descricao = CASE id WHEN 7501 THEN 'Cobertura em blackwork no braço esquerdo'
        WHEN 7502 THEN 'Flor de lótus em traço fino' WHEN 7503 THEN 'Dragão oriental em cores'
        WHEN 7504 THEN 'Composição floral delicada' END
WHERE tatuador_id = 7001 AND id BETWEEN 7501 AND 7504 AND nome LIKE '% (FICTICIO)';
UPDATE caracteristicas_projeto SET localizacao_corpo = CASE id WHEN 7401 THEN 'Braço esquerdo' ELSE 'Antebraço' END
WHERE (id = 7401 AND localizacao_corpo = 'Braco esquerdo') OR (id = 7404 AND localizacao_corpo = 'Antebraco');
UPDATE sessao SET status_sessao = CASE status_sessao
    WHEN 'REALIZADA' THEN 'Realizada' WHEN 'CANCELADA' THEN 'Cancelada' WHEN 'REMARCADA' THEN 'Remarcada'
    WHEN 'AGENDADA' THEN CASE id WHEN 7603 THEN 'Confirmada' ELSE 'A confirmar' END ELSE status_sessao END,
    data_horario = CASE id WHEN 7603 THEN DATEADD('HOUR', 14, DATEADD('DAY', 2, CURRENT_DATE))
        WHEN 7604 THEN DATEADD('HOUR', 10, DATEADD('DAY', 7, CURRENT_DATE))
        WHEN 7608 THEN DATEADD('HOUR', 16, DATEADD('DAY', 10, CURRENT_DATE)) ELSE data_horario END,
    observacoes_sessao = REPLACE(REPLACE(observacoes_sessao, 'Sessao', 'Sessão'), 'sessao', 'sessão')
WHERE id BETWEEN 7601 AND 7608 AND projeto_id BETWEEN 7501 AND 7504 AND local_atendimento LIKE 'Estudio %';
UPDATE orcamento SET nome = CASE id WHEN 7701 THEN 'Blackout no braço esquerdo'
    WHEN 7702 THEN 'Flor minimalista no tornozelo' WHEN 7703 THEN 'Dragão nas costas' ELSE 'Floral no antebraço' END,
    quantidade_sessoes = CASE WHEN id = 7703 THEN 2 ELSE quantidade_sessoes END,
    data_validade = CASE id WHEN 7702 THEN DATEADD('DAY', 4, CURRENT_DATE) WHEN 7704 THEN DATEADD('DAY', 6, CURRENT_DATE) ELSE data_validade END
WHERE id BETWEEN 7701 AND 7704 AND nome LIKE '% (FICTICIO)';
UPDATE projeto SET data_validade = (SELECT o.data_validade FROM orcamento o WHERE o.id = projeto.id + 200)
WHERE id BETWEEN 7501 AND 7504 AND tatuador_id = 7001;
UPDATE movimentacao_financeira SET categoria = CASE categoria WHEN 'sinal' THEN 'Sinal' WHEN 'sessao' THEN 'Pagamento de sessão'
    WHEN 'material' THEN 'Material' WHEN 'deslocamento' THEN 'Deslocamento' ELSE categoria END,
    data_ocorrencia = CASE id WHEN 7803 THEN DATEADD('DAY', 2, CURRENT_DATE) WHEN 7805 THEN DATEADD('DAY', 1, CURRENT_DATE) ELSE data_ocorrencia END
WHERE id BETWEEN 7801 AND 7810 AND projeto_id BETWEEN 7501 AND 7504;
UPDATE follow_up SET status_contato = CASE WHEN data_realizacao IS NOT NULL THEN 'Realizado' ELSE 'Pendente' END,
    tipo_contato = CASE id WHEN 7901 THEN 'Orçamento' WHEN 7902 THEN 'Pré-tatuagem' WHEN 7903 THEN 'Nova sessão'
        WHEN 7904 THEN 'Pós-tatuagem' WHEN 7905 THEN 'Orçamento' ELSE 'Pré-tatuagem' END,
    data_prevista = CASE WHEN data_realizacao IS NULL THEN DATEADD('DAY', MOD(id, 3), CURRENT_DATE) ELSE data_prevista END
WHERE id BETWEEN 7901 AND 7906 AND tipo_contato IN ('WHATSAPP', 'LIGACAO', 'INSTAGRAM');
UPDATE atividade SET descricao = REPLACE(descricao, ' (FICTICIO)', ''),
    tipo = CASE WHEN id IN (7951,7955) THEN 'TAREFA' ELSE tipo END,
    titulo = CASE id WHEN 7951 THEN 'Preparar stencil do blackout' WHEN 7952 THEN 'Revisar arte minimalista'
        WHEN 7953 THEN 'Reunião sobre o floral' WHEN 7954 THEN 'Acompanhar cicatrização' ELSE 'Organizar bancada' END,
    status = CASE id WHEN 7953 THEN 'Confirmado' WHEN 7954 THEN 'Concluída' ELSE 'Pendente' END,
    data_atividade = CASE id WHEN 7951 THEN DATEADD('DAY', 1, CURRENT_DATE) WHEN 7954 THEN data_atividade ELSE CURRENT_DATE END
WHERE tatuador_id = 7001 AND id BETWEEN 7951 AND 7955 AND descricao LIKE '% (FICTICIO)';