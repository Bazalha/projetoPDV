import { Component, OnInit } from '@angular/core';
import { DatabaseService } from '../../services/database/database.service';
import { ToastController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-receber',
  templateUrl: './receber.page.html',
  styleUrls: ['./receber.page.scss'],
  standalone: false
})
export class ReceberPage implements OnInit {
  recebimentos: any[] = [];
  recebimentosFiltrados: any[] = [];
  carregando = true;
  filtroStatus = 'todos';

  constructor(
    private dbService: DatabaseService,
    private toastController: ToastController,
    private alertController: AlertController
  ) {}

  async ngOnInit() {
    await this.carregarRecebimentos();
  }

  async carregarRecebimentos() {
    this.carregando = true;
    try {
      const recebimentos = await this.dbService.listarRecebimentos();
      
      for (let r of recebimentos) {
        if (r.venda_id) {
          const itens = await this.dbService.listarItensVenda(r.venda_id);
          r.nomesProdutos = itens.map((i: any) => `${i.quantidade}x ${i.nome}`).join(', ');
        } else {
          r.nomesProdutos = 'Venda avulsa';
        }
      }
      
      this.recebimentos = recebimentos;
      this.aplicarFiltros();
    } catch (error) {
      console.error('Erro ao carregar recebimentos:', error);
      await this.exibirMensagem('Erro ao carregar contas a receber');
    } finally {
      this.carregando = false;
    }
  }

  aplicarFiltros() {
    if (this.filtroStatus === 'todos') {
      this.recebimentosFiltrados = [...this.recebimentos];
    } else {
      this.recebimentosFiltrados = this.recebimentos.filter(r => r.status === this.filtroStatus);
    }
  }

  mudarFiltro(event: any) {
    this.filtroStatus = event.detail.value;
    this.aplicarFiltros();
  }

  async confirmarRecebimento(recebimento: any) {
    if (recebimento.status === 'recebido') {
      this.exibirMensagem('Esta conta já foi recebida', 'warning');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Confirmar Recebimento',
      message: `Deseja dar baixa no valor de <strong>R$ ${recebimento.valor.toFixed(2)}</strong> do cliente ${recebimento.cliente_nome}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Confirmar',
          handler: async () => {
            try {
              await this.dbService.atualizarRecebimento(recebimento.id, 'recebido', new Date());
              await this.carregarRecebimentos();
              this.exibirMensagem('Recebimento confirmado com sucesso', 'success');
            } catch (error) {
              this.exibirMensagem('Erro ao confirmar recebimento');
            }
          }
        }
      ],
      cssClass: 'dark-alert'
    });

    await alert.present();
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'recebido': return 'success';
      case 'pendente': return 'warning';
      case 'atrasado': return 'danger';
      default: return 'medium';
    }
  }

  getStatusIcon(status: string): string {
    switch(status) {
      case 'recebido': return 'checkmark-circle-outline';
      case 'pendente': return 'time-outline';
      case 'atrasado': return 'alert-circle-outline';
      default: return 'help-circle-outline';
    }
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
