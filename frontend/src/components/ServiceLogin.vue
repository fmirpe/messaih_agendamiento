<template>
  <div :style="{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }">
    <Card :style="{ maxWidth: '440px', width: '100%', padding: '1.5rem' }">
      <template #title><div :style="{ fontSize: '1.5rem', fontWeight: 600 }">Acceso Agentes</div></template>
      <template #content>
        <form @submit.prevent="handleLogin">
          <div :style="{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }">
            <div>
              <label :style="{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, color: '#475569' }">Email</label>
              <InputText v-model="email" type="email" placeholder="agente@agenda.com" fluid />
            </div>
            <div>
              <label :style="{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, color: '#475569' }">Contrasena</label>
              <Password v-model="password" placeholder="Tu contrasena" :feedback="false" fluid toggleMask />
            </div>
            <Button type="submit" label="Ingresar" icon="pi pi-briefcase" :loading="loading" />
            <div :style="{ textAlign: 'center' }">
              <Button label="← Volver al inicio" link @click="$router.push('/')" />
            </div>
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'

const router = useRouter()
const toast = useToast()
const email = ref('')
const password = ref('')
const loading = ref(false)

async function handleLogin() {
  loading.value = true
  try {
    const res = await fetch('/api/service/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    sessionStorage.setItem('service_user', JSON.stringify(data))
    router.push('/service/dashboard')
  } catch (e) {
    toast.add({ severity: 'error', summary: 'Error', detail: e.message, life: 4000 })
  } finally {
    loading.value = false
  }
}
</script>
