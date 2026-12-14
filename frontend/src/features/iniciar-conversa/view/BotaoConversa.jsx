import { Botao } from "@/shared/ui/controles/index.jsx"
import { MessageCircle } from "lucide-react"
import { cssClass } from "@/shared/styles/classes.js"
import useConversaViewModel from "../viewmodel/useConversaViewModel.js"

export default function BotaoConversa({ client, token, onFeedback }) {
  const { busy, url, feedback } = useConversaViewModel(client, token, onFeedback)
  const navigation = url
    ? { as: "a", href: url, target: "_blank", rel: "noopener noreferrer" }
    : { disabled: busy || !token, onClick: feedback }
  return (
    <Botao
      size="small"
      variant="neutral"
      className={cssClass("client-conversation-button")}
      {...navigation}
      aria-busy={busy}
      title={busy ? "Buscando conversa…" : "Abrir conversa"}
      iconStart={<MessageCircle className={cssClass("control-icon")} />}
    >
      Abrir conversa
    </Botao>
  )
}
