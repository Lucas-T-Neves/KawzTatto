import { useState } from "react"
import { AcessoView } from "@/pages/acesso/index.js"
import Rotas from "./router/Rotas.jsx"
import { apiMode } from "@/shared/api/clienteHttp.js"
import { cssClass } from "@/shared/styles/classes.js"
import useVisibilidadeRolagem from "@/shared/hooks/useVisibilidadeRolagem.js"

export default function App() {
  useVisibilidadeRolagem()
  const [profile, setProfile] = useState(null)
  const exit = () => setProfile(null)
  return (
    <>
      {profile ? (
        <Rotas profile={profile} exit={exit} />
      ) : apiMode ? <AcessoView onEnter={setProfile} /> : (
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
