import { AxiosError } from "axios"
import { axiosClient } from "@/shared/api/clienteHttp.js"

export function simularAxios(t, respond = () => { throw new Error("Missing HTTP response in test") }) {
  const adapter = axiosClient.defaults.adapter
  const mock = { respond }
  t.mock.method(mock, "respond")
  axiosClient.defaults.adapter = async (config) => {
    const reply = await mock.respond(config.url, {
      method: config.method.toUpperCase(),
      headers: config.headers.toJSON(),
      body: config.data,
      signal: config.signal,
    })
    const response = {
      data: config.responseType === "blob" ? await reply.blob() : await reply.text(),
      status: reply.status,
      statusText: reply.statusText,
      headers: Object.fromEntries(reply.headers),
      config,
    }
    if (!reply.ok) throw new AxiosError(reply.statusText, undefined, config, undefined, response)
    return response
  }
  t.after(() => { axiosClient.defaults.adapter = adapter })
  return mock
}
