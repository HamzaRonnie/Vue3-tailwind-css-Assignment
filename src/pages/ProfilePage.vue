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

        <div class="mt-3 space-x-3 space-y-3">
          <button @click="openEditModal" class="px-4 py-2 bg-blue-600 text-white rounded-lg">
            Edit Profile
          </button>
          <button @click="openTransactionSidebar" class="px-4 py-2 bg-green-600 text-white rounded-lg transform transition-transform duration-200 hover:scale-110">
            Make Transaction
          </button>
          <button @click="logout" class="px-4 py-2 bg-red-600 text-white rounded-lg">
            Logout
          </button>
          <button @click="openChartModal" class="group relative px-4 py-2 bg-purple-500 text-white rounded-lg transform transition-transform duration-200 hover:scale-110">
            Dashboard
            <i class="fa-solid fa-arrow-right ml-1 transform transition-transform duration-300 group-hover:translate-x-2"></i>
          </button>

        </div>
      </div>
    </div>

     <!-- Chart Modal -->
<div v-if="showChartModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
  <div class="bg-white p-6 rounded-xl w-[600px] max-w-full">
    <h3 class="text-xl font-bold mb-4 text-center">Transaction Statistics</h3>
    
    <PieChartVue :data="chartData" :options="chartOptions" />

    <div class="flex justify-end mt-4">
      <button @click="closeChartModal" class="px-4 py-2 border rounded">Close</button>
    </div>
  </div>
</div>


<!-- Camera Modal -->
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
      <TableComponent
    :columns="loginColumns"
    :rows="store.currentUserLoginHistory"
    :rowsPerPage="3"
    />
    </div>

    <!-- Transaction History -->
    <div class="mt-10">
      <h3 class="text-xl font-bold mb-4">Transaction History</h3>
    <TableComponent
    :columns="txnColumns"
    :rows="store.currentUserTransactions"
    :rowsPerPage="3"
     />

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
import TableComponent from "@/components/TableComponent.vue"
import { Pie } from "vue-chartjs"
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from "chart.js"

ChartJS.register(Title, Tooltip, Legend, ArcElement)
  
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


// ✅ Chart component
  const PieChartVue = Pie

  // ✅ Chart Modal
const showChartModal = ref(false)
const openChartModal = () => (showChartModal.value = true)
const closeChartModal = () => (showChartModal.value = false)

// Transaction history count
const successCount = computed(() =>
  store.currentUser?.transactions?.filter(t => t.status === "success").length || 0
)

const failCount = computed(() =>
  store.currentUser?.transactions?.filter(t => t.status === "fail").length || 0
)

// Chart data
const chartData = computed(() => ({
  labels: ["Success", "Fail"],
  datasets: [
    {
      backgroundColor: ["#4ade80", "#f87171"], // green + red
      data: [successCount.value, failCount.value],
    },
  ],
}))


const chartOptions = {
  responsive: true,
  plugins: {
    legend: {
      position: "bottom",
    },
    title: {
      display: true,
      text: "Success vs Fail Transactions",
    },
  },
}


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

//  Camera capture inside modal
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
    closeCamera() //  Save ke baad modal close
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

 
const loginColumns = [
  { label: "Photo", field: "profilePic", type: "image" },
  { label: "Date", field: "time" },
  { label: "Browser", field: "browser" }
]

const txnColumns = [
  { label: "Card ID", field: "cardNumber" },
  { label: "Amount", field: "amount" },
  { label: "Date", field: "date" },
  { label: "CVC", field: "cvc" },
  {
    label: "Status",
    field: "status",
    class: (val) =>
      val === "Success" ? "text-green-600" : "text-red-600"
  }
]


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
