import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  templateUrl: './auth-layout.html',
  styles: [
    `
      @keyframes float {
        0%,
        100% {
          transform: translateY(0);
        }

        50% {
          transform: translateY(-12px);
        }
      }

      @keyframes fade-in {
        from {
          opacity: 0;
          transform: translateY(10px);
        }

        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .animate-float {
        animation: float 4s ease-in-out infinite;
      }

      .animate-fade-in {
        animation: fade-in 1s ease-out both;
      }
    `,
  ],
})
export class AuthLayoutComponent {
  currentYear = new Date().getFullYear();
}
