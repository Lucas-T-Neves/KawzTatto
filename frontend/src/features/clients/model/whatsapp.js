/**
 * Normaliza um telefone brasileiro para o formato do wa.me: só dígitos, com DDI 55.
 * Não duplica o 55 quando o número já o traz. Retorna "" se o número não parecer válido
 * (DDD + 8 ou 9 dígitos, ou o mesmo com o 55 na frente).
 */
export function normalizeWhatsAppPhone(phone) {
  let digits = String(phone ?? "").replace(/\D/g, "")
  digits = digits.replace(/^0+/, "")
  if (digits.length === 10 || digits.length === 11) digits = `55${digits}`
  if (!/^55\d{10,11}$/.test(digits)) return ""
  return digits
}

export function whatsappUrl(phone) {
  const number = normalizeWhatsAppPhone(phone)
  return number ? `https://wa.me/${number}` : ""
}
