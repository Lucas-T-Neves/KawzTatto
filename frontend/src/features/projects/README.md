# Projetos e referências de imagem — frontend MVVM

- **Model:** `model/ApiProjectRepository.js` integra cadastro/listagem de projetos (`/api/v1/projetos`).
- **Model:** `model/ApiReferenceRepository.js` lista, envia (várias de uma vez), baixa e exclui referências (`/api/v1/projetos/{id}/imagens`, `/imagens/lote`, `/api/v1/imagens/{id}`).
- **ViewModel:** `viewmodel/useProjectReferencesViewModel.js` controla listagem, upload múltiplo (relatório de enviados/falhas), download e exclusão.
- **View:** `view/ProjectReferencesPanel.jsx` é a seção "Referências" da tela do projeto (galeria, abrir em nova aba, baixar, excluir).

Upload: validação no navegador (JPG/PNG/WebP/GIF, até 10 MB, até 10 por envio) e validação final no backend, que envia ao Cloudinary em `projects/{projectId}/references`. A API secret nunca chega ao frontend. Download passa pelo backend (`Content-Disposition: attachment`) via `apiDownload`.

`ProjectSelectField` usa a API nativa Popover para manter as opções fora do recorte do modal.
