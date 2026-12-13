# Projetos

`view/ProjectDetailView.jsx` apresenta a ficha do projeto com as abas de dados e os cards de sessões, orçamentos, financeiro e anamnese. A listagem geral usa `src/views/RecordsListView.jsx`.

## Imagens de referência

- **Model:** `model/ApiProjectRepository.js` integra cadastro/listagem de projetos com a API (`/api/v1/projetos`).
- **Model:** `model/ImageRepository.js` usa o cliente Axios compartilhado para listar imagens e enviar um arquivo por requisição multipart no campo `arquivo`, com autenticação JWT.
- **ViewModel:** `viewmodel/useProjectImageViewModel.js` carrega as referências, seleciona a imagem exibida e controla o envio e os erros.
- **View:** `view/ProjectReferences.jsx` mostra as referências salvas e permite adicionar uma imagem na tela de um projeto existente.
- **Cadastro:** `view/ProjectImageField.jsx` permite selecionar uma imagem opcional. O repositório envia o arquivo depois de criar o projeto. Se o envio falhar, a tela abre o projeto salvo e informa como tentar novamente.

`ProjectSelectField` usa a API nativa Popover (camada superior) para manter as opções fora do recorte e da rolagem do modal. O posicionamento é calculado a partir do controle e do espaço visível.

## Anamnese

O card **Anamnese** usa o menu de ações compartilhado. **Baixar anamnese** abre a escolha da sessão, gera o PDF quando necessário e baixa a ficha. A geração usa os dados cadastrados do cliente, a data da sessão e o profissional. As respostas restantes são preenchidas à mão durante o atendimento.

**Enviar anamnese preenchida** abre o seletor de arquivos para escolher um PDF de até 10 MB. Em seguida, o usuário escolhe a sessão. O backend recebe o arquivo no campo multipart `arquivo`. A ficha original e a assinada podem ser baixadas pela API autenticada.

O [repositório de Anamnese](../anamneses/model/ApiAnamneseRepository.js) usa Axios para listar fichas, salvar, gerar, anexar e baixar. Quando a geração falha depois do cadastro, a ficha fica como **PDF pendente** e pode ser gerada novamente para a mesma sessão.
