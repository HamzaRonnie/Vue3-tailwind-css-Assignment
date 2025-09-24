<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-400 to-green-700">
    <div class="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-md mx-12">
      <h2 class="text-2xl font-bold text-center text-green-600 mb-6">Sign Up</h2>

      <!-- Error Alert -->
      <div v-if="error" class="mb-4 text-red-600 text-sm font-semibold">
        {{ error }}
      </div> 

      <form @submit.prevent="handleSignup" class="space-y-4">
        <!-- Username -->
        <div class="relative">
          <label class="block text-sm font-medium text-gray-700">Username</label>
          <i class="fa-solid fa-user absolute left-3 top-11 transform -translate-y-1/2 text-gray-400"></i>
          <input
            v-model="username"
            type="text"
            placeholder="Enter your username"
            class="mt-1 w-full pl-10 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
          />
        </div>

        <!-- Email -->
        <div class="relative">
          <label class="block text-sm font-medium text-gray-700">Email</label>
          <i class="fa-solid fa-envelope absolute left-3 top-11 transform -translate-y-1/2 text-gray-400"></i>
          <input
            v-model="email"
            type="email"
            placeholder="Enter your email"
            class="mt-1 w-full pl-10 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
          />
        </div>

        <!-- Password -->
        <div class="relative">
          <label class="block text-sm font-medium text-gray-700">Password</label>
          <i class="fa-solid fa-lock absolute left-3 top-11 transform -translate-y-1/2 text-gray-400"></i>
          <input
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Enter your password"
            class="mt-1 w-full pl-10 pr-10 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
          />
          <button
            type="button"
            @click="togglePassword"
            class="absolute inset-y-0 right-3 mt-6 flex items-center text-gray-500"
          >
            <i :class="showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"></i>
          </button>
        </div>

        <!-- Confirm Password -->
        <div class="relative">
          <label class="block text-sm font-medium text-gray-700">Confirm Password</label>
          <i class="fa-solid fa-lock absolute left-3 top-11 transform -translate-y-1/2 text-gray-400"></i>
          <input
            v-model="confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            placeholder="Confirm your password"
            class="mt-1 w-full pl-10 pr-10 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
          />
          <button
            type="button"
            @click="toggleConfirmPassword"
            class="absolute inset-y-0 right-3 mt-6 flex items-center text-gray-500"
          >
            <i :class="showConfirmPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"></i>
          </button>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          class="w-full bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition"
        >
          Sign Up
        </button>

        <!-- Login Link -->
        <p class="text-sm text-center mt-4">
          Already have an account?
          <router-link to="/login" class="text-green-600 hover:underline">Login</router-link>
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "../stores/userStore";

const username = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const error = ref("");

const showPassword = ref(false)
const showConfirmPassword = ref(false)

const router = useRouter();
const userStore = useUserStore();

function togglePassword() {
  showPassword.value = !showPassword.value
}
function toggleConfirmPassword() {
  showConfirmPassword.value = !showConfirmPassword.value
}

const handleSignup = () => {
  if (!username.value || !email.value || !password.value || !confirmPassword.value) {
    error.value = "All fields are required!";
    return;
  }

  // Username validation → only alphabets allowed
  const nameRegex = /^[A-Za-z]+$/;
  if (!nameRegex.test(username.value)) {
    error.value = "Username must contain only letters !(A-Z, a-z)";
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.value)) {
    error.value = "Invalid email format!";
    return;
  }

  if (password.value.length < 6) {
    error.value = "Password must be at least 6 characters!";
    return;
  }

  if (password.value !== confirmPassword.value) {
    error.value = "Passwords do not match!";
    return;
  }

  userStore.signup({
    username: username.value,
    email: email.value,
    password: password.value,
  });

  alert("SignUp Successful!");
  router.push("/login");
};
</script>
