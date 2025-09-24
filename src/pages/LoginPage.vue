<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-r from-green-400 to-green-700">
    <div class="bg-white shadow-xl rounded-xl w-full max-w-md p-8 mx-12">
      <h1 class="text-3xl font-bold text-center text-green-600 mb-6">Log In</h1>

      <form @submit.prevent="handleLogin" class="space-y-5">
        <!-- Email -->
        <div class="relative">
          <label class="block text-gray-700 mb-1">Email</label>
          <div class="relative">
            <i class="fa-solid fa-envelope absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <input
              v-model="email"
              type="email"
              placeholder="Enter your email"
              class="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
              required
            />
          </div>
        </div>

        <!-- Password -->
        <div class="relative">
          <label class="block text-gray-700 mb-1">Password</label>
          <div class="relative">
            <i class="fa-solid fa-lock absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter your password"
              class="w-full pl-10 pr-10 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
              required
            />
            <button
              type="button"
              @click="togglePassword"
              class="absolute inset-y-0 right-3 flex items-center text-gray-500"
            >
              <i :class="showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"></i>
            </button>
          </div>
        </div>

        <!-- Forgot -->
        <div class="text-right">
          <a href="#" class="text-sm text-green-600 hover:underline">Forgot password?</a>
          <router-link to="/signup" class="text-sm font-medium text-green-600 hover:underline">...SignUp</router-link>
        </div>

        <!-- <div class="text-left">Signup</div> -->

        <!-- Login Button -->
        <button
          type="submit"
          class="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-lg shadow-md transition"
        >
          Login
        </button>
      </form>

      <!-- OR section -->
      <p class="text-center text-gray-500 mt-6">or login with</p>

      <!-- Social Icons -->
      <div class="flex justify-center mt-4 space-x-4">
        <a href="#" class="p-3 border rounded-full text-gray-600 hover:text-green-600">
          <i class="fa-brands fa-google"></i>
        </a>
        <a href="#" class="p-3 border rounded-full text-gray-600 hover:text-green-600">
          <i class="fa-brands fa-facebook-f"></i>
        </a>
        <a href="#" class="p-3 border rounded-full text-gray-600 hover:text-green-600">
          <i class="fa-brands fa-github"></i>
        </a>
        <a href="#" class="p-3 border rounded-full text-gray-600 hover:text-green-600">
          <i class="fa-brands fa-linkedin"></i>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

const email = ref('')
const password = ref('')
const showPassword = ref(false)

const router = useRouter()
const userStore = useUserStore()

function togglePassword() {
  showPassword.value = !showPassword.value
}

function handleLogin() {
  const success = userStore.login({ email: email.value, password: password.value })

  if (!success) {
    alert('Invalid email or password!')
    return
  }

  alert('Login Successful!')
  router.push('/camera')
}
</script>
