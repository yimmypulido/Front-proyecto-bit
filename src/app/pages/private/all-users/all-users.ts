import { Component, DestroyRef, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { EMPTY, finalize, map, Observable, switchMap } from 'rxjs';
import { User } from '../../../core/models/user.model';
import { UserService } from '../../../services/user-service';

@Component({
  selector: 'app-all-users',
  standalone: true,
  templateUrl: './all-users.html',
  styleUrl: './all-users.css',
})
export class AllUsers {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly users = rxResource({ stream: () => this.userService.getUsers(), defaultValue: [] });
  readonly saving = signal(false);
  readonly feedback = signal<{ ok: boolean; text: string } | null>(null);

  changeRole(user: User): void {
    
    if (!user._id || this.saving()) return;
    const role = user.role === 'admin' ? 'user' : 'admin';
    const label = role === 'admin' ? 'administrador' : 'usuario';
    if (!window.confirm(`¿Cambiar el rol de ${user.email} a ${label}?`)) return;
    this.save(
      this.userService.updateUser(user._id, { role }).pipe(map((updated) => updated?.role === role)),
      `El rol de ${user.email} se cambió a ${label}.`,
      `No se pudo cambiar el rol de ${user.email}.`
    );
  }

  deleteUser(user: User): void {
    if (!user._id || this.saving()) return;
    if (!window.confirm(`¿Eliminar la cuenta de ${user.email}? Esta acción es permanente.`)) return;
    this.save(this.userService.deleteUser(user._id),
      `Se eliminó la cuenta de ${user.email}.`, `No se pudo eliminar la cuenta de ${user.email}.`);
  }

  private save(request: Observable<boolean>, success: string, failure: string): void {

    this.saving.set(true);
    this.feedback.set(null);
    request.pipe(
      switchMap((ok) => {

        this.feedback.set({ ok, text: ok ? success : failure });
        // El administrador también puede modificar su propia cuenta.
        return ok ? this.userService.refreshSession() : EMPTY;

      }),

      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.saving.set(false))
    ).subscribe((role) => {

      if (role === 'admin') {

        this.users.reload();

      } else {

        void this.router.navigateByUrl(role ? '/manjares' : '/login', { replaceUrl: true });

      }

    });
  }
}
