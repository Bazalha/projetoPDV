import { Component, OnInit } from '@angular/core';
import { DatabaseService } from '../../../services/database/database.service';
import { AlertController, ToastController, ActionSheetController } from '@ionic/angular';

@Component({
  selector: 'app-produtos',
  templateUrl: './produtos.page.html',
  styleUrls: ['./produtos.page.scss'],
  standalone: false
})
export class ProdutosPage implements OnInit {
  produtos: any[] = [];
  produtosFiltrados: any[] = [];
  carregando = true;

  constructor(
    private dbService: DatabaseService,
    private alertController: AlertController,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController
  ) {}

  async ngOnInit() {
    await this.carregarProdutos();
  }

  async carregarProdutos() {
    this.carregando = true;
    try {
      this.produtos = await this.dbService.listarProdutos();
      this.produtosFiltrados = [...this.produtos];
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      await this.exibirMensagem('Erro ao carregar produtos');
    } finally {
      this.carregando = false;
    }
  }

  buscarProduto(event: any) {
    const termo = event.target.value.toLowerCase();
    if (!termo) {
      this.produtosFiltrados = [...this.produtos];
      return;
    }

    this.produtosFiltrados = this.produtos.filter(p => 
      p.nome.toLowerCase().includes(termo) || 
      p.codigo.toLowerCase().includes(termo)
    );
  }

  async abrirOpcoesProduto(produto: any) {
    const actionSheet = await this.actionSheetController.create({
      header: produto.nome,
      subHeader: `Cód: ${produto.codigo} | Estoque: ${produto.quantidade_estoque}`,
      buttons: [
        {
          text: 'Ajustar Estoque',
          icon: 'layers-outline',
          handler: () => {
            this.atualizarEstoque(produto);
          }
        },
        {
          text: 'Editar',
          icon: 'create-outline',
          handler: () => {
            this.editarProduto(produto);
          }
        },
        {
          text: 'Excluir',
          role: 'destructive',
          icon: 'trash-outline',
          handler: () => {
            this.deletarProduto(produto.id, produto.nome);
          }
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel'
        }
      ],
      cssClass: 'dark-action-sheet'
    });
    await actionSheet.present();
  }

  async adicionarProduto() {
    const alert = await this.alertController.create({
      header: 'Novo Produto',
      inputs: [
        { name: 'codigo', type: 'text', placeholder: 'Código/SKU', attributes: { required: true } },
        { name: 'nome', type: 'text', placeholder: 'Nome do Produto', attributes: { required: true } },
        { name: 'precoCusto', type: 'number', placeholder: 'Preço de Custo (R$)' },
        { name: 'precoVenda', type: 'number', placeholder: 'Preço de Venda (R$)', attributes: { required: true } },
        { name: 'categoria', type: 'text', placeholder: 'Categoria' },
        { name: 'estoque', type: 'number', placeholder: 'Quantidade em Estoque' }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: async (data) => {
            if (!data.nome || !data.codigo || !data.precoVenda) {
              this.exibirMensagem('Código, Nome e Preço de Venda são obrigatórios');
              return false;
            }
            try {
              await this.dbService.criarProduto(
                data.codigo,
                data.nome,
                parseFloat(data.precoVenda),
                parseFloat(data.precoCusto || 0),
                data.categoria,
                parseInt(data.estoque || 0)
              );
              await this.carregarProdutos();
              this.exibirMensagem('Produto salvo com sucesso', 'success');
              return true;
            } catch (error) {
              this.exibirMensagem('Erro ao salvar produto');
              return false;
            }
          }
        }
      ],
      cssClass: 'dark-alert'
    });

    await alert.present();
  }

  async editarProduto(produto: any) {
    const alert = await this.alertController.create({
      header: 'Editar Produto',
      inputs: [
        { name: 'nome', type: 'text', value: produto.nome, placeholder: 'Nome do Produto', attributes: { required: true } },
        { name: 'precoCusto', type: 'number', value: produto.preco_custo, placeholder: 'Preço de Custo (R$)' },
        { name: 'precoVenda', type: 'number', value: produto.preco_venda, placeholder: 'Preço de Venda (R$)', attributes: { required: true } },
        { name: 'categoria', type: 'text', value: produto.categoria, placeholder: 'Categoria' },
        { name: 'estoqueMinimo', type: 'number', value: produto.quantidade_minima, placeholder: 'Estoque Mínimo' }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: async (data) => {
            if (!data.nome || !data.precoVenda) {
              this.exibirMensagem('Nome e Preço de Venda são obrigatórios');
              return false;
            }
            try {
              await this.dbService.atualizarProduto(
                produto.id,
                data.nome,
                parseFloat(data.precoVenda),
                parseFloat(data.precoCusto || 0),
                parseInt(data.estoqueMinimo || 0),
                data.categoria
              );
              await this.carregarProdutos();
              this.exibirMensagem('Produto atualizado com sucesso', 'success');
              return true;
            } catch (error) {
              this.exibirMensagem('Erro ao atualizar produto');
              return false;
            }
          }
        }
      ],
      cssClass: 'dark-alert'
    });

    await alert.present();
  }

  async atualizarEstoque(produto: any) {
    const alert = await this.alertController.create({
      header: 'Ajustar Estoque',
      subHeader: produto.nome,
      inputs: [
        { name: 'quantidade', type: 'number', value: produto.quantidade_estoque, placeholder: 'Quantidade Atual' }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Atualizar',
          handler: async (data) => {
            try {
              await this.dbService.atualizarEstoqueProduto(produto.id, parseInt(data.quantidade || 0));
              await this.carregarProdutos();
              this.exibirMensagem('Estoque atualizado com sucesso', 'success');
              return true;
            } catch (error) {
              this.exibirMensagem('Erro ao atualizar estoque');
              return false;
            }
          }
        }
      ],
      cssClass: 'dark-alert'
    });

    await alert.present();
  }

  async deletarProduto(id: number, nome: string) {
    const alert = await this.alertController.create({
      header: 'Confirmar Exclusão',
      message: `Tem certeza que deseja excluir o produto <strong>${nome}</strong>?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: async () => {
            try {
              await this.dbService.deletarProduto(id);
              await this.carregarProdutos();
              this.exibirMensagem('Produto excluído com sucesso', 'success');
            } catch (error) {
              this.exibirMensagem('Erro ao excluir produto');
            }
          }
        }
      ],
      cssClass: 'dark-alert'
    });

    await alert.present();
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
