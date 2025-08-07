import { Storage } from '@ionic/storage';

export interface Registro {
  id: string;
  nombre?: string;
  edad?: number;
  nacionalidad?: string;
  fechaHora: string;
  ubicacionGPS?: {
    lat: number;
    lng: number;
  };
  descripcion: string;
  foto?: string;
  notaVoz?: string;
}

export class DatabaseService {
  private static storage: Storage | null = null;

  static async init(): Promise<void> {
    if (!this.storage) {
      this.storage = new Storage();
      await this.storage.create();
    }
  }

  static async saveRegistro(registro: Registro): Promise<void> {
    if (!this.storage) await this.init();

    // Generar ID único si no existe
    if (!registro.id) {
      registro.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    }

    const registros = await this.getAllRegistros();
    registros.push(registro);

    await this.storage?.set('registros', registros);
  }

  static async getAllRegistros(): Promise<Registro[]> {
    if (!this.storage) await this.init();

    const registros = await this.storage?.get('registros');
    return registros || [];
  }

  static async getRegistroById(id: string): Promise<Registro | null> {
    const registros = await this.getAllRegistros();
    return registros.find(r => r.id === id) || null;
  }

  static async updateRegistro(registro: Registro): Promise<void> {
    const registros = await this.getAllRegistros();
    const index = registros.findIndex(r => r.id === registro.id);

    if (index !== -1) {
      registros[index] = registro;
      await this.storage?.set('registros', registros);
    }
  }

  static async deleteRegistro(id: string): Promise<void> {
    const registros = await this.getAllRegistros();
    const filteredRegistros = registros.filter(r => r.id !== id);
    await this.storage?.set('registros', filteredRegistros);
  }

  static async clearAll(): Promise<void> {
    if (!this.storage) await this.init();
    await this.storage?.clear();
  }

  static async getEstadisticas() {
    const registros = await this.getAllRegistros();
    return {
      total: registros.length,
      conFoto: registros.filter(r => r.foto).length,
      conNotaVoz: registros.filter(r => r.notaVoz).length,
      conUbicacion: registros.filter(r => r.ubicacionGPS).length
    };
  }
}
