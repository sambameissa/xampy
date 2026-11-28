/** Composants de base : boutons, pastilles, onglets, progression, dialogues, notifications. */
import type { ComponentChildren, JSX } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { CircleCheck, CircleDashed, CircleDot, X } from "lucide-preact";

import type { ExoStatus } from "../data/store.js";

type BtnProps = JSX.HTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  icon?: ComponentChildren;
  disabled?: boolean;
  type?: "button" | "submit";
};

export function Button({ variant = "secondary", size = "md", icon, children, class: cls, type = "button", ...rest }: BtnProps) {
  return (
    <button type={type} class={`btn btn-${variant} btn-${size} ${cls ?? ""}`} {...rest}>
      {icon}
      {children && <span>{children}</span>}
    </button>
  );
}

export function LinkButton({ href, variant = "secondary", size = "md", icon, children, class: cls }: { href: string; variant?: BtnProps["variant"]; size?: "sm" | "md"; icon?: ComponentChildren; children?: ComponentChildren; class?: string }) {
  return (
    <a href={href} class={`btn btn-${variant} btn-${size} ${cls ?? ""}`}>
      {icon}
      {children && <span>{children}</span>}
    </a>
  );
}

export function IconButton({ label, children, ...rest }: JSX.HTMLAttributes<HTMLButtonElement> & { label: string; disabled?: boolean }) {
  return (
    <button type="button" class="icon-btn" aria-label={label} title={label} {...rest}>
      {children}
    </button>
  );
}

export function Kbd({ children }: { children: ComponentChildren }) {
  return <kbd class="kbd">{children}</kbd>;
}

export function Tag({ tone = "neutral", children }: { tone?: "neutral" | "ok" | "partial" | "ko" | "mastery" | "info"; children: ComponentChildren }) {
  return <span class={`tag tag-${tone}`}>{children}</span>;
}

/** Difficulté 1 à 5 : cinq barres, lisible sans couleur. */
export function Difficulty({ value }: { value: number }) {
  const label = value <= 2 ? "facile" : value === 3 ? "moyen" : "difficile";
  return (
    <span class="difficulty" title={`Difficulté ${value} sur 5 (${label})`} aria-label={`Difficulté ${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} class={i <= value ? "on" : ""} />
      ))}
    </span>
  );
}

export function StatusIcon({ status, size = 16 }: { status: ExoStatus | undefined; size?: number }) {
  if (status === "ok") return <CircleCheck size={size} class="st st-ok" aria-label="Réussi" />;
  if (status === "partial") return <CircleDot size={size} class="st st-partial" aria-label="Presque" />;
  return <CircleDashed size={size} class="st st-todo" aria-label="À faire" />;
}

export function Meter({ value, max, tone = "mastery", label }: { value: number; max: number; tone?: "mastery" | "accent"; label?: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div class={`meter meter-${tone}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
      <div style={{ width: `${pct}%` }} />
    </div>
  );
}

export interface TabDef {
  id: string;
  label: ComponentChildren;
  badge?: ComponentChildren;
}

export function Tabs({ tabs, value, onChange, class: cls }: { tabs: TabDef[]; value: string; onChange: (id: string) => void; class?: string }) {
  const onKey = (e: KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === value);
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      if (next) onChange(next.id);
    }
  };
  return (
    <div class={`tabs ${cls ?? ""}`} role="tablist" onKeyDown={onKey}>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          class="tab"
          aria-selected={t.id === value}
          tabIndex={t.id === value ? 0 : -1}
          onClick={() => onChange(t.id)}
        >
          {t.label}
          {t.badge !== undefined && <span class="tab-badge">{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}

export function Empty({ icon, title, children, action }: { icon?: ComponentChildren; title: string; children?: ComponentChildren; action?: ComponentChildren }) {
  return (
    <div class="empty">
      {icon && <div class="empty-icon">{icon}</div>}
      <h3>{title}</h3>
      {children && <p class="muted">{children}</p>}
      {action && <div class="empty-action">{action}</div>}
    </div>
  );
}

export function Spinner({ label = "Chargement" }: { label?: string }) {
  return <span class="spinner" role="status" aria-label={label} />;
}

/* ------------------------------------------------------------------ dialogue */

export function Dialog({ open, title, onClose, children, footer, wide }: { open: boolean; title: string; onClose: () => void; children: ComponentChildren; footer?: ComponentChildren; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} class={`dialog ${wide ? "dialog-wide" : ""}`} onClose={onClose} onCancel={onClose}>
      <header class="dialog-head">
        <h2>{title}</h2>
        <IconButton label="Fermer" onClick={onClose}>
          <X size={18} />
        </IconButton>
      </header>
      <div class="dialog-body">{children}</div>
      {footer && <footer class="dialog-foot">{footer}</footer>}
    </dialog>
  );
}

/* ------------------------------------------------------------------ confirmation */

interface ConfirmReq {
  title: string;
  body: ComponentChildren;
  confirm: string;
  danger?: boolean;
  resolve: (ok: boolean) => void;
}
let confirmSetter: ((r: ConfirmReq | null) => void) | null = null;

export function confirmDialog(opts: Omit<ConfirmReq, "resolve">): Promise<boolean> {
  return new Promise((resolve) => confirmSetter?.({ ...opts, resolve }));
}

export function ConfirmHost() {
  const [req, setReq] = useState<ConfirmReq | null>(null);
  confirmSetter = setReq;
  const close = (ok: boolean) => {
    req?.resolve(ok);
    setReq(null);
  };
  return (
    <Dialog
      open={!!req}
      title={req?.title ?? ""}
      onClose={() => close(false)}
      footer={
        <>
          <Button variant="ghost" onClick={() => close(false)}>
            Annuler
          </Button>
          <Button variant={req?.danger ? "danger" : "primary"} onClick={() => close(true)}>
            {req?.confirm}
          </Button>
        </>
      }
    >
      {req?.body}
    </Dialog>
  );
}

/* ------------------------------------------------------------------ notifications */

interface Toast {
  id: number;
  text: string;
  tone: "info" | "ok" | "ko";
}
let toastPush: ((t: Toast) => void) | null = null;
let toastSeq = 0;

export function toast(text: string, tone: Toast["tone"] = "info"): void {
  toastPush?.({ id: ++toastSeq, text, tone });
}

export function ToastHost() {
  const [items, setItems] = useState<Toast[]>([]);
  toastPush = (t) => {
    setItems((xs) => [...xs, t]);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== t.id)), 3600);
  };
  return (
    <div class="toasts" role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} class={`toast toast-${t.tone}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}
