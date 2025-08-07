<script setup>
import fotoAgente from '@/assets/foto-agente.jpg';
import { DatabaseService } from '@/services/database.service';
import { useRouter } from 'vue-router';

const router = useRouter();

const borrarTodo = async () => {
  const confirmed = confirm('¿Estás seguro de eliminar todos los registros? Esta acción no se puede deshacer.');
  if (confirmed) {
    await DatabaseService.clearAll();
    alert('Todos los datos han sido eliminados.');
    router.push('/home');
  }
};
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Acerca del Agente</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-avatar class="ion-margin">
        <img :src="fotoAgente" alt="Agente" />
      </ion-avatar>
      <ion-text>
        <h2>Nombre: Lisbeth De Jesus</h2>
        <h3>Matrícula: 20230287</h3>
        <p>“Servir a mi país con honestidad, respeto y determinación.”</p>
      </ion-text>
      <ion-button color="danger" expand="block" @click="borrarTodo">
        🛑 Borrar Todo
      </ion-button>
    </ion-content>
  </ion-page>
</template>
