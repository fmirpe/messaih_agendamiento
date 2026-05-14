<template>
  <div :style="{ minHeight: '100vh', padding: '2rem' }">
    <Card>
      <template #title>
        <div :style="{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }">
          <div>
            <span :style="{ fontSize: '1.5rem', fontWeight: 600 }">Bienvenido, {{ client?.name }}</span>
            <div :style="{ fontSize: '0.9rem', color: '#94a3b8', marginTop: '0.2rem' }">Agenda tus citas de 8:00 AM a 5:00 PM</div>
          </div>
          <div :style="{ display: 'flex', gap: '0.5rem' }">
            <Button icon="pi pi-refresh" severity="secondary" rounded @click="loadAppointments" />
            <Button label="Cerrar Sesion" icon="pi pi-sign-out" severity="danger" @click="logout" />
          </div>
        </div>
      </template>
      <template #content>
        <div :style="{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }" class="dashboard-grid">
          <div>
            <h3 :style="{ marginBottom: '1rem', fontWeight: 600 }">Calendario</h3>
            <DatePicker v-model="selectedDate" inline :dateFormat="'dd/mm/yy'" :disabledDays="[0, 6]" @date-select="onDateSelect" />
          </div>
          <div>
            <template v-if="selectedDate">
              <h3 :style="{ marginBottom: '1rem', fontWeight: 600 }">
                Slots disponibles - {{ formatDate(selectedDate) }}
              </h3>
              <div v-if="loadingSlots" :style="{ textAlign: 'center', padding: '2rem' }">
                <i class="pi pi-spin pi-spinner" :style="{ fontSize: '2rem', color: '#2563eb' }"></i>
              </div>
              <div v-else-if="availableSlots.length === 0" :style="{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }">
                No hay horarios disponibles para esta fecha
              </div>
              <div v-else :style="{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }">
                <Chip
                  v-for="slot in availableSlots"
                  :key="slot"
                  :label="slot"
                  :class="{ 'selected-chip': selectedSlot === slot }"
                  :style="{
                    cursor: 'pointer',
                    padding: '0.5rem 1rem',
                    background: selectedSlot === slot ? '#2563eb' : '#f1f5f9',
                    color: selectedSlot === slot ? '#fff' : '#334155',
                    fontWeight: 500,
                    borderRadius: '8px',
                    transition: 'all 0.2s',
                  }"
                  @click="selectedSlot = slot"
                />
              </div>
              <div v-if="selectedSlot" :style="{ marginTop: '1.5rem' }">
                <h4 :style="{ marginBottom: '0.75rem', fontWeight: 500 }">Describe tu cita</h4>
                <Textarea v-model="description" rows="3" placeholder="Breve descripcion de tu consulta..." fluid />
                <Button
                  label="Confirmar Cita"
                  icon="pi pi-check"
                  :style="{ marginTop: '1rem', width: '100%' }"
                  :loading="booking"
                  @click="bookAppointment"
                />
              </div>
            </template>
            <div v-else :style="{ color: '#94a3b8', textAlign: 'center', padding: '4rem 0' }">
              <i class="pi pi-calendar" :style="{ fontSize: '3rem', display: 'block', marginBottom: '1rem', opacity: 0.5 }"></i>
              Selecciona una fecha en el calendario
            </div>
          </div>
        </div>

        <Divider />

        <h3 :style="{ marginBottom: '1rem', fontWeight: 600 }">Mis Citas</h3>
        <DataTable :value="appointments" stripedRows :style="{ fontSize: '0.9rem' }">
          <Column field="date" header="Fecha">
            <template #body="{ data }">{{ data.date }}</template>
          </Column>
          <Column field="time" header="Hora" />
          <Column field="description" header="Descripcion" />
          <Column field="service_user_name" header="Atendido por">
            <template #body="{ data }">
              <Tag v-if="data.service_user_name" :value="data.service_user_name" severity="info" />
              <Tag v-else value="Pendiente" severity="warn" />
            </template>
          </Column>
          <Column field="status" header="Estado">
            <template #body="{ data }">
              <Tag :value="statusLabel(data.status)" :severity="statusSeverity(data.status)" />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'

const router = useRouter()
const toast = useToast()

const client = JSON.parse(sessionStorage.getItem('client') || 'null')
const selectedDate = ref(null)
const selectedSlot = ref(null)
const description = ref('')
const availableSlots = ref([])
const loadingSlots = ref(false)
const booking = ref(false)
const appointments = ref([])

function formatDate(d) {
  if (!d) return ''
  return d.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
}

function toISODate(d) {
  if (!d) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function statusLabel(s) {
  const map = { pending: 'Pendiente', confirmed: 'Confirmada', in_progress: 'En Progreso', completed: 'Completada', cancelled: 'Cancelada' }
  return map[s] || s
}
function statusSeverity(s) {
  const map = { pending: 'warn', confirmed: 'info', in_progress: 'info', completed: 'success', cancelled: 'danger' }
  return map[s] || 'warn'
}

async function onDateSelect() {
  selectedSlot.value = null
  description.value = ''
  loadingSlots.value = true
  try {
    const dateStr = toISODate(selectedDate.value)
    const res = await fetch(`/api/slots?date=${dateStr}`)
    const data = await res.json()
    availableSlots.value = data.available
  } catch { } finally {
    loadingSlots.value = false
  }
}

async function bookAppointment() {
  booking.value = true
  try {
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: client.id,
        date: toISODate(selectedDate.value),
        time: selectedSlot.value,
        description: description.value,
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    const bookedSlot = selectedSlot.value
    selectedSlot.value = null
    description.value = ''
    availableSlots.value = availableSlots.value.filter(s => s !== bookedSlot)
    toast.add({ severity: 'success', summary: 'Cita agendada', detail: `Tu cita para el ${selectedDate.value.toLocaleDateString()} a las ${bookedSlot} fue agendada`, life: 5000 })
    loadAppointments()
  } catch (e) {
    toast.add({ severity: 'error', summary: 'Error', detail: e.message, life: 4000 })
  } finally {
    booking.value = false
  }
}

async function loadAppointments() {
  try {
    const res = await fetch(`/api/appointments/client/${client.id}`)
    appointments.value = await res.json()
  } catch { }
}

function logout() {
  sessionStorage.removeItem('client')
  router.push('/')
}

onMounted(() => {
  loadAppointments()
})
</script>

<style scoped>
.dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
@media (max-width: 900px) { .dashboard-grid { grid-template-columns: 1fr; } }
.selected-chip { box-shadow: 0 4px 14px rgba(37, 99, 235, 0.4) !important; }
.p-datepicker table td span { border-radius: 8px !important; transition: all 0.2s; }
.p-datepicker table td:not(.p-disabled) span:hover { background: #2563eb !important; color: #fff !important; }
</style>
