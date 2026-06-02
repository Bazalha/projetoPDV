import { Component, OnInit } from '@angular/core';
import { DatabaseService } from '../../services/database/database.service';

@Component({
  selector: 'app-relatorios',
  templateUrl: './relatorios.page.html',
  styleUrls: ['./relatorios.page.scss'],
  standalone: false
})
export class RelatoriosPage implements OnInit {
  tipoRelatorio = 'vendas';
  carregando = true;
  
  // Dados dos relatórios
  vendasMesAtual: any = { quantidade: 0, total: 0 };
  estoque: any = { total_produtos: 0, valor_estoque: 0 };
  produtosVendidos: any[] = [];
  
  constructor(private dbService: DatabaseService) {}

  async ngOnInit() {
    await this.carregarDados();
  }

  async carregarDados() {
    this.carregando = true;
    try {
      if (this.tipoRelatorio === 'vendas') {
        this.vendasMesAtual = await this.dbService.relatorioVendasMes();
        
        // Data inicio do mês
        const hoje = new Date();
        const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
        this.produtosVendidos = await this.dbService.relatorioProdutosMaisVendidos(inicioMes, hoje, 5);
      } else {
        this.estoque = await this.dbService.relatorioEstoque();
      }
    } catch (error) {
      console.error('Erro ao carregar relatórios', error);
    } finally {
      this.carregando = false;
    }
  }

  mudarAba(event: any) {
    this.tipoRelatorio = event.detail.value;
    this.carregarDados();
  }
}
