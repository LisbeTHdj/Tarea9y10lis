<template>
  <IonApp>
    <IonSplitPane contentId="main-content">
      <ion-menu contentId="main-content" type="overlay">
        <ion-content>
          <ion-list id="inbox-list">
            <ion-list-header>Control Migratorio</ion-list-header>
            <ion-note>Agente de Campo 🇩🇴</ion-note>

            <ion-menu-toggle :auto-hide="false" v-for="(p, i) in appPages" :key="i">
              <ion-item
                :router-link="p.url"
                router-direction="root"
                :class="{ selected: selectedIndex === i }"
                @click="selectedIndex = i"
                lines="none"
                :detail="false"
              >
                <ion-icon aria-hidden="true" slot="start" :ios="p.iosIcon" :md="p.mdIcon" />
                <ion-label>{{ p.title }}</ion-label>
              </ion-item>
            </ion-menu-toggle>
          </ion-list>

          <ion-list id="labels-list">
            <ion-list-header>Acciones</ion-list-header>
            <ion-item @click="mostrarAlertaBorrar" lines="none" button>
              <ion-icon aria-hidden="true" slot="start" :ios="trashOutline" :md="trashSharp"></ion-icon>
              <ion-label color="danger">Borrar Todo</ion-label>
            </ion-item>
          </ion-list>
        </ion-content>
      </ion-menu>

      <ion-router-outlet id="main-content"></ion-router-outlet>
    </IonSplitPane>

    <!-- Alert para confirmar borrado -->
    <ion-alert
      :is-open="mostrarAlert"
      header="⚠️ Confirmar Borrado"
      message="¿Está seguro que desea eliminar TODOS los registros? Esta acción no se puede deshacer."
      :buttons="alertButtons"
      @didDismiss="mostrarAlert = false"
    ></ion-alert>
  </IonApp>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonApp,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
  IonNote,
  IonRouterOutlet,
  IonSplitPane,
  IonAlert,
  toastController
} from '@ionic/vue';
import {
  homeOutline,
  homeSharp,
  addCircleOutline,
  addCircleSharp,
  listOutline,
  listSharp,
  informationCircleOutline,
  informationCircleSharp,
  trashOutline,
  trashSharp
} from 'ionicons/icons';
import { DatabaseService } from './services/database.service';

const route = useRoute();
const selectedIndex = ref(0);
const mostrarAlert = ref(false);

const appPages = [
  {
    title: 'Inicio',
    url: '/home',
    iosIcon: homeOutline,
    mdIcon: homeSharp
  },
  {
    title: 'Nuevo Registro',
    url: '/registro',
    iosIcon: addCircleOutline,
    mdIcon: addCircleSharp
  },
  {
    title: 'Ver Registros',
    url: '/listado',
    iosIcon: listOutline,
    mdIcon: listSharp
  },
  {
    title: 'Acerca de',
    url: '/acerca',
    iosIcon: informationCircleOutline,
    mdIcon: informationCircleSharp
  }
];

const alertButtons = [
  {
    text: 'Cancelar',
    role: 'cancel'
  },
  {
    text: 'Borrar Todo',
    role: 'confirm',
    handler: () => {
      borrarTodo();
    }
  }
];

const mostrarAlertaBorrar = () => {
  mostrarAlert.value = true;
};

const borrarTodo = async () => {
  try {
    await DatabaseService.clearAll();
    const toast = await toastController.create({
      message: '✅ Todos los registros han sido eliminados',
      duration: 3000,
      color: 'success'
    });
    await toast.present();
  } catch (error) {
    const toast = await toastController.create({
      message: '❌ Error al borrar los registros',
      duration: 3000,
      color: 'danger'
    });
    await toast.present();
  }
};

// Detecta ruta actual y actualiza el índice del menú
watch(
  () => route.path,
  (newPath) => {
    const foundIndex = appPages.findIndex((page) => newPath.startsWith(page.url));
    selectedIndex.value = foundIndex !== -1 ? foundIndex : 0;
  },
  { immediate: true }
);
</script>

<style scoped>
ion-menu ion-content {
  --background: var(--ion-item-background, var(--ion-background-color, #fff));
  padding: 20px 8px;
}

ion-list#inbox-list {
  border-bottom: 1px solid var(--ion-color-step-150, #d7d8da);
  padding: 20px 0;
}

ion-list#inbox-list ion-list-header {
  font-size: 22px;
  font-weight: 600;
  min-height: 20px;
  padding-left: 10px;
}

ion-list#labels-list ion-list-header {
  font-size: 16px;
  margin-bottom: 18px;
  color: #757575;
  min-height: 26px;
  padding-left: 10px;
}

ion-item {
  --padding-start: 10px;
  --padding-end: 10px;
  border-radius: 4px;
}

ion-item.selected {
  --background: rgba(var(--ion-color-primary-rgb), 0.14);
  --color: var(--ion-color-primary);
}

ion-item.selected ion-icon {
  color: var(--ion-color-primary);
}

ion-item ion-icon {
  color: #616e7e;
}

ion-item ion-label {
  font-weight: 500;
}
</style>
