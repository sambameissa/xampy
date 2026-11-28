/** Panneaux redimensionnables (souris et clavier), taille mémorisée par clé. */
import type { ComponentChildren } from "preact";
import { useRef, useState } from "preact/hooks";

export function Split({ id, dir, initial, min = 180, children }: { id: string; dir: "row" | "col"; initial: number; min?: number; children: [ComponentChildren, ComponentChildren] }) {
  const key = `xampy.split.${id}`;
  const [size, setSize] = useState<number>(() => {
    const v = Number(localStorage.getItem(key));
    return Number.isFinite(v) && v > 0 ? v : initial;
  });
  const box = useRef<HTMLDivElement>(null);
  const save = (v: number) => {
    setSize(v);
    try {
      localStorage.setItem(key, String(Math.round(v)));
    } catch {
      /* ignore */
    }
  };
  const clamp = (v: number) => {
    const total = dir === "row" ? (box.current?.clientWidth ?? 1000) : (box.current?.clientHeight ?? 800);
    return Math.max(min, Math.min(total - min, v));
  };
  const onDown = (e: PointerEvent) => {
    e.preventDefault();
    const el = box.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const move = (ev: PointerEvent) => save(clamp(dir === "row" ? ev.clientX - rect.left : ev.clientY - rect.top));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.classList.remove("resizing");
    };
    document.body.classList.add("resizing");
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 64 : 16;
    if ((dir === "row" && e.key === "ArrowLeft") || (dir === "col" && e.key === "ArrowUp")) save(clamp(size - step));
    else if ((dir === "row" && e.key === "ArrowRight") || (dir === "col" && e.key === "ArrowDown")) save(clamp(size + step));
    else return;
    e.preventDefault();
  };
  return (
    <div class={`split split-${dir}`} ref={box}>
      <div class="split-a" style={dir === "row" ? { width: `${size}px` } : { height: `${size}px` }}>
        {children[0]}
      </div>
      <div
        class="split-handle"
        role="separator"
        aria-orientation={dir === "row" ? "vertical" : "horizontal"}
        aria-label="Redimensionner"
        tabIndex={0}
        onPointerDown={onDown}
        onKeyDown={onKey}
      />
      <div class="split-b">{children[1]}</div>
    </div>
  );
}
