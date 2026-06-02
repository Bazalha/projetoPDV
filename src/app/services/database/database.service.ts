// ==================== DATABASE SERVICE ====================
// Web-compatible version using in-memory storage for browser development
// In production on device, this would use @capacitor-community/sqlite

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private dbReady = new BehaviorSubject<boolean>(false);
  public dbReady$ = this.dbReady.asObservable();

  // In-memory tables for browser dev
  private usuarios: any[] = [];
  private produtos: any[] = [];
  private clientes: any[] = [];
  private vendas: any[] = [];
  private itensVenda: any[] = [];
  private recebimentos: any[] = [];
  private controleEstoque: any[] = [];

  private nextId: { [key: string]: number } = {
    usuarios: 1,
    produtos: 1,
    clientes: 1,
    vendas: 1,
    itensVenda: 1,
    recebimentos: 1,
    controleEstoque: 1
  };

  constructor() {}

  /**
   * Inicializa o banco de dados
   */
  async iniciarBancoDados(): Promise<void> {
    try {
      // Load from localStorage if available
      this.carregarDoStorage();

      // Create default admin user if none exists
      if (this.usuarios.length === 0) {
        await this.criarUsuario('admin@pdv.com', '123456', 'Administrador');
        console.log('👤 Usuário padrão criado: admin@pdv.com / 123456');
      }

      // Create sample products if none exist
      if (this.produtos.length === 0) {
        await this.criarProduto('001', 'Coca-Cola 350ml', 4.50, 2.50, 'Bebidas', 50, 10);
        await this.criarProduto('002', 'Pão Francês (kg)', 12.90, 8.00, 'Padaria', 30, 5);
        await this.criarProduto('003', 'Arroz 5kg', 24.90, 18.00, 'Mercearia', 20, 3);
        await this.criarProduto('004', 'Feijão 1kg', 8.90, 5.50, 'Mercearia', 25, 5);
        await this.criarProduto('005', 'Leite Integral 1L', 5.49, 3.80, 'Laticínios', 40, 10);
        await this.criarProduto('006', 'Café 500g', 15.90, 10.00, 'Mercearia', 15, 3);
        await this.criarProduto('007', 'Açúcar 1kg', 4.29, 2.80, 'Mercearia', 35, 5);
        await this.criarProduto('008', 'Óleo de Soja 900ml', 7.90, 5.00, 'Mercearia', 18, 5);
        await this.criarProduto('009', 'Sabonete', 2.50, 1.20, 'Higiene', 60, 10);
        await this.criarProduto('010', 'Detergente 500ml', 2.99, 1.50, 'Limpeza', 45, 8);
        console.log('📦 Produtos de exemplo criados');
      }

      // Create sample clients if none exist
      if (this.clientes.length === 0) {
        await this.criarCliente('João Silva', 'joao@email.com', '(11) 99999-1111', '123.456.789-00');
        await this.criarCliente('Maria Santos', 'maria@email.com', '(11) 99999-2222', '987.654.321-00');
        await this.criarCliente('Carlos Oliveira', 'carlos@email.com', '(11) 99999-3333', '111.222.333-44');
        console.log('👥 Clientes de exemplo criados');
      }

      this.dbReady.next(true);
      console.log('✅ Banco de dados inicializado com sucesso');
    } catch (error) {
      console.error('❌ Erro ao inicializar banco de dados:', error);
      throw error;
    }
  }

  private carregarDoStorage(): void {
    try {
      const data = localStorage.getItem('pdv_db');
      if (data) {
        const parsed = JSON.parse(data);
        this.usuarios = parsed.usuarios || [];
        this.produtos = parsed.produtos || [];
        this.clientes = parsed.clientes || [];
        this.vendas = parsed.vendas || [];
        this.itensVenda = parsed.itensVenda || [];
        this.recebimentos = parsed.recebimentos || [];
        this.controleEstoque = parsed.controleEstoque || [];
        this.nextId = parsed.nextId || this.nextId;
      }
    } catch (e) {
      console.warn('Nenhum dado salvo encontrado');
    }
  }

  private salvarNoStorage(): void {
    try {
      const data = {
        usuarios: this.usuarios,
        produtos: this.produtos,
        clientes: this.clientes,
        vendas: this.vendas,
        itensVenda: this.itensVenda,
        recebimentos: this.recebimentos,
        controleEstoque: this.controleEstoque,
        nextId: this.nextId
      };
      localStorage.setItem('pdv_db', JSON.stringify(data));
    } catch (e) {
      console.warn('Erro ao salvar no storage:', e);
    }
  }

  // ======================== USUARIOS ========================

  async criarUsuario(email: string, senha: string, nome: string, perfil: string = 'admin'): Promise<any> {
    const usuario = {
      id: this.nextId['usuarios']++,
      email,
      senha,
      nome,
      perfil,
      ativo: 1,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString()
    };
    this.usuarios.push(usuario);
    this.salvarNoStorage();
    return { changes: { lastID: usuario.id, changes: 1 } };
  }

  async buscarUsuarioPorEmail(email: string): Promise<any> {
    return this.usuarios.find(u => u.email === email) || null;
  }

  async verificarLogin(email: string, senha: string): Promise<any> {
    return this.usuarios.find(u => u.email === email && u.senha === senha && u.ativo === 1) || null;
  }

  async listarUsuarios(): Promise<any[]> {
    return this.usuarios.filter(u => true).sort((a, b) => a.nome.localeCompare(b.nome));
  }

  async atualizarUsuario(id: number, nome: string, perfil: string, ativo: number): Promise<any> {
    const idx = this.usuarios.findIndex(u => u.id === id);
    if (idx >= 0) {
      this.usuarios[idx] = { ...this.usuarios[idx], nome, perfil, ativo, atualizado_em: new Date().toISOString() };
      this.salvarNoStorage();
    }
    return { changes: { changes: idx >= 0 ? 1 : 0 } };
  }

  async deletarUsuario(id: number): Promise<any> {
    this.usuarios = this.usuarios.filter(u => u.id !== id);
    this.salvarNoStorage();
    return { changes: { changes: 1 } };
  }

  // ======================== PRODUTOS ========================

  async criarProduto(codigo: string, nome: string, precoVenda: number, precoCusto: number, categoria?: string, quantidadeEstoque: number = 0, quantidadeMinima: number = 0): Promise<any> {
    const produto = {
      id: this.nextId['produtos']++,
      codigo,
      nome,
      descricao: '',
      preco_custo: precoCusto,
      preco_venda: precoVenda,
      quantidade_estoque: quantidadeEstoque,
      quantidade_minima: quantidadeMinima,
      categoria: categoria || null,
      sku: null,
      ativo: 1,
      criado_em: new Date().toISOString()
    };
    this.produtos.push(produto);
    this.salvarNoStorage();
    return { changes: { lastID: produto.id, changes: 1 } };
  }

  async listarProdutos(ativo: number = 1): Promise<any[]> {
    return this.produtos.filter(p => p.ativo === ativo).sort((a, b) => a.nome.localeCompare(b.nome));
  }

  async buscarProdutoById(id: number): Promise<any> {
    return this.produtos.find(p => p.id === id) || null;
  }

  async buscarProdutoPorCodigo(codigo: string): Promise<any> {
    return this.produtos.find(p => p.codigo === codigo) || null;
  }

  async atualizarProduto(id: number, nome: string, precoVenda: number, precoCusto: number, quantidadeMinima: number, categoria?: string): Promise<any> {
    const idx = this.produtos.findIndex(p => p.id === id);
    if (idx >= 0) {
      this.produtos[idx] = {
        ...this.produtos[idx],
        nome,
        preco_venda: precoVenda,
        preco_custo: precoCusto,
        quantidade_minima: quantidadeMinima,
        categoria: categoria || null
      };
      this.salvarNoStorage();
    }
    return { changes: { changes: idx >= 0 ? 1 : 0 } };
  }

  async atualizarEstoqueProduto(id: number, novaQuantidade: number): Promise<any> {
    const idx = this.produtos.findIndex(p => p.id === id);
    if (idx >= 0) {
      this.produtos[idx].quantidade_estoque = novaQuantidade;
      this.salvarNoStorage();
    }
    return { changes: { changes: idx >= 0 ? 1 : 0 } };
  }

  async deletarProduto(id: number): Promise<any> {
    this.produtos = this.produtos.filter(p => p.id !== id);
    this.salvarNoStorage();
    return { changes: { changes: 1 } };
  }

  async buscarProdutosBaixoEstoque(): Promise<any[]> {
    return this.produtos.filter(p => p.quantidade_estoque <= p.quantidade_minima && p.ativo === 1).sort((a, b) => a.nome.localeCompare(b.nome));
  }

  // ======================== CLIENTES ========================

  async criarCliente(nome: string, email?: string, telefone?: string, cpfCnpj?: string): Promise<any> {
    const cliente = {
      id: this.nextId['clientes']++,
      nome,
      email: email || null,
      telefone: telefone || null,
      cpf_cnpj: cpfCnpj || null,
      endereco: null,
      cidade: null,
      estado: null,
      cep: null,
      limite_credito: 0,
      ativo: 1,
      criado_em: new Date().toISOString()
    };
    this.clientes.push(cliente);
    this.salvarNoStorage();
    return { changes: { lastID: cliente.id, changes: 1 } };
  }

  async listarClientes(ativo: number = 1): Promise<any[]> {
    return this.clientes.filter(c => c.ativo === ativo).sort((a, b) => a.nome.localeCompare(b.nome));
  }

  async buscarClienteById(id: number): Promise<any> {
    return this.clientes.find(c => c.id === id) || null;
  }

  async atualizarCliente(id: number, nome: string, email?: string, telefone?: string, endereco?: string, cidade?: string): Promise<any> {
    const idx = this.clientes.findIndex(c => c.id === id);
    if (idx >= 0) {
      this.clientes[idx] = {
        ...this.clientes[idx],
        nome,
        email: email || null,
        telefone: telefone || null,
        endereco: endereco || null,
        cidade: cidade || null
      };
      this.salvarNoStorage();
    }
    return { changes: { changes: idx >= 0 ? 1 : 0 } };
  }

  async deletarCliente(id: number): Promise<any> {
    this.clientes = this.clientes.filter(c => c.id !== id);
    this.salvarNoStorage();
    return { changes: { changes: 1 } };
  }

  // ======================== VENDAS ========================

  async criarVenda(usuarioId: number, clienteId: number | null, subtotal: number, desconto: number, total: number, tipoPagamento: string, observacoes?: string): Promise<any> {
    const numeroVenda = await this.gerarNumeroVenda();
    const venda = {
      id: this.nextId['vendas']++,
      numero_venda: numeroVenda,
      usuario_id: usuarioId,
      cliente_id: clienteId,
      data_venda: new Date().toISOString(),
      subtotal,
      desconto,
      total,
      observacoes: observacoes || null,
      tipo_pagamento: tipoPagamento,
      status: 'concluida'
    };
    this.vendas.push(venda);
    this.salvarNoStorage();
    return { changes: { lastID: venda.id, changes: 1 } };
  }

  async gerarNumeroVenda(): Promise<number> {
    if (this.vendas.length === 0) return 1;
    const maxNumero = Math.max(...this.vendas.map(v => v.numero_venda || 0));
    return maxNumero + 1;
  }

  async listarVendas(dataInicio?: Date, dataFim?: Date): Promise<any[]> {
    let result = this.vendas.map(v => {
      const usuario = this.usuarios.find(u => u.id === v.usuario_id);
      const cliente = this.clientes.find(c => c.id === v.cliente_id);
      return {
        ...v,
        usuario_nome: usuario?.nome || 'N/A',
        cliente_nome: cliente?.nome || 'Consumidor Final'
      };
    });

    if (dataInicio && dataFim) {
      const inicio = dataInicio.toISOString().split('T')[0];
      const fim = dataFim.toISOString().split('T')[0];
      result = result.filter(v => {
        const dataV = v.data_venda.split('T')[0];
        return dataV >= inicio && dataV <= fim;
      });
    }

    return result.sort((a, b) => new Date(b.data_venda).getTime() - new Date(a.data_venda).getTime());
  }

  async buscarVendaById(id: number): Promise<any> {
    return this.vendas.find(v => v.id === id) || null;
  }

  async adicionarItemVenda(vendaId: number, produtoId: number, quantidade: number, precoUnitario: number, desconto: number = 0): Promise<any> {
    const totalItem = (quantidade * precoUnitario) - desconto;
    const item = {
      id: this.nextId['itensVenda']++,
      venda_id: vendaId,
      produto_id: produtoId,
      quantidade,
      preco_unitario: precoUnitario,
      desconto_item: desconto,
      total_item: totalItem
    };
    this.itensVenda.push(item);
    this.salvarNoStorage();
    return { changes: { lastID: item.id, changes: 1 } };
  }

  async listarItensVenda(vendaId: number): Promise<any[]> {
    return this.itensVenda
      .filter(iv => iv.venda_id === vendaId)
      .map(iv => {
        const produto = this.produtos.find(p => p.id === iv.produto_id);
        return {
          ...iv,
          nome: produto?.nome || 'Produto removido',
          codigo: produto?.codigo || 'N/A'
        };
      });
  }

  async deletarVenda(id: number): Promise<any> {
    this.itensVenda = this.itensVenda.filter(iv => iv.venda_id !== id);
    this.vendas = this.vendas.filter(v => v.id !== id);
    this.salvarNoStorage();
    return { changes: { changes: 1 } };
  }

  // ======================== RECEBIMENTOS ========================

  async criarRecebimento(vendaId: number | null, clienteId: number | null, valor: number, formaPagamento: string, numeroParcela: number = 1, totalParcelas: number = 1, usuarioId: number, dataVencimento?: Date): Promise<any> {
    const recebimento = {
      id: this.nextId['recebimentos']++,
      venda_id: vendaId,
      cliente_id: clienteId || 0,
      valor,
      data_recebimento: new Date().toISOString(),
      forma_pagamento: formaPagamento,
      numero_parcela: numeroParcela,
      total_parcelas: totalParcelas,
      data_vencimento: dataVencimento ? dataVencimento.toISOString() : null,
      status: 'recebido',
      observacoes: null,
      usuario_id: usuarioId,
      criado_em: new Date().toISOString()
    };
    this.recebimentos.push(recebimento);
    this.salvarNoStorage();
    return { changes: { lastID: recebimento.id, changes: 1 } };
  }

  async listarRecebimentos(dataInicio?: Date, dataFim?: Date): Promise<any[]> {
    let result = this.recebimentos.map(r => {
      const cliente = this.clientes.find(c => c.id === r.cliente_id);
      return {
        ...r,
        cliente_nome: cliente?.nome || 'N/A'
      };
    });

    if (dataInicio && dataFim) {
      const inicio = dataInicio.toISOString().split('T')[0];
      const fim = dataFim.toISOString().split('T')[0];
      result = result.filter(r => {
        const dataR = r.data_recebimento.split('T')[0];
        return dataR >= inicio && dataR <= fim;
      });
    }

    return result.sort((a, b) => new Date(b.data_recebimento).getTime() - new Date(a.data_recebimento).getTime());
  }

  async buscarRecebimentosCliente(clienteId: number): Promise<any[]> {
    return this.recebimentos.filter(r => r.cliente_id === clienteId)
      .sort((a, b) => new Date(b.data_recebimento).getTime() - new Date(a.data_recebimento).getTime());
  }

  async atualizarRecebimento(id: number, status: string, dataRecebimento?: Date): Promise<any> {
    const idx = this.recebimentos.findIndex(r => r.id === id);
    if (idx >= 0) {
      this.recebimentos[idx].status = status;
      if (dataRecebimento) {
        this.recebimentos[idx].data_recebimento = dataRecebimento.toISOString();
      }
      this.salvarNoStorage();
    }
    return { changes: { changes: idx >= 0 ? 1 : 0 } };
  }

  // ======================== RELATÓRIOS ========================

  async relatorioEstoque(): Promise<any> {
    const ativos = this.produtos.filter(p => p.ativo === 1);
    return {
      total_produtos: this.produtos.length,
      produtos_ativos: ativos.length,
      total_estoque: ativos.reduce((acc, p) => acc + (p.quantidade_estoque || 0), 0),
      valor_estoque: ativos.reduce((acc, p) => acc + ((p.quantidade_estoque || 0) * (p.preco_venda || 0)), 0)
    };
  }

  async relatorioVendasPeriodo(dataInicio: Date, dataFim: Date): Promise<any[]> {
    const inicio = dataInicio.toISOString().split('T')[0];
    const fim = dataFim.toISOString().split('T')[0];

    return this.vendas
      .filter(v => {
        const dataV = v.data_venda.split('T')[0];
        return dataV >= inicio && dataV <= fim;
      })
      .map(v => ({
        data: v.data_venda.split('T')[0],
        quantidade_vendas: 1,
        valor_vendido: v.total,
        tipo_pagamento: v.tipo_pagamento
      }));
  }

  async relatorioProdutosMaisVendidos(dataInicio: Date, dataFim: Date, limite: number = 10): Promise<any[]> {
    const inicio = dataInicio.toISOString().split('T')[0];
    const fim = dataFim.toISOString().split('T')[0];

    const vendasPeriodo = this.vendas.filter(v => {
      const dataV = v.data_venda.split('T')[0];
      return dataV >= inicio && dataV <= fim;
    });

    const vendasIds = vendasPeriodo.map(v => v.id);
    const itensPeriodo = this.itensVenda.filter(iv => vendasIds.includes(iv.venda_id));

    const produtoMap: { [key: number]: { quantidade: number; receita: number } } = {};
    for (const item of itensPeriodo) {
      if (!produtoMap[item.produto_id]) {
        produtoMap[item.produto_id] = { quantidade: 0, receita: 0 };
      }
      produtoMap[item.produto_id].quantidade += item.quantidade;
      produtoMap[item.produto_id].receita += item.total_item;
    }

    return Object.entries(produtoMap)
      .map(([produtoId, data]) => {
        const produto = this.produtos.find(p => p.id === parseInt(produtoId));
        return {
          id: parseInt(produtoId),
          nome: produto?.nome || 'Produto removido',
          codigo: produto?.codigo || 'N/A',
          quantidade_vendida: data.quantidade,
          receita: data.receita
        };
      })
      .sort((a, b) => b.quantidade_vendida - a.quantidade_vendida)
      .slice(0, limite);
  }

  async relatorioVendasHoje(): Promise<any> {
    const hoje = new Date().toISOString().split('T')[0];
    const vendasHoje = this.vendas.filter(v => v.data_venda.split('T')[0] === hoje);
    return {
      quantidade: vendasHoje.length,
      total: vendasHoje.reduce((acc, v) => acc + v.total, 0)
    };
  }

  async relatorioVendasMes(): Promise<any> {
    const agora = new Date();
    const mesAtual = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`;
    const vendasMes = this.vendas.filter(v => v.data_venda.substring(0, 7) === mesAtual);
    return {
      quantidade: vendasMes.length,
      total: vendasMes.reduce((acc, v) => acc + v.total, 0)
    };
  }

  // ======================== UTILITÁRIOS ========================

  async verificarConexao(): Promise<boolean> {
    return true;
  }

  async limparBancoDados(): Promise<void> {
    this.usuarios = [];
    this.produtos = [];
    this.clientes = [];
    this.vendas = [];
    this.itensVenda = [];
    this.recebimentos = [];
    this.controleEstoque = [];
    this.nextId = {
      usuarios: 1,
      produtos: 1,
      clientes: 1,
      vendas: 1,
      itensVenda: 1,
      recebimentos: 1,
      controleEstoque: 1
    };
    localStorage.removeItem('pdv_db');
  }
}
