/* Tudo o que muda no dia a dia da FireBurguer fica neste arquivo:
   contatos, horários, preços, ingredientes, burgers, acompanhamentos, avaliações e dúvidas. */

export const contato = {
  // Só números, com DDI e DDD. Ex.: '5511999998888'.
  // Vazio: o WhatsApp abre com a mensagem pronta e a pessoa escolhe o contato.
  whatsapp: '',
  telefone: '(00) 00000-0000',
  instagram: 'fireburguer',
  endereco: ['Rua da Brasa, 100', 'Centro, sua cidade'],
} as const;

/** 0 = domingo. Horas em decimal (23.5 = 23h30). null = fechado. */
export type Faixa = readonly [abre: number, fecha: number] | null;
export const horarios: Record<number, Faixa> = {
  0: [18, 23], 1: null, 2: [18, 23], 3: [18, 23], 4: [18, 23], 5: [18, 24], 6: [18, 24],
};

export type Grupo = 'proteina' | 'quente' | 'fresco' | 'fogo';
/** `limite`: quantas porções do grupo cabem em um burger. */
export const grupos: readonly { id: Grupo; nome: string; limite: number }[] = [
  { id: 'proteina', nome: 'Proteína', limite: 3 },
  { id: 'quente', nome: 'Da chapa', limite: 4 },
  { id: 'fresco', nome: 'Fresco', limite: 5 },
  { id: 'fogo', nome: 'Com fogo', limite: 3 },
];
/** Porções do mesmo ingrediente, quando ele não define o próprio `max`. */
export const maximoPadrao = 2;

/** Medidas da camada, em frações da largura do pão. */
export interface Medida {
  largura: number;
  /** altura / largura da foto */
  razao: number;
  /** quanto a camada levanta as de cima */
  espessura: number;
  /** quanto ela escorre sobre a de baixo */
  sobra: number;
}
export interface Ingrediente extends Medida {
  nome: string;
  grupo: Grupo;
  preco: number;
  fogo?: number;
  /** porções deste ingrediente em um burger */
  max?: number;
}

export interface Pao {
  nome: string;
  /** já inclui a montagem */
  preco: number;
  base: Medida;
  topo: Medida;
}
/* As fotos de cada pão são pao-<id>-base.webp, pao-<id>-topo.webp e icone-pao-<id>.webp. */
export const paes = {
  brioche: { nome: 'Brioche', preco: 14, base: { largura: 1, razao: 0.4454, espessura: 0.155, sobra: 0 }, topo: { largura: 1.05, razao: 0.4781, espessura: 0.42, sobra: 0.05 } },
  australiano: { nome: 'Australiano', preco: 16, base: { largura: 1, razao: 0.5, espessura: 0.155, sobra: 0 }, topo: { largura: 1.05, razao: 0.57, espessura: 0.5, sobra: 0.05 } },
  carvao: { nome: 'Pão preto', preco: 16, base: { largura: 1, razao: 0.5, espessura: 0.155, sobra: 0 }, topo: { largura: 1.05, razao: 0.57, espessura: 0.5, sobra: 0.05 } },
  batatinha: { nome: 'Pão de batata', preco: 15, base: { largura: 1, razao: 0.47, espessura: 0.155, sobra: 0 }, topo: { largura: 1.05, razao: 0.55, espessura: 0.48, sobra: 0.05 } },
  parmesao: { nome: 'Crosta de parmesão', preco: 18, base: { largura: 1, razao: 0.47, espessura: 0.155, sobra: 0 }, topo: { largura: 1.05, razao: 0.55, espessura: 0.48, sobra: 0.05 } },
} as const satisfies Record<string, Pao>;
export type PaoId = keyof typeof paes;
export const paoIds = Object.keys(paes) as PaoId[];

