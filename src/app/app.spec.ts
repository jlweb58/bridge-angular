import { OverlayContainer } from '@angular/cdk/overlay';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { I18nService } from './core/i18n/i18n.service';
import { provideTranslocoForTests } from './core/i18n/transloco-testing';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideTranslocoForTests()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render brand', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    // The testing Transloco setup renders translation keys as-is.
    expect(compiled.querySelector('.brand')?.textContent).toContain('app.brand');
  });

  it('keeps the analysis tools visible and groups secondary destinations in More', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const toolLinks = fixture.nativeElement.querySelectorAll('.desktop-menu a') as NodeListOf<HTMLAnchorElement>;
    expect(Array.from(toolLinks, (link) => link.getAttribute('href'))).toEqual([
      '/',
      '/hand-generation',
      '/leads',
    ]);

    const overlay = await openMenu(fixture, '.more-menu-trigger');
    const moreLinks = overlay.querySelectorAll('a.mat-mdc-menu-item') as NodeListOf<HTMLAnchorElement>;
    expect(Array.from(moreLinks, (link) => link.getAttribute('href'))).toEqual([
      '/faq',
      '/about',
      '/links',
      '/privacy',
      '/contact',
    ]);
  });

  it('keeps all destinations in grouped mobile navigation', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const overlay = await openMenu(fixture, '.mobile-menu-trigger');
    const menuLinks = overlay.querySelectorAll('a.mat-mdc-menu-item') as NodeListOf<HTMLAnchorElement>;
    expect(Array.from(menuLinks, (link) => link.getAttribute('href'))).toEqual([
      '/',
      '/hand-generation',
      '/leads',
      '/faq',
      '/about',
      '/links',
      '/privacy',
      '/contact',
    ]);
  });

  it('switches languages from the flag menu', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const languageCode = fixture.nativeElement.querySelector('.language-code') as HTMLElement;
    expect(languageCode.textContent?.trim()).toBe('en');
    expect(fixture.nativeElement.querySelector('.language-trigger')?.getAttribute('aria-label')).toContain('English');

    const overlay = await openMenu(fixture, '.language-trigger');
    const germanOption = overlay.querySelector('button[lang="de"]') as HTMLButtonElement;
    expect(germanOption.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(germanOption.querySelector('.language-option-label')?.textContent?.trim()).toBe('Deutsch');
    germanOption.click();
    fixture.detectChanges();

    expect(TestBed.inject(I18nService).activeLanguage()).toBe('de');
    expect(fixture.nativeElement.querySelector('.language-code')?.textContent?.trim()).toBe('de');
  });
});

async function openMenu(fixture: ReturnType<typeof TestBed.createComponent<App>>, selector: string) {
  const trigger = fixture.nativeElement.querySelector(selector) as HTMLButtonElement;
  trigger.click();
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return TestBed.inject(OverlayContainer).getContainerElement();
}
