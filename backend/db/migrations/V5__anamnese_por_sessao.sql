-- Transição segura: preserva cliente_id para permitir associar registros legados
-- antes de removê-lo em uma migração posterior. Registros novos usam apenas sessao_id.
ALTER TABLE anamnese ADD COLUMN sessao_id INT NULL;
ALTER TABLE anamnese ADD CONSTRAINT uq_anamnese_sessao UNIQUE (sessao_id);
ALTER TABLE anamnese ADD CONSTRAINT fk_anamnese_sessao FOREIGN KEY (sessao_id) REFERENCES sessao (id);

-- Após mapear todos os registros legados (cliente_id -> sessão correspondente), executar
-- em uma migração posterior:
-- ALTER TABLE anamnese DROP FOREIGN KEY fk_anamnese_cliente;
-- ALTER TABLE anamnese DROP COLUMN cliente_id;
-- ALTER TABLE anamnese MODIFY sessao_id INT NOT NULL;
