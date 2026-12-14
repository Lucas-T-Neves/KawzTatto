import { Link, Navigate, Route, Routes } from "react-router-dom"
import AreaAutenticada from "../view/AreaAutenticada.jsx"
import { paginas, caminhos } from "@/shared/config/caminhos.js"
import { cssClass } from "@/shared/styles/classes.js"

export default function Rotas({ profile, exit }) {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/inicio" replace />} />
      {paginas.map((page) => (
        <Route
          key={page}
          path={caminhos[page]}
          element={
            <AreaAutenticada onExit={exit} profile={profile} page={page} />
          }
        />
      ))}
      <Route
        path="/clientes/:id"
        element={
          <AreaAutenticada onExit={exit} profile={profile} page="Clientes" />
        }
      />
      <Route
        path="/projetos/:id"
        element={
          <AreaAutenticada onExit={exit} profile={profile} page="Projetos" />
        }
      />
      <Route
        path="*"
        element={
          <main className={cssClass("local-access")}>
            <section className={cssClass("local-access-card floating-glass")}>
              <h1>Página não encontrada</h1>
              <Link to="/inicio">Voltar ao início</Link>
            </section>
          </main>
        }
      />
    </Routes>
  )
}
