import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { ContactComponent } from './contact/contact.component';
import { ResumeComponent } from './resume/resume.component';
import { PortfolioComponent } from './portfolio/portfolio.component';
import { PrivacyComponent } from './privacy/privacy.component';
import { NotFoundComponent } from './not-found/not-found.component';

const notFound = {
    component: NotFoundComponent,
    title: 'Page not found · Louison Savarese',
    data: {animation: 'not-found', noindex: true, description: 'There is no page at this address.'},
};

// SeoTitleStrategy turns `title`, `description` and `noindex` into head tags.
// Indexable pages are also listed by hand in public/sitemap.xml.
export const routes: Routes = [
    {
        path: '', pathMatch: 'full', component: HomeComponent,
        title: 'Louison Savarese · Computer science and security',
        data: {animation: 'home', description: 'Louison Savarese studies computer science at Indiana University. Projects and work in web security, LLM honeypots, hardware, teaching and student government.'},
    },
    // The home page's old address.
    {path: 'home', redirectTo: '', pathMatch: 'full'},
    {
        path: 'portfolio', component: PortfolioComponent,
        title: 'Case files · Louison Savarese',
        data: {animation: 'portfolio', description: 'Projects, jobs and roles since 2023: an LLM prompt-injection honeypot, a local coding agent, nonprofit website security, an e-bike conversion and more.'},
    },
    {
        path: 'resume', component: ResumeComponent,
        title: 'CV · Louison Savarese',
        data: {animation: 'resume', description: 'CV of Louison Savarese: computer science at Indiana University, cybersecurity and web work, software projects, skills and leadership. PDF available.'},
    },
    {
        path: 'contact', component: ContactComponent,
        title: 'Contact · Louison Savarese',
        data: {animation: 'contact', description: 'How to reach Louison Savarese by email, LinkedIn or GitHub.'},
    },
    {
        path: 'privacy', component: PrivacyComponent,
        title: 'Privacy · Louison Savarese',
        data: {animation: 'privacy', description: 'What lou.blue records about its visitors: no accounts, analytics, cookies or request logs.'},
    },
    // Prerendered so Apache has a file to use as its ErrorDocument.
    {path: '404', ...notFound},
    {path: '**', ...notFound},
];
