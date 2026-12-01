
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Envio {
  codigo: string;
  remitente: string;
  telefono: string;
  destinatario: string;
  tipoDocumento: string;
  documento: string;
  peso: number;
  tipoServicio: string;
  departamento: string;
  provincia: string;
  distrito: string;
  direccion: string;
  estado: string;
  fechaRegistro: string;
  estadoRegistro: 'ACTIVO' | 'INACTIVO';
}

@Component({
  selector: 'app-formulario-envio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './formulario-envio.html',
  styleUrl: './formulario-envio.css'
})
export class FormularioEnvioComponent {

  @Output() envioRegistrado = new EventEmitter<Envio>();

  error = '';
  exito = '';
  mostrarCodigo = '';

  envio: Envio = this.nuevoEnvio();

  private nuevoEnvio(): Envio {
    return {
      codigo: '',
      remitente: '',
      telefono: '',
      destinatario: '',
      tipoDocumento: 'DNI',
      documento: '',
      peso: 0,
      tipoServicio: '',
      departamento: '',
      provincia: '',
      distrito: '',
      direccion: '',
      estado: 'Pendiente',
      fechaRegistro: '',
      estadoRegistro: 'ACTIVO'
    };
  }

  generarCodigo(): string {
    const marcaTiempo = Date.now().toString(36).toUpperCase();
    const aleatorio = Math.random().toString(36).substring(2, 7).toUpperCase();

    return `VEX-${marcaTiempo}-${aleatorio}`;
  }

  validar(): boolean {

    this.error = '';
    this.exito = '';

    const e = this.envio;

    if (
      !e.remitente.trim() ||
      !e.telefono.trim() ||
      !e.destinatario.trim() ||
      !e.documento.trim() ||
      !e.tipoServicio ||
      !e.departamento.trim() ||
      !e.provincia.trim() ||
      !e.distrito.trim() ||
      !e.direccion.trim()
    ) {
      this.error = 'Completa todos los campos obligatorios.';
      return false;
    }

    const nombreValido = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]{3,100}$/;

    if (!nombreValido.test(e.remitente.trim())) {
      this.error = 'El nombre del remitente no es válido.';
      return false;
    }

    if (!nombreValido.test(e.destinatario.trim())) {
      this.error = 'El nombre del destinatario no es válido.';
      return false;
    }

    if (!/^\d{9}$/.test(e.telefono)) {
      this.error = 'El teléfono debe contener exactamente 9 dígitos.';
      return false;
    }

    const longitud = e.tipoDocumento === 'DNI' ? 8 : 11;

    if (!new RegExp(`^\\d{${longitud}}$`).test(e.documento)) {
      this.error = `El ${e.tipoDocumento} debe contener ${longitud} dígitos.`;
      return false;
    }

    if (
      !Number.isFinite(Number(e.peso)) ||
      Number(e.peso) <= 0 ||
      Number(e.peso) > 100
    ) {
      this.error = 'El peso debe ser mayor que 0 y máximo 100 kg.';
      return false;
    }

    if (e.direccion.trim().length < 5) {
      this.error = 'La dirección debe contener al menos 5 caracteres.';
      return false;
    }

    if (e.departamento.trim().length < 2 ||
        e.provincia.trim().length < 2 ||
        e.distrito.trim().length < 2) {
      this.error = 'Verifica los datos de ubicación.';
      return false;
    }

    return true;
  }

  registrarEnvio(): void {

    if (!this.validar()) {
      return;
    }

    const nuevo: Envio = {
      ...this.envio,
      codigo: this.generarCodigo(),
      peso: Number(this.envio.peso),
      remitente: this.envio.remitente.trim(),
      destinatario: this.envio.destinatario.trim(),
      direccion: this.envio.direccion.trim(),
      departamento: this.envio.departamento.trim(),
      provincia: this.envio.provincia.trim(),
      distrito: this.envio.distrito.trim(),
      fechaRegistro: new Date().toISOString(),
      estado: 'Pendiente',
      estadoRegistro: 'ACTIVO'
    };

    this.envioRegistrado.emit(nuevo);

    this.mostrarCodigo = nuevo.codigo;
    this.exito = '¡Envío registrado correctamente!';

    this.envio = this.nuevoEnvio();
  }

  limpiarFormulario(): void {
    this.envio = this.nuevoEnvio();
    this.error = '';
    this.exito = '';
    this.mostrarCodigo = '';
  }

}
