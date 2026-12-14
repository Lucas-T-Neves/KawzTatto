import { formatarMoeda, numero } from "@/shared/lib/formatacao.js"
import { cssClass } from "@/shared/styles/classes.js"
import { Botao, Modal } from "@/shared/ui/controles/index.jsx"
import { fields } from "@/features/editar-registro/index.js"
import { camposDetalhe } from "../model/apresentacaoRegistros.js"

export default function DetalhesRegistro({ detail, setDetail, find, open, navigate }) {
  return (
  <Modal
    className={cssClass("floating-glass")}
    isOpen={!!detail}
    title={detail?.name}
    onClose={() => setDetail(null)}
    size="large"
    footer={
      detail && (
        <>
          <Botao
            variant="neutral"
            onClick={() => {
              if (
                detail.collection === "Orçamentos" &&
                detail.source === "project"
              ) {
                const project = find("Projetos", detail.projectId)
                if (project) {
                  open("Projetos", project, {}, { section: "Orçamento" })
                }
              } else open(detail.collection, detail)
            }}
          >
            Editar dados
          </Botao>
          {detail.collection === "Agenda" && (
            <Botao
              variant="neutral"
              onClick={() => open("Agenda", detail, {})}
            >
              Remarcar / cancelar
            </Botao>
          )}
          {detail.projectId && (
            <Botao
              variant="neutral"
              onClick={() => navigate("Projetos", detail.projectId)}
            >
              Ver projeto
            </Botao>
          )}
          {detail.clientId && (
            <Botao
              variant="neutral"
              onClick={() => navigate("Clientes", detail.clientId)}
            >
              Ver cliente
            </Botao>
          )}
          {detail.collection === "Agenda" && detail.kind === "Sessão" && (
            <Botao
              onClick={() =>
                  open("Financeiro", undefined, {
                    projectId: detail.projectId,
                    clientId: detail.clientId,
                    sessionId: detail.sourceId || detail.id,
                    name: `Pagamento ${detail.name}`,
                  })
              }
            >
              Registrar pagamento
            </Botao>
          )}
          {detail.collection === "Financeiro" &&
            detail.status === "Pendente" && (
              <Botao
                onClick={() =>
                  open("Financeiro", { ...detail, status: "Pago" })
                }
              >
                Dar baixa
              </Botao>
            )}
          {detail.collection === "Contratos" && (
            <Botao onClick={() => window.print()}>
              Imprimir / salvar PDF
            </Botao>
          )}
        </>
      )
    }
  >
    {detail && (
      <div
        className={cssClass(
          detail.collection === "Contratos" ? "contract-document" : "",
        )}
      >
        {detail.collection === "Contratos" && (
          <>
            <p>MINUTA {detail.id}</p>
            <p>
              Cliente: {find("Clientes", detail.clientId)?.name} - Projeto:{" "}
              {find("Projetos", detail.projectId)?.name}
            </p>
            <p>
              Valor:{" "}
              {formatarMoeda(numero(find("Projetos", detail.projectId)?.total))} -
              Sinal:{" "}
              {formatarMoeda(numero(find("Projetos", detail.projectId)?.deposit))}
            </p>
            <p>
              Documento sem assinatura digital. Revise as condições antes da
              formalização.
            </p>
          </>
        )}
        <dl className={cssClass("detail-grid")}>
          {camposDetalhe(detail, fields[detail.collection], find).map(({ chave, rotulo, valor }) => (
              <div key={chave}>
                <dt>{rotulo}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
      </div>
    )}
  </Modal>
  )
}
