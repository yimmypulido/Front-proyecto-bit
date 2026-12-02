import { HttpResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { routes } from './app.routes';
import { UserRole } from './core/models/user.model';

describe('Acceso al panel', () => {
  const privateUrls = ['/dashboard', '/createProducts', '/allUsers'];
  let session: UserRole | 'users' | null;
  let router: Router;

  beforeEach(() => {
    session = null;
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([(request) => {
          expect(request.url).toBe('/api/session');
          expect(request.withCredentials).toBe(true);
          return of(new HttpResponse({ body: { ok: !!session, data: { role: session } } }));
        }])),
      ],
    });
    router = TestBed.inject(Router);
  });

  it('pide iniciar sesión al abrir cualquier enlace privado', async () => {
    for (const url of privateUrls) {
      await router.navigateByUrl(url);
      expect(router.url).toBe('/login');
    }
  });

  it.each(['user', 'users'] as const)('lleva al catálogo a las cuentas con rol %s', async (role) => {
    session = role;
    for (const url of privateUrls) {
      await router.navigateByUrl(url);
      expect(router.url).toBe('/manjares');
    }
  });

  it('restaura la sesión del administrador y vuelve a verificarla al cambiar de página', async () => {
    session = 'admin';
    for (const url of privateUrls) {
      await router.navigateByUrl(url);
      expect(router.url).toBe(url);
    }
    session = null;
    await router.navigateByUrl('/dashboard');
    expect(router.url).toBe('/login');
  });
});
