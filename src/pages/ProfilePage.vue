<template>
  <div class="p-6 max-w-6xl mx-auto">
    <!-- Profile Section -->
    <div class="flex items-center space-x-6 relative">
        <div class="relative cursor-pointer">
      <img
        :src="profileImage || '/default-avatar.png'"
        alt="Profile Pic"
        class="w-32 h-32 rounded-full object-cover border"
        @click="triggerFileUpload"
      />

      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        class="hidden"
        @change="onFileSelected"
      />

       <!-- Camera Icon -->
        <button
          @click="goToCamera"
          class="absolute bottom-0 right-0 bg-green-500 text-white p-2 rounded-full shadow-md hover:bg-green-600"
        >
        📷
          <!-- <i class="fa-solid fa-camera"></i> -->
        </button>
   </div>
   <!-- User Info -->
      <div>
        <h2 class="text-2xl font-bold" id="userName">{{ user.username }}</h2>
        <p class="text-gray-600" id="userEmail">{{ user.email }}</p>
        <p class="mt-2 text-gray-500" id="aboutMe">{{ user.about || "About you..." }}</p>
        <p class="mt-2 font-semibold text-green-600">
          Balance: ₹ {{ user.balance }}
        </p>

        <div class="mt-3 space-x-3">
          <button @click="openEditModal" class="px-4 py-2 bg-blue-600 text-white rounded-lg">
            Edit Profile
          </button>
          <button @click="openTransactionSidebar" class="px-4 py-2 bg-green-600 text-white rounded-lg transform transition-transform duration-200 hover:scale-110">
            Make Transaction
          </button>
          <button @click="logout" class="px-4 py-2 bg-red-600 text-white rounded-lg">
            Logout
          </button>
        </div>
      </div>
    </div>

<!-- ✅ Camera Modal -->
<div v-if="cameraOpen" class="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
  <div class="bg-white rounded-2xl shadow-xl p-6 w-full max-w-lg text-center">
    <video ref="video" autoplay class="w-full rounded-lg bg-black"></video>
    <canvas ref="canvas" class="hidden"></canvas>

    <div class="flex justify-center gap-3 mt-4">
      <button
        class="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
        @click="capturePhoto"
      >
        Capture
      </button>
      <button
        class="px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 disabled:opacity-50"
        :disabled="!captured"
        @click="savePhoto"
      >
        Save
      </button>
    </div>

    <div v-if="photo" class="mt-4">
      <img :src="photo" class="w-full rounded-lg shadow-md" />
    </div>
  </div>
