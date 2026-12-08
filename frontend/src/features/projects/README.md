# Imagens de projetos — frontend MVVM

- **Model:** `model/ApiProjectRepository.js` integra cadastro/listagem de projetos com a API (`/api/v1/projetos`).
- **Model:** `model/ImageRepository.js` lista as imagens de um projeto e envia um arquivo por requisição multipart no campo `arquivo`, com autenticação JWT.
- **ViewModel:** `viewmodel/useProjectImageViewModel.js` carrega as referências, seleciona a imagem exibida e controla o envio e os erros.
- **View:** `view/ProjectReferences.jsx` mostra as referências salvas e permite adicionar uma imagem na tela de um projeto existente.
- **Cadastro:** `view/ProjectImageField.jsx` permite selecionar uma imagem opcional. O repositório envia o arquivo depois de criar o projeto. Se o envio falhar, a tela abre o projeto salvo e informa como tentar novamente.

`ProjectSelectField` usa a API nativa Popover (camada superior) para manter as opções fora do recorte e da rolagem do modal. O posicionamento é calculado a partir do controle e do espaço visível.
