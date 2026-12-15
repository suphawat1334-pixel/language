import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    cart: JSON.parse(localStorage.getItem('cart')) || [],
    walletBalance: Number(localStorage.getItem('walletBalance') ?? 25000)
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    role: (state) => state.user?.role || 'guest',
    cartCount: (state) => state.cart.reduce((sum, item) => sum + item.qty, 0),
    cartTotal: (state) => state.cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  },
  actions: {
    setAuth(user, token) {
      this.user = user
      this.token = token
      localStorage.setItem('user', JSON.stringify(user))
      localStorage.setItem('token', token)
    },
    logout() {
      this.user = null
      this.token = null
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    },
    saveCart() {
      localStorage.setItem('cart', JSON.stringify(this.cart))
    },
    addToCart(product) {
      const existing = this.cart.find((item) => item.id === product.id)
      if (existing) {
        if (existing.qty < product.stock) existing.qty++
        else alert(`สินค้าในคลังมีเพียง ${product.stock} ใบ`)
      } else {
        this.cart.push({ ...product, qty: 1 })
      }
      this.saveCart()
    },
    increaseQty(id) {
      const item = this.cart.find((i) => i.id === id)
      if (!item) return
      if (item.stock !== undefined && item.qty >= item.stock) {
        alert(`สินค้าในคลังมีเพียง ${item.stock} ใบ`)
        return
      }
      item.qty++
      this.saveCart()
    },
    decreaseQty(id) {
      const idx = this.cart.findIndex((i) => i.id === id)
      if (idx === -1) return
      if (this.cart[idx].qty > 1) {
        this.cart[idx].qty--
      } else {
        this.cart.splice(idx, 1)
      }
      this.saveCart()
    },
    removeFromCart(id) {
      this.cart = this.cart.filter((item) => item.id !== id)
      this.saveCart()
    },
    clearCart() {
      this.cart = []
      localStorage.removeItem('cart')
    },
    deductWallet(amount) {
      this.walletBalance = Math.max(0, this.walletBalance - Number(amount))
      localStorage.setItem('walletBalance', String(this.walletBalance))
    }
  }
})