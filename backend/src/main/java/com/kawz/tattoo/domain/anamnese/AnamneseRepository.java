package com.kawz.tattoo.domain.anamnese;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AnamneseRepository extends JpaRepository<Anamnese, Integer> {
    Optional<Anamnese> findBySessaoIdAndSessao_Projeto_Tatuador_Id(Integer sessaoId, Integer tatuadorId);
    Optional<Anamnese> findByIdAndSessao_Projeto_Tatuador_Id(Integer id, Integer tatuadorId);
    List<Anamnese> findBySessao_Projeto_IdAndSessao_Projeto_Tatuador_IdOrderBySessao_DataHorarioDesc(Integer projetoId, Integer tatuadorId);
}
