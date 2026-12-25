import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DailyReverslComponent } from '../reversl/daily-reversl.component';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, DailyReverslComponent],
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.css'
})
export class NotFoundComponent {

}
