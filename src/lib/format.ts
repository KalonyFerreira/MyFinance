export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const dateLabel = (iso: string) => {
  const day = (d: Date) => d.toLocaleDateString("sv-SE");
  if (iso === day(new Date())) return "Hoje";
  if (iso === day(new Date(Date.now() - 864e5))) return "Ontem";
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
};
