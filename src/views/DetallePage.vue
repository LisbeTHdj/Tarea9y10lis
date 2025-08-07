<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-menu-button color="light"></ion-menu-button>
        </ion-buttons>
        <ion-title>Detalle del Registro</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding" v-if="registro">
      <ion-card>
        <ion-card-header>
          <ion-card-title>{{ registro.nombre || 'Sin nombre' }}</ion-card-title>
          <ion-card-subtitle>{{ new Date(registro.fechaHora).toLocaleString('es-DO') }}</ion-card-subtitle>
        </ion-card-header>

        <ion-card-content>
          <p><strong>Edad:</strong> {{ registro.edad }}</p>
          <p><strong>Nacionalidad:</strong> {{ registro.nacionalidad }}</p>
          <p><strong>Descripción:</strong> {{ registro.descripcion }}</p>

          <div v-if="registro.foto">
            <p><strong>Foto:</strong></p>
            <img :src="registro.foto" alt="Imagen" style="width: 100%; max-height: 250px; object-fit: contain;" />
          </div>

          <div v-if="registro.notaVoz">
            <p><strong>Nota de voz:</strong></p>
            <audio :src="registro.notaVoz" controls></audio>
          </div>
        </ion-card-content>
      </ion-card>

      <ion-button expand="block" color="danger" @click="eliminar">
        Eliminar Registro
      </ion-button>
    </ion-content>

    <ion-content v-else class="ion-padding">
      <ion-text color="medium">
        <h3>Registro no encontrado.</h3>
      </ion-text>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { DatabaseService } from '@/services/database.service';

const route = useRoute();
const router = useRouter();
const registro = ref(null);

onMounted(async () => {
  const id = route.params.id;  // mantén string para id
  registro.value = await DatabaseService.getRegistroById(id);
});

const eliminar = async () => {
  const confirmar = confirm('¿Estás seguro de eliminar este registro?');
  if (confirmar && registro.value) {
    await DatabaseService.deleteRegistro(registro.value.id);
    alert('Registro eliminado correctamente.');
    router.push('/listado');
  }
};
</script>
