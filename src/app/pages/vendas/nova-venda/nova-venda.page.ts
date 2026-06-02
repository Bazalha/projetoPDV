import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { DatabaseService } from '../../../services/database/database.service';
import { Router } from '@angular/router';
import { ToastController, AlertController } from '@ionic/angular';
import { Carrinho, CarrinhoItem } from '../../../models';

@Component({
  selector: 'app-nova-venda',
  templateUrl: './nova-venda.page.html',
  styleUrls: ['./nova-venda.page.scss'],
  standalone: false
})
export class NovaVendaPage implements OnInit {
  carrinho: Carrinho = {
    itens: [],
    subtotal: 0,
    descontoTotal: 0,
    total: 0,
    cliente: undefined
  };

  produtos: any[] = [];
  clientes: any[] = [];
  produtosFiltrados: any[] = [];

  clienteSelecionado: any = null;
  busca: string = '';
  tipoPagamento: 'dinheiro' | 'credito' | 'debito' | 'pix' = 'dinheiro';
  descontoVenda: number = 0;
  carregando = false;
  mostrarProdutos = false;

  constructor(
    private authService: AuthService,
    private dbService: DatabaseService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController
  ) {}

  async ngOnInit() {
    await this.carregarDados();
  }

  async ionViewWillEnter() {
    await this.carregarDados();
    this.limparCarrinho();
  }

  async carregarDados() {
    try {
      this.produtos = await this.dbService.listarProdutos(1);
      this.clientes = await this.dbService.listarClientes(1);
      this.produtosFiltrados = [...this.produtos];
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      await this.exibirMensagem('Erro ao carregar dados');
    }
  }

  async selecionarCliente() {
    const alert = await this.alertController.create({
      header: 'Selecionar Cliente',
      inputs: this.clientes.map(c => ({
        type: 'radio' as const,
        label: c.nome,
        value: c
      })),
      buttons: [
        {
          text: 'Sem Cliente',
          handler: () => {
            this.clienteSelecionado = null;
            this.carrinho.cliente = undefined;
          }
        },
        {
          text: 'Confirmar',
          handler: (data: any) => {
            if (data) {
              this.clienteSelecionado = data;
              this.carrinho.cliente = data;
              this.exibirMensagem(`Cliente ${data.nome} selecionado`, 'success');
            }
          }
        }
      ]
    });
    await alert.present();
  }

  buscarProduto(event: any) {
    const filtro = event?.detail?.value || event?.target?.value || '';
    this.busca = filtro;
    if (!filtro) {
      this.produtosFiltrados = [...this.produtos];
      return;
    }
    const termo = filtro.toLowerCase();
    this.produtosFiltrados = this.produtos.filter(p =>
      p.codigo.toLowerCase().includes(termo) ||
      p.nome.toLowerCase().includes(termo) ||
      (p.categoria && p.categoria.toLowerCase().includes(termo))
    );
  }

