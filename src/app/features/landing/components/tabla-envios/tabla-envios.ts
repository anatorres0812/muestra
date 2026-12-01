
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Envio {
  id: number;
  codigo: string;
  remitente: string;
  destinatario: string;
  documento: string;
  telefono: string;
  peso: number;
  tipoServicio: string;
  departamento: string;
  provincia: string;
  distrito: string;
  direccion: string;
  estado: string;
  fecha: string;
  activo: boolean;
}

@Component({
  selector: 'app-tabla-envios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tabla-envios.html',
  styleUrl: './tabla-envios.css'
})
export class TablaEnviosComponent implements OnInit {

  envios: Envio[] = [];
  busqueda = '';
  filtroEstado = '';
  filtroDepartamento = '';
  mostrarInactivos = false;

  envioSeleccionado: Envio | null = null;
  mostrarDetalle = false;

  ngOnInit(): void {
    this.cargarEnvios();
  }

  private cargarEnvios(): void {
    const guardados = localStorage.getItem('valexpress_envios');

    if (guardados) {
      try {
        const datos = JSON.parse(guardados);

        if (Array.isArray(datos)) {
          this.envios = datos;
          return;
        }
      } catch {
        console.error('Error al cargar los envíos guardados.');
      }
    }

    this.envios = this.obtenerDatosIniciales();
    this.guardarEnvios();
  }

  private obtenerDatosIniciales(): Envio[] {
    const datos = [
      ['VE-20260001', 'Carlos Mendoza', 'Ana Torres', '12345678', '987654321', 2.5, 'Express', 'Lima', 'Lima', 'Miraflores', 'Av. Principal 123', 'En tránsito'],
      ['VE-20260002', 'María López', 'Pedro García', '23456789', '986543210', 1.2, 'Estándar', 'Arequipa', 'Arequipa', 'Cayma', 'Calle Central 456', 'Pendiente'],
      ['VE-20260003', 'Luis Ramírez', 'Sofía Castro', '34567890', '985432109', 4.0, 'Express', 'Cusco', 'Cusco', 'Wanchaq', 'Jr. Los Andes 789', 'Entregado'],
      ['VE-20260004', 'Jorge Pérez', 'Lucía Flores', '45678901', '984321098', 3.5, 'Estándar', 'Piura', 'Piura', 'Castilla', 'Av. Grau 234', 'Pendiente'],
      ['VE-20260005', 'Rosa Díaz', 'Miguel Rojas', '56789012', '983210987', 5.0, 'Prioritario', 'La Libertad', 'Trujillo', 'Trujillo', 'Jr. Unión 567', 'En tránsito'],
      ['VE-20260006', 'Elena Ruiz', 'Diego Vargas', '67890123', '982109876', 1.8, 'Express', 'Lima', 'Lima', 'Surco', 'Av. Primavera 890', 'Entregado'],
      ['VE-20260007', 'Pedro Silva', 'Carmen León', '78901234', '981098765', 2.0, 'Estándar', 'Junín', 'Huancayo', 'El Tambo', 'Jr. Real 321', 'Cancelado'],
      ['VE-20260008', 'Mario Torres', 'Valeria Cruz', '89012345', '980987654', 6.5, 'Prioritario', 'Lambayeque', 'Chiclayo', 'Chiclayo', 'Av. Balta 654', 'En tránsito'],
      ['VE-20260009', 'Daniel Vega', 'Paola Reyes', '90123456', '979876543', 1.0, 'Express', 'Lima', 'Lima', 'San Isidro', 'Calle Los Olivos 987', 'Entregado'],
      ['VE-20260010', 'Andrés Soto', 'Laura Medina', '01234567', '978765432', 3.2, 'Estándar', 'Ica', 'Ica', 'Ica', 'Av. San Martín 159', 'Pendiente']
    ];

    return datos.map((d, i) => ({
      id: i + 1,
      codigo: String(d[0]),
      remitente: String(d[1]),
      destinatario: String(d[2]),
      documento: String(d[3]),
      telefono: String(d[4]),
      peso: Number(d[5]),
      tipoServicio: String(d[6]),
      departamento: String(d[7]),
      provincia: String(d[8]),
      distrito: String(d[9]),
      direccion: String(d[10]),
      estado: String(d[11]),
      fecha: new Date(Date.now() - i * 86400000).toISOString(),
      activo: true
    }));
  }

