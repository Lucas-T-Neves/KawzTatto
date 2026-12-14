import pesquisa from "@/shared/ui/campo-texto/Pesquisa.module.css"
import filtros from "@/shared/ui/controles/Filtros.module.css"
import styles from "./ListaRegistros.module.css"
import { useState } from "react"
import { ChevronLeft, ChevronRight, Filter, Search, X } from "lucide-react"
import { cssClass } from "@/shared/styles/classes.js"
import {
  Botao,
  BotaoIcone,
  CampoTexto,
  Seletor,
} from "@/shared/ui/controles/index.jsx"
import Painel from "@/shared/ui/painel/Painel.jsx"

const paginationItems = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }
  if (currentPage <= 4) return [1, 2, 3, 4, "ellipsis-right", totalPages]
  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis-left",
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ]
  }
  return [
    1,
    "ellipsis-left",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-right",
    totalPages,
  ]
}
export default function ListaRegistros({
  page,
  entries,
  activeApiViewModel,
  opcoes,
  renderRows,
  query,
  setQuery,
  filter,
  setFilter,
  placeholder,
  classePesquisa,
}) {
  const apiClientPage = page === "Clientes"
  const totalPages = Math.max(1, activeApiViewModel.totalPages)
  const currentPage = activeApiViewModel.pageIndex + 1
  const [recordsPopover, setRecordsPopover] = useState("")
  const selector = (label, value, onChange, values) => (
    <Seletor
      label={label}
      value={value}
      onChange={onChange}
      options={values.map((v) => ({ value: v, label: v }))}
    />
  )
  return (
    <>
      {activeApiViewModel.listState === "error" ? (
        <Painel
          title={
            apiClientPage
              ? "Falha ao carregar clientes"
              : "Falha ao carregar projetos"
          }
        >
          <p role="alert">{activeApiViewModel.loadError}</p>
          <Botao variant="neutral" onClick={activeApiViewModel.reload}>
            Tentar novamente
          </Botao>
        </Painel>
      ) : activeApiViewModel.listState !== "success" ? (
        <Painel title={page}>
          <p role="status">
            {apiClientPage ? "Carregando clientes…" : "Carregando projetos…"}
          </p>
        </Painel>
      ) : (
        <Painel title="">
          <div className={styles["records-toolbar"]}>
            <CampoTexto
              className={[pesquisa.pesquisa, classePesquisa].join(" ")}
              aria-label="Pesquisar"
              placeholder={placeholder}
              prefix={<Search className={cssClass("control-icon")} />}
              value={query}
              onChange={setQuery}
            />
            <div className={cssClass("popover-anchor records-filter-anchor")}>
              <BotaoIcone
                className={cssClass("calendar-filter-button")}
                variant="neutral"
                aria-label={`Filtros de ${page.toLowerCase()}`}
                title="Filtros"
                aria-expanded={recordsPopover === "filters"}
                onClick={() =>
                  setRecordsPopover(
                    recordsPopover === "filters" ? "" : "filters",
                  )
                }
                icon={
                  <Filter
                    className={cssClass("control-icon calendar-filter-icon")}
                  />
                }
              />
              {recordsPopover === "filters" && (
                <div
                  className={cssClass(
                    "calendar-popover records-filter-popover floating-glass",
                  )}
                  role="group"
                  aria-label={`Filtros de ${page.toLowerCase()}`}
                >
                  <div className={cssClass("section-head")}>
                    <strong>Filtrar {page.toLowerCase()}</strong>
                    <BotaoIcone
                      size="small"
                      variant="subtle"
                      aria-label="Fechar filtros"
                      icon={<X className={cssClass("control-icon")} />}
                      onClick={() => setRecordsPopover("")}
                    />
                  </div>
                  <div className={filtros["calendar-filters"]}>
                    {selector("Status", filter, setFilter, opcoes)}
                    <div className={filtros["calendar-filters-actions"]}>
                      <Botao
                        variant="subtle"
                        size="small"
                        onClick={() => {
                          setFilter("Todos")
                          setRecordsPopover("")
                        }}
                      >
                        Limpar filtros
                      </Botao>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          {renderRows(entries, page)}
          <nav
            className={styles["pagination"]}
            aria-label={`Paginação de ${page.toLowerCase()}`}
          >
            <BotaoIcone
              variant="subtle"
              size="small"
              aria-label="Página anterior"
              title="Página anterior"
              icon={<ChevronLeft className={cssClass("control-icon")} />}
              disabled={currentPage <= 1}
              onClick={() =>
                activeApiViewModel.setPageIndex(
                  activeApiViewModel.pageIndex - 1,
                )
              }
            />
            <div className={styles["pagination-pages"]}>
              {paginationItems(currentPage, totalPages).map((item, index) =>
                typeof item === "string" ? (
                  <span
                    key={`${item}-${index}`}
                    className={styles["pagination-ellipsis"]}
                    aria-hidden="true"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    className={[
                      styles["pagination-number"],
                      item === currentPage &&
                        styles["pagination-number-active"],
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-current={item === currentPage ? "page" : undefined}
                    disabled={item === currentPage}
                    onClick={() => activeApiViewModel.setPageIndex(item - 1)}
                  >
                    {item}
                  </button>
                ),
              )}
            </div>
            <BotaoIcone
              variant="subtle"
              size="small"
              aria-label="Próxima página"
              title="Próxima página"
              icon={<ChevronRight className={cssClass("control-icon")} />}
              disabled={currentPage >= totalPages}
              onClick={() =>
                activeApiViewModel.setPageIndex(
                  activeApiViewModel.pageIndex + 1,
                )
              }
            />
          </nav>
        </Painel>
      )}
    </>
  )
}
