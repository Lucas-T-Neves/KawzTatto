import { apiRequest } from "@/shared/api/clienteHttp.js"

export function buscarLembretes(token, signal) {
  return apiRequest("/api/v1/dashboard", { token, signal })
}
