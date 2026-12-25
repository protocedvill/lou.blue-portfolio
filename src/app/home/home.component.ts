import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DailyReverslComponent } from '../reversl/daily-reversl.component';

@Component({
  selector: 'app-home',
  imports: [RouterLink, DailyReverslComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css', './home-opening.css', './home-motion.css']
})
export class HomeComponent {

}
