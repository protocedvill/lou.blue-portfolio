import { Component } from '@angular/core';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { PalettePickerComponent } from '../theme/palette-picker/palette-picker.component';

@Component({
  selector: 'app-header',
  imports: [ThemeToggleComponent, PalettePickerComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {

}
