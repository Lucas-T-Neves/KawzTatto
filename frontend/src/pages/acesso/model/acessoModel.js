export function validarAcesso({ mode, name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))
    return "Informe um e-mail válido."
  if (mode === "register" && !name.trim()) return "Informe seu nome."
  if (!password) return "Informe sua senha."
  if (mode === "register" && password.length < 8)
    return "A senha deve ter pelo menos 8 caracteres."
  return ""
}
