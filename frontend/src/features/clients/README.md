# Conversa do cliente (WhatsApp)

- `model/whatsapp.js` normaliza o telefone (só dígitos, DDI 55 sem duplicar) e monta `https://wa.me/{numero}`.
- `view/ConversationButton.jsx` renderiza um link (`target="_blank"`, `rel="noopener noreferrer"`) quando o telefone é válido; sem telefone válido, avisa o usuário em vez de abrir um link quebrado.

A composição dos formulários fica em `features/studio/model/formConfiguration.js`.
