<template>
  <div class="bg-gray-100 flex items-center justify-center min-h-screen">
    <div class="bg-white shadow-lg rounded-lg mx-4 p-8 max-w-md w-full text-center">
      <h1 class="text-2xl font-bold mb-4 text-gray-800">Capture Your Photo</h1>

      <!-- Video Stream -->
      <video ref="video" autoplay class="rounded-md mx-auto mb-4 w-full bg-black"></video>
      <canvas ref="canvas" class="hidden"></canvas>

      <!-- Buttons -->
      <div class="flex justify-center gap-4">
        <button
          @click="capturePhoto"
          class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md transition"
        >
          Capture
        </button>
        <button
          @click="goProfile"
          :disabled="!captured"
          class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md transition disabled:opacity-50"
        >
          Go to Profile
        </button>
      </div>

      <!-- Preview -->
      <div class="mt-6" v-if="photo">
        <img :src="photo" alt="Captured Image" class="rounded-md mx-auto" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue"
import { useRouter } from "vue-router"
import { useUserStore } from "@/stores/userStore"

const video = ref(null)
const canvas = ref(null)
const photo = ref("")
const captured = ref(false)

const router = useRouter()
const userStore = useUserStore()

// Agar login nahi hua
if (!userStore.currentUser) {
  alert("No user logged in")
  router.push("/login")
}

// Camera access
onMounted(async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true })
    video.value.srcObject = stream
  } catch (err) {
    alert("Camera access denied or not available.")
    console.error(err)
  }
})

onUnmounted(() => {
  const stream = video.value?.srcObject
  if (stream) {
    stream.getTracks().forEach(track => track.stop())
  }
})

// Capture photo
function capturePhoto() {
  const ctx = canvas.value.getContext("2d")
  canvas.value.width = video.value.videoWidth
  canvas.value.height = video.value.videoHeight
  ctx.drawImage(video.value, 0, 0, canvas.value.width, canvas.value.height)

  const dataUrl = canvas.value.toDataURL("image/jpeg", 0.5)
  photo.value = dataUrl
  captured.value = true
 
  // Update profile pic in store
  userStore.updateProfilePicWithHistory(dataUrl) 

  // ✅ Allow profile page access after capture
  sessionStorage.setItem(`loginCaptured_${userStore.currentUser.email}`, "true")
}

// Redirect to Profile
function goProfile() {
  router.push("/profile")
}
</script>