  private guardarEnvios(): void {
    localStorage.setItem('valexpress_envios', JSON.stringify(this.envios));
  }

  get enviosFiltrados(): Envio[] {
    const termino = this.busqueda.trim().toLowerCase();

    return this.envios
      .filter(e => e.activo !== this.mostrarInactivos)
      .filter(e => {
        const coincideBusqueda =
          !termino ||
          e.codigo.toLowerCase().includes(termino) ||
          e.destinatario.toLowerCase().includes(termino) ||
          e.remitente.toLowerCase().includes(termino) ||
          e.documento.includes(termino);

        const coincideEstado =
          !this.filtroEstado || e.estado === this.filtroEstado;

        const coincideDepartamento =
          !this.filtroDepartamento ||
          e.departamento === this.filtroDepartamento;

        return coincideBusqueda && coincideEstado && coincideDepartamento;
      })
      .sort((a, b) =>
        new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
      );
  }

  get totalActivos(): number {
    return this.envios.filter(e => e.activo).length;
  }

  get totalInactivos(): number {
    return this.envios.filter(e => !e.activo).length;
  }

  get totalEntregados(): number {
    return this.envios.filter(e => e.activo && e.estado === 'Entregado').length;
  }

  get totalTransito(): number {
    return this.envios.filter(e => e.activo && e.estado === 'En tránsito').length;
  }

  get departamentos(): string[] {
    return [...new Set(this.envios.map(e => e.departamento))].sort();
  }

  verDetalle(envio: Envio): void {
    this.envioSeleccionado = envio;
    this.mostrarDetalle = true;
  }

  cerrarDetalle(): void {
    this.mostrarDetalle = false;
    this.envioSeleccionado = null;
  }

  cambiarEstado(envio: Envio, estado: string): void {
    const estados = ['Pendiente', 'En tránsito', 'Entregado', 'Cancelado'];

    if (!estados.includes(estado)) {
      alert('Estado de envío no válido.');
      return;
    }

    envio.estado = estado;
    this.guardarEnvios();
  }

  eliminarEnvio(envio: Envio): void {
    if (!envio.activo) return;

    const confirmar = confirm(
      `¿Deseas eliminar el envío ${envio.codigo}?`
    );

    if (!confirmar) return;

    envio.activo = false;
    this.guardarEnvios();
  }

  restaurarEnvio(envio: Envio): void {
    if (envio.activo) return;

    envio.activo = true;
    this.guardarEnvios();
  }

  limpiarFiltros(): void {
    this.busqueda = '';
    this.filtroEstado = '';
    this.filtroDepartamento = '';
  }

  cambiarVista(inactivos: boolean): void {
    this.mostrarInactivos = inactivos;
    this.limpiarFiltros();
  }

  exportarCSV(): void {
    const encabezados = [
      'Código', 'Remitente', 'Destinatario', 'Documento',
      'Teléfono', 'Peso', 'Servicio', 'Departamento',
      'Provincia', 'Distrito', 'Dirección', 'Estado', 'Fecha'
    ];

    const filas = this.enviosFiltrados.map(e => [
      e.codigo, e.remitente, e.destinatario, e.documento,
      e.telefono, e.peso, e.tipoServicio, e.departamento,
      e.provincia, e.distrito, e.direccion, e.estado, e.fecha
    ]);

    const contenido = [encabezados, ...filas]
      .map(fila => fila.map(valor =>
        `"${String(valor).replace(/"/g, '""')}"`
      ).join(';'))
      .join('\n');

    const blob = new Blob(['\uFEFF' + contenido], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');

    enlace.href = url;
    enlace.download = 'ValExpress-envios.csv';
    enlace.click();

    URL.revokeObjectURL(url);
  }

}
