<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-menu-button color="light"></ion-menu-button>
        </ion-buttons>
        <ion-title>Control Migratorio RD 🇩🇴</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Inicio</ion-title>
        </ion-toolbar>
      </ion-header>

      <div class="container">
        <ion-card class="welcome-card">
          <ion-card-header>
            <ion-card-title>
              <ion-icon :icon="shieldCheckmark" style="margin-right: 8px;"></ion-icon>
              Bienvenido Agente
            </ion-card-title>
            <ion-card-subtitle>Sistema de Control Migratorio</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <p>
              Esta aplicación le permite registrar de forma rápida y segura los datos de personas
              indocumentadas detectadas en operativos de campo.
            </p>
          </ion-card-content>
        </ion-card>

        <ion-card>
          <ion-card-header>
            <ion-card-title>
              <ion-icon :icon="statsChart" style="margin-right: 8px;"></ion-icon>
              Estadísticas del Día
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-grid>
              <ion-row>
                <ion-col size="6">
                  <div class="stat-item">
                    <h2>{{ estadisticas.total }}</h2>
                    <p>Totales</p>
                  </div>
                </ion-col>
                <ion-col size="6">
                  <div class="stat-item">
                    <h2>{{ estadisticas.conFoto }}</h2>
                    <p>Con Foto</p>
                  </div>
                </ion-col>
                <ion-col size="6">
                  <div class="stat-item">
                    <h2>{{ estadisticas.conNotaVoz }}</h2>
                    <p>Con Nota</p>
                  </div>
                </ion-col>
                <ion-col size="6">
                  <div class="stat-item">
                    <h2>{{ estadisticas.conUbicacion }}</h2>
                    <p>Con GPS</p>
                  </div>
                </ion-col>
              </ion-row>
            </ion-grid>
          </ion-card-content>
        </ion-card>

        <ion-card>
          <ion-card-header>
            <ion-card-title>
              <ion-icon :icon="flashOutline" style="margin-right: 8px;"></ion-icon>
              Acciones Rápidas
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-button
              expand="block"
              color="primary"
              size="large"
              router-link="/registro"
              style="margin-bottom: 10px"
            >
              <ion-icon :icon="addCircle" slot="start"></ion-icon>
              Nuevo Registro
            </ion-button>

            <ion-button
              expand="block"
              color="secondary"
              fill="outline"
              router-link="/listado"
            >
              <ion-icon :icon="list" slot="start"></ion-icon>
              Ver Listado
            </ion-button>
          </ion-card-content>
        </ion-card>

        <ion-card color="light">
          <ion-card-header>
            <ion-card-title>
              <ion-icon :icon="warningOutline" style="margin-right: 8px;"></ion-icon>
              Seguridad
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <p>
              🔐 Al finalizar su jornada, utilice la función "Borrar Todo" desde el menú para
              eliminar la información del dispositivo.
            </p>
          </ion-card-content>
        </ion-card>

        <div class="footer-info">
          <p class="ion-text-center">
            <ion-icon :icon="locationOutline"></ion-icon>
            República Dominicana - Sistema Offline
          </p>
          <p class="ion-text-center ion-color-medium">
            Versión 1.0 - Sin conexión a Internet
          </p>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonIcon,
  IonButton,
  IonGrid,
  IonRow,
  IonCol,
} from '@ionic/vue';

import {
  shieldCheckmark,
  statsChart,
  flashOutline,
  addCircle,
  list,
  warningOutline,
  locationOutline
} from 'ionicons/icons';

import { DatabaseService } from '../services/database.service';

const estadisticas = ref({
  total: 0,
  conFoto: 0,
  conNotaVoz: 0,
  conUbicacion: 0
});

onMounted(async () => {
  estadisticas.value = await DatabaseService.getEstadisticas();
});
</script>

<style scoped>
.container {
  padding: 20px;
}

.welcome-card {
  text-align: center;
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 10px;
}

.stat-item h2 {
  font-size: 2rem;
  font-weight: bold;
  margin: 0;
}

.stat-item p {
  font-size: 0.9rem;
  margin: 5px 0 0 0;
  color: var(--ion-color-medium);
}

.footer-info {
  margin-top: 30px;
  padding: 20px;
}

.footer-info p {
  font-size: 0.9rem;
  color: var(--ion-color-medium);
  margin: 5px 0;
}
</style>
