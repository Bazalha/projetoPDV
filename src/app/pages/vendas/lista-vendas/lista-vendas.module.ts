import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ListaVendasPageRoutingModule } from './lista-vendas-routing.module';

import { ListaVendasPage } from './lista-vendas.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ListaVendasPageRoutingModule
  ],
  declarations: [ListaVendasPage]
})
export class ListaVendasPageModule {}
