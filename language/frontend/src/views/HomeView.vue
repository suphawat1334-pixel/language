<template>
  <div class="collection-page">
    <div class="top-search-bar">
      <div class="search-input-wrap">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="ค้นหากระเป๋าหนังแท้, กระเป๋าถือ, กระเป๋าสะพายข้าง, รุ่นลิมิเต็ด..."
          class="main-search-input"
        />
        <button v-if="searchKeyword" type="button" class="clear-search" @click="searchKeyword = ''">&times;</button>
      </div>
      <div class="wallet-quick-pill">
        <span>👛 วงเงินในบัญชี:</span>
        <strong>฿{{ auth.walletBalance.toLocaleString() }}</strong>
      </div>
    </div>

    <div class="quick-menu-strip">
      <button type="button" class="qm-item" @click="scrollToSection('promo-banner')">
        <div class="qm-icon gold">🎟️</div>
        <span>เก็บคูปอง</span>
      </button>
      <router-link to="/track" class="qm-item">
        <div class="qm-icon dark">📦</div>
        <span>คำสั่งซื้อ</span>
      </router-link>
      <button type="button" class="qm-item" @click="selectCategory('PAYDAY ลดแรง')">
        <div class="qm-icon red">🔥</div>
        <span>ดีลวันเงินออก</span>
      </button>
      <button type="button" class="qm-item" @click="scrollToSection('highlight-duals')">
        <div class="qm-icon amber">⚡</div>
        <span>Flash Sale</span>
      </button>
      <button type="button" class="qm-item" @click="selectCategory('ทั้งหมด')">
        <div class="qm-icon teal">👜</div>
        <span>คอลเล็กชันทั้งหมด</span>
      </button>
    </div>

    <section id="promo-banner" class="payday-hero-banner">
      <div class="payday-left">
        <span class="payday-tag">ATELIER EXCLUSIVE CAMPAIGN</span>
        <h2>PAYDAY ช้อปวันเงินออก</h2>
        <p>คัดสรรกระเป๋าหนังแท้ดีไซน์เหนือกาลเวลา พร้อมโค้ดส่วนลดและสิทธิ์ส่งฟรีทุกออเดอร์</p>
      </div>
      <div class="payday-cards">
        <div class="mini-promo-card" @click="copyCouponCode('WELCOME300')">
          <span class="mpc-top">คูปองสมาชิกใหม่</span>
          <strong>ลด ฿300</strong>
          <span class="mpc-code">{{ copiedCode === 'WELCOME300' ? 'คัดลอกแล้ว ✓' : 'โค้ด: WELCOME300' }}</span>
        </div>
        <div class="mini-promo-card accent" @click="copyCouponCode('ATELIER10')">
          <span class="mpc-top">โปรโมชั่นทั้งร้าน</span>
          <strong>ลดสูงสุด 10%</strong>
          <span class="mpc-code">{{ copiedCode === 'ATELIER10' ? 'คัดลอกแล้ว ✓' : 'โค้ด: ATELIER10' }}</span>
        </div>
        <div class="mini-promo-card teal-card" @click="copyCouponCode('VIP500')">
          <span class="mpc-top">เอกสิทธิ์นักช้อป</span>
          <strong>ลดเพิ่ม ฿500</strong>
          <span class="mpc-code">{{ copiedCode === 'VIP500' ? 'คัดลอกแล้ว ✓' : 'โค้ด: VIP500' }}</span>
        </div>
      </div>
    </section>

    <section v-if="products.length > 0" id="highlight-duals" class="dual-showcase-grid">
      <div class="showcase-box">
        <div class="sb-header">
          <h3>✨ คอลเล็กชันซิกเนเจอร์ ลดแรง</h3>
          <span class="sb-badge-gold">คัดพิเศษ</span>
        </div>
        <div class="sb-items-pair">
          <div
            v-for="item in signatureDeals"
            :key="'sig-' + item.id"
            class="sb-mini-card"
            @click="auth.addToCart(item)"
          >
            <div class="sb-img-wrap">
              <img :src="item.image_url" :alt="item.name" />
              <span class="sb-discount-pill">-15%</span>
            </div>
            <div class="sb-name">{{ item.name }}</div>
            <div class="sb-price">฿{{ Number(item.price).toLocaleString() }}</div>
          </div>
        </div>
      </div>

      <div class="showcase-box">
        <div class="sb-header">
          <div class="flash-title-row">
            <h3>F⚡ash Sale</h3>
            <span class="countdown-pill">{{ flashCountdown }}</span>
          </div>
          <span class="sb-badge-red">จำนวนจำกัด</span>
        </div>
        <div class="sb-items-pair">
          <div
            v-for="item in flashSaleDeals"
            :key="'flash-' + item.id"
            class="sb-mini-card"
            @click="auth.addToCart(item)"
          >
            <div class="sb-img-wrap">
              <img :src="item.image_url" :alt="item.name" />
              <span class="sb-discount-pill red">-20%</span>
            </div>
            <div class="sb-name">{{ item.name }}</div>
            <div class="sb-price">฿{{ Number(item.price).toLocaleString() }}</div>
          </div>
        </div>
      </div>
    </section>

    <div class="category-tabs-bar">
      <button
        v-for="cat in categoryTabs"
        :key="cat.key"
        type="button"
        :class="['cat-tab-btn', { active: selectedCategory === cat.key }]"
        @click="selectCategory(cat.key)"
      >
        <span v-if="cat.badge" :class="['tab-pill-tag', cat.badgeTone]">{{ cat.badge }}</span>
        <span>{{ cat.label }}</span>
      </button>
    </div>

    <div v-if="loading" class="state-box">กำลังจัดเตรียมคอลเล็กชันกระเป๋า...</div>
    <div v-else-if="displayedProducts.length === 0" class="state-box">
      ไม่พบกระเป๋าในหมวดหมู่ "{{ selectedCategory }}" ที่ตรงกับคำค้นหา
    </div>

    <div v-else class="product-grid">
      <article v-for="(bag, idx) in displayedProducts" :key="bag.id" class="bag-card">
        <div class="bag-img-box">
          <img :src="bag.image_url" :alt="bag.name" />
          <span class="discount-corner-badge">-{{ getDiscountPercent(idx) }}%</span>
          <span v-if="bag.stock <= 3 && bag.stock > 0" class="stock-low-badge">เหลือ {{ bag.stock }} ใบสุดท้าย</span>
          <span v-else-if="bag.stock === 0" class="stock-out-badge">สินค้าหมดชั่วคราว</span>
        </div>

        <div class="bag-body">
          <div class="bag-cat-row">
            <span class="bag-cat-label">{{ bag.category }}</span>
            <span class="bag-sold-count">ขายแล้ว {{ 120 + (bag.id * 17) }} ใบ</span>
          </div>

          <h3 class="bag-title">{{ bag.name }}</h3>
          <p class="bag-spec">{{ bag.material_size }}</p>

          <!-- แสดงรายละเอียดจุดเด่นสินค้าแบบเรียงบรรทัดตามที่จัดไว้ -->
          <p v-if="bag.description" class="bag-description">{{ bag.description }}</p>

          <div class="promo-tags-row">
            <span class="ptag teal">ส่งฟรี</span>
            <span class="ptag gold">คูปองลดเพิ่ม</span>
            <span v-if="idx % 2 === 0" class="ptag dark">PAYDAY</span>
          </div>

          <div class="bag-price-row">
            <div>
              <span class="bag-price-now">฿{{ Number(bag.price).toLocaleString() }}</span>
              <span class="bag-price-old">฿{{ getOriginalPrice(bag.price, idx).toLocaleString() }}</span>
            </div>
            <span class="bag-stock-txt">คลัง: {{ bag.stock }}</span>
          </div>

          <button
            type="button"
            class="btn-add-bag"
            :disabled="bag.stock === 0"
            @click="auth.addToCart(bag)"
          >
            {{ bag.stock === 0 ? 'สินค้าหมด' : '+ เพิ่มลงถุงช้อปปิ้ง' }}
          </button>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5019/api'
