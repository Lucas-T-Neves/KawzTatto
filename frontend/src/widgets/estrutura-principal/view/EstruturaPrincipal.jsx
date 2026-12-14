import { useState } from "react"
import { NavLink } from "react-router-dom"
import { Folder, Home, LogOut } from "lucide-react"
import { Botao, BotaoIcone, NavegacaoLateral } from "@/shared/ui/controles/index.jsx"
import { classesDoModulo } from "@/shared/styles/classes.js"
import estilosLocais from "./EstruturaPrincipal.module.css"
import { paginas, caminhos } from "@/shared/config/caminhos.js"

const { cssClass } = classesDoModulo(estilosLocais)

const pageIcons = {
  Início: <Home className={cssClass("nav-icon")} />,
  Agenda: (
    <svg
      className={cssClass("nav-icon")}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </svg>
  ),
  Clientes: (
    <svg
      className={cssClass("nav-icon")}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="7" r="4" />
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Projetos: <Folder className={cssClass("nav-icon")} />,
  Financeiro: (
    <svg
      className={cssClass("nav-icon")}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3V6" />
      <path d="M21 12h-5a2 2 0 0 0 0 4h5M17 14h.01" />
    </svg>
  ),
}

export default function EstruturaPrincipal({ page, onExit, children }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className={cssClass("app-shell")}>
      <div
        className={cssClass("sidebar-interaction")}
        onClick={(event) => {
          if (
            event.target instanceof Element &&
            !event.target.closest(
              "button, a, input, select, textarea, [role='button']",
            )
          ) {
            setCollapsed((value) => !value)
          }
        }}
      >
        <NavegacaoLateral
          className={cssClass(collapsed ? "navigation compact" : "navigation")}
          footer={
            <div className={cssClass("nav-footer")}>
              {collapsed ? (
                <BotaoIcone
                  className={cssClass("sign-out")}
                  variant="primary"
                  aria-label="Sair"
                  title="Sair"
                  icon={<LogOut className={cssClass("nav-icon")} />}
                  onClick={onExit}
                />
              ) : (
                <Botao
                  className={cssClass("sign-out sign-out-expanded")}
                  variant="primary"
                  iconStart={<LogOut className={cssClass("nav-icon")} />}
                  onClick={onExit}
                >
                  Sair
                </Botao>
              )}
            </div>
          }
        >
          <div className={cssClass("brand")}>
            <img src="/logo.png" alt="Kawz Tattoo" />
            <div className={cssClass("brand-copy")}>
              <strong>KAWZ TATTOO</strong>
            </div>
            <BotaoIcone
              variant="subtle"
              className={cssClass("sidebar-toggle")}
              aria-label={collapsed ? "Expandir sidebar" : "Recolher sidebar"}
              title={collapsed ? "Expandir sidebar" : "Recolher sidebar"}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((value) => !value)}
              icon={
                <svg
                  className={cssClass("nav-icon")}
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d={collapsed ? "m13 9 3 3-3 3" : "m16 9-3 3 3 3"} />
                </svg>
              }
            />
          </div>
          {paginas.map((label) => (
            <Botao
              as={NavLink}
              to={caminhos[label]}
              key={label}
              title={label}
              aria-label={label}
              variant="subtle"
              iconStart={
                <span className={cssClass("nav-icon-wrap")} aria-hidden="true">
                  {pageIcons[label]}
                </span>
              }
              className={cssClass(
                `nav-link ${label === "Início" ? "nav-link-home" : ""} ${
                  page === label ? "selected" : ""
                }`,
              )}
            >
              {label}
            </Botao>
          ))}
        </NavegacaoLateral>
      </div>
      {children}
    </div>
  )
}
