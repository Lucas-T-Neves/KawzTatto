import { useState } from "react"
import { ChevronLeft, ChevronRight, Filter, Search, X } from "lucide-react"
import { cssClass } from "../styles/classes.js"
import { Button, IconButton, InputField, SelectField } from "../ui/index.jsx"
import Panel from "../ui/Panel.jsx"

const paginationItems = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }
  if (currentPage <= 4) return [1, 2, 3, 4, "ellipsis-right", totalPages]
  if (currentPage >= totalPages - 3) {
    return [1, "ellipsis-left", totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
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
export default function RecordsListView({ page, entries, activeApiViewModel, projectStatuses, getStatus, renderRows }) {
  const apiClientPage = page === "Clientes"
  const apiCollectionPage = apiClientPage || page === "Projetos"
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("Todos")
  const [recordsPopover, setRecordsPopover] = useState("")
  const selector = (label, value, onChange, values) => (
    <SelectField
      label={label}
      value={value}
      onChange={onChange}
      options={values.map((v) => ({ value: v, label: v }))}
    />
  )
  return (
    <>
      {activeApiViewModel.listState === "error" ? (
              <Panel title={apiClientPage ? "Falha ao carregar clientes" : "Falha ao carregar projetos"}><p role="alert">{activeApiViewModel.loadError}</p><Button variant="neutral" onClick={activeApiViewModel.reload}>Tentar novamente</Button></Panel>
            ) : activeApiViewModel.listState !== "success" ? (
              <Panel title={apiClientPage ? "Clientes" : "Projetos"}><p role="status">{apiClientPage ? "Carregando clientes…" : "Carregando projetos…"}</p></Panel>
            ) : (
              <Panel title="">
               <div className={cssClass("records-toolbar")}>
                 <InputField
                   className={cssClass("records-search")}
                   aria-label="Pesquisar"
                   placeholder={
                      page === "Clientes"
                        ? "Nome, contato ou status"
                        : "Nome do projeto"
                    }
                  prefix={<Search className={cssClass("control-icon")} />}
                   value={query}
                   onChange={setQuery}
                 />
                  <div className={cssClass("popover-anchor records-filter-anchor")}>
                    <IconButton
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
                        <div className={cssClass("section-head") }>
                          <strong>Filtrar {page.toLowerCase()}</strong>
                          <IconButton
                            size="small"
                            variant="subtle"
                            aria-label="Fechar filtros"
                            icon={<X className={cssClass("control-icon")} />}
                            onClick={() => setRecordsPopover("")}
                          />
                        </div>
                        <div className={cssClass("calendar-filters")}>
                          {selector(
                            "Status",
                            filter,
                            setFilter,
                            page === "Clientes"
                              ? ["Todos", "Interessado", "Cliente"]
                              : ["Todos", ...projectStatuses],
                          )}
                          <div className={cssClass("calendar-filters-actions")}>
                            <Button
                              variant="subtle"
                              size="small"
                              onClick={() => {
                                setFilter("Todos")
                                setRecordsPopover("")
                              }}
                            >
                              Limpar filtros
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              {renderRows(
                entries.filter(
                  (item) =>
                    (page === "Clientes"
                      ? [
                          item.name,
                          item.phone,
                          item.email,
                          item.instagram,
                          getStatus(item),
                        ].join(" ")
                      : item.name
                    )
                      .toLowerCase()
                      .includes(query.toLowerCase()) &&
                    ((page === "Clientes" && !["Interessado", "Cliente"].includes(filter)) ||
                      filter === "Todos" ||
                      (page === "Clientes"
                        ? getStatus(item)
                        : getStatus(item)) === filter),
                ),
                page,
              )}
                {apiCollectionPage && (() => {
                  const totalPages = Math.max(1, activeApiViewModel.totalPages)
                  const currentPage = activeApiViewModel.pageIndex + 1
                  return (
                    <nav className={cssClass("pagination")} aria-label={`Paginação de ${page.toLowerCase()}`}>
                      <IconButton
                        variant="subtle"
                        size="small"
                        aria-label="Página anterior"
                        title="Página anterior"
                        icon={<ChevronLeft className={cssClass("control-icon")} />}
                        disabled={currentPage <= 1}
                        onClick={() => activeApiViewModel.setPageIndex(activeApiViewModel.pageIndex - 1)}
                      />
                      <div className={cssClass("pagination-pages")}>
                        {paginationItems(currentPage, totalPages).map((item, index) =>
                          typeof item === "string" ? (
                            <span key={`${item}-${index}`} className={cssClass("pagination-ellipsis")} aria-hidden="true">...</span>
                          ) : (
                            <button
                              key={item}
                              type="button"
                              className={cssClass(`pagination-number ${item === currentPage ? "pagination-number-active" : ""}`)}
                              aria-current={item === currentPage ? "page" : undefined}
                              disabled={item === currentPage}
                              onClick={() => activeApiViewModel.setPageIndex(item - 1)}
                            >
                              {item}
                            </button>
                          ),
                        )}
                      </div>
                      <IconButton
                        variant="subtle"
                        size="small"
                        aria-label="Próxima página"
                        title="Próxima página"
                        icon={<ChevronRight className={cssClass("control-icon")} />}
                        disabled={currentPage >= totalPages}
                        onClick={() => activeApiViewModel.setPageIndex(activeApiViewModel.pageIndex + 1)}
                      />
                    </nav>
                  )
                })()}
            </Panel>
          )}
    </>
  )
}
