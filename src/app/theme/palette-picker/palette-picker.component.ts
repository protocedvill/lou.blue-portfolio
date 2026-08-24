import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaletteService, Palette, PALETTES } from '../palette.service';

@Component({
  selector: 'app-palette-picker',
  imports: [CommonModule],
  templateUrl: './palette-picker.component.html',
  styleUrl: './palette-picker.component.css'
})
export class PalettePickerComponent implements OnInit {
  palettes = PALETTES;
  current: Palette = 'prussian';

  constructor(private paletteService: PaletteService) {}

  ngOnInit(): void {
    this.current = this.paletteService.getPalette();
  }

  onChange(value: string): void {
    this.current = value as Palette;
    this.paletteService.setPalette(this.current);
  }
}
