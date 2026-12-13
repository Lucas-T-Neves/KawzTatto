import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import useAccessViewModel from "../viewmodel/useAccessViewModel.js"
import { Button, InputField } from "../../../ui/index.jsx"
import { cssClass } from "../../../styles/classes.js"

export default function LocalAccess({ onEnter }) {
  const { mode, name, setName, email, setEmail, password, setPassword, submitting, error, changeMode, submit } = useAccessViewModel(onEnter)
  const [showPassword, setShowPassword] = useState(false)
  return (
    <main className={cssClass("local-access")}>
      <div className={cssClass("local-access-background")} aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} className={cssClass("local-access-ball")} />
        ))}
      </div>
      <section className={cssClass("local-access-card floating-glass")}>
        <img
          className={cssClass("local-access-logo")}
          src="/logo.png"
          alt="Kawz Tattoo"
        />
        <div className={cssClass("local-access-heading")}>
          <div role="heading" aria-level={1} className={cssClass("page-title")}>
            {mode === "login" ? "Bem-vindo de volta" : "Crie seu cadastro"}
          </div>
        </div>
        <form
          className={cssClass("local-access-form")}
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          {mode === "register" && (
            <InputField
              id="local-profile-name"
              label="Nome"
              value={name}
              onChange={setName}
              autoComplete="name"
              placeholder="Seu nome"
              required
            />
          )}
          <InputField
            id="local-profile-email"
            label="E-mail"
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            placeholder="seu@email.com"
            required
          />
          <InputField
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
            suffix={<button
              type="button"
              data-adornment-button
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              aria-pressed={showPassword}
              disabled={submitting}
              onClick={() => {
                setShowPassword((current) => !current)
              }}
            >
              {showPassword ? <EyeOff data-adornment-icon /> : <Eye data-adornment-icon />}
            </button>}
            required
            disabled={submitting}
          />
          {error && (
            <p role="alert" className={cssClass("validation-error")}>
              {error}
            </p>
          )}
          <Button type="submit" disabled={submitting}>
            {submitting
              ? "Aguarde…"
              : mode === "login"
                ? "Entrar"
                : "Cadastrar e entrar"}
          </Button>
          <Button
            type="button"
            variant="neutral"
            disabled={submitting}
            onClick={() => {
              changeMode()
            }}
          >
            {mode === "login" ? "Cadastrar" : "Já tenho cadastro"}
          </Button>
        </form>
      </section>
    </main>
  )
}
