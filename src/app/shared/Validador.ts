import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function nifValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;

    const value = String(control.value).toUpperCase().trim();
    const nifPattern = /^(\d{8})([A-Z])$/;
    const match = value.match(nifPattern);

    if (!match) {
      return { nifInvalido: { message: 'El DNI debe tener 8 dígitos seguidos de una letra' } };
    }

    const numero = match[1];
    const letra = match[2];
    const letrasValidas = 'TRWAGMYFPDXBNJZSQVHLCKE';
    const letraCalculada = letrasValidas[parseInt(numero) % 23];

    if (letra !== letraCalculada) {
      return { nifInvalido: { message: `DNI inválido` } };
    }

    return null;
  };
}

export function nieValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;

    const value = String(control.value).toUpperCase().trim();
    const niePattern = /^([XYZ])(\d{7})([A-Z])$/;
    const match = value.match(niePattern);

    if (!match) {
      return { nieInvalido: { message: 'El NIE debe tener formato X/Y/Z + 7 dígitos + letra' } };
    }

    const primeraLetra = match[1];
    const numero = match[2];
    const letra = match[3];

    const conversion: { [key: string]: string } = { 'X': '0', 'Y': '1', 'Z': '2' };
    const numeroCompleto = conversion[primeraLetra] + numero;

    const letrasValidas = 'TRWAGMYFPDXBNJZSQVHLCKE';
    const letraCalculada = letrasValidas[parseInt(numeroCompleto) % 23];

    if (letra !== letraCalculada) {
      return { nieInvalido: { message: `NIE inválido` } };
    }

    return null;
  };
}

export function documentoEspanolValidator(tipoDocumento: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;

    switch (tipoDocumento) {
      case 'NIF':
        return nifValidator()(control);
      case 'NIE':
        return nieValidator()(control);
      default:
        return { documentoInvalido: { message: 'Tipo de documento no válido' } };
    }
  };
}
