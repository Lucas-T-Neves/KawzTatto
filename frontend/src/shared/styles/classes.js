import compartilhados from "./Aplicacao.module.css"

// Uma classe pode definir o visual local e participar de um seletor de layout compartilhado.
export function classesDoModulo(locais = {}) {
  function resolver(nome) {
    const local = locais[nome]
    const comum = compartilhados[nome]
    if (local && comum && local !== comum) return local + " " + comum
    return local || comum || nome
  }

  function cssClass(valor) {
    return valor && valor.split(/\s+/).filter(Boolean).map(resolver).join(" ")
  }

  function classSelector(nome) {
    return "." + (locais[nome] || compartilhados[nome] || nome)
  }

  return { cssClass, classSelector }
}

export const { cssClass, classSelector } = classesDoModulo()
