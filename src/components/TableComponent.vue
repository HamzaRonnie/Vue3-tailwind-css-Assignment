<template>
  <div>
    <!-- Search Box -->
    <input
      v-model="searchQuery"
      placeholder="Search..."
      class="border rounded p-2 mb-3 w-full"
    />

    <!-- Table -->
    <table class="w-full border">
      <thead>
        <tr class="bg-gray-100">
          <th
            v-for="(col, i) in columns"
            :key="i"
            class="p-2 border text-center"
          >
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <!-- Rows -->
        <tr v-for="(row, i) in paginatedRows" :key="i">
          <td
            v-for="(col, j) in columns"
            :key="j"
            class="p-2 border text-center"
          >
            <!-- Agar photo column ho to image dikhana -->
            <img
              v-if="col.type === 'image'"
              :src="row[col.field] || '/default-avatar.png'"
              class="w-12 h-12 rounded-full mx-auto"
            />
            <span v-else :class="col.class ? col.class(row[col.field]) : ''">
              {{ row[col.field] }}
            </span>
          </td>
        </tr>

        <!-- Empty state -->
        <tr v-if="filteredRows.length === 0">
          <td
            :colspan="columns.length"
            class="text-center py-4 text-gray-500"
          >
            No records found.
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Pagination -->
    <div
      v-if="totalPages > 1"
      class="flex justify-center mt-3 space-x-2"
    >
      <button
        @click="page--"
        :disabled="page === 1"
        class="px-3 py-1 border rounded disabled:opacity-50"
      >
        Prev
      </button>
      <button
        v-for="n in totalPages"
        :key="n"
        @click="page = n"
        :class="['px-3 py-1 border rounded', page === n ? 'bg-green-600 text-white' : '']"
      >
        {{ n }}
      </button>
      <button
        @click="page++"
        :disabled="page === totalPages"
        class="px-3 py-1 border rounded disabled:opacity-50"
      >
        Next
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue"

const props = defineProps({
  columns: { type: Array, required: true }, // [{label:'', field:'', type:'image'}]
  rows: { type: Array, required: true },
  rowsPerPage: { type: Number, default: 3 }
})

const searchQuery = ref("")
const page = ref(1)

const filteredRows = computed(() => {
  if (!searchQuery.value) return props.rows
  return props.rows.filter(row =>
    Object.values(row).some(val =>
      String(val).toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  )
})

const totalPages = computed(() =>
  Math.ceil(filteredRows.value.length / props.rowsPerPage)
)

const paginatedRows = computed(() => {
  const start = (page.value - 1) * props.rowsPerPage
  return filteredRows.value.slice(start, start + props.rowsPerPage)
})
</script>