const auth = useAuthStore()

const products = ref([])
const loading = ref(true)
const searchKeyword = ref('')
const selectedCategory = ref('ทั้งหมด')
const copiedCode = ref('')

const secondsLeft = ref(6 * 3600 + 44 * 60 + 35)
let timerInterval = null

const flashCountdown = computed(() => {
  const h = String(Math.floor(secondsLeft.value / 3600)).padStart(2, '0')
  const m = String(Math.floor((secondsLeft.value % 3600) / 60)).padStart(2, '0')
  const s = String(secondsLeft.value % 60).padStart(2, '0')
  return `${h}:${m}:${s}`
})

const categoryTabs = computed(() => {
  const dynamicCats = [...new Set(products.value.map(p => p.category).filter(Boolean))]
  const baseTabs = [
    { key: 'ทั้งหมด', label: 'ทั้งหมด' },
    { key: 'PAYDAY ลดแรง', label: 'ช้อปวันเงินออก', badge: 'PAYDAY', badgeTone: 'red' },
    { key: 'คูปองลดเพิ่ม', label: 'ใช้คูปองได้', badge: 'Voucher', badgeTone: 'gold' },
    { key: 'ATELIER Mall', label: 'งานหนังแท้พรีเมียม', badge: 'Mall', badgeTone: 'dark' }
  ]
  const catTabs = dynamicCats.map(c => ({ key: c, label: c }))
  return [...baseTabs, ...catTabs]
})

