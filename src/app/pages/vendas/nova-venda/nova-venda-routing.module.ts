import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { NovaVendaPage } from './nova-venda.page';

const routes: Routes = [
  {
    path: '',
    component: NovaVendaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class NovaVendaPageRoutingModule {}
