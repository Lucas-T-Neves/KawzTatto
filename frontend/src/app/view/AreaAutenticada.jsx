import Cabecalho from "./Cabecalho.jsx"
import DetalhesRegistro from "./DetalhesRegistro.jsx"
import LinhasRegistros from "./LinhasRegistros.jsx"
import { cssClass } from "@/shared/styles/classes.js"
import { Botao } from "@/shared/ui/controles/index.jsx"
import { EstruturaPrincipal } from "@/widgets/estrutura-principal/index.js"
import { EditorRegistroView } from "@/features/editar-registro/index.js"
import PaginaAtual from "../router/PaginaAtual.jsx"
import useAreaAutenticadaViewModel from "../viewmodel/useAreaAutenticadaViewModel.js"

export default function AreaAutenticada({ onExit, profile, page }) {
  const area = useAreaAutenticadaViewModel({ profile, page })
  const {
    routeLocation,
    period,
    setPeriod,
    propriedadesEditor,
    arquivoImagemProjeto,
    definirArquivoImagemProjeto,
    notice,
    setNotice,
    setDismissedImageNotice,
    imageUploadError,
    detail,
    setDetail,
    list,
    find,
    navigate,
    open,
    clientStatus,
    context,
    effectiveContext,
  } = area
  const rows = (entries, tipo) => (
    <LinhasRegistros
      entries={entries}
      tipo={tipo}
      page={page}
      context={context}
      effectiveContext={effectiveContext}
      clientStatus={clientStatus}
      find={find}
      navigate={navigate}
      setDetail={setDetail}
    />
  )
  return (
    <EstruturaPrincipal page={page} onExit={onExit}>
      <div className={cssClass("main-wrap")}>
        <main
          data-pagina={page}
          data-detalhe={effectiveContext?.id}
          className={cssClass(
            `workspace page-${page.toLowerCase()} ${
              effectiveContext ? "has-context" : ""
            }`,
          )}
        >
          {imageUploadError ? (
            <div className={cssClass("feedback-toast")}>
              <div className={cssClass("feedback gap-3")}>
                <div role="alert">
                  <strong>Projeto salvo. A imagem não foi enviada.</strong>
                  <p>
                    {imageUploadError} Para tentar de novo, use Adicionar
                    referência neste projeto.
                  </p>
                </div>
                <Botao
                  variant="subtle"
                  onClick={() => setDismissedImageNotice(routeLocation.key)}
                >
                  Fechar
                </Botao>
              </div>
            </div>
          ) : (
            notice && (
              <div className={cssClass("feedback-toast")} role="status">
                <div className={cssClass("feedback")}>
                  <span>{notice}</span>
                  <Botao variant="subtle" onClick={() => setNotice("")}>
                    Fechar
                  </Botao>
                </div>
              </div>
            )
          )}
          <Cabecalho
            page={page}
            profile={profile}
            effectiveContext={effectiveContext}
            context={context}
            navigate={navigate}
            clientStatus={clientStatus}
            find={find}
            period={period}
            setPeriod={setPeriod}
            open={open}
          />
          <PaginaAtual page={page} profile={profile} area={area} rows={rows} />
        </main>
      </div>
      <EditorRegistroView
        {...propriedadesEditor}
        arquivoImagemProjeto={arquivoImagemProjeto}
        definirArquivoImagemProjeto={definirArquivoImagemProjeto}
        list={list}
      />
      <DetalhesRegistro
        detail={detail}
        setDetail={setDetail}
        find={find}
        open={open}
        navigate={navigate}
      />
    </EstruturaPrincipal>
  )
}
