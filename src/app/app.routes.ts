import { Routes } from '@angular/router';
import {AnalyzerPage} from './pages/analyzer.page';
import {ContactPage} from './pages/contact.page';
import {PrivacyPage} from './pages/privacy.page';
import {AboutPage} from './pages/about.page';
import {LinksPage} from './pages/links.page';
import {FaqPage} from './pages/faq.page';
import {HandGeneration} from './hand-generation/components/hand-generation';

// Titles are translation keys, resolved by TranslatedTitleStrategy.
export const routes: Routes = [
  { path: '', component: AnalyzerPage, title: 'titles.analyzer' },
  { path: 'hand-generation', component: HandGeneration, title: 'titles.handGeneration' },
  {
    path: 'leads',
    loadComponent: () => import('./opening-lead/components/opening-lead').then((m) => m.OpeningLead),
    title: 'titles.openingLead',
  },
  { path: 'contact', component: ContactPage, title: 'titles.contact' },
  { path: 'privacy', component: PrivacyPage, title: 'titles.privacy' },
  { path: 'links', component: LinksPage, title: 'titles.links' },
  { path: 'faq', component: FaqPage, title: 'titles.faq' },
  { path: 'about', component: AboutPage, title: 'titles.about' },
  { path: '**', redirectTo: '' },
];
