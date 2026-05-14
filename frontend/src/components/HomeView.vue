<template>
  <div class="home" :style="{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }">
    <Card :style="{ maxWidth: '480px', width: '100%', textAlign: 'center', padding: '2.5rem' }">
      <template #content>
        <img src="/src/assets/messiah_logo.png" alt="Messiah" :style="{ height: '80px', marginBottom: '1rem' }" />
        <div :style="{ fontSize: '2rem', fontWeight: 700, color: '#1e3a5f', marginBottom: '0.25rem' }">
          Messiah <span :style="{ color: '#2563eb' }">Agendamiento</span>
        </div>
        <p :style="{ color: '#94a3b8', marginBottom: '2rem', lineHeight: 1.6, fontSize: '0.95rem' }">
          Agenda tus citas de forma rapida y sencilla.<br />
          Horario de atencion: Lunes a Viernes, 8:00 AM - 5:00 PM
        </p>
        <div :style="{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }">
          <Button label="Soy Cliente - Quiero agendar" icon="pi pi-calendar-plus" @click="$router.push('/login')" size="large" :style="{ width: '100%', justifyContent: 'center' }" />
          <Button label="Soy Agente - Atender citas" icon="pi pi-briefcase" @click="$router.push('/service/login')" severity="secondary" size="large" :style="{ width: '100%', justifyContent: 'center' }" />
        </div>
        <div :style="{ marginTop: '1.25rem' }">
          <Button label="Crear cuenta nueva" link @click="$router.push('/register')" />
        </div>
      </template>
    </Card>
  </div>
</template>
