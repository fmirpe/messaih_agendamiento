<template>
  <div class="app-layout" :style="{ minHeight: '100vh', background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)' }">
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
    <Toast position="top-right" />
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
@import 'primeicons/primeicons.css';

* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; }

.fade-enter-active,
.fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }

.p-card { border-radius: 16px !important; }
.p-button { border-radius: 10px !important; }
.p-inputtext { border-radius: 10px !important; }
.p-dialog .p-dialog-header { border-radius: 16px 16px 0 0 !important; }
.p-toast { border-radius: 12px !important; }
</style>
