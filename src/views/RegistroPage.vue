<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-menu-button color="light"></ion-menu-button>
        </ion-buttons>
        <ion-title>Nuevo Registro</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form @submit.prevent="guardarRegistro">
        <ion-card>
          <ion-card-header>
            <ion-card-title>
              <ion-icon :icon="personAdd" style="margin-right: 8px;"></ion-icon>
              Datos de la Persona
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <!-- Nombre -->
            <ion-item>
              <ion-input
                v-model="registro.nombre"
                label="Nombre (si lo conoce)"
                label-placement="floating"
                placeholder="Ingrese el nombre"
                clear-input
              ></ion-input>
            </ion-item>

            <!-- Edad -->
            <ion-item>
              <ion-input
                v-model.number="registro.edad"
                label="Edad Estimada"
                label-placement="floating"
                type="number"
                placeholder="0"
                min="1"
                max="120"
                clear-input
              ></ion-input>
            </ion-item>

            <!-- Nacionalidad -->
            <ion-item>
              <ion-select
                v-model="registro.nacionalidad"
                label="Nacionalidad"
                label-placement="floating"
                placeholder="Seleccione..."
              >
                <ion-select-option value="Haitiana">🇭🇹 Haitiana</ion-select-option>
                <ion-select-option value="Venezolana">🇻🇪 Venezolana</ion-select-option>
                <ion-select-option value="Colombiana">🇨🇴 Colombiana</ion-select-option>
                <ion-select-option value="Cubana">🇨🇺 Cubana</ion-select-option>
                <ion-select-option value="Otra">🌎 Otra</ion-select-option>
              </ion-select>
            </ion-item>
          </ion-card-content>
        </ion-card>

        <ion-card>
          <ion-card-header>
            <ion-card-title>
              <ion-icon :icon="informationCircle" style="margin-right: 8px;"></ion-icon>
              Información del Encuentro
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <!-- Descripción -->
            <ion-item>
              <ion-textarea
                v-model="registro.descripcion"
                label="Descripción del Encuentro *"
                label-placement="floating"
                placeholder="Describa las circunstancias del encuentro..."
                rows="4"
                required
              ></ion-textarea>
            </ion-item>

            <!-- Fecha y hora (automática) -->
            <ion-item>
              <ion-label>
                <h3>📅 Fecha y Hora del Registro</h3>
                <p>{{ fechaHoraFormateada }}</p>
              </ion-label>
            </ion-item>
          </ion-card-content>
        </ion-card>

        <ion-card>
          <ion-card-header>
            <ion-card-title>
              <ion-icon :icon="camera" style="margin-right: 8px;"></ion-icon>
              Evidencias (Opcional)
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <!-- Botones de captura -->
            <ion-grid>
              <ion-row>
                <ion-col size="6">
                  <ion-button
                    expand="block"
                    fill="outline"
                    color="primary"
                    @click.prevent="tomarFoto"
                  >
                    <ion-icon :icon="camera" slot="start"></ion-icon>
                    Foto
                  </ion-button>
                </ion-col>
                <ion-col size="6">
                  <ion-button
                    expand="block"
                    fill="outline"
                    color="secondary"
                    @click.prevent="obtenerUbicacion"
                  >
                    <ion-icon :icon="location" slot="start"></ion-icon>
                    GPS
                  </ion-button>
                </ion-col>
              </ion-row>
              <ion-row>
                <ion-col size="12">
                  <ion-button
                    expand="block"
                    fill="outline"
                    color="tertiary"
                    @click.prevent="grabarNota"
                  >
                    <ion-icon :icon="mic" slot="start"></ion-icon>
                    {{ grabando ? 'Detener Grabación' : 'Nota de Voz' }}
                  </ion-button>
                </ion-col>
              </ion-row>
            </ion-grid>

            <!-- Vista previa de foto -->
            <div v-if="registro.foto" class="foto-preview">
              <h4>📷 Foto Capturada:</h4>
              <img :src="registro.foto" alt="Foto del individuo" />
              <ion-button fill="clear" color="danger" size="small" @click="eliminarFoto">
                <ion-icon :icon="trash" slot="icon-only"></ion-icon>
              </ion-button>
            </div>

            <!-- Ubicación GPS -->
            <div v-if="registro.ubicacionGPS" class="ubicacion-info">
              <h4>📍 Ubicación GPS:</h4>
              <p>Latitud: {{ registro.ubicacionGPS.lat.toFixed(6) }}</p>
              <p>Longitud: {{ registro.ubicacionGPS.lng.toFixed(6) }}</p>
              <ion-button fill="clear" color="danger" size="small" @click="eliminarUbicacion">
                <ion-icon :icon="trash" slot="icon-only"></ion-icon>
              </ion-button>
            </div>

            <!-- Nota de voz -->
            <div v-if="registro.notaVoz" class="nota-voz-info">
              <h4>🎤 Nota de Voz:</h4>
              <p>Duración: {{ duracionNota }} segundos</p>
              <ion-button fill="clear" color="danger" size="small" @click="eliminarNota">
                <ion-icon :icon="trash" slot="icon-only"></ion-icon>
              </ion-button>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- Botones de acción -->
        <ion-button
          expand="block"
          type="submit"
          color="success"
          size="large"
          :disabled="!registro.descripcion.trim()"
        >
          <ion-icon :icon="save" slot="start"></ion-icon>
          Guardar Registro
        </ion-button>

        <ion-button expand="block" fill="outline" color="medium" @click="limpiarFormulario">
          <ion-icon :icon="refresh" slot="start"></ion-icon>
          Limpiar Formulario
        </ion-button>
      </form>

      <!-- Loading -->
      <ion-loading :is-open="cargando" message="Procesando..."></ion-loading>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  personAdd,
  informationCircle,
  camera,
  location,
  mic,
  save,
  refresh,
  trash
} from 'ionicons/icons';
import {
  toastController,
  alertController
} from '@ionic/vue';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { DatabaseService, Registro } from '../services/database.service';

