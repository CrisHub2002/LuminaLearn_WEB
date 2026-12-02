import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function aliasWithoutEmailOrFullName(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.trim().length === 0) {
      return null;
    }
    return /[\s@]/.test(value) ? { aliasInvalido: true } : null;
  };
}
