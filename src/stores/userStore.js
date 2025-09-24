import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    users: JSON.parse(localStorage.getItem('users')) || [],   // load from localStorage
    currentUser: JSON.parse(localStorage.getItem('currentUser')) || null,
    loginHistory: JSON.parse(localStorage.getItem('loginHistory')) || [],
    transactionHistory: JSON.parse(localStorage.getItem('transactionHistory')) || {}
  }),


    getters: {
    // ✅ Get login history of current user
    currentUserLoginHistory: (state) => {
      if (!state.currentUser) return []
      const email = state.currentUser.email
      return state.loginHistory.filter(h => h.email === email || h.username === state.currentUser.username)
    },

    // ✅ Get transaction history of current user
    currentUserTransactions: (state) => {
      if (!state.currentUser) return []
      return state.transactionHistory[state.currentUser.email] || []
    }
  },
 
  actions: {
    // ✅ Signup
    signup(user) {
        const newUser = {
            username: user.username,
            email: user.email,
            password: user.password,
            profilePic: null,
            about: "",
            balance: Math.floor(1000 + Math.random() * 9000)

        }
      this.users.push(newUser)
      this.saveToLocalStorage()
    },

  login(credentials) {
  const found = this.users.find(
    u => u.email === credentials.email && u.password === credentials.password
  )
  if (found) {
    this.currentUser = found

    // 👇 Yahan pe direct login history entry ban rahi hai
    const entry = {
      email: found.email,
      username: found.username,
      profilePic: found.profilePic || null,
      time: new Date().toLocaleString(),
      browser: this._shortBrowser(navigator.userAgent)
    }

    this.loginHistory.unshift(entry)
    this.saveToLocalStorage()
    return true  
  } 
  return false
},
 
    // ✅ Logout
    logout() {
      this.currentUser = null
      this.saveToLocalStorage()
    },

    updateUser(updated) {
       if (!this.currentUser) return 
        const prevEmail = this.currentUser.email
           this.currentUser = { ...this.currentUser, ...updated } 
           const idx = this.users.findIndex(u => u.email === prevEmail )
           if (idx !== -1) {
            this.users[idx] = this.currentUser
           } 
           this.saveToLocalStorage()
        },

// ✅ Update ProfilePic (CameraPage se call hoga)
    updateProfilePicOnly(picDataUrl) {
      if (!this.currentUser) return
        this.currentUser.profilePic = picDataUrl
        const idx = this.users.findIndex(u => u.email === this.currentUser.email)
        if (idx !== -1)  this.users[idx].profilePic = picDataUrl

        this.saveToLocalStorage()

    //     this.loginHistory = this.loginHistory.map(h =>
    //     h.email === this.currentUser.email
    //       ? { ...h, profilePic: picDataUrl }
    //       : h
    //   )

      },

      updateProfilePicWithHistory(picDataUrl) {
       if (!this.currentUser) return
       this.currentUser.profilePic = picDataUrl
       const idx = this.users.findIndex(u => u.email === this.currentUser.email)
       if (idx !== -1) this.users[idx].profilePic = picDataUrl

       // ✅ Sirf Login ke baad wali photo history mein jaye
         const latestIndex = this.loginHistory.findIndex(
    h => h.email === this.currentUser.email
  )
  if (latestIndex !== -1) {
    this.loginHistory[latestIndex].profilePic = picDataUrl
  }

       this.saveToLocalStorage()
           },

      addLoginHistory(entry) {
      // entry should include { email, username, photo, date, browser }
      if (entry && entry.email) {
        this.loginHistory.unshift(entry)
        this.saveToLocalStorage()
      }
    },

     getLoginHistory(emailOrUsername) {
      return this.loginHistory.filter(h => h.email === emailOrUsername || h.username === emailOrUsername)
    },

      getTxnHistory(emailOrUsername) {
      return this.transactionHistory[emailOrUsername] || []
    },

        // ✅ Add Transaction
     addTransaction(transaction) {
      if (!this.currentUser) {
      return { success: false, message:"User Not Logged In"}
      }
      const email = this.currentUser.email

      if (!this.transactionHistory[email]) 
        this.transactionHistory[email] = []

      const amount = Number(transaction.amount)
      if (isNaN(amount) || amount <= 0) {
        return { success: false, message: "Invalid Amount" }
      }

    this.currentUser.balance = Number(this.currentUser.balance) || 0


      let status = "Failed"
    if(this.currentUser.balance >= amount) {
        this.currentUser.balance -= amount
        status = "Success"
    } 

    const newTxn = {
    cardNumber: String(transaction.cardNumber),
    amount: amount, // store numeric (or store formatted if you prefer)
    date: new Date().toLocaleString(), // date + time
    cvc: String(transaction.cvc),
    status
    }

    this.transactionHistory[email].unshift(newTxn)

      const uidx = this.users.findIndex(u =>  u.email === email )
      if (uidx !== -1)  this.users[uidx] = this.currentUser

      this.saveToLocalStorage()

      return {
    success: status === "Success",
    message: status === "Success" ? `Payment of ₹${amount} successful` : "Insufficient balance",
    transaction: newTxn
  }
    },

    _shortBrowser(ua) {
      if (!ua) return "Other"
      if (ua.includes("Chrome") && !ua.includes("Edg") && !ua.includes("OPR")) return "Chrome"
      if (ua.includes("Firefox")) return "Firefox"
      if (ua.includes("Safari") && !ua.includes("Chrome")) return "Safari"
      if (ua.includes("Edg")) return "Edge"
      if (ua.includes("OPR") || ua.includes("Opera")) return "Opera"
      return "Other"
    },


    // ✅ Helper → Save all state to localStorage
    saveToLocalStorage() {
      localStorage.setItem('users', JSON.stringify(this.users))
      localStorage.setItem('currentUser', JSON.stringify(this.currentUser))
      localStorage.setItem('loginHistory', JSON.stringify(this.loginHistory))
      localStorage.setItem('transactionHistory', JSON.stringify(this.transactionHistory))

      localStorage.setItem('loggedInUser', JSON.stringify(this.currentUser))
      localStorage.setItem('isLoggedIn', this.currentUser ? "true" : "false")

    }
  }
})
