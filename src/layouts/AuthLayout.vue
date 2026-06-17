<template>
  <v-app>
    <!-- Layout centrado para autenticación -->
    <v-main class="auth-bg d-flex align-center justify-center" style="min-height:100vh;">
      <router-view />
    </v-main>
  </v-app>
</template>

<style scoped>
.auth-bg {
  background: linear-gradient(135deg, #0A3D0A 0%, #1B5E20 40%, #2E7D32 70%, #388E3C 100%);
}
</style>
