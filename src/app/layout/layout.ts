import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopbarMenu } from './topbar-menu/topbar-menu';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, TopbarMenu],
  host: { class: 'flex min-h-dvh flex-col' },
  templateUrl: './layout.html',
})
export class Layout {}
