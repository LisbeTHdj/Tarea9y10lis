<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-menu-button color="light"></ion-menu-button>
        </ion-buttons>
        <ion-title>Registros ({{ registros.length }})</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="cargarRegistros">
            <ion-icon :icon="refresh" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- Barra de búsqueda -->
      <ion-searchbar
        v-model="termBusqueda"
        placeholder="Buscar por nombre, nacionalidad..."
        @ionInput="filtrarRegistros"
        show-clear-button="focus">
      </ion-searchbar>

      <!-- Lista vacía -->
      <div v-if="registrosFiltrados.length === 0" class="empty-state">
        <ion-icon :icon="documentText" size="large" color="medium"></ion-icon>
        <h2>{{ termBusqueda ? 'Sin resultados' : 'No hay registros' }}</h2>
        <p v-if="!termBusqueda">Aún no se han registrado personas. Utilice el botón "Nuevo Registro" para agregar el primer caso.</p>
        <p v-else>No se encontraron registros que coincidan con la búsqueda.</p>
        
        <ion-button 
          v-if="!termBusqueda"
          router-link="/registro" 
          color="primary">
          <ion-icon :icon="addCircle" slot="start"></ion-icon>
          Nuevo Registro
        </ion-button>
      </div>

      <!-- Lista de registros -->
      <div v-else>
        <!-- Filtros rápidos -->
        <ion-segment v-model="filtroActivo" @ionChange="aplicarFiltro">
          <ion-segment-button value="todos">
            <ion-label>Todos</ion-label>
          </ion-segment-button>
          <ion-segment-button value="conFoto">
            <ion-label>Con Foto</ion-label>
          </ion-segment-button>
          <ion-segment-button value="conGPS">
            <ion-label>Con GPS</ion-label>
          </ion-segment-button>
        </ion-segment>

        <ion-list>
          <ion-item-sliding v-for="registro in registrosFiltrados" :key="registro.id">
            <ion-item @click="verDetalle(registro.id)" button detail="true">
              <!-- Avatar con inicial -->
              <ion-avatar slot="start">
                <div class="avatar-inicial" :style="{ backgroundColor: getColorAvatar(registro.nacionalidad) }">
                  {{ getInicialAvatar(registro) }}
                </div>
              </ion-avatar>

              <ion-label>
                <h2>
                  {{ registro.nombre || 'Sin nombre' }}
                  <ion-chip v-if="registro.edad" color="primary" style="margin-left: 8px;">
                    {{ registro.edad }} años
                  </ion-chip>
                </h2>
                
                <p>
                  <ion-icon :icon="flagOutline" style="margin-right: 4px;"></ion-icon>
                  {{ registro.nacionalidad || 'Nacionalidad no especificada' }}
                </p>
                
                <p>
                  <ion-icon :icon="timeOutline" style="margin-right: 4px;"></ion-icon>
                  {{ formatearFecha(registro.fechaHora) }}
                </p>
                
                <p class="descripcion-preview">{{ registro.descripcion.substring(0, 80) }}{{ registro.descripcion.length > 80 ? '...' : '' }}</p>
              </ion-label>

              <!-- Indicadores -->
              <ion-note slot="end" class="indicadores">
                <div class="indicadores-grid">
                  <ion-icon v-if="registro.foto" :icon="camera" color="success"></ion-icon>
                  <ion-icon v-if="registro.ubicacionGPS" :icon="location" color="primary"></ion-icon>
                  <ion-icon v-if="registro.notaVoz" :icon="mic" color="warning"></ion-icon>
                </div>
              </ion-note>
            </ion-item>

            <!-- Botones deslizables -->
            <ion-item-options side="end">
              <ion-item-option @click="editarRegistro(registro)" color="warning">
                <ion-icon :icon="createOutline" slot="icon-only"></ion-icon>
              </ion-item-option>
              <ion-item-option @click="eliminarRegistro(registro)" color="danger">
                <ion-icon :icon="trash" slot="icon-only"></ion-icon>
              </ion-item-option>
            </ion-item-options>
          </ion-item-sliding>
        </ion-list>
      </div>

      <!-- FAB -->
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button color="primary" router-link="/registro">
          <ion-icon :icon="add"></ion-icon>
        </ion-fab-button>
      </ion-fab>

      <!-- Loading -->
      <ion-loading
        :is-open="cargando"
        message="Cargando registros..."
      ></ion-loading>

      <!-- Alert para eliminar -->
      <ion-alert
        :is-open="mostrarAlertEliminar"
        header="⚠️ Confirmar Eliminación"
        :message="`¿Está seguro que desea eliminar el registro de ${registroAEliminar?.nombre || 'esta persona'}?`"
        :buttons="alertButtonsEliminar"
        @didDismiss="mostrarAlertEliminar = false">
      </ion-alert>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonMenuButton,
  IonSearchbar,
  IonList,
  IonItem,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonLabel,
  IonAvatar,
  IonIcon,
  IonNote,
  IonChip,
  IonFab,
  IonFabButton,
  IonSegment,
  IonSegmentButton,
  IonLoading,
  IonAlert,
  toastController
} from '@ionic/vue';
import {
  refresh,
  documentText,
  addCircle,
  camera,
  location,
  mic,
  flagOutline,
  timeOutline,
  add,
  createOutline,
  trash
} from 'ionicons/icons';
import { DatabaseService, Registro } from '../services/database.service';

