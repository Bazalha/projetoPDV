import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { DatabaseService } from '../../services/database/database.service';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false
})
export class DashboardPage implements OnInit {
  usuarioNome: string = '';
  totalVendidoHoje: number = 0;
  totalVendidoMes: number = 0;
  quantidadeTransacoesHoje: number = 0;
  produtosBaixoEstoque: any[] = [];
  carregando = true;

  constructor(
    private authService: AuthService,
    private dbService: DatabaseService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  async ngOnInit() {
    this.usuarioNome = this.authService.obterNomeUsuarioAtual() || 'Usuário';
    await this.carregarDados();
  }

  async ionViewWillEnter() {
    await this.carregarDados();
  }

  async carregarDados() {
    try {
      const vendidoHoje = await this.dbService.relatorioVendasHoje();
      this.totalVendidoHoje = vendidoHoje.total || 0;
      this.quantidadeTransacoesHoje = vendidoHoje.quantidade || 0;

      const vendidoMes = await this.dbService.relatorioVendasMes();
      this.totalVendidoMes = vendidoMes.total || 0;

      this.produtosBaixoEstoque = await this.dbService.buscarProdutosBaixoEstoque();
      this.carregando = false;
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      this.carregando = false;
    }
  }

  irPara(rota: string) {
    this.router.navigate([rota]);
  }

  async fazerLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  async reporEstoque(produto: any) {
    const alert = await this.alertController.create({
      header: 'Repor Estoque',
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
              await this.carregarDados();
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
