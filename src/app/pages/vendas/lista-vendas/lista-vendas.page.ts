import { Component, OnInit } from '@angular/core';
import { DatabaseService } from '../../../services/database/database.service';

@Component({
  selector: 'app-lista-vendas',
  templateUrl: './lista-vendas.page.html',
  styleUrls: ['./lista-vendas.page.scss'],
  standalone: false
})
export class ListaVendasPage implements OnInit {
  vendas: any[] = [];
  vendasFiltradas: any[] = [];
  carregando = false;
  busca = '';

  constructor(private dbService: DatabaseService) { }

  async ngOnInit() {
    await this.carregarVendas();
  }
  
  async ionViewWillEnter() {
    await this.carregarVendas();
  }

  async carregarVendas() {
    this.carregando = true;
    try {
      const vendas = await this.dbService.listarVendas();
      
      for (let venda of vendas) {
        venda.itens = await this.dbService.listarItensVenda(venda.id);
        venda.nomesProdutos = venda.itens.map((i: any) => `${i.quantidade}x ${i.nome}`).join(', ');
      }
      
      this.vendas = vendas;
      this.vendasFiltradas = [...this.vendas];
    } catch (error) {
      console.error('Erro ao carregar vendas:', error);
    } finally {
      this.carregando = false;
    }
  }

  buscarVenda(event: any) {
    const filtro = event?.detail?.value?.toLowerCase() || '';
    this.busca = filtro;
    
    if (!filtro) {
      this.vendasFiltradas = [...this.vendas];
      return;
    }

    this.vendasFiltradas = this.vendas.filter(v => 
      (v.cliente_nome && v.cliente_nome.toLowerCase().includes(filtro)) ||
      (v.numero_venda && v.numero_venda.toString().includes(filtro)) ||
      (v.tipo_pagamento && v.tipo_pagamento.toLowerCase().includes(filtro)) ||
      (v.nomesProdutos && v.nomesProdutos.toLowerCase().includes(filtro))
    );
  }
}
