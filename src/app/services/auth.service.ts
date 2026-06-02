// ==================== AUTH SERVICE ====================
import { Injectable } from '@angular/core';
import { DatabaseService } from './database/database.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { UsuarioLogado } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private usuarioAutenticado = new BehaviorSubject<UsuarioLogado | null>(null);
  public usuarioAutenticado$: Observable<UsuarioLogado | null> = this.usuarioAutenticado.asObservable();

  private isAutenticado = new BehaviorSubject<boolean>(false);
  public isAutenticado$: Observable<boolean> = this.isAutenticado.asObservable();

  constructor(private dbService: DatabaseService) {
    this.verificarSessao();
  }

  /**
   * Realiza login do usuário
   */
  async login(email: string, senha: string): Promise<{ sucesso: boolean; mensagem?: string; usuario?: UsuarioLogado }> {
    try {
      if (!email || !senha) {
        return { sucesso: false, mensagem: 'Email e senha são obrigatórios' };
      }

      const usuario = await this.dbService.verificarLogin(email, senha);

      if (!usuario) {
        return { sucesso: false, mensagem: 'Email ou senha incorretos' };
      }

      const usuarioLogado: UsuarioLogado = {
        id: usuario.id,
        email: usuario.email,
        nome: usuario.nome,
        perfil: usuario.perfil
      };

      localStorage.setItem('usuario_id', usuarioLogado.id.toString());
      localStorage.setItem('usuario_email', usuarioLogado.email);
      localStorage.setItem('usuario_nome', usuarioLogado.nome);
      localStorage.setItem('usuario_perfil', usuarioLogado.perfil);
      localStorage.setItem('auth_token', this.gerarToken());

      this.usuarioAutenticado.next(usuarioLogado);
      this.isAutenticado.next(true);

      return { sucesso: true, mensagem: 'Login realizado com sucesso', usuario: usuarioLogado };
    } catch (error) {
      console.error('❌ Erro ao fazer login:', error);
      return { sucesso: false, mensagem: 'Erro ao processar login. Tente novamente.' };
    }
  }

  /**
   * Realiza logout do usuário
   */
  logout(): void {
    localStorage.removeItem('usuario_id');
    localStorage.removeItem('usuario_email');
    localStorage.removeItem('usuario_nome');
    localStorage.removeItem('usuario_perfil');
    localStorage.removeItem('auth_token');
    this.usuarioAutenticado.next(null);
    this.isAutenticado.next(false);
  }

  /**
   * Registra novo usuário
   */
  async registrar(email: string, senha: string, nome: string): Promise<{ sucesso: boolean; mensagem?: string }> {
    try {
      if (!email || !senha || !nome) {
        return { sucesso: false, mensagem: 'Todos os campos são obrigatórios' };
      }
      if (senha.length < 6) {
        return { sucesso: false, mensagem: 'Senha deve ter no mínimo 6 caracteres' };
      }
      if (!this.validarEmail(email)) {
        return { sucesso: false, mensagem: 'Email inválido' };
      }
      const usuarioExistente = await this.dbService.buscarUsuarioPorEmail(email);
      if (usuarioExistente) {
        return { sucesso: false, mensagem: 'Este email já está registrado' };
      }
      await this.dbService.criarUsuario(email, senha, nome);
      return { sucesso: true, mensagem: 'Usuário registrado com sucesso!' };
    } catch (error) {
      console.error('❌ Erro ao registrar usuário:', error);
      return { sucesso: false, mensagem: 'Erro ao registrar usuário. Tente novamente.' };
    }
  }

  private verificarSessao(): void {
    const usuarioId = localStorage.getItem('usuario_id');
    const usuarioEmail = localStorage.getItem('usuario_email');
    const usuarioNome = localStorage.getItem('usuario_nome');
    const usuarioPerfil = localStorage.getItem('usuario_perfil');

    if (usuarioId && usuarioEmail && usuarioNome) {
      const usuario: UsuarioLogado = {
        id: parseInt(usuarioId),
        email: usuarioEmail,
        nome: usuarioNome,
        perfil: usuarioPerfil || 'admin'
      };
      this.usuarioAutenticado.next(usuario);
      this.isAutenticado.next(true);
    }
  }

  estaAutenticado(): boolean {
    return !!localStorage.getItem('usuario_id') && !!localStorage.getItem('auth_token');
  }

  obterUsuarioAtual(): UsuarioLogado | null {
    const id = localStorage.getItem('usuario_id');
    const email = localStorage.getItem('usuario_email');
    const nome = localStorage.getItem('usuario_nome');
    const perfil = localStorage.getItem('usuario_perfil');
    if (id && email && nome) {
      return { id: parseInt(id), email, nome, perfil: perfil || 'admin' };
    }
    return null;
  }

  obterIdUsuarioAtual(): number | null {
    const id = localStorage.getItem('usuario_id');
    return id ? parseInt(id) : null;
  }

  obterNomeUsuarioAtual(): string | null {
    return localStorage.getItem('usuario_nome');
  }

  obterPerfilUsuario(): string {
    return localStorage.getItem('usuario_perfil') || 'admin';
  }

  ehAdmin(): boolean {
    return this.obterPerfilUsuario() === 'admin';
  }

  private validarEmail(email: string): boolean {
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regexEmail.test(email);
  }

  private gerarToken(): string {
    return 'token_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
  }
}
