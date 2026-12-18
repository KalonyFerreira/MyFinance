import { useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { FIELD } from "./styles";

export function PasswordField({ icon, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className"> & { icon?: ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]">{icon}</span>}
      <input {...props} type={show ? "text" : "password"} className={`${FIELD} pr-10 ${icon ? "pl-10" : ""}`} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Ocultar senha" : "Mostrar senha"} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--muted)] hover:bg-white/10 hover:text-white">
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}
