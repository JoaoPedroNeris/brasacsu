import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { X } from "lucide-react";
import type { Member, TaskStatus } from "../lib/types";
import { STATUS, cx, initials } from "../lib/utils";

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" | "danger"; size?: "sm" | "md" }) {
  const v = {
    primary: "bg-green-700 text-white hover:bg-green-800 shadow-sm",
    ghost: "text-slate-600 hover:bg-slate-100",
    outline: "border border-slate-300 text-slate-700 bg-white hover:bg-slate-50",
    danger: "bg-red-600 text-white hover:bg-red-700",
  }[variant];
  const s = size === "sm" ? "px-2.5 py-1.5 text-sm" : "px-4 py-2";
  return (
    <button
      {...props}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-xl font-medium transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
        v,
        s,
        className,
      )}
    />
  );
}

export function Avatar({ member, size = 32 }: { member?: Member | null; size?: number }) {
  if (!member) return <div className="rounded-full bg-slate-200" style={{ width: size, height: size }} />;
  return (
    <div
      title={member.name}
      className="flex shrink-0 select-none items-center justify-center rounded-full font-semibold text-white ring-2 ring-white"
      style={{ width: size, height: size, background: member.color, fontSize: size * 0.38 }}
    >
      {initials(member.name)}
    </div>
  );
}

export function StatusPill({
  status,
  onChange,
  size = "md",
}: {
  status: TaskStatus;
  onChange?: (s: TaskStatus) => void;
  size?: "sm" | "md";
}) {
  const s = STATUS[status];
  const cls = cx(
    "inline-flex items-center gap-1.5 rounded-full ring-1 font-medium whitespace-nowrap",
    s.pill,
    size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm",
  );
  if (!onChange) {
    return (
      <span className={cls}>
        <span className={cx("h-2 w-2 rounded-full", s.dot)} />
        {s.label}
      </span>
    );
  }
  return (
    <label className={cx(cls, "relative cursor-pointer hover:brightness-95")} onClick={(e) => e.stopPropagation()}>
      <span className={cx("h-2 w-2 rounded-full", s.dot)} />
      {s.label} ▾
      <select
        aria-label="Mudar status"
        className="absolute inset-0 cursor-pointer opacity-0"
        value={status}
        onChange={(e) => onChange(e.target.value as TaskStatus)}
      >
        {(Object.keys(STATUS) as TaskStatus[]).map((k) => (
          <option key={k} value={k}>
            {STATUS[k].label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx(
          "max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl",
          wide ? "sm:max-w-3xl" : "sm:max-w-lg",
        )}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100" aria-label="Fechar">
            <X size={20} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-600">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-800 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-2xl border border-slate-200 bg-white shadow-sm", className)}>{children}</div>;
}

export function ProgressBar({ value, color = "#15803d" }: { value: number; color?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full transition-all" style={{ width: `${v}%`, background: color }} />
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">{children}</div>;
}

export function MemberSelect({
  members,
  value,
  onChange,
  allowAll,
  className,
}: {
  members: Member[];
  value: string;
  onChange: (v: string) => void;
  allowAll?: string;
  className?: string;
}) {
  return (
    <select className={cx(inputCls.replace("w-full ", ""), className ?? "w-full")} value={value} onChange={(e) => onChange(e.target.value)}>
      {allowAll !== undefined && <option value="">{allowAll}</option>}
      {members.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      ))}
    </select>
  );
}
