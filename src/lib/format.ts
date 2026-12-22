export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const dateLabel = (iso: string) => {
  const day = (d: Date) => d.toLocaleDateString("sv-SE");
  if (iso === day(new Date())) return "Hoje";
  if (iso === day(new Date(Date.now() - 864e5))) return "Ontem";
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
};

export const daysUntil = (iso: string) => Math.round((new Date(`${iso}T00:00:00`).getTime() - new Date(`${new Date().toLocaleDateString("sv-SE")}T00:00:00`).getTime()) / 864e5);
