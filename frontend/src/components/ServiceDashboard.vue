<template>
  <div :style="{ minHeight: '100vh', padding: '2rem' }">
    <Card>
      <template #title>
        <div :style="{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }">
          <div>
            <span :style="{ fontSize: '1.5rem', fontWeight: 600 }">Panel de Atencion</span>
            <div :style="{ fontSize: '0.9rem', color: '#94a3b8', marginTop: '0.2rem' }">
              Bienvenido, {{ user?.name }}
            </div>
          </div>
          <div :style="{ display: 'flex', gap: '0.5rem' }">
            <Button icon="pi pi-refresh" severity="secondary" rounded @click="loadAppointments" />
            <Button label="Cerrar Sesion" icon="pi pi-sign-out" severity="danger" @click="logout" />
          </div>
        </div>
      </template>
      <template #content>
        <div :style="{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }">
          <IconField iconPosition="left">
            <InputIcon class="pi pi-search" />
            <InputText v-model="filterText" placeholder="Buscar cliente..." @input="filterAppointments" />
          </IconField>
          <SelectButton v-model="filterStatus" :options="statusFilters" optionLabel="label" optionValue="value" @change="filterAppointments" />
        </div>

        <DataTable :value="filteredAppointments" stripedRows paginator :rows="10" sortField="date" :sortOrder="-1">
          <Column field="date" header="Fecha" sortable />
          <Column field="time" header="Hora" sortable />
          <Column field="client_name" header="Cliente" sortable />
          <Column field="client_phone" header="Telefono" />
          <Column field="description" header="Descripcion" />
          <Column field="status" header="Estado">
            <template #body="{ data }">
              <Tag :value="statusLabel(data.status)" :severity="statusSeverity(data.status)" />
            </template>
          </Column>
          <Column header="Accion" :style="{ width: '200px' }">
            <template #body="{ data }">
              <div :style="{ display: 'flex', gap: '0.3rem' }">
                <Button
                  v-if="data.status === 'pending'"
                  icon="pi pi-check-circle"
                  label="Tomar"
                  size="small"
                  severity="info"
                  @click="updateStatus(data, 'confirmed')"
                />
                <Button
                  v-if="data.status === 'confirmed'"
                  icon="pi pi-play"
                  label="Iniciar"
                  size="small"
                  severity="warn"
                  @click="updateStatus(data, 'in_progress')"
                />
                <Button
                  v-if="data.status === 'in_progress'"
                  icon="pi pi-check"
                  label="Completar"
                  size="small"
                  severity="success"
                  @click="updateStatus(data, 'completed')"
                />
                <Button
                  v-if="data.status === 'pending' || data.status === 'confirmed'"
                  icon="pi pi-times"
                  label="Cancelar"
                  size="small"
                  severity="danger"
                  @click="updateStatus(data, 'cancelled')"
                />
              </div>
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
const user = JSON.parse(sessionStorage.getItem('service_user') || 'null')
const appointments = ref([])
const filteredAppointments = ref([])
const filterText = ref('')
const filterStatus = ref('all')

const statusFilters = [
  { label: 'Todas', value: 'all' },
  { label: 'Pendientes', value: 'pending' },
  { label: 'Confirmadas', value: 'confirmed' },
  { label: 'En Progreso', value: 'in_progress' },
  { label: 'Completadas', value: 'completed' },
  { label: 'Canceladas', value: 'cancelled' },
]

function statusLabel(s) {
  const map = { pending: 'Pendiente', confirmed: 'Confirmada', in_progress: 'En Progreso', completed: 'Completada', cancelled: 'Cancelada' }
  return map[s] || s
}
function statusSeverity(s) {
  const map = { pending: 'warn', confirmed: 'info', in_progress: 'info', completed: 'success', cancelled: 'danger' }
  return map[s] || 'warn'
}

async function loadAppointments() {
  try {
    const res = await fetch('/api/service/appointments')
    appointments.value = await res.json()
    filterAppointments()
  } catch { }
}

function filterAppointments() {
  let filtered = appointments.value
  if (filterStatus.value !== 'all') {
    filtered = filtered.filter(a => a.status === filterStatus.value)
  }
  if (filterText.value) {
    const q = filterText.value.toLowerCase()
    filtered = filtered.filter(a => a.client_name?.toLowerCase().includes(q) || a.description?.toLowerCase().includes(q))
  }
  filteredAppointments.value = filtered
}

async function updateStatus(appointment, newStatus) {
  try {
    const res = await fetch(`/api/appointments/${appointment.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, service_user_id: user.id }),
    })
    if (!res.ok) throw new Error()
    toast.add({ severity: 'success', summary: 'Actualizado', detail: `Cita ${statusLabel(newStatus).toLowerCase()}`, life: 3000 })
    loadAppointments()
  } catch {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la cita', life: 4000 })
  }
}

function logout() {
  sessionStorage.removeItem('service_user')
  router.push('/')
}

onMounted(loadAppointments)
</script>
