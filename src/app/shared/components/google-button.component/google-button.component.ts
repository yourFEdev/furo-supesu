import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  ViewChild,
  inject,
  output,
} from '@angular/core';

import { environment } from '../../../../environments/environment';

declare const google: any;

const GSI_SRC = 'https://accounts.google.com/gsi/client';

@Component({
  selector: 'app-google-button',
  standalone: true,
  template: `<div #host class="flex w-full justify-center"></div>`,
})
export class GoogleButtonComponent implements AfterViewInit {
  private zone = inject(NgZone);

  @ViewChild('host', { static: true }) host!: ElementRef<HTMLDivElement>;

  credential = output<string>();

  ngAfterViewInit(): void {
    if (!environment.googleClientId) return;

    this.loadScript().then(() => this.render());
  }

  private loadScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if ((window as any).google?.accounts?.id) {
        resolve();
        return;
      }

      let script = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`);

      if (!script) {
        script = document.createElement('script');
        script.src = GSI_SRC;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }

      script.addEventListener('load', () => resolve());
      script.addEventListener('error', () => reject(new Error('Failed to load Google script')));
    });
  }

  private render(): void {
    google.accounts.id.initialize({
      client_id: environment.googleClientId,
      callback: (response: { credential: string }) => {
        this.zone.run(() => this.credential.emit(response.credential));
      },
    });

    const width = Math.min(Math.max(this.host.nativeElement.offsetWidth, 200), 400);

    google.accounts.id.renderButton(this.host.nativeElement, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      shape: 'pill',
      width,
    });
  }
}