export const ingredientes = {
  carne: { nome: 'Carne na brasa', grupo: 'proteina', preco: 12, max: 3, largura: 1.02, razao: 0.521, espessura: 0.2, sobra: 0.01 },
  frango: { nome: 'Frango crocante', grupo: 'proteina', preco: 11, max: 3, largura: 1.06, razao: 0.5124, espessura: 0.2, sobra: 0.02 },
  'grao-de-bico': { nome: 'Grão-de-bico', grupo: 'proteina', preco: 11, max: 3, largura: 1.02, razao: 0.4876, espessura: 0.19, sobra: 0.01 },
  cheddar: { nome: 'Cheddar', grupo: 'quente', preco: 4, max: 3, largura: 1.07, razao: 0.4976, espessura: 0.03, sobra: 0.175 },
  bacon: { nome: 'Bacon', grupo: 'quente', preco: 6, largura: 1.08, razao: 0.4773, espessura: 0.055, sobra: 0.075 },
  ovo: { nome: 'Ovo', grupo: 'quente', preco: 3, largura: 1.08, razao: 0.4493, espessura: 0.045, sobra: 0.075 },
  'cebola-caramelizada': { nome: 'Cebola caramelizada', grupo: 'quente', preco: 4, largura: 1.03, razao: 0.4467, espessura: 0.08, sobra: 0.035 },
  alface: { nome: 'Alface', grupo: 'fresco', preco: 2, largura: 1.17, razao: 0.5059, espessura: 0.06, sobra: 0.115 },
  tomate: { nome: 'Tomate', grupo: 'fresco', preco: 2, largura: 1.01, razao: 0.4469, espessura: 0.065, sobra: 0.035 },
  cebola: { nome: 'Cebola roxa', grupo: 'fresco', preco: 2, largura: 1, razao: 0.3501, espessura: 0.05, sobra: 0.01 },
  picles: { nome: 'Picles', grupo: 'fresco', preco: 3, largura: 0.98, razao: 0.3234, espessura: 0.05, sobra: 0 },
  jalapeno: { nome: 'Jalapeño', grupo: 'fogo', preco: 3, fogo: 2, largura: 0.96, razao: 0.2887, espessura: 0.05, sobra: -0.01 },
  molho: { nome: 'Molho defumado', grupo: 'fogo', preco: 2, fogo: 1, largura: 1.01, razao: 0.4145, espessura: 0.035, sobra: 0.085 },
} as const satisfies Record<string, Ingrediente>;

export type IngredienteId = keyof typeof ingredientes;
export const ingredienteIds = Object.keys(ingredientes) as IngredienteId[];
export const ingrediente = (id: IngredienteId): Ingrediente => ingredientes[id];

export const niveisFogo = ['Sem ardência', 'Morno', 'Esquenta', 'Arde', 'Queima', 'Incêndio'] as const;

export interface Burger {
  id: string;
  nome: string;
  frase: string;
  /** de baixo para cima, sempre no brioche; o preço é a soma do pão com os ingredientes */
  recheio: readonly IngredienteId[];
  /** cor da seção de favoritos quando ele está no centro */
  fundo: string;
  /** texto claro ou escuro sobre essa cor */
  texto: 'claro' | 'escuro';
}
export const burgers: readonly Burger[] = [
  { id: 'faisca', nome: 'Faísca', frase: 'O clássico da casa, com carne, cheddar e salada.', recheio: ['carne', 'cheddar', 'tomate', 'alface'], fundo: '#F0AE2B', texto: 'escuro' },
  { id: 'brasa', nome: 'Brasa', frase: 'Bacon e cebola que passou quarenta minutos na chapa.', recheio: ['carne', 'cheddar', 'bacon', 'cebola-caramelizada'], fundo: '#A81F0A', texto: 'claro' },
  { id: 'fogareu', nome: 'Fogaréu', frase: 'Duas carnes, dois queijos e picles para cortar.', recheio: ['carne', 'cheddar', 'carne', 'cheddar', 'picles', 'molho'], fundo: '#FF6B14', texto: 'escuro' },
  { id: 'estalo', nome: 'Estalo', frase: 'Frango empanado, picles e alface. Dá para ouvir.', recheio: ['frango', 'molho', 'picles', 'alface'], fundo: '#1F6B5C', texto: 'claro' },
  { id: 'incendio', nome: 'Incêndio', frase: 'Jalapeño em dobro. Peça uma bebida junto.', recheio: ['carne', 'cheddar', 'jalapeno', 'jalapeno', 'cebola', 'molho'], fundo: '#D4300F', texto: 'claro' },
  { id: 'broto', nome: 'Broto', frase: 'Grão-de-bico na chapa, sem carne e sem pressa.', recheio: ['grao-de-bico', 'tomate', 'cebola', 'alface'], fundo: '#8DB255', texto: 'escuro' },
];

