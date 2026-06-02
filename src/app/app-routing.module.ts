import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () => import('./pages/auth/login/login.module').then( m => m.LoginModule)
  },
  {
    path: 'dashboard',
    loadChildren: () => import('./pages/dashboard/dashboard.module').then( m => m.DashboardModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'cadastros/clientes',
    loadChildren: () => import('./pages/cadastros/clientes/clientes.module').then( m => m.ClientesPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'cadastros/produtos',
    loadChildren: () => import('./pages/cadastros/produtos/produtos.module').then( m => m.ProdutosPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'vendas/nova',
    loadChildren: () => import('./pages/vendas/nova-venda/nova-venda.module').then( m => m.NovaVendaPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'vendas/lista',
    loadChildren: () => import('./pages/vendas/lista-vendas/lista-vendas.module').then( m => m.ListaVendasPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'receber',
    loadChildren: () => import('./pages/receber/receber.module').then( m => m.ReceberPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'relatorios',
    loadChildren: () => import('./pages/relatorios/relatorios.module').then( m => m.RelatoriosPageModule),
    canActivate: [AuthGuard]
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
