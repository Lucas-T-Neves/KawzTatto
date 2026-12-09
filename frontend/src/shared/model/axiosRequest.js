import axios from "axios"
import { apiBaseUrl, messageForStatus } from "./http.js"

export function createAxiosRequest(client = axios.create({ baseURL: apiBaseUrl })) {
  return async function axiosRequest(url, { token, headers, ...config } = {}) {
    try {
      const response = await client.request({
        ...config,
        url,
        headers: {
          Accept: "application/json, application/problem+json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...headers,
          // Leave the multipart boundary to the browser, including when Axios uses its fetch adapter.
          ...(config.data instanceof FormData ? { "Content-Type": false } : {}),
        },
      })
      return response.data
    } catch (failure) {
      if (axios.isCancel(failure) || config.signal?.aborted) throw failure
      if (!failure.response) {
        throw new Error("Não foi possível conectar ao sistema. Confira sua conexão e tente novamente.", { cause: failure })
      }
      const { status, data } = failure.response
      const problem = data instanceof Blob
        ? await data.text().then(JSON.parse).catch(() => null)
        : data
      const error = new Error(messageForStatus(status, problem, token), { cause: failure })
      error.status = status
      throw error
    }
  }
}

export const axiosRequest = createAxiosRequest()
