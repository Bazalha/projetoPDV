import { Component } from '@angular/core';
import { DatabaseService } from './services/database/database.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor(private dbService: DatabaseService) {
    this.inicializarApp();
  }

  async inicializarApp() {
    await this.dbService.iniciarBancoDados();
  }
}
