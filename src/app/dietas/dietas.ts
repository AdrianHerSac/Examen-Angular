import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormArray, FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { combineLatest } from 'rxjs';
import ciudadesData from '../shared/ciudades.json';

@Component({
  selector: 'app-dietas',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './dietas.html',
  styleUrl: './dietas.css',
})
export class Dietas implements OnInit {
  dietaForm: FormGroup;
  lineasForm = new FormArray<FormGroup>([]);
  ciudades = ciudadesData;

  constructor(private fb: FormBuilder) {
    this.dietaForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      dni: ['', [Validators.required, this.dniValidator]],
      horaInicio: ['', [Validators.required, Validators.pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)]],
      horaFin: ['', [Validators.required, Validators.pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)]],
      numeroHoras: [0],
      fecha: ['', [Validators.required, Validators.pattern(/^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/), this.dateNotBeforeToday]],
      ciudad: ['', [Validators.required, Validators.minLength(2)]],
      km: [0, [Validators.required, Validators.min(1)]]
    });
  }

  dniValidator(control: FormControl): { [key: string]: boolean } | null {
    const valor = control.value?.toUpperCase() || '';

    const dniPattern = /^[0-9]{8}[A-Z]$/;
    const niePattern = /^[XYZ][0-9]{7}[A-Z]$/;

    if (!dniPattern.test(valor) && !niePattern.test(valor)) {
      return { invalidFormat: true };
    }

    let numero: number;
    const letra = valor.charAt(valor.length - 1);

    if (niePattern.test(valor)) {
      const nieMap: { [key: string]: string } = { 'X': '0', 'Y': '1', 'Z': '2' };
      const letraInicial = valor.charAt(0);
      const numeroStr = nieMap[letraInicial] + valor.substring(1, 8);
      numero = parseInt(numeroStr, 10);
    } else {
      numero = parseInt(valor.substring(0, 8), 10);
    }

    const letrasValidas = 'TRWAGMYFPDXBNJZSQVHLCKE';
    const letraCalculada = letrasValidas.charAt(numero % 23);

    if (letra !== letraCalculada) {
      return { invalidDni: true };
    }

    return null;
  }

  dateNotBeforeToday(control: FormControl): { [key: string]: boolean } | null {
    const fechaStr = control.value;

    if (!fechaStr) {
      return null;
    }

    const datePattern = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
    if (!datePattern.test(fechaStr)) {
      return null;
    }

    const [dia, mes, anio] = fechaStr.split('/').map(Number);
    const fechaIngresada = new Date(anio, mes - 1, dia);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (fechaIngresada < hoy) {
      return { dateBeforeToday: true };
    }

    return null;
  }

  ngOnInit() {
    combineLatest([
      this.dietaForm.get('horaInicio')!.valueChanges,
      this.dietaForm.get('horaFin')!.valueChanges
    ]).subscribe(([horaInicio, horaFin]) => {
      this.calcularNumeroHoras(horaInicio, horaFin);
    });
  }

  calcularNumeroHoras(horaInicio: string, horaFin: string) {
    const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

    if (!timePattern.test(horaInicio) || !timePattern.test(horaFin)) {
      this.dietaForm.patchValue({ numeroHoras: 0 }, { emitEvent: false });
      return;
    }

    const [horasInicio, minutosInicio] = horaInicio.split(':').map(Number);
    const [horasFin, minutosFin] = horaFin.split(':').map(Number);

    const minutosInicioTotal = horasInicio * 60 + minutosInicio;
    const minutosFinTotal = horasFin * 60 + minutosFin;

    let diferenciaMinutos = minutosFinTotal - minutosInicioTotal;
    if (diferenciaMinutos < 0) {
      diferenciaMinutos += 24 * 60;
    }

    const numeroHoras = diferenciaMinutos / 60;

    this.dietaForm.patchValue({ numeroHoras: numeroHoras }, { emitEvent: false });
  }

  agregarDieta() {
    Object.keys(this.dietaForm.controls).forEach(key => {
      this.dietaForm.get(key)?.markAsTouched();
    });

    if (this.dietaForm.valid) {
      const formValues = this.dietaForm.value;
      const nuevaLinea = new FormGroup({
        nombre: new FormControl(formValues.nombre),
        dni: new FormControl(formValues.dni),
        horaInicio: new FormControl(formValues.horaInicio),
        horaFin: new FormControl(formValues.horaFin),
        numeroHoras: new FormControl(formValues.numeroHoras),
        fecha: new FormControl(formValues.fecha),
        ciudad: new FormControl(formValues.ciudad),
        km: new FormControl(formValues.km)
      });

      this.lineasForm.push(nuevaLinea);

      this.dietaForm.patchValue({
        nombre: '',
        dni: '',
        horaInicio: '',
        horaFin: '',
        numeroHoras: 0,
        fecha: '',
        ciudad: '',
        km: 0
      });

      this.dietaForm.get('nombre')?.markAsUntouched();
      this.dietaForm.get('dni')?.markAsUntouched();
      this.dietaForm.get('horaInicio')?.markAsUntouched();
      this.dietaForm.get('horaFin')?.markAsUntouched();
      this.dietaForm.get('numeroHoras')?.markAsUntouched();
      this.dietaForm.get('fecha')?.markAsUntouched();
      this.dietaForm.get('ciudad')?.markAsUntouched();
      this.dietaForm.get('km')?.markAsUntouched();
    }
  }

  borrarLinea(index: number) {
    this.lineasForm.removeAt(index);
  }

  grabar() {
    if (this.lineasForm.controls.length === 0) {
      alert('No hay dietas para guardar');
      return;
    }

    const mensaje = `RESUMEN DE DIETAS\n\n` +
      `====================\n\n` +
      `Nombre: ${this.lineasForm.at(0).value.nombre}\n` +
      `DNI: ${this.lineasForm.at(0).value.dni}\n` +
      `Fecha: ${new Date().toLocaleDateString()}\n` +
      `Fecha Inicio: ${this.lineasForm.at(0).value.horaInicio}\n` +
      `Fecha Fin: ${this.lineasForm.at(0).value.horaFin}\n` +
      `Número de Dietas: ${this.lineasForm.controls.length}\n` +
      `KM Totales: ${this.kmTotales} km\n` +
      `Importe Total: ${this.importeTotal.toFixed(2)}€`;

    alert(mensaje);
  }

  onCiudadChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const ciudadSeleccionada = select.value;

    const ciudad = this.ciudades.find(c => c.ciudad === ciudadSeleccionada);

    if (ciudad) {
      this.dietaForm.patchValue({ km: ciudad.Km });
    }
  }

  get kmTotales(): number {
    return this.lineasForm.controls.reduce((total, linea) => {
      return total + (linea.value.km || 0);
    }, 0);
  }

  get importeTotal(): number {
    return this.kmTotales * 0.23;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.dietaForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getErrorMessage(fieldName: string): string {
    const field = this.dietaForm.get(fieldName);
    if (field?.hasError('required')) {
      return 'Este campo es obligatorio';
    }
    if (field?.hasError('minlength')) {
      return `Mínimo ${field.errors?.['minlength'].requiredLength} caracteres`;
    }
    if (field?.hasError('invalidFormat') && fieldName === 'dni') {
      return 'Formato inválido (DNI: 8 dígitos + letra / NIE: X/Y/Z + 7 dígitos + letra)';
    }
    if (field?.hasError('invalidDni') && fieldName === 'dni') {
      return 'DNI/NIE inválido (letra de control incorrecta)';
    }
    if (field?.hasError('dateBeforeToday') && fieldName === 'fecha') {
      return 'La fecha no puede ser anterior a hoy';
    }
    if (field?.hasError('pattern')) {
      if (fieldName === 'horaInicio' || fieldName === 'horaFin') {
        return 'Formato inválido (HH:MM)';
      }
      if (fieldName === 'fecha') {
        return 'Formato inválido (DD/MM/AAAA)';
      }
    }
    if (field?.hasError('min')) {
      return 'El valor debe ser mayor que 0';
    }
    return '';
  }
}
