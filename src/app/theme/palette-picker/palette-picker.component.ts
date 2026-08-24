import { Component, ElementRef, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaletteService, Palette, PALETTES } from '../palette.service';

@Component({
  selector: 'app-palette-picker',
  imports: [CommonModule],
  templateUrl: './palette-picker.component.html',
  styleUrl: './palette-picker.component.css'
})
export class PalettePickerComponent implements OnInit {
  private readonly host = inject(ElementRef<HTMLElement>);

  palettes = PALETTES;
  current: Palette = 'prussian';
  open = false;

  constructor(private paletteService: PaletteService) {}

  ngOnInit(): void {
    this.current = this.paletteService.getPalette();
  }

  toggle(): void {
    this.open = !this.open;
  }

  select(value: Palette): void {
    this.current = value;
    this.paletteService.setPalette(value);
    this.open = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target)) {
      this.open = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.open = false;
  }
}