const signatureDeals = computed(() => products.value.slice(0, 2))
const flashSaleDeals = computed(() => (products.value.length > 2 ? products.value.slice(2, 4) : products.value.slice(0, 2)))

const displayedProducts = computed(() => {
  let list = [...products.value]
  if (selectedCategory.value === 'PAYDAY ลดแรง') {
    list = list.filter((_, idx) => idx % 2 === 0 || list.length <= 3)
  } else if (selectedCategory.value === 'คูปองลดเพิ่ม') {
    list = list.filter(p => Number(p.price) >= 1500)
  } else if (selectedCategory.value === 'ATELIER Mall') {
    list = list.filter(p => p.stock > 0)
  } else if (selectedCategory.value !== 'ทั้งหมด') {
    list = list.filter(p => p.category === selectedCategory.value)
  }
  if (searchKeyword.value.trim()) {
    const q = searchKeyword.value.toLowerCase()
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.category && p.category.toLowerCase().includes(q)) ||
      (p.material_size && p.material_size.toLowerCase().includes(q))
    )
  }
  return list
})

const getDiscountPercent = (idx) => [15, 20, 12, 25, 18][idx % 5]
const getOriginalPrice = (price, idx) => Math.round(Number(price) / (1 - getDiscountPercent(idx) / 100))
const selectCategory = (catKey) => { selectedCategory.value = catKey }
const scrollToSection = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }) }
const copyCouponCode = async (code) => { try { await navigator.clipboard.writeText(code) } catch (e) {} copiedCode.value = code; setTimeout(() => { copiedCode.value = '' }, 2000) }

const fetchProducts = async () => {
  loading.value = true
  try {
    const res = await axios.get(`${API_URL}/products`)
    products.value = res.data
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProducts()
  timerInterval = setInterval(() => { if (secondsLeft.value > 0) secondsLeft.value-- }, 1000)
})
onUnmounted(() => { if (timerInterval) clearInterval(timerInterval) })
</script>