const router = useRouter();

const registros = ref<Registro[]>([]);
const termBusqueda = ref('');
const filtroActivo = ref('todos');
const cargando = ref(false);
const mostrarAlertEliminar = ref(false);
const registroAEliminar = ref<Registro | null>(null);

const coloresAvatar = [
  '#3880ff', '#10dc60', '#ffce00', '#f04141', 
  '#7044ff', '#10d4aa', '#ff6600', '#c5000a'
];

const registrosFiltrados = computed(() => {
  let resultados = [...registros.value];
  
  // Filtrar por término de búsqueda
  if (termBusqueda.value.trim()) {
    const term = termBusqueda.value.toLowerCase().trim();
    resultados = resultados.filter(r => 
      (r.nombre?.toLowerCase() || '').includes(term) ||
      (r.nacionalidad?.toLowerCase() || '').includes(term) ||
      r.descripcion.toLowerCase().includes(term)
    );
  }
  
  // Aplicar filtro activo
  switch (filtroActivo.value) {
    case 'conFoto':
      resultados = resultados.filter(r => r.foto);
      break;
    case 'conGPS':
      resultados = resultados.filter(r => r.ubicacionGPS);
      break;
    default:
      // todos
      break;
  }
  
  // Ordenar por fecha más reciente
  return resultados.sort((a, b) => 
    new Date(b.fechaHora).getTime() - new Date(a.fechaHora).getTime()
  );
});

const alertButtonsEliminar = [
  {
    text: 'Cancelar',
    role: 'cancel'
  },
  {
    text: 'Eliminar',
    role: 'confirm',
    handler: async () => {
      if (registroAEliminar.value) {
        try {
          await DatabaseService.deleteRegistro(registroAEliminar.value.id);
          await cargarRegistros();
          
          const toast = await toastController.create({
            message: '✅ Registro eliminado',
            duration: 2000,
            color: 'success'
          });
          await toast.present();
        } catch (error) {
          const toast = await toastController.create({
            message: '❌ Error al eliminar el registro',
            duration: 2000,
            color: 'danger'
          });
          await toast.present();
        }
        registroAEliminar.value = null;
      }
    }
  }
];

const cargarRegistros = async () => {
  try {
    cargando.value = true;
    registros.value = await DatabaseService.getAllRegistros();
  } catch (error) {
    const toast = await toastController.create({
      message: '❌ Error al cargar los registros',
      duration: 2000,
      color: 'danger'
    });
    await toast.present();
  } finally {
    cargando.value = false;
  }
};

const filtrarRegistros = () => {
  // La reactividad de computed se encarga del filtrado
};

const aplicarFiltro = () => {
  // La reactividad de computed se encarga del filtrado
};

const verDetalle = (id: string) => {
  router.push(`/detalle/${id}`);
};

const editarRegistro = (registro: Registro) => {
  // En una implementación completa, se podría abrir un modal de edición
  // Por ahora, solo mostraremos los detalles
  verDetalle(registro.id);
};

const eliminarRegistro = (registro: Registro) => {
  registroAEliminar.value = registro;
  mostrarAlertEliminar.value = true;
};

const getColorAvatar = (nacionalidad?: string): string => {
  if (!nacionalidad) return coloresAvatar[0];
  
  const index = nacionalidad.length % coloresAvatar.length;
  return coloresAvatar[index];
};

const getInicialAvatar = (registro: Registro): string => {
  if (registro.nombre) {
    return registro.nombre.charAt(0).toUpperCase();
  }
  if (registro.nacionalidad) {
    return registro.nacionalidad.charAt(0).toUpperCase();
  }
  return '?';
};

const formatearFecha = (fechaISO: string): string => {
  const fecha = new Date(fechaISO);
  const ahora = new Date();
  const diferencia = ahora.getTime() - fecha.getTime();
  const minutos = Math.floor(diferencia / (1000 * 60));
  const horas = Math.floor(diferencia / (1000 * 60 * 60));
  const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
  
  if (minutos < 1) return 'Hace un momento';
  if (minutos < 60) return `Hace ${minutos} min`;
  if (horas < 24) return `Hace ${horas}h`;
  if (dias < 7) return `Hace ${dias} día${dias > 1 ? 's' : ''}`;
  
  return fecha.toLocaleDateString('es-DO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

onMounted(() => {
  cargarRegistros();
});
</script>

<style scoped>
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--ion-color-medium);
}

.empty-state ion-icon {
  margin-bottom: 20px;
}

.empty-state h2 {
  font-size: 1.5rem;
  margin: 20px 0;
}

.empty-state p {
  margin: 20px 0;
  line-height: 1.5;
}

.avatar-inicial {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 1.2rem;
  border-radius: 50%;
}

.descripcion-preview {
  font-style: italic;
  color: var(--ion-color-medium);
  margin-top: 5px;
}

.indicadores {
  display: flex;
  align-items: center;
}

.indicadores-grid {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.indicadores-grid ion-icon {
  font-size: 1.1rem;
}

ion-segment {
  margin: 10px 16px;
}

ion-chip {
  font-size: 0.8rem;
  height: 24px;
}

ion-item-sliding ion-item {
  --padding-start: 16px;
}

ion-searchbar {
  padding: 8px 16px 0;
}
</style>