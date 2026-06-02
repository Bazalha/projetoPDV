import { Component, OnInit } from '@angular/core';
import { DatabaseService } from '../../../services/database/database.service';
import { AlertController, ToastController, ActionSheetController } from '@ionic/angular';
import { Cliente } from '../../../models';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss'],
  standalone: false
})
export class ClientesPage implements OnInit {
  clientes: any[] = [];
  clientesFiltrados: any[] = [];
  carregando = true;

  constructor(
    private dbService: DatabaseService,
    private alertController: AlertController,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController
  ) {}

  async ngOnInit() {
    await this.carregarClientes();
  }

  async carregarClientes() {
    this.carregando = true;
    try {
      this.clientes = await this.dbService.listarClientes();
      this.clientesFiltrados = [...this.clientes];
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      await this.exibirMensagem('Erro ao carregar clientes');
    } finally {
      this.carregando = false;
    }
  }

  buscarCliente(event: any) {
    const termo = event.target.value.toLowerCase();
    if (!termo) {
      this.clientesFiltrados = [...this.clientes];
      return;
    }

    this.clientesFiltrados = this.clientes.filter(c => 
      c.nome.toLowerCase().includes(termo) || 
      (c.email && c.email.toLowerCase().includes(termo)) ||
      (c.cpf_cnpj && c.cpf_cnpj.includes(termo))
    );
  }

  async abrirOpcoesCliente(cliente: any) {
    const actionSheet = await this.actionSheetController.create({
      header: cliente.nome,
      subHeader: cliente.email || cliente.telefone || 'Opções do cliente',
      buttons: [
        {
          text: 'Editar',
          icon: 'create-outline',
          handler: () => {
            this.editarCliente(cliente);
          }
        },
        {
          text: 'Excluir',
          role: 'destructive',
          icon: 'trash-outline',
          handler: () => {
            this.deletarCliente(cliente.id, cliente.nome);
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

  async adicionarCliente() {
    const alert = await this.alertController.create({
      header: 'Novo Cliente',
      inputs: [
        { name: 'nome', type: 'text', placeholder: 'Nome Completo', attributes: { required: true } },
        { name: 'email', type: 'email', placeholder: 'Email' },
        { name: 'telefone', type: 'tel', placeholder: 'Telefone' },
        { name: 'cpfCnpj', type: 'text', placeholder: 'CPF/CNPJ' }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: async (data) => {
            if (!data.nome) {
              this.exibirMensagem('Nome é obrigatório');
              return false;
            }
            try {
              await this.dbService.criarCliente(data.nome, data.email, data.telefone, data.cpfCnpj);
              await this.carregarClientes();
              this.exibirMensagem('Cliente salvo com sucesso', 'success');
              return true;
            } catch (error) {
              this.exibirMensagem('Erro ao salvar cliente');
              return false;
            }
          }
        }
      ],
      cssClass: 'dark-alert'
    });

    await alert.present();
  }

  async editarCliente(cliente: any) {
    const alert = await this.alertController.create({
      header: 'Editar Cliente',
      inputs: [
        { name: 'nome', type: 'text', value: cliente.nome, placeholder: 'Nome Completo', attributes: { required: true } },
        { name: 'email', type: 'email', value: cliente.email, placeholder: 'Email' },
        { name: 'telefone', type: 'tel', value: cliente.telefone, placeholder: 'Telefone' }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: async (data) => {
            if (!data.nome) {
              this.exibirMensagem('Nome é obrigatório');
              return false;
            }
            try {
              await this.dbService.atualizarCliente(cliente.id, data.nome, data.email, data.telefone);
              await this.carregarClientes();
              this.exibirMensagem('Cliente atualizado com sucesso', 'success');
              return true;
            } catch (error) {
              this.exibirMensagem('Erro ao atualizar cliente');
              return false;
            }
          }
        }
      ],
      cssClass: 'dark-alert'
    });

    await alert.present();
  }

  async deletarCliente(id: number, nome: string) {
    const alert = await this.alertController.create({
      header: 'Confirmar Exclusão',
      message: `Tem certeza que deseja excluir o cliente <strong>${nome}</strong>?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: async () => {
            try {
              await this.dbService.deletarCliente(id);
              await this.carregarClientes();
              this.exibirMensagem('Cliente excluído com sucesso', 'success');
            } catch (error) {
              this.exibirMensagem('Erro ao excluir cliente');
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