</div>


    <!-- Edit Modal -->
    <div v-if="showEditModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-xl w-96">
        <h3 class="text-xl font-bold mb-4">Edit Profile</h3>
        <input v-model="editForm.name" type="text" placeholder="Name" class="w-full border rounded p-2 mb-3" />
        <input v-model="editForm.email" type="email" placeholder="Email" class="w-full border rounded p-2 mb-3" />
        <textarea v-model="editForm.about" placeholder="About you" class="w-full border rounded p-2 mb-3"></textarea>
        <div class="flex justify-end space-x-3">
          <button @click="closeEditModal" class="px-4 py-2 border rounded">Cancel</button>
          <button @click="saveProfile" class="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
        </div>
      </div>
    </div>

    <!-- Login History -->
    <div class="mt-10">
      <h3 class="text-xl font-bold mb-4">Login History</h3>
      <input v-model="loginSearch" placeholder="Search..." class="border rounded p-2 mb-3" />
      <table class="w-full border">
        <thead>
          <tr class="bg-gray-100">
            <th class="p-2 border">Photo</th>
            <th class="p-2 border">Date</th>
            <th class="p-2 border">Browser</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(log, i) in paginatedLoginHistory" :key="i">
            <td class="p-2 border w-52"><img :src="log.profilePic || '/default-avatar.png'" class="w-12 h-12 rounded-full mx-auto" /></td>
            <td class="p-2 border text-center w-52">{{ log.time }}</td>
            <td class="p-2 border text-center w-52">{{ log.browser }}</td>
          </tr>
          <tr v-if="filteredLoginHistory.length === 0">
            <td colspan="3" class="text-center py-4 text-gray-500">No login history found.</td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div v-if="loginTotalPages > 1" class="flex justify-center mt-3 space-x-2">
        <button
          @click="loginPage--"
          :disabled="loginPage === 1"
          class="px-3 py-1 border rounded disabled:opacity-50"
        >
          Prev
        </button>
        <button
          v-for="n in loginTotalPages"
          :key="n"
          @click="loginPage = n"
          :class="['px-3 py-1 border rounded', loginPage === n ? 'bg-green-600 text-white' : '']"
        >
          {{ n }}
        </button>
        <button
          @click="loginPage++"
          :disabled="loginPage === loginTotalPages"
          class="px-3 py-1 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>

    <!-- Transaction History -->
    <div class="mt-10">
      <h3 class="text-xl font-bold mb-4">Transaction History</h3>
      <input v-model="txnSearch" placeholder="Search..." class="border rounded p-2 mb-3" />
      <table class="w-full border">
        <thead>
          <tr class="bg-gray-100">
            <th class="p-2 border">Card ID</th>
            <th class="p-2 border">Amount</th>
            <th class="p-2 border">Date</th>
            <th class="p-2 border">CVC</th>
            <th class="p-2 border">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(txn, i) in paginatedTxnHistory" :key="i">
            <td class="p-2 border">{{ txn.cardNumber }}</td>
            <td class="p-2 border">{{ txn.amount }}</td>
            <td class="p-2 border">{{ txn.date }}</td>
            <td class="p-2 border">{{ txn.cvc }}</td>
            <td class="p-2 border" :class="txn.status === 'Success' ? 'text-green-600' : 'text-red-600'">
              {{ txn.status }}
            </td>
          </tr>
          <tr v-if="filteredTxnHistory.length === 0">
            <td colspan="5" class="text-center py-4 text-gray-500">No transactions found.</td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div v-if="txnTotalPages > 1" class="flex justify-center mt-3 space-x-2">
        <button
          @click="txnPage--"
          :disabled="txnPage === 1"
          class="px-3 py-1 border rounded disabled:opacity-50"
        >
          Prev
        </button>
        <button
          v-for="n in txnTotalPages"
          :key="n"
          @click="txnPage = n"
          :class="['px-3 py-1 border rounded', txnPage === n ? 'bg-green-600 text-white' : '']"
        >
          {{ n }}
        </button>
        <button
          @click="txnPage++"
          :disabled="txnPage === txnTotalPages"
          class="px-3 py-1 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>

    <!-- Transaction Sidebar -->
    <div v-if="showTxnSidebar" class="fixed top-0 right-0 w-96 h-full bg-white shadow-lg p-6 z-50">
      <h3 class="text-xl font-bold mb-4">Make a Transaction</h3>
      <div class="space-y-3">
        <input v-model="txnForm.cardNumber" placeholder="Card Number" class="w-full border rounded p-2" />
        <input v-model="txnForm.expiry" type="date" class="w-full border rounded p-2" />
        <input v-model="txnForm.amount" type="number" placeholder="Amount" class="w-full border rounded p-2" />
        <input v-model="txnForm.cvc" placeholder="CVC" class="w-full border rounded p-2" />
      </div>
      <div class="flex justify-end mt-4 space-x-3">
        <button @click="closeTransactionSidebar" class="px-4 py-2 border rounded">Cancel</button>
        <button @click="makeTransaction" class="px-4 py-2 bg-green-600 text-white rounded">Pay</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue"
import { useRouter } from "vue-router"
import { useUserStore } from "@/stores/userStore"

const router = useRouter()
const store = useUserStore()
const user = reactive({ ...store.currentUser })
const profileImage = ref(user.profilePic || "")

// ✅ Camera capture check
onMounted(() => {
  if (!store.currentUser) {
    alert("No logged in user!")
    router.push("/login")
    return
  }

  const captured = sessionStorage.getItem(`loginCaptured_${user.email}`)
  if (!captured) {
    alert("Camera capture is required before visiting Profile.")
    router.push("/camera")
  }
})

// Upload Profile Image
const fileInput = ref(null)
const triggerFileUpload = () => fileInput.value.click()
const onFileSelected = (e) => {
  const file = e.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (ev) => {
      profileImage.value = ev.target.result
     store.updateProfilePicOnly(ev.target.result)
    }
    reader.readAsDataURL(file)
  }
}

// ✅ Camera capture inside modal
const cameraOpen = ref(false)
const video = ref(null)
const canvas = ref(null)
const photo = ref("")
const captured = ref(false)
let stream = null

