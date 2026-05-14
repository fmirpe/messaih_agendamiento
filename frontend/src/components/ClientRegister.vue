<template>
  <div :style="{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }">
    <Card :style="{ maxWidth: '440px', width: '100%', padding: '1.5rem' }">
      <template #title><div :style="{ fontSize: '1.5rem', fontWeight: 600 }">Crear Cuenta</div></template>
      <template #content>
        <form @submit.prevent="handleRegister">
          <div :style="{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }">
            <div>
              <label :style="{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, color: '#475569' }">Nombre completo</label>
              <InputText v-model="name" placeholder="Tu nombre" fluid />
            </div>
            <div>
              <label :style="{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, color: '#475569' }">Email</label>
              <InputText v-model="email" type="email" placeholder="tu@email.com" fluid />
            </div>
            <div>
              <label :style="{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, color: '#475569' }">Telefono</label>
              <InputText v-model="phone" placeholder="+56 9 1234 5678" fluid />
            </div>
            <div>
              <label :style="{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, color: '#475569' }">Contrasena</label>
              <Password v-model="password" placeholder="Crea una contrasena" :feedback="false" fluid toggleMask />
            </div>
            <Button type="submit" label="Crear Cuenta" icon="pi pi-user-plus" :loading="loading" />
            <div :style="{ textAlign: 'center' }">
              <Button label="¿Ya tienes cuenta? Inicia sesion" link @click="$router.push('/login')" />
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
const name = ref('')
const email = ref('')
const phone = ref('')
const password = ref('')
const loading = ref(false)

async function handleRegister() {
  if (!name.value || !email.value || !password.value) {
    toast.add({ severity: 'warn', summary: 'Campos requeridos', detail: 'Nombre, email y contrasena son obligatorios', life: 4000 })
    return
  }
  loading.value = true
  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.value, email: email.value, phone: phone.value, password: password.value }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    toast.add({ severity: 'success', summary: 'Registrado', detail: 'Cuenta creada exitosamente', life: 4000 })
    sessionStorage.setItem('client', JSON.stringify(data))
    setTimeout(() => router.push('/dashboard'), 800)
  } catch (e) {
    toast.add({ severity: 'error', summary: 'Error', detail: e.message, life: 4000 })
  } finally {
    loading.value = false
  }
}
</script>
