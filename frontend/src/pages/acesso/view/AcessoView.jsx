import styles from "./AcessoView.module.css"
import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import useAcessoViewModel from "../viewmodel/useAcessoViewModel.js"
import { Botao, CampoTexto } from "@/shared/ui/controles/index.jsx"
import { cssClass } from "@/shared/styles/classes.js"

export default function AcessoView({ onEnter }) {
  const {
    mode,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    submitting,
    error,
    changeMode,
    submit,
  } = useAcessoViewModel(onEnter)
  const [showPassword, setShowPassword] = useState(false)
  return (
    <main className={cssClass("local-access")}>
      <div className={styles["local-access-background"]} aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} className={styles["local-access-ball"]} />
        ))}
      </div>
      <section className={cssClass("local-access-card floating-glass")}>
        <img
          className={styles["local-access-logo"]}
          src="/logo.png"
          alt="Kawz Tattoo"
        />
        <div className={styles["local-access-heading"]}>
          <div role="heading" aria-level={1} className={cssClass("page-title")}>
            {mode === "login" ? "Bem-vindo de volta" : "Crie seu cadastro"}
          </div>
        </div>
        <form
          className={cssClass(
            "local-access-form " + styles["local-access-form"],
          )}
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          {mode === "register" && (
            <CampoTexto
              id="local-profile-name"
              label="Nome"
              value={name}
              onChange={setName}
              autoComplete="name"
              placeholder="Seu nome"
              required
            />
          )}
          <CampoTexto
            id="local-profile-email"
            label="E-mail"
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            placeholder="seu@email.com"
            required
          />
          <CampoTexto
            id="local-profile-password"
            label="Senha"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={setPassword}
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            placeholder="Sua senha"
            suffixInteractive
            suffix={
              <button
                type="button"
                data-adornment-button
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                aria-pressed={showPassword}
                disabled={submitting}
                onClick={() => {
                  setShowPassword((current) => !current)
                }}
              >
                {showPassword ? (
                  <EyeOff data-adornment-icon />
                ) : (
                  <Eye data-adornment-icon />
                )}
              </button>
            }
            required
            disabled={submitting}
          />
          {error && (
            <p role="alert" className={cssClass("validation-error")}>
              {error}
            </p>
          )}
          <Botao type="submit" disabled={submitting}>
            {submitting
              ? "Aguarde…"
              : mode === "login"
                ? "Entrar"
                : "Cadastrar e entrar"}
          </Botao>
          <Botao
            type="button"
            variant="neutral"
            disabled={submitting}
            onClick={() => {
              changeMode()
            }}
          >
            {mode === "login" ? "Cadastrar" : "Já tenho cadastro"}
          </Botao>
        </form>
      </section>
    </main>
  )
}