const router = useRouter();

const cargando = ref(false);
const grabando = ref(false);
const duracionNota = ref(0);

const registro = reactive<Registro>({
  id: '',
  nombre: '',
  edad: undefined,
  nacionalidad: '',
  fechaHora: new Date().toISOString(),
  descripcion: '',
  foto: '',
  notaVoz: '',
  ubicacionGPS: undefined
});

const fechaHoraFormateada = computed(() => {
  return new Date(registro.fechaHora).toLocaleString('es-DO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
});

const tomarFoto = async () => {
  try {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera
    });

    if (image.dataUrl) {
      registro.foto = image.dataUrl;
      const toast = await toastController.create({
        message: '📷 Foto capturada exitosamente',
        duration: 2000,
        color: 'success'
      });
      await toast.present();
    }
  } catch (error) {
    const toast = await toastController.create({
      message: '❌ Error al capturar la foto',
      duration: 2000,
      color: 'danger'
    });
    await toast.present();
  }
};

const obtenerUbicacion = async () => {
  try {
    cargando.value = true;

    const coordinates = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000
    });

    registro.ubicacionGPS = {
      lat: coordinates.coords.latitude,
      lng: coordinates.coords.longitude
    };

    const toast = await toastController.create({
      message: '📍 Ubicación GPS obtenida',
      duration: 2000,
      color: 'success'
    });
    await toast.present();
  } catch (error) {
    const toast = await toastController.create({
      message: '❌ No se pudo obtener la ubicación GPS',
      duration: 3000,
      color: 'warning'
    });
    await toast.present();
  } finally {
    cargando.value = false;
  }
};

const grabarNota = async () => {
  if (grabando.value) {
    // Detener grabación simulada
    grabando.value = false;
    registro.notaVoz = 'nota_grabada_' + Date.now();
    duracionNota.value = Math.floor(Math.random() * 30) + 5; // Simulación duración
    
    const toast = await toastController.create({
      message: '🎤 Nota de voz guardada',
      duration: 2000,
      color: 'success'
    });
    await toast.present();
  } else {
    // Iniciar grabación simulada con confirmación
    const alert = await alertController.create({
      header: '🎤 Grabación de Nota de Voz',
      message: 'La grabación de voz está simulada en esta versión demo. ¿Desea continuar?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Grabar',
          handler: () => {
            grabando.value = true;
            setTimeout(() => {
              if (grabando.value) {
                grabarNota(); // Auto-detener después de 10 seg
              }
            }, 10000);
          }
        }
      ]
    });
    await alert.present();
  }
};

const eliminarFoto = () => {
  registro.foto = '';
};

const eliminarUbicacion = () => {
  registro.ubicacionGPS = undefined;
};

const eliminarNota = () => {
  registro.notaVoz = '';
  duracionNota.value = 0;
};

const limpiarFormulario = () => {
  Object.assign(registro, {
    id: '',
    nombre: '',
    edad: undefined,
    nacionalidad: '',
    fechaHora: new Date().toISOString(),
    descripcion: '',
    foto: '',
    notaVoz: '',
    ubicacionGPS: undefined
  });
  duracionNota.value = 0;
  grabando.value = false;
};

const guardarRegistro = async () => {
  if (!registro.descripcion.trim()) {
    const toast = await toastController.create({
      message: '⚠️ La descripción del encuentro es obligatoria',
      duration: 3000,
      color: 'warning'
    });
    await toast.present();
    return;
  }

  try {
    cargando.value = true;

    // Generar ID único para el registro
    registro.id = crypto.randomUUID?.() ?? (Date.now().toString() + Math.random().toString(36).substr(2, 9));

    await DatabaseService.saveRegistro({ ...registro });

    const toast = await toastController.create({
      message: '✅ Registro guardado exitosamente',
      duration: 3000,
      color: 'success'
    });
    await toast.present();

    // Limpiar formulario y redirigir a listado
    limpiarFormulario();
    router.push('/listado');
  } catch (error) {
    const toast = await toastController.create({
      message: '❌ Error al guardar el registro',
      duration: 3000,
      color: 'danger'
    });
    await toast.present();
  } finally {
    cargando.value = false;
  }
};
</script>

<style scoped>
.foto-preview {
  text-align: center;
  margin-top: 20px;
  padding: 15px;
  border: 2px dashed var(--ion-color-primary);
  border-radius: 10px;
}

.foto-preview img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
  margin: 10px 0;
}

.ubicacion-info,
.nota-voz-info {
  margin-top: 15px;
  padding: 15px;
  background-color: var(--ion-color-light);
  border-radius: 8px;
}

.ubicacion-info h4,
.nota-voz-info h4 {
  margin: 0 0 10px 0;
  color: var(--ion-color-primary);
}

.ubicacion-info p,
.nota-voz-info p {
  margin: 5px 0;
  font-family: monospace;
}

ion-button[type='submit'] {
  margin-top: 20px;
}

ion-button[fill='outline'] {
  margin-top: 10px;
}
</style>
