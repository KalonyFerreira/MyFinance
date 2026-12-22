import logoMark from "../assets/logo-mark.png";

export function Logo({ size = 36, text = true }: { size?: number; text?: boolean }) {
  return (
    <>
      <img src={logoMark} alt={text ? "" : "MyFinance"} width={size} height={size} style={{ width: size, height: size }} className="shrink-0 object-contain" />
      {text && <span className="text-lg font-semibold tracking-tight">My<span className="text-[var(--accent)]">Finance</span></span>}
    </>
  );
}
