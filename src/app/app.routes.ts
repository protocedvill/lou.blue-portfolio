import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { ContactComponent } from './contact/contact.component';
import { ResumeComponent } from './resume/resume.component';
import { PortfolioComponent } from './portfolio/portfolio.component';

export const routes: Routes = [
    {path: '', component: HomeComponent, data: {animation: 'home'}},
    {path: 'home', component: HomeComponent, data: {animation: 'home'}},
    {path: 'portfolio', component: PortfolioComponent, data: {animation: 'portfolio'}},
    {path: 'resume', component: ResumeComponent, data: {animation: 'resume'}},
    {path: 'contact', component: ContactComponent, data: {animation: 'contact'}},
];