const goToCamera = async () => {
  cameraOpen.value = true
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true })
    if (video.value) {
      video.value.srcObject = stream
    }
  } catch (err) {
    alert("Camera access denied")
    console.error(err)
  }
}

const closeCamera = () => {
  cameraOpen.value = false
  captured.value = false
  photo.value = ""
  if (stream) {
    stream.getTracks().forEach(track => track.stop())
    stream = null
  }
}

const capturePhoto = () => {
  const ctx = canvas.value.getContext("2d")
  canvas.value.width = video.value.videoWidth
  canvas.value.height = video.value.videoHeight
  ctx.drawImage(video.value, 0, 0, canvas.value.width, canvas.value.height)
  photo.value = canvas.value.toDataURL("image/png")
  captured.value = true
}

const savePhoto = () => {
  if (photo.value) {
    store.updateProfilePicOnly(photo.value)
    profileImage.value = photo.value    
    closeCamera() // ✅ Save ke baad modal close
  }
}

// onUnmounted(() => {
//   if (stream) {
//     stream.getTracks().forEach(track => track.stop())
//   }
// })



// Edit Profile
const showEditModal = ref(false)
const editForm = reactive({ name: "", email: "", about: "" })
const openEditModal = () => {
  editForm.name = user.username
  editForm.email = user.email
  editForm.about = user.about
  showEditModal.value = true
}
const closeEditModal = () => (showEditModal.value = false)
const saveProfile = () => {
  user.username = editForm.name
  user.email = editForm.email
  user.about = editForm.about
  store.updateUser(user)
  closeEditModal()
}

// Login History
const loginSearch = ref("")
const loginPage = ref(1)
const rowsPerPage = 3
// const loginHistory = ref(store.getLoginHistory(user.username))
const filteredLoginHistory = computed(() =>
store.currentUserLoginHistory.filter(
    (log) =>
      (log.date ? log.date.toLowerCase(): "").includes(loginSearch.value.toLowerCase()) ||
      (log.browser ? log.browser.toLowerCase(): "").includes(loginSearch.value.toLowerCase())
  )
)
const loginTotalPages = computed(() => Math.ceil(filteredLoginHistory.value.length / rowsPerPage))
const paginatedLoginHistory = computed(() => {
    const start = (loginPage.value -1) * rowsPerPage
    return filteredLoginHistory.value.slice(start, start + rowsPerPage)
})
// Transaction History
const txnSearch = ref("")
const txnPage = ref(1)
// const txnHistory = ref(store.getTxnHistory(user.username))
const filteredTxnHistory = computed(() =>
  store.currentUserTransactions.filter(
    (txn) =>
      (txn.cardNumber ? txn.cardNumber.toString().toLowerCase(): "").includes(txnSearch.value.toLowerCase()) ||
      (txn.amount ? txn.amount.toString().includes(txnSearch.value) : false) ||
      (txn.date ? txn.date.toLowerCase().includes(txnSearch.value.toLowerCase()) : false) ||
      (txn.cvc ? txn.cvc.toLowerCase().includes(txnSearch.value.toLowerCase()) : false) ||
      (txn.status ? txn.status.toLowerCase(): "").includes(txnSearch.value.toLowerCase())
  )
)

const txnTotalPages = computed(() => Math.ceil(filteredTxnHistory.value.length / rowsPerPage))
const paginatedTxnHistory = computed(() => {
  const start = (txnPage.value - 1) * rowsPerPage
  return filteredTxnHistory.value.slice(start, start + rowsPerPage)
})


// Transaction Sidebar
const showTxnSidebar = ref(false)
const txnForm = reactive({ cardNumber: "", expiry: "", amount: "", cvc: "" })
const openTransactionSidebar = () => (showTxnSidebar.value = true)
const closeTransactionSidebar = () => (showTxnSidebar.value = false)

const makeTransaction = () => {
    if (txnForm.cardNumber !== "42424242424242") {
    alert("Card number is invalid")
    return
  }
     if (txnForm.cvc !== "357") {
    alert("CVC is invalid")
    return
  }

  const result = store.addTransaction(txnForm)
  alert(result.message)
//   txnHistory.value = store.getTxnHistory(user.username)
  user.balance = store.currentUser.balance
  closeTransactionSidebar()
}

// Logout
const logout = () => {
  store.logout()
  router.push("/login")
}

</script>
