// ==================== MODELOS DE DADOS ====================

// ======== USUARIO MODEL ========
export interface Usuario {
  id?: number;
  email: string;
  senha: string;
  nome: string;
  perfil: 'admin' | 'vendedor' | 'gerente';
  ativo: boolean;
  criadoEm?: Date;
  atualizadoEm?: Date;
}

export interface UsuarioLogado {
  id: number;
  email: string;
  nome: string;
  perfil: string;
}

// ======== PRODUTO MODEL ========
export interface Produto {
  id?: number;
  codigo: string;
  nome: string;
  descricao?: string;
  precoCusto: number;
  precoVenda: number;
  quantidadeEstoque: number;
  quantidadeMinima: number;
  categoria?: string;
  sku?: string;
  ativo: boolean;
  criadoEm?: Date;
  // snake_case aliases for DB results
  preco_custo?: number;
  preco_venda?: number;
  quantidade_estoque?: number;
  quantidade_minima?: number;
}

export interface ProdutoComEstoque extends Produto {
  estoqueBaixo: boolean;
  margemLucro: number;
}

// ======== CLIENTE MODEL ========
export interface Cliente {
  id?: number;
  nome: string;
  email?: string;
  telefone?: string;
  cpfCnpj?: string;
  cpf_cnpj?: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  limiteCredito: number;
  limite_credito?: number;
  ativo: boolean;
  criadoEm?: Date;
}

// ======== VENDA MODEL ========
export interface Venda {
  id?: number;
  numeroVenda: number;
  numero_venda?: number;
  usuarioId: number;
  usuario_id?: number;
  clienteId?: number;
  cliente_id?: number;
  dataVenda: Date;
  data_venda?: string;
  subtotal: number;
  desconto: number;
  total: number;
  observacoes?: string;
  tipoPagamento: 'dinheiro' | 'credito' | 'debito' | 'pix';
  tipo_pagamento?: string;
  status: 'concluida' | 'pendente' | 'cancelada';
  itens?: ItemVenda[];
  cliente?: Cliente;
  usuario?: Usuario;
  usuario_nome?: string;
  cliente_nome?: string;
}

export interface ItemVenda {
  id?: number;
  vendaId: number;
  venda_id?: number;
  produtoId: number;
  produto_id?: number;
  quantidade: number;
  precoUnitario: number;
  preco_unitario?: number;
  descontoItem: number;
  desconto_item?: number;
  totalItem: number;
  total_item?: number;
  produto?: Produto;
  nome?: string;
  codigo?: string;
}

export interface CarrinhoItem {
  produtoId: number;
  produto: Produto;
  quantidade: number;
  desconto: number;
  subtotal: number;
}

export interface Carrinho {
  itens: CarrinhoItem[];
  subtotal: number;
  descontoTotal: number;
  total: number;
  cliente?: Cliente;
}

// ======== RECEBIMENTO MODEL ========
export interface Recebimento {
  id?: number;
  vendaId?: number;
  venda_id?: number;
  clienteId: number;
  cliente_id?: number;
  valor: number;
  dataRecebimento: Date;
  data_recebimento?: string;
  formaPagamento: 'dinheiro' | 'credito' | 'debito' | 'pix';
  forma_pagamento?: string;
  numeroParcela: number;
  numero_parcela?: number;
  totalParcelas: number;
  total_parcelas?: number;
  dataVencimento?: Date;
  data_vencimento?: string;
  status: 'recebido' | 'pendente' | 'vencido';
  observacoes?: string;
  usuarioId: number;
  usuario_id?: number;
  criadoEm?: Date;
  cliente?: Cliente;
  venda?: Venda;
  cliente_nome?: string;
}

// ======== RELATÓRIO MODELS ========
export interface RelatorioEstoque {
  totalProdutos: number;
  produtosAtivos: number;
  produtosBaixoEstoque: Produto[];
  totalEstoque: number;
  valorEstoque: number;
  dataPesquisa: Date;
}

export interface RelatorioVendas {
  dataInicio: Date;
  dataFim: Date;
  totalVendas: number;
  quantidadeTransacoes: number;
  ticketMedio: number;
  formasPagamento: {
    forma: string;
    quantidade: number;
    valor: number;
  }[];
  vendas: Venda[];
}

// ======== DASHBOARD ========
export interface DashboardResume {
  totalVendidoHoje: number;
  totalVendidoMes: number;
  quantidadeTransacoesHoje: number;
  produtosBaixoEstoque: Produto[];
  ultimasVendas: Venda[];
  recebimentosPendentes: Recebimento[];
}

export interface CardResumo {
  titulo: string;
  valor: string | number;
  icone: string;
  cor: string;
  rodape?: string;
}

// ======== RESPOSTAS ========
export interface ApiResponse<T> {
  sucesso: boolean;
  mensagem?: string;
  dados?: T;
  erro?: string;
}
