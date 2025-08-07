<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>{{ pageTitle }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div v-if="pageId === 'home'">
        <h2>Bienvenido al Control Migratorio</h2>
        <p>Desde aquí puedes acceder al registro de personas indocumentadas, ver la lista, obtener detalles o conocer más de la app.</p>
        <ion-button expand="block" router-link="/registro">Nuevo Registro</ion-button>
        <ion-button expand="block" color="tertiary" router-link="/listado">Ver Registros</ion-button>
        <ion-button expand="block" color="medium" router-link="/acerca">Acerca de</ion-button>
      </div>

      <div v-else>
        <p>Contenido no disponible para: {{ pageId }}</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonMenuButton,
  IonButton
} from '@ionic/vue';
import { useRoute } from 'vue-router';
import { computed } from 'vue';

const route = useRoute();
const pageId = computed(() => route.params.id?.toString() || 'home');

const pageTitle = computed(() => {
  switch (pageId.value) {
    case 'home':
      return 'Inicio';
    default:
      return 'Página';
  }
});
</script>

<style scoped>
h2 {
  font-weight: bold;
  margin-bottom: 10px;
}
</style>
