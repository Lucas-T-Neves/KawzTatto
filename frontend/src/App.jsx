import { useState } from "react"
import { Link, Navigate, Route, Routes } from "react-router-dom"
import LocalAccess from "./features/auth/view/LocalAccess.jsx"
import Workspace from "./views/Workspace.jsx"
import { apiMode } from "./shared/model/http.js"
import { cssClass } from "./styles/classes.js"
import useScrollVisibility from "./useScrollVisibility.js"
import { pages, paths } from "./routes.js"

export default function App() {
  useScrollVisibility()
  const [profile, setProfile] = useState(null)
  const exit = () => setProfile(null)
  return (
    <>
      {profile ? (
        <Routes>
          <Route path="/" element={<Navigate to="/inicio" replace />} />
          {pages.map((page) => (
            <Route key={page} path={paths[page]} element={<Workspace onExit={exit} profile={profile} page={page} />} />
          ))}
          <Route path="/clientes/:id" element={<Workspace onExit={exit} profile={profile} page="Clientes" />} />
          <Route path="/projetos/:id" element={<Workspace onExit={exit} profile={profile} page="Projetos" />} />
          <Route path="*" element={<main className={cssClass("local-access")}><section className={cssClass("local-access-card floating-glass")}><h1>Página não encontrada</h1><Link to="/inicio">Voltar ao início</Link></section></main>} />
        </Routes>
      ) : apiMode ? <LocalAccess onEnter={setProfile} /> : (
        <main className={cssClass("local-access")}>
          <section className={cssClass("local-access-card floating-glass")} role="status">
            <h1>Serviço indisponível</h1>
            <p>No momento não foi possível carregar o sistema. Tente novamente mais tarde.</p>
          </section>
        </main>
      )}
    </>
  )
}
