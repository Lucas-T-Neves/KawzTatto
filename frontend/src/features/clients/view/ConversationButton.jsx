import { Button } from "../../../ui/index.jsx"
import { MessageCircle } from "lucide-react"
import { cssClass } from "../../../styles/classes.js"
import { whatsappUrl } from "../model/whatsapp.js"

export default function ConversationButton({ client, onFeedback }) {
  const href = whatsappUrl(client?.phone)
  const icon = <MessageCircle className={cssClass("control-icon")} />
  if (!href) {
    return (
      <Button
        size="small"
        variant="neutral"
        className={cssClass("client-conversation-button")}
        title="Cadastre um telefone válido (DDD + número) para abrir a conversa"
        iconStart={icon}
        onClick={() => onFeedback?.("Cliente sem telefone válido para abrir o WhatsApp.")}
      >
        Abrir conversa
      </Button>
    )
  }
  return (
    <Button
      as="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      size="small"
      variant="neutral"
      className={cssClass("client-conversation-button")}
      title="Abrir conversa no WhatsApp"
      iconStart={icon}
    >
      Abrir conversa
    </Button>
  )
}