<style scoped>
.collection-page { display: flex; flex-direction: column; gap: 1.15rem; }
.top-search-bar { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; padding: 0.75rem 1.15rem; box-shadow: var(--shadow-soft); }
.search-input-wrap { flex: 1; min-width: 260px; display: flex; align-items: center; background: #EFE9DD; border: 1.5px solid #BFAEA0; border-radius: 999px; padding: 0.35rem 1rem; gap: 0.5rem; }
.main-search-input { flex: 1; border: none; background: transparent; font-size: 0.95rem; color: #231F1D; outline: none; }
.clear-search { background: none; border: none; font-size: 1.2rem; color: #756B62; cursor: pointer; }
.wallet-quick-pill { background: #26221F; color: #F7F4ED; padding: 0.45rem 1rem; border-radius: 999px; font-size: 0.88rem; display: flex; align-items: center; gap: 0.45rem; }
.wallet-quick-pill strong { color: #D4AF6A; }

.quick-menu-strip { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.75rem; background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; padding: 0.95rem 1rem; }
@media (max-width: 640px) { .quick-menu-strip { grid-template-columns: repeat(3, 1fr); } }
.qm-item { background: none; border: none; text-decoration: none; color: #231F1D; display: flex; flex-direction: column; align-items: center; gap: 0.35rem; cursor: pointer; font-size: 0.9rem; font-weight: 700; }
.qm-icon { width: 46px; height: 46px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 1.35rem; border: 1px solid #D5CBB9; }
.qm-icon.gold { background: #F5ECD9; } .qm-icon.dark { background: #26221F; color: #FFF; }
.qm-icon.red { background: #F5E3DF; } .qm-icon.amber { background: #EFE3CE; } .qm-icon.teal { background: #E3F0EC; }

.payday-hero-banner { background: linear-gradient(135deg, #26221F 0%, #3E332B 100%); color: #F7F4ED; border-radius: 16px; padding: 1.35rem 1.65rem; display: flex; justify-content: space-between; align-items: center; gap: 1.25rem; flex-wrap: wrap; border: 1px solid #544B44; }
.payday-tag { display: inline-block; background: #D4AF6A; color: #231F1D; font-size: 0.75rem; font-weight: 700; padding: 0.12rem 0.65rem; border-radius: 999px; letter-spacing: 0.08em; margin-bottom: 0.35rem; }
.payday-left h2 { font-size: 1.55rem; color: #FAF7F2; }
.payday-left p { font-size: 0.9rem; color: #D6CEC2; margin-top: 0.25rem; }
.payday-cards { display: flex; gap: 0.65rem; flex-wrap: wrap; }
.mini-promo-card { background: #F7F4ED; color: #231F1D; border-radius: 12px; padding: 0.65rem 0.95rem; min-width: 128px; display: flex; flex-direction: column; align-items: center; text-align: center; cursor: pointer; border: 2px solid #D4AF6A; }
.mini-promo-card.accent { background: #9E2A2B; color: #FAF7F2; }
.mini-promo-card.teal-card { background: #16806C; color: #FAF7F2; border-color: #A7DDD2; }
.mpc-top { font-size: 0.74rem; opacity: 0.9; }
.mini-promo-card strong { font-size: 1.15rem; margin: 0.1rem 0; }
.mpc-code { font-size: 0.75rem; background: rgba(0,0,0,0.12); padding: 0.1rem 0.5rem; border-radius: 999px; font-weight: 700; }

.dual-showcase-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
@media (max-width: 820px) { .dual-showcase-grid { grid-template-columns: 1fr; } }
.showcase-box { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; padding: 1rem 1.15rem; }
.sb-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
.sb-header h3 { font-size: 1.08rem; color: #231F1D; }
.flash-title-row { display: flex; align-items: center; gap: 0.55rem; }
.countdown-pill { background: #26221F; color: #FAF7F2; font-size: 0.78rem; font-weight: 700; padding: 0.12rem 0.55rem; border-radius: 6px; }
.sb-badge-gold { background: #EFE3CE; color: #8F5E1E; font-size: 0.76rem; font-weight: 700; padding: 0.15rem 0.55rem; border-radius: 999px; }
.sb-badge-red { background: #ECD0C9; color: #9E2A2B; font-size: 0.76rem; font-weight: 700; padding: 0.15rem 0.55rem; border-radius: 999px; }
.sb-items-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.sb-mini-card { background: #EFE9DD; border: 1px solid #D5CBB9; border-radius: 10px; padding: 0.55rem; cursor: pointer; text-align: center; }
.sb-img-wrap { position: relative; border-radius: 8px; overflow: hidden; height: 115px; background: #FFF; }
.sb-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
.sb-discount-pill { position: absolute; bottom: 6px; left: 6px; background: #8F5E1E; color: #FFF; font-size: 0.74rem; font-weight: 700; padding: 0.08rem 0.45rem; border-radius: 4px; }
.sb-discount-pill.red { background: #9E2A2B; }
.sb-name { font-size: 0.86rem; font-weight: 700; margin-top: 0.4rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sb-price { font-size: 0.98rem; font-weight: 700; color: #9E2A2B; }

.category-tabs-bar { display: flex; align-items: center; gap: 0.5rem; overflow-x: auto; background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 12px; padding: 0.55rem 0.85rem; }
.cat-tab-btn { background: transparent; border: none; border-bottom: 3px solid transparent; padding: 0.45rem 0.9rem; font-size: 0.95rem; font-weight: 700; color: #5C534B; cursor: pointer; display: inline-flex; align-items: center; gap: 0.4rem; white-space: nowrap; }
.cat-tab-btn.active { color: #231F1D; border-bottom-color: #8F5E1E; }
.tab-pill-tag { font-size: 0.68rem; padding: 0.08rem 0.42rem; border-radius: 4px; font-weight: 700; color: #FFF; }
.tab-pill-tag.red { background: #9E2A2B; } .tab-pill-tag.gold { background: #8F5E1E; } .tab-pill-tag.dark { background: #26221F; }

.state-box { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; padding: 3rem; text-align: center; color: #5C534B; }
.product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)); gap: 1.15rem; }
.bag-card { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; box-shadow: var(--shadow-soft); }
.bag-img-box { position: relative; height: 220px; background: #EFE9DD; overflow: hidden; }
.bag-img-box img { width: 100%; height: 100%; object-fit: cover; }
.discount-corner-badge { position: absolute; top: 10px; right: 10px; background: #9E2A2B; color: #FAF7F2; font-size: 0.8rem; font-weight: 700; padding: 0.18rem 0.55rem; border-radius: 6px; }
.stock-low-badge { position: absolute; bottom: 8px; left: 8px; background: #EEDBB8; color: #6E4714; font-size: 0.78rem; font-weight: 700; padding: 0.15rem 0.55rem; border-radius: 6px; }
.stock-out-badge { position: absolute; inset: 0; background: rgba(35,31,29,0.65); color: #FFF; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.05rem; }

.bag-body { padding: 1rem 1.1rem 1.15rem; display: flex; flex-direction: column; gap: 0.4rem; flex: 1; }
.bag-cat-row { display: flex; justify-content: space-between; align-items: center; font-size: 0.78rem; }
.bag-cat-label { color: #8F5E1E; font-weight: 700; }
.bag-sold-count { color: #756B62; }
.bag-title { font-size: 1.08rem; color: #231F1D; line-height: 1.3; }
.bag-spec { font-size: 0.84rem; color: #5C534B; }

/* แสดงจุดไข่ปลาและบรรทัดใหม่ตามที่จัดในหน้าแอดมิน */
.bag-description {
  font-size: 0.84rem;
  color: #4E4640;
  white-space: pre-line;
  line-height: 1.6;
  margin-top: 0.2rem;
}

.promo-tags-row { display: flex; gap: 0.35rem; flex-wrap: wrap; margin: 0.15rem 0; }
.ptag { font-size: 0.7rem; font-weight: 700; padding: 0.08rem 0.45rem; border-radius: 4px; }
.ptag.teal { background: #E3F0EC; color: #16806C; border: 1px solid #B6DAD0; }
.ptag.gold { background: #F5ECD9; color: #8F5E1E; border: 1px solid #DFC699; }
.ptag.dark { background: #26221F; color: #D4AF6A; }

.bag-price-row { display: flex; justify-content: space-between; align-items: baseline; margin-top: auto; padding-top: 0.4rem; }
.bag-price-now { font-size: 1.2rem; font-weight: 700; color: #9E2A2B; }
.bag-price-old { font-size: 0.82rem; color: #756B62; text-decoration: line-through; margin-left: 0.45rem; }
.bag-stock-txt { font-size: 0.8rem; color: #5C534B; }
.btn-add-bag { margin-top: 0.45rem; width: 100%; background: #8F5E1E; color: #FAF7F2; border: none; padding: 0.6rem; border-radius: 8px; font-size: 0.94rem; font-weight: 700; cursor: pointer; }
.btn-add-bag:disabled { background: #BFAEA0; cursor: not-allowed; }
</style>