import { Injectable, signal } from '@angular/core';

/**
 * Guarda de qual card partiu a navegação. Só esse card recebe o nome de view transition,
 * porque o mesmo case aparece no destaque e no índice, e nomes repetidos cancelam a transição.
 */
@Injectable({ providedIn: 'root' })
export class CaseTransitionService {
  readonly origin = signal('');
}