export interface Extra { id: string; nome: string; frase: string; preco: number; w: number; h: number }
export const extras: readonly Extra[] = [
  { id: 'batata', nome: 'Batata frita', frase: 'Cone de 200 g, frita duas vezes.', preco: 16, w: 288, h: 437 },
  { id: 'onion-rings', nome: 'Onion rings', frase: 'Cinco anéis altos com molho defumado.', preco: 19, w: 257, h: 379 },
  { id: 'refrigerante', nome: 'Refrigerante', frase: 'Copo de 400 ml com bastante gelo.', preco: 8, w: 239, h: 446 },
  { id: 'milkshake', nome: 'Milk-shake', frase: 'Chocolate batido com sorvete, 350 ml.', preco: 21, w: 214, h: 493 },
];

/** Recheio do burger da abertura, de baixo para cima. */
export const recheioAbertura: readonly IngredienteId[] = ['carne', 'cheddar', 'bacon', 'tomate', 'alface'];

export const faixa = ['Carne moída no dia', 'Pão brioche', 'Fogo alto', 'Montado na hora', 'Salão, retirada e entrega'] as const;

export interface Avaliacao {
  nome: string;
  contexto: string;
  texto: string;
  icone: IngredienteId;
  /** de 1 a 5. Só preencha com a nota que o cliente realmente deu. */
  nota?: 1 | 2 | 3 | 4 | 5;
}
/* Espaços reservados: troque por avaliações reais, com autorização de quem escreveu. */
export const avaliacoes: readonly Avaliacao[] = [
  { nome: 'Nome do cliente', contexto: 'No salão', icone: 'carne', texto: 'Aqui entra quem jantou na casa: o que pediu e o que achou do ponto da carne.' },
  { nome: 'Nome do cliente', contexto: 'Entrega', icone: 'cheddar', texto: 'Aqui entra quem pediu em casa, contando se o burger chegou quente e inteiro.' },
  { nome: 'Nome do cliente', contexto: 'Monte o seu', icone: 'jalapeno', texto: 'Aqui entra quem montou o próprio burger e quer contar a combinação que deu certo.' },
  { nome: 'Nome do cliente', contexto: 'Broto', icone: 'grao-de-bico', texto: 'Aqui entra a opinião de quem não come carne e provou o burger de grão-de-bico.' },
  { nome: 'Nome do cliente', contexto: 'Família', icone: 'tomate', texto: 'Aqui entra uma família falando do atendimento e de como foi vir com crianças.' },
  { nome: 'Nome do cliente', contexto: 'Fogaréu', icone: 'bacon', texto: 'Aqui entra quem encarou as duas carnes e conseguiu, ou não, terminar.' },
  { nome: 'Nome do cliente', contexto: 'Retirada', icone: 'picles', texto: 'Aqui entra quem passou para buscar, falando do tempo de espera no balcão.' },
  { nome: 'Nome do cliente', contexto: 'Incêndio', icone: 'molho', texto: 'Aqui entra quem gosta de pimenta e pode dizer se arde de verdade.' },
  { nome: 'Nome do cliente', contexto: 'Cliente da casa', icone: 'ovo', texto: 'Aqui entra quem volta toda semana, contando o que faz voltar.' },
];

export const duvidas: readonly { p: string; r: string }[] = [
  { p: 'Como faço o pedido?', r: 'Peça um favorito direto pelo botão dele ou monte o seu: escolha o pão, os ingredientes, some os acompanhamentos e toque em “Pedir no WhatsApp”. A mensagem já vai escrita com tudo o que você escolheu.' },
  { p: 'Vocês entregam?', r: 'Sim, no horário de funcionamento. A taxa depende do bairro e é confirmada na conversa, antes de o pedido ir para a chapa.' },
  { p: 'Quanto tempo demora?', r: 'Na casa, de 15 a 20 minutos. Para entrega, some o trajeto até você.' },
  { p: 'Quais são as formas de pagamento?', r: 'Pix, cartão e dinheiro, no salão ou na entrega. Avise na mensagem se precisar de troco.' },
  { p: 'Tem opção sem carne?', r: 'Tem o Broto, com burger de grão-de-bico. Ele passa pela mesma chapa da carne, então avise se isso for um problema para você.' },
  { p: 'E se eu tiver alergia?', r: 'O pão leva glúten, leite, ovo e gergelim. Conte sua alergia na mensagem do pedido para a cozinha dizer o que é seguro.' },
  { p: 'Dá para reservar mesa?', r: 'Grupos a partir de seis pessoas podem reservar pelo WhatsApp. Para menos gente, é só chegar.' },
];
