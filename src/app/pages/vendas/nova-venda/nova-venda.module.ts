import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { NovaVendaPageRoutingModule } from './nova-venda-routing.module';

import { NovaVendaPage } from './nova-venda.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    NovaVendaPageRoutingModule
  ],
  declarations: [NovaVendaPage]
})
export class NovaVendaPageModule {}
