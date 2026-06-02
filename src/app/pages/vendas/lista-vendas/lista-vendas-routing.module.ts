import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ListaVendasPage } from './lista-vendas.page';

const routes: Routes = [
  {
    path: '',
    component: ListaVendasPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ListaVendasPageRoutingModule {}