  async adicionarProdutoAoCarrinho(produto: any) {
    if (produto.quantidade_estoque <= 0) {
      await this.exibirMensagem('Produto sem estoque disponível');
      return;
    }

    const alert = await this.alertController.create({
      header: produto.nome,
      subHeader: `R$ ${produto.preco_venda.toFixed(2)} | Estoque: ${produto.quantidade_estoque}`,
      inputs: [
        {
          name: 'quantidade',
          type: 'number',
          value: '1',
          min: 1,
          max: produto.quantidade_estoque,
          placeholder: 'Quantidade'
        }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Adicionar',
          handler: (data) => {
            const quantidade = parseInt(data.quantidade);
            if (!quantidade || quantidade <= 0) {
              this.exibirMensagem('Quantidade inválida');
              return false;
            }
            if (quantidade > produto.quantidade_estoque) {
              this.exibirMensagem(`Estoque insuficiente. Disponível: ${produto.quantidade_estoque}`);
              return false;
            }
            this.adicionarAoCarrinho(produto, quantidade);
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  adicionarAoCarrinho(produto: any, quantidade: number) {
    const itemExistente = this.carrinho.itens.find(i => i.produtoId === produto.id);

    if (itemExistente) {
      const novaQtd = itemExistente.quantidade + quantidade;
      if (novaQtd > produto.quantidade_estoque) {
        this.exibirMensagem(`Quantidade total excede o estoque. Máximo: ${produto.quantidade_estoque}`);
        return;
      }
      itemExistente.quantidade = novaQtd;
      itemExistente.subtotal = novaQtd * produto.preco_venda;
    } else {
      const novoItem: CarrinhoItem = {
        produtoId: produto.id!,
        produto: produto,
        quantidade: quantidade,
        desconto: 0,
        subtotal: quantidade * produto.preco_venda
      };
      this.carrinho.itens.push(novoItem);
    }

    this.calcularTotais();
    this.exibirMensagem(`${produto.nome} adicionado`, 'success');
  }

  removerDoCarrinho(index: number) {
    this.carrinho.itens.splice(index, 1);
    this.calcularTotais();
  }

  alterarQuantidade(index: number, delta: number) {
    const item = this.carrinho.itens[index];
    const novaQtd = item.quantidade + delta;

    if (novaQtd <= 0) {
      this.removerDoCarrinho(index);
      return;
    }

    if (novaQtd > (item.produto.quantidade_estoque || 0)) {
      this.exibirMensagem(`Estoque máximo: ${item.produto.quantidade_estoque || 0}`);
      return;
    }

    item.quantidade = novaQtd;
    item.subtotal = novaQtd * (item.produto.preco_venda || 0);
    this.calcularTotais();
  }

  calcularTotais() {
    this.carrinho.subtotal = this.carrinho.itens.reduce((acc, item) => acc + item.subtotal, 0);
    this.carrinho.descontoTotal = this.descontoVenda;
    this.carrinho.total = Math.max(0, this.carrinho.subtotal - this.descontoVenda);
  }

  aplicarDesconto(event: any) {
    const valor = parseFloat(event?.detail?.value || event?.target?.value || '0');
    this.descontoVenda = isNaN(valor) ? 0 : Math.max(0, valor);
    this.calcularTotais();
  }

  async finalizarVenda() {
    if (this.carrinho.itens.length === 0) {
      await this.exibirMensagem('Adicione pelo menos um produto');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Confirmar Venda',
      message: `Total: R$ ${this.carrinho.total.toFixed(2)}<br>Pagamento: ${this.tipoPagamento.toUpperCase()}`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Confirmar',
          handler: () => this.processarVenda()
        }
      ]
    });
    await alert.present();
  }

  async processarVenda() {
    this.carregando = true;
    try {
      const usuarioId = this.authService.obterIdUsuarioAtual()!;

      const venda = await this.dbService.criarVenda(
        usuarioId,
        this.clienteSelecionado?.id || null,
        this.carrinho.subtotal,
        this.descontoVenda,
        this.carrinho.total,
        this.tipoPagamento,
        ''
      );

      const vendaId = venda.changes!.lastID;

      for (const item of this.carrinho.itens) {
        await this.dbService.adicionarItemVenda(
          vendaId,
          item.produtoId,
          item.quantidade,
          (item.produto.preco_venda || 0),
          item.desconto
        );
        const novoEstoque = (item.produto.quantidade_estoque || 0) - item.quantidade;
        await this.dbService.atualizarEstoqueProduto(item.produtoId, novoEstoque);
      }

      await this.dbService.criarRecebimento(
        vendaId,
        this.clienteSelecionado?.id || null,
        this.carrinho.total,
        this.tipoPagamento,
        1,
        this.tipoPagamento === 'credito' ? 3 : 1,
        usuarioId
      );

      this.carregando = false;
      await this.exibirMensagem('✅ Venda finalizada com sucesso!', 'success');
      this.limparCarrinho();
      await this.carregarDados();
    } catch (error) {
      console.error('Erro ao finalizar venda:', error);
      this.carregando = false;
      await this.exibirMensagem('Erro ao finalizar venda');
    }
  }

  limparCarrinho() {
    this.carrinho = {
      itens: [],
      subtotal: 0,
      descontoTotal: 0,
      total: 0,
      cliente: undefined
    };
    this.clienteSelecionado = null;
    this.descontoVenda = 0;
    this.tipoPagamento = 'dinheiro';
  }

  async exibirMensagem(mensagem: string, cor: string = 'danger') {
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 2000,
      position: 'bottom',
      color: cor
    });
    await toast.present();
  }
}
