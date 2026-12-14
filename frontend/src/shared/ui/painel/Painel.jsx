import { cssClass } from "@/shared/styles/classes.js"

export default function Painel({ title, action, children, className = "" }) {
  return (
    <section className={cssClass(`panel ${className}`)}>
      <div className={cssClass("section-head")}>
        <div role="heading" aria-level={2} className={cssClass("text-heading")}>{title}</div>
        {action}
      </div>
      {children}
    </section>
  )
}
