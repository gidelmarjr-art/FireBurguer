import { contato, extras, horarios, ingrediente, type IngredienteId } from './dados';
import { precoDe, reais } from './pilha';

export const linkWhatsApp = (mensagem: string) =>
  `https://wa.me/${contato.whatsapp}?text=${encodeURIComponent(mensagem)}`;

export const linkMapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  ['FireBurguer', ...contato.endereco].join(', '),
)}`;
export const linkInstagram = `https://instagram.com/${contato.instagram}`;
export const linkTelefone = `tel:${contato.telefone.replace(/\D/g, '')}`;

export type Quantidades = Readonly<Record<string, number>>;

export function resumoPedido(recheio: readonly IngredienteId[], qtd: Quantidades) {
  const juntos = extras.filter((x) => qtd[x.id]);
  const total = (recheio.length ? precoDe(recheio) : 0) + juntos.reduce((t, x) => t + x.preco * (qtd[x.id] ?? 0), 0);
  const linhas = ['Oi, FireBurguer! Quero pedir:'];
  if (recheio.length) {
    linhas.push(`1 burger (de baixo para cima): ${recheio.map((id) => ingrediente(id).nome.toLowerCase()).join(', ')}`);
  }
  juntos.forEach((x) => linhas.push(`${qtd[x.id]} ${x.nome.toLowerCase()}`));
  linhas.push(`Total: ${reais(total)}`);
  return { total, link: total ? linkWhatsApp(linhas.join('\n')) : undefined };
}

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'] as const;
export const hora = (h: number) =>
  `${Math.floor(h) % 24}h${h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : ''}`;

export const semana = [2, 3, 4, 5, 6, 0, 1].map((dia) => {
  const f = horarios[dia];
  return { dia, nome: DIAS[dia] ?? '', texto: f ? `${hora(f[0])} às ${hora(f[1])}` : 'Fechado' };
});
export const noitesAbertas = Object.values(horarios).filter(Boolean).length;

/** Situação da casa agora, no horário de Brasília. */
export function situacao(agora = new Date()): { aberto: boolean; texto: string; dia: number } {
  const sp = new Date(agora.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const dia = sp.getDay();
  const h = sp.getHours() + sp.getMinutes() / 60;
  const hoje = horarios[dia];
  if (hoje && h >= hoje[0] && h < hoje[1]) return { aberto: true, texto: `Aberto agora, até ${hora(hoje[1])}`, dia };
  if (hoje && h < hoje[0]) return { aberto: false, texto: `Fechado agora, abre hoje às ${hora(hoje[0])}`, dia };
  for (let d = 1; d <= 7; d++) {
    const prox = (dia + d) % 7;
    const f = horarios[prox];
    if (f) return { aberto: false, texto: `Fechado agora, abre ${d === 1 ? 'amanhã' : DIAS[prox]?.toLowerCase()} às ${hora(f[0])}`, dia };
  }
  return { aberto: false, texto: 'Fechado', dia };
}
