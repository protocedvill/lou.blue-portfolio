import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { PalettePickerComponent } from '../theme/palette-picker/palette-picker.component';
import { NavComponent } from '../nav/nav.component';

@Component({
  selector: 'app-header',
  imports: [ThemeToggleComponent, PalettePickerComponent, NavComponent, RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {

}
