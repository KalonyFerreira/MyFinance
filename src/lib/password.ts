const COMUNS = ["12345678", "123456789", "1234567890", "password", "senha123", "senha1234", "qwerty123", "11111111", "abc12345", "mudar123", "brasil123"];

/** O que falta para a senha ser aceita (lista vazia = ok) */
export function passwordIssues(pw: string): string[] {
  const out: string[] = [];
  if (pw.length < 8) out.push("pelo menos 8 caracteres");
  if (!/[A-Za-z]/.test(pw)) out.push("uma letra");
  if (!/\d/.test(pw)) out.push("um número");
  if (COMUNS.includes(pw.toLowerCase())) out.push("não ser uma senha muito comum");
  return out;
}
/** 0 a 3, para o medidor de força */
export function passwordScore(pw: string) {
  if (passwordIssues(pw).length) return pw ? 1 : 0;
  return pw.length >= 12 && /[^A-Za-z0-9]/.test(pw) ? 3 : pw.length >= 10 ? 2 : 1;
}
