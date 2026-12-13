import { Button } from "../../../ui/index.jsx"
import { MessageCircle } from "lucide-react"
import { cssClass } from "../../../styles/classes.js"
import useConversationViewModel from "../viewmodel/useConversationViewModel.js"

export default function ConversationButton({ client, token, onFeedback }) {
  const { busy, url, feedback } = useConversationViewModel(client, token, onFeedback)
  const navigation = url
    ? { as: "a", href: url, target: "_blank", rel: "noopener noreferrer" }
    : { disabled: busy || !token, onClick: feedback }
  return (
    <Button
      size="small"
      variant="neutral"
      className={cssClass("client-conversation-button")}
      {...navigation}
      aria-busy={busy}
      title={busy ? "Buscando conversa…" : "Abrir conversa"}
      iconStart={<MessageCircle className={cssClass("control-icon")} />}
    >
      Abrir conversa
    </Button>
  )
}
