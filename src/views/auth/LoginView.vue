<template>
  <v-card
    class="login-card"
    max-width="440"
    width="100%"
    rounded="xl"
    elevation="12"
  >
    <div class="login-header pa-8 pb-6 text-center">
      <div class="login-logo mb-4">
        <v-icon icon="mdi-store" size="56" color="primary" />
      </div>
      <div class="text-h5 font-weight-bold" style="color:#1B5E20;">PuntoVenta</div>
      <div class="text-body-2 text-medium-emphasis mt-1">Sistema de Gestión Comercial</div>
    </div>

    <v-card-text class="px-8 pb-8">
      <v-form ref="formularioLogin" @submit.prevent="manejarInicioSesion">
        <v-alert
          v-if="mensajeError"
          type="error"
          variant="tonal"
          rounded="lg"
          class="mb-4"
          closable
          @click:close="mensajeError = ''"
        >
          {{ mensajeError }}
        </v-alert>

        <v-text-field
          id="login-email"
          v-model="form.email"
          label="Email"
          type="email"
          prepend-inner-icon="mdi-email-outline"
          :rules="[reglasValidacion.requerido, reglasValidacion.correo]"
          autocomplete="email"
          class="mb-2"
          maxlength="120"
          @input="form.email = filtroEmail($event.target.value, 120)"
          @keyup.enter="manejarInicioSesion"
        />

        <v-text-field
          id="login-password"
          v-model="form.contrasena"
          label="Contraseña"
          :type="mostrarContrasena ? 'text' : 'password'"
          prepend-inner-icon="mdi-lock-outline"
          :append-inner-icon="mostrarContrasena ? 'mdi-eye-off' : 'mdi-eye'"
          :rules="[reglasValidacion.requerido]"
          autocomplete="current-password"
          class="mb-4"
          maxlength="128"
          @input="form.contrasena = filtroContrasena($event.target.value, 128)"
          @click:append-inner="mostrarContrasena = !mostrarContrasena"
          @keyup.enter="manejarInicioSesion"
        />

        <v-btn
          id="login-submit"
          type="submit"
          color="primary"
          size="large"
          block
          rounded="lg"
          :loading="cargando"
          prepend-icon="mdi-login"
          class="font-weight-semibold"
          elevation="2"
        >
          Iniciar Sesión
        </v-btn>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAlmacenAutenticacion } from '@/stores/almacenAutenticacion.js'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import { servicioAutenticacion } from '@/services/servicioAutenticacion.js'
import { reglasValidacion, filtroEmail, filtroContrasena } from '@/utils/reglasValidacion.js'

const router = useRouter()
const almacenAutenticacion = useAlmacenAutenticacion()
const almacenAplicacion = useAlmacenAplicacion()

const formularioLogin = ref(null)
const cargando = ref(false)
const mostrarContrasena = ref(false)
const mensajeError = ref('')
const form = reactive({ email: '', contrasena: '' })

/** Procesa el formulario de inicio de sesión. */
async function manejarInicioSesion() {
  mensajeError.value = ''
  const { valid } = await formularioLogin.value.validate()
  if (!valid) return

  cargando.value = true
  try {
    const data = await servicioAutenticacion.iniciarSesion(
      filtroEmail(form.email, 120),
      filtroContrasena(form.contrasena, 128)
    )
    if (!data?.token) throw new Error('No se recibió token del servidor')
    almacenAutenticacion.establecerSesion(data)
    almacenAplicacion.notificarExito('Login exitoso. Bienvenido ' + data.nombreUsuario)
    router.push('/dashboard')
  } catch (err) {
    mensajeError.value = err.message || 'Credenciales incorrectas. Inténtalo nuevamente.'
  } finally {
    cargando.value = false
  }
}
</script>

<style scoped>
.login-card {
  animation: slideUp 0.35s ease both;
}
.login-header {
  background: linear-gradient(135deg, #F1F8F1 0%, #E8F5E9 100%);
  border-radius: 12px 12px 0 0;
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
