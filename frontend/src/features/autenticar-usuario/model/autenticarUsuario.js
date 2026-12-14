import { repositorioUsuario } from "@/entities/usuario/index.js"

export function autenticarUsuario({ mode, name, email, password }) {
  return repositorioUsuario.enter({ mode, name, email: email.trim().toLowerCase(), password })
}
