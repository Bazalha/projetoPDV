import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ToastController, LoadingController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage implements OnInit {
  formularioLogin: FormGroup;
  carregando = false;
  mostrarSenha = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private formBuilder: FormBuilder
  ) {
    this.formularioLogin = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit() {
    if (this.authService.estaAutenticado()) {
      this.router.navigate(['/dashboard']);
    }
  }

  async fazerLogin() {
    if (this.formularioLogin.invalid) {
      await this.exibirMensagem('Preencha todos os campos corretamente');
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Autenticando...',
      spinner: 'crescent'
    });
    await loading.present();

    const { email, senha } = this.formularioLogin.value;
    const resultado = await this.authService.login(email, senha);

    await loading.dismiss();

    if (resultado.sucesso) {
      await this.exibirMensagem('Login realizado com sucesso!', 'success');
      this.router.navigate(['/dashboard']);
    } else {
      await this.exibirMensagem(resultado.mensagem || 'Erro ao fazer login', 'danger');
    }
  }

  alternarVisibilidadeSenha() {
    this.mostrarSenha = !this.mostrarSenha;
  }

  private async exibirMensagem(mensagem: string, cor: string = 'danger') {
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 3000,
      position: 'bottom',
      color: cor
    });
    await toast.present();
  }
}
