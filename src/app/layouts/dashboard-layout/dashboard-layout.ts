import { Component, HostListener, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './dashboard-layout.html',
  styles: [
    `
      /* Default (mobile): sidebar tertutup, geser keluar layar */
      .sidebar-layout {
        transform: translateX(calc(-100% - 1rem));
      }

      .sidebar-layout.mobile-sidebar-open {
        transform: translateX(0);
      }

      /* Desktop: sidebar terbuka by default */
      @media (min-width: 1024px) {
        .sidebar-layout {
          transform: translateX(0);
        }

        .sidebar-layout.desktop-sidebar-hidden {
          transform: translateX(calc(-100% - 1rem));
        }

        .main-layout {
          margin-left: 296px;
          transition: margin-left 300ms ease;
        }

        .main-layout.main-expanded {
          margin-left: 0;
        }
      }
    `,
  ],
})
export class DashboardLayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  menuItems = [
    {
      label: 'Dashboard',
      icon: 'grid-2x2',
      route: '/dashboard',
    },
    {
      label: 'Projects',
      icon: 'folder',
      route: '/projects',
    },
    {
      label: 'My Tasks',
      icon: 'check-square',
      route: '/tasks',
    },
  ];

  isMobileMenuOpen = false;
  isDesktopSidebarOpen = true;

  toggleMobileMenu(): void {
    if (window.matchMedia('(min-width: 1024px)').matches) {
      this.isDesktopSidebarOpen = !this.isDesktopSidebarOpen;
    } else {
      this.isMobileMenuOpen = !this.isMobileMenuOpen;
    }
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeMobileMenu();
  }

  user = this.authService.user;

  userName = computed(() => {
    return this.user()?.name || 'My Account';
  });

  userEmail = computed(() => {
    return this.user()?.email || '';
  });

  userInitials = computed(() => {
    const name = this.userName().trim();

    if (!name) return 'U';

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  });

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout error:', error);

        // Fallback jika logout gagal
        this.authService.clearSession();
        this.router.navigate(['/login']);
      },
    });
  }
}
