import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {Dietas} from './dietas/dietas';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Dietas],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App {
  protected readonly title = signal('Examen-tailwind');
}
