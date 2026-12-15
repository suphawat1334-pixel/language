<template>
  <div class="sb-layout">
    <!-- 1. แถบค้นหาหลัก & สิทธิพิเศษสมาชิก -->
    <div class="top-utility-bar anim-stage" style="--delay: 0.1s">
      <div class="search-wrapper">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="lang === 'en' ? 'Search luxury leather bags, handbags, backpacks, wallets...' : 'ค้นหากระเป๋าหนังแท้, กระเป๋าถือ, กระเป๋าสะพาย, กระเป๋าเป้ หรือรหัสสินค้า...'"
          class="sb-search-input"
        />
        <button v-if="searchQuery" type="button" class="clear-btn" @click="searchQuery = ''">&times;</button>
        <button type="button" class="search-submit-btn">
          {{ lang === 'en' ? 'Search' : 'ค้นหา' }}
        </button>
      </div>

      <div class="member-privilege-box">
        <span class="priv-badge">ATELIER PRIVILEGE</span>
        <div class="priv-detail">
          <span>{{ lang === 'en' ? 'Wallet Credit:' : 'วงเงินสมาชิก:' }}</span>
          <strong>฿{{ auth.walletBalance.toLocaleString() }}</strong>
        </div>
      </div>
    </div>

    <!-- 2. แถบหมวดหมู่สินค้า & ไอคอนลัด -->
    <nav class="sb-category-strip anim-stage" style="--delay: 0.2s">
      <button
        v-for="cat in categoryItems"
        :key="cat.key"
        type="button"
        :class="['sb-cat-item', { active: selectedCategory === cat.key }]"
        @click="selectCategory(cat.key)"
      >
        <span class="cat-icon">{{ cat.icon }}</span>
        <span class="cat-name">{{ lang === 'en' ? cat.en : cat.th }}</span>
        <span v-if="cat.tag" :class="['cat-tag', cat.tagTone]">{{ cat.tag }}</span>
      </button>
    </nav>

    <!-- 3. แบนเนอร์แคมเปญหลัก + คูปองส่วนลดด้านข้าง -->
    <section class="sb-hero-grid anim-stage" style="--delay: 0.3s">
      <div class="hero-main-banner">
        <div class="banner-shimmer"></div>
        <div class="hero-overlay">
          <span class="hero-kicker">ATELIER SIGNATURE COLLECTION 2026</span>
          <h1>{{ lang === 'en' ? 'Timeless Leather Craftsmanship for Modern Living' : 'นิยามใหม่แห่งความเรียบหรู ดีไซน์เหนือกาลเวลา' }}</h1>
          <p>{{ lang === 'en' ? 'Elevate your everyday style with handcrafted genuine leather bags. Up to 25% OFF + Free Nationwide Delivery.' : 'ยกระดับทุกลุคของคุณด้วยกระเป๋าหนังแท้คัดเกรดพรีเมียม ลดสูงสุด 25% พร้อมบริการจัดส่งฟรีทั่วประเทศ' }}</p>
          <div class="hero-cta-row">
            <button type="button" class="btn-hero-gold" @click="scrollToProducts">
              {{ lang === 'en' ? 'Shop Collection →' : 'เลือกชมคอลเลกชัน →' }}
            </button>
            <router-link to="/track" class="btn-hero-outline">
              {{ lang === 'en' ? 'Track Your Order' : 'ติดตามสถานะพัสดุ' }}
            </router-link>
          </div>
        </div>
      </div>

      <!-- กล่องรวมคูปองโปรโมชั่นด้านขวา -->
      <aside class="hero-promo-panel">
        <div class="promo-panel-head">
          <span class="promo-pill">E-VOUCHERS</span>
          <h3>{{ lang === 'en' ? 'Exclusive Discount Codes' : 'เก็บโค้ดส่วนลดพิเศษ' }}</h3>
        </div>

        <div v-if="activeCoupons.length === 0" class="no-coupon-note">
          {{ lang === 'en' ? 'Free shipping on orders over ฿3,000' : 'ช้อปครบ ฿3,000 รับสิทธิ์จัดส่งฟรีทันที' }}
        </div>

        <div v-else class="voucher-stack">
          <div v-for="cp in activeCoupons" :key="cp.id" class="voucher-row">
            <div class="v-left">
              <div class="v-val">
                {{ cp.discount_type === 'percent' ? (lang === 'en' ? `${Number(cp.discount_value)}% OFF` : `ลด ${Number(cp.discount_value)}%`) : (lang === 'en' ? `฿${Number(cp.discount_value).toLocaleString()} OFF` : `ลด ฿${Number(cp.discount_value).toLocaleString()}`) }}
              </div>
              <div class="v-desc">{{ cp.description }}</div>
              <div class="v-min">
                {{ lang === 'en' ? `Min. ฿${Number(cp.min_spend).toLocaleString()}` : `ขั้นต่ำ ฿${Number(cp.min_spend).toLocaleString()}` }}
              </div>
            </div>
            <button type="button" class="v-copy-btn" @click="copyCode(cp.code)">
              {{ copiedCode === cp.code ? (lang === 'en' ? 'Copied ✓' : 'คัดลอกแล้ว ✓') : cp.code }}
            </button>
          </div>
        </div>
      </aside>
    </section>

    <!-- 4. แถบจุดเด่นบริการ -->
    <section class="service-pillars anim-stage" style="--delay: 0.4s">
      <div class="pillar-card">
        <span class="pillar-icon">🛡️</span>
        <div>
          <strong>{{ lang === 'en' ? '100% Genuine Leather' : 'รับประกันหนังแท้ 100%' }}</strong>
          <span>{{ lang === 'en' ? 'Certified craftsmanship & warranty' : 'คัดสรรวัสดุคุณภาพสูงพร้อมใบรับประกัน' }}</span>
        </div>
      </div>
      <div class="pillar-card">
        <span class="pillar-icon">🚚</span>
        <div>
          <strong>{{ lang === 'en' ? 'Free Express Delivery' : 'จัดส่งด่วนฟรีทั่วไทย' }}</strong>
          <span>{{ lang === 'en' ? 'On orders over ฿3,000' : 'เมื่อมียอดสั่งซื้อครบ ฿3,000 ขึ้นไป' }}</span>
        </div>
      </div>
      <div class="pillar-card">
        <span class="pillar-icon">💳</span>
        <div>
          <strong>{{ lang === 'en' ? 'Flexible Payment' : 'ชำระเงินได้หลากหลาย' }}</strong>
          <span>{{ lang === 'en' ? 'COD, PromptPay, Credit Card & Wallet' : 'เก็บเงินปลายทาง, QR, บัตรเครดิต & Wallet' }}</span>
        </div>
      </div>
      <div class="pillar-card">
        <span class="pillar-icon">✨</span>
        <div>
          <strong>{{ lang === 'en' ? 'Boutique Packaging' : 'บรรจุภัณฑ์ระดับบูทีค' }}</strong>
          <span>{{ lang === 'en' ? 'Signature gift box & dust bag included' : 'พร้อมกล่องของขวัญและถุงผ้ากันฝุ่นทุกใบ' }}</span>
        </div>
      </div>
    </section>

    <!-- 5. ส่วนแสดงรายการสินค้า (Catalog Grid) -->
    <section id="catalog-section" class="catalog-header anim-stage" style="--delay: 0.45s">
      <div>
        <h2>{{ lang === 'en' ? 'Curated Bag Catalog' : 'คอลเลกชันสินค้าแนะนำ' }}</h2>
        <p>{{ lang === 'en' ? `Showing ${filteredProducts.length} luxury items` : `พบรายการกระเป๋าทั้งหมด ${filteredProducts.length} รุ่น` }}</p>
      </div>

      <div class="sort-controls">
        <label>{{ lang === 'en' ? 'Sort by:' : 'เรียงตาม:' }}</label>
        <select v-model="sortBy" class="sb-select">
          <option value="featured">{{ lang === 'en' ? 'Featured' : 'สินค้าแนะนำ' }}</option>
          <option value="price-asc">{{ lang === 'en' ? 'Price: Low to High' : 'ราคา: ต่ำไปสูง' }}</option>
          <option value="price-desc">{{ lang === 'en' ? 'Price: High to Low' : 'ราคา: สูงไปต่ำ' }}</option>
        </select>
      </div>
    </section>

    <div v-if="loading" class="state-box">
      {{ lang === 'en' ? 'Loading luxury collection...' : 'กำลังจัดเตรียมคอลเลกชันกระเป๋า...' }}
    </div>

    <div v-else-if="filteredProducts.length === 0" class="state-box">
      {{ lang === 'en' ? 'No bags match your selected filter.' : 'ไม่พบรายการกระเป๋าที่ตรงกับเงื่อนไขการค้นหา' }}
    </div>

    <div v-else class="sb-product-grid">
      <article
        v-for="(bag, idx) in filteredProducts"
        :key="bag.id"
        class="sb-product-card card-stagger"
        :style="{ '--card-delay': `${Math.min(idx * 0.07, 0.6)}s` }"
      >
        <div class="sb-img-frame">
          <img :src="bag.image_url" :alt="bag.name" class="sb-prod-img" />
          <span class="sb-badge-cat">{{ translateCat(bag.category) }}</span>
          <span class="sb-badge-disc">-{{ getDiscountRate(idx) }}%</span>
          <span v-if="bag.stock <= 5 && bag.stock > 0" class="sb-badge-stock">
            {{ lang === 'en' ? `Only ${bag.stock} left` : `เหลือเพียง ${bag.stock} ใบ` }}
          </span>
          <div v-if="bag.stock === 0" class="sb-soldout-mask">
            {{ lang === 'en' ? 'SOLD OUT' : 'สินค้าหมดชั่วคราว' }}
          </div>
        </div>

        <div class="sb-card-content">
          <div class="sb-sku">SKU: ATB-{{ String(bag.id).padStart(4, '0') }} • {{ bag.material_size }}</div>
          <h3 class="sb-prod-title">{{ bag.name }}</h3>
          <p class="sb-prod-desc">{{ bag.description }}</p>

          <div class="sb-price-block">
            <div class="sb-price-main">฿{{ Number(bag.price).toLocaleString() }}</div>
            <div class="sb-price-sub">
              <span class="old-price">฿{{ getOriginalPrice(bag.price, idx).toLocaleString() }}</span>
              <span class="save-tag">{{ lang === 'en' ? `Save ฿${(getOriginalPrice(bag.price, idx) - Number(bag.price)).toLocaleString()}` : `ประหยัด ฿${(getOriginalPrice(bag.price, idx) - Number(bag.price)).toLocaleString()}` }}</span>
            </div>
          </div>

          <div class="sb-card-actions">
            <button
              type="button"
              :class="['btn-sb-add', { 'just-added': addedId === bag.id }]"
              :disabled="bag.stock === 0"
              @click="handleAddToBag(bag)"
            >
              <template v-if="bag.stock === 0">
                {{ lang === 'en' ? 'Out of Stock' : 'สินค้าหมด' }}
              </template>
              <template v-else-if="addedId === bag.id">
                {{ lang === 'en' ? '✓ Added to Bag!' : '✓ เพิ่มลงถุงเรียบร้อย!' }}
              </template>
              <template v-else>
                {{ lang === 'en' ? '+ Add to Shopping Bag' : '+ เพิ่มลงถุงช้อปปิ้ง' }}
              </template>
            </button>
          </div>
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
const activeCoupons = ref([])
const loading = ref(true)
const copiedCode = ref('')
const addedId = ref(null)
const searchQuery = ref('')
const selectedCategory = ref('ทั้งหมด')
const sortBy = ref('featured')

const lang = ref(localStorage.getItem('atelier_lang') || 'th')
const syncLang = () => { lang.value = localStorage.getItem('atelier_lang') || 'th' }

const categoryItems = [
  { key: 'ทั้งหมด', th: 'สินค้าทั้งหมด', en: 'All Products', icon: '✨' },
  { key: 'กระเป๋าถือ', th: 'กระเป๋าถือ', en: 'Handbags', icon: '👜', tag: 'HOT', tagTone: 'gold' },
  { key: 'กระเป๋าสะพาย', th: 'กระเป๋าสะพาย', en: 'Shoulder Bags', icon: '🛍️', tag: 'NEW', tagTone: 'dark' },
  { key: 'กระเป๋าเป้', th: 'กระเป๋าเป้', en: 'Backpacks', icon: '🎒' },
  { key: 'กระเป๋าสตางค์', th: 'กระเป๋าสตางค์', en: 'Wallets', icon: '👛' },
  { key: 'โปรโมชั่น', th: 'สินค้าราคาพิเศษ', en: 'Special Deals', icon: '🏷️', tag: 'SALE', tagTone: 'red' }
]

const translateCat = (cat) => {
  if (lang.value !== 'en') return cat
  return {
    'ทั้งหมด': 'All',
    'กระเป๋าถือ': 'Handbags',
    'กระเป๋าสะพาย': 'Shoulder Bags',
    'กระเป๋าเป้': 'Backpacks',
    'กระเป๋าสตางค์': 'Wallets'
  }[cat] || cat
}

const getDiscountRate = (idx) => [15, 20, 12, 25, 18][idx % 5]
const getOriginalPrice = (price, idx) => Math.round(Number(price) / (1 - getDiscountRate(idx) / 100))

const handleAddToBag = (bag) => {
  auth.addToCart(bag)
  addedId.value = bag.id
  setTimeout(() => {
    if (addedId.value === bag.id) addedId.value = null
  }, 1100)
}

const fetchProducts = async () => {
  loading.value = true
  try {
    const [prodRes, cpRes] = await Promise.all([
      axios.get(`${API_URL}/products`),
      axios.get(`${API_URL}/coupons/active`)
    ])
    products.value = prodRes.data
    activeCoupons.value = cpRes.data
  } finally {
    loading.value = false
  }
}

const selectCategory = (catKey) => {
  selectedCategory.value = catKey
}

const scrollToProducts = () => {
  const el = document.getElementById('catalog-section')
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}

const copyCode = async (code) => {
  try { await navigator.clipboard.writeText(code) } catch (e) {}
  copiedCode.value = code
  setTimeout(() => { copiedCode.value = '' }, 2200)
}

const filteredProducts = computed(() => {
  let list = [...products.value]

  if (selectedCategory.value === 'โปรโมชั่น') {
    list = list.filter((_, idx) => idx % 2 === 0 || list.length <= 3)
  } else if (selectedCategory.value !== 'ทั้งหมด') {
    list = list.filter(p => p.category === selectedCategory.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.material_size.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    )
  }

  if (sortBy.value === 'price-asc') {
    list.sort((a, b) => Number(a.price) - Number(b.price))
  } else if (sortBy.value === 'price-desc') {
    list.sort((a, b) => Number(b.price) - Number(a.price))
  }

  return list
})

onMounted(() => {
  fetchProducts()
  window.addEventListener('atelier-lang-change', syncLang)
})
onUnmounted(() => {
  window.removeEventListener('atelier-lang-change', syncLang)
})
</script>

<style scoped>
.sb-layout { display: flex; flex-direction: column; gap: 1.35rem; }

/* ✨ Staggered Entrance Animations */
.anim-stage {
  opacity: 0;
  animation: stageFloatUp 0.72s cubic-bezier(0.16, 1, 0.3, 1) var(--delay, 0s) forwards;
}

.card-stagger {
  opacity: 0;
  animation: cardRevealUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) var(--card-delay, 0s) forwards;
}

@keyframes stageFloatUp {
  0% {
    opacity: 0;
    transform: translateY(22px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes cardRevealUp {
  0% {
    opacity: 0;
    transform: translateY(28px) scale(0.97);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 1. Top Search & Privilege */
.top-utility-bar { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 12px; padding: 0.85rem 1.25rem; box-shadow: 0 2px 10px rgba(35,31,29,0.04); }
.search-wrapper { flex: 1; min-width: 280px; display: flex; align-items: center; background: #FFFFFF; border: 1.5px solid #BFAEA0; border-radius: 8px; overflow: hidden; padding-left: 0.85rem; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.search-wrapper:focus-within { border-color: #8F5E1E; box-shadow: 0 0 0 3px rgba(143, 94, 30, 0.14); }
.search-icon { font-size: 1rem; opacity: 0.65; }
.sb-search-input { flex: 1; border: none; padding: 0.6rem 0.75rem; font-size: 0.95rem; color: #231F1D; outline: none; background: transparent; }
.clear-btn { background: none; border: none; font-size: 1.25rem; color: #756B62; cursor: pointer; padding: 0 0.5rem; }
.search-submit-btn { background: #26221F; color: #F7F4ED; border: none; padding: 0.65rem 1.35rem; font-weight: 700; cursor: pointer; font-size: 0.92rem; transition: background 0.2s ease; }
.search-submit-btn:hover { background: #8F5E1E; }

.member-privilege-box { display: flex; align-items: center; gap: 0.75rem; background: #26221F; color: #F7F4ED; padding: 0.5rem 1rem; border-radius: 8px; }
.priv-badge { background: #D4AF6A; color: #231F1D; font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.5rem; border-radius: 4px; letter-spacing: 0.06em; }
.priv-detail { font-size: 0.88rem; display: flex; align-items: center; gap: 0.4rem; }
.priv-detail strong { color: #D4AF6A; font-size: 1rem; }

/* 2. Category Strip */
.sb-category-strip { display: grid; grid-template-columns: repeat(6, 1fr); gap: 0.65rem; }
@media (max-width: 1024px) { .sb-category-strip { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 600px) { .sb-category-strip { grid-template-columns: repeat(2, 1fr); } }
.sb-cat-item { background: #F7F4ED; border: 1.5px solid #D5CBB9; border-radius: 10px; padding: 0.75rem 0.75rem; display: flex; align-items: center; justify-content: center; gap: 0.45rem; cursor: pointer; transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1); font-weight: 700; color: #231F1D; font-size: 0.9rem; }
.sb-cat-item:hover { border-color: #8F5E1E; transform: translateY(-2px); box-shadow: 0 6px 14px rgba(35,31,29,0.08); }
.sb-cat-item.active { background: #26221F; color: #F7F4ED; border-color: #26221F; transform: translateY(-1px); }
.cat-icon { font-size: 1.1rem; }
.cat-tag { font-size: 0.62rem; padding: 0.1rem 0.38rem; border-radius: 4px; font-weight: 700; color: #FFF; }
.cat-tag.gold { background: #8F5E1E; } .cat-tag.dark { background: #544B44; } .cat-tag.red { background: #9E2A2B; }

/* 3. Hero Split Grid & Gold Shimmer */
.sb-hero-grid { display: grid; grid-template-columns: 1.45fr 1fr; gap: 1.25rem; }
@media (max-width: 960px) { .sb-hero-grid { grid-template-columns: 1fr; } }

.hero-main-banner { background: linear-gradient(135deg, #26221F 0%, #3E332B 65%, #5C4632 100%); border-radius: 14px; padding: 2.4rem 2.2rem; color: #F7F4ED; display: flex; align-items: center; border: 1px solid #4A3F37; position: relative; overflow: hidden; }
.banner-shimmer {
  position: absolute;
  top: 0;
  left: -120%;
  width: 65%;
  height: 100%;
  background: linear-gradient(120deg, transparent 0%, rgba(212, 175, 106, 0.12) 50%, transparent 100%);
  transform: skewX(-22deg);
  animation: bannerSweep 5.5s ease-in-out infinite;
  pointer-events: none;
}
@keyframes bannerSweep {
  0%, 35% { left: -120%; }
  75%, 100% { left: 160%; }
}

.hero-overlay { position: relative; z-index: 1; }
.hero-kicker { display: inline-block; color: #D4AF6A; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.16em; margin-bottom: 0.5rem; }
.hero-main-banner h1 { font-size: 2rem; line-height: 1.25; color: #FAF7F2; margin-bottom: 0.75rem; }
.hero-main-banner p { font-size: 0.96rem; color: #D6CEC2; max-width: 540px; margin-bottom: 1.5rem; }
.hero-cta-row { display: flex; gap: 0.75rem; flex-wrap: wrap; }
.btn-hero-gold { background: #D4AF6A; color: #231F1D; border: none; padding: 0.65rem 1.4rem; border-radius: 8px; font-weight: 700; font-size: 0.95rem; cursor: pointer; transition: transform 0.2s ease, box-shadow 0.2s ease; }
.btn-hero-gold:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(212, 175, 106, 0.35); }
.btn-hero-outline { background: transparent; color: #F7F4ED; border: 1px solid #8C7F73; padding: 0.65rem 1.3rem; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 0.95rem; transition: border-color 0.2s ease, background 0.2s ease; }
.btn-hero-outline:hover { border-color: #D4AF6A; background: rgba(255,255,255,0.05); }

.hero-promo-panel { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; padding: 1.35rem; display: flex; flex-direction: column; gap: 0.85rem; }
.promo-panel-head { display: flex; align-items: center; gap: 0.6rem; border-bottom: 1px solid #DFD6C7; padding-bottom: 0.65rem; }
.promo-pill { background: #9E2A2B; color: #FFF; font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.55rem; border-radius: 4px; }
.promo-panel-head h3 { font-size: 1.05rem; color: #231F1D; }
.voucher-stack { display: flex; flex-direction: column; gap: 0.6rem; max-height: 220px; overflow-y: auto; }
.voucher-row { display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; background: #EFE9DD; border: 1px dashed #8F5E1E; border-radius: 8px; padding: 0.6rem 0.85rem; transition: transform 0.2s ease; }
.voucher-row:hover { transform: translateX(3px); }
.v-val { font-weight: 700; color: #9E2A2B; font-size: 1.02rem; }
.v-desc { font-size: 0.82rem; color: #231F1D; }
.v-min { font-size: 0.75rem; color: #5C534B; }
.v-copy-btn { background: #26221F; color: #D4AF6A; border: none; padding: 0.4rem 0.8rem; border-radius: 6px; font-weight: 700; font-size: 0.82rem; cursor: pointer; white-space: nowrap; transition: background 0.2s ease; }
.v-copy-btn:hover { background: #8F5E1E; color: #FFF; }

/* 4. Service Pillars */
.service-pillars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.85rem; }
@media (max-width: 900px) { .service-pillars { grid-template-columns: repeat(2, 1fr); } }
.pillar-card { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 10px; padding: 0.85rem 1rem; display: flex; align-items: center; gap: 0.75rem; transition: transform 0.22s ease, border-color 0.22s ease; }
.pillar-card:hover { transform: translateY(-2px); border-color: #8F5E1E; }
.pillar-icon { font-size: 1.5rem; }
.pillar-card strong { display: block; font-size: 0.92rem; color: #231F1D; }
.pillar-card span { font-size: 0.78rem; color: #5C534B; }

/* 5. Catalog Section */
.catalog-header { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; padding-top: 0.5rem; border-bottom: 2px solid #D5CBB9; padding-bottom: 0.75rem; }
.catalog-header h2 { font-size: 1.45rem; color: #231F1D; }
.catalog-header p { font-size: 0.88rem; color: #5C534B; }
.sort-controls { display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; font-weight: 600; }
.sb-select { background: #F7F4ED; border: 1px solid #BFAEA0; border-radius: 6px; padding: 0.4rem 0.75rem; font-size: 0.9rem; color: #231F1D; }

.state-box { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 12px; padding: 3rem; text-align: center; color: #5C534B; }

.sb-product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 1.4rem; }
.sb-product-card { background: #FFFFFF; border: 1px solid #D5CBB9; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; transition: box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1), transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.28s ease; }
.sb-product-card:hover { box-shadow: 0 14px 28px rgba(35,31,29,0.13); transform: translateY(-5px); border-color: #BFAEA0; }

.sb-img-frame { position: relative; aspect-ratio: 4/3; background: #EFE9DD; overflow: hidden; }
.sb-prod-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1); }
.sb-product-card:hover .sb-prod-img { transform: scale(1.07); }
.sb-badge-cat { position: absolute; top: 10px; left: 10px; background: rgba(38, 34, 31, 0.88); color: #F7F4ED; font-size: 0.76rem; font-weight: 700; padding: 0.2rem 0.65rem; border-radius: 4px; }
.sb-badge-disc { position: absolute; top: 10px; right: 10px; background: #9E2A2B; color: #FFF; font-size: 0.8rem; font-weight: 700; padding: 0.2rem 0.55rem; border-radius: 4px; }
.sb-badge-stock { position: absolute; bottom: 10px; left: 10px; background: #EEDBB8; color: #6E4714; font-size: 0.76rem; font-weight: 700; padding: 0.15rem 0.55rem; border-radius: 4px; }
.sb-soldout-mask { position: absolute; inset: 0; background: rgba(35,31,29,0.65); color: #FFF; display: flex; align-items: center; justify-content: center; font-weight: 700; letter-spacing: 0.08em; }

.sb-card-content { padding: 1.2rem; display: flex; flex-direction: column; flex: 1; }
.sb-sku { font-size: 0.76rem; color: #756B62; margin-bottom: 0.25rem; }
.sb-prod-title { font-size: 1.12rem; font-weight: 700; color: #231F1D; margin-bottom: 0.35rem; }
.sb-prod-desc {
  font-size: 0.86rem;
  color: #5C534B;
  margin-bottom: 1rem;
  flex: 1;
  white-space: pre-line;
  line-height: 1.65;
}

.sb-price-block { padding-top: 0.75rem; border-top: 1px solid #EFE9DD; margin-bottom: 0.85rem; }
.sb-price-main { font-size: 1.35rem; font-weight: 700; color: #9E2A2B; line-height: 1.2; }
.sb-price-sub { display: flex; align-items: center; gap: 0.5rem; margin-top: 0.15rem; }
.old-price { font-size: 0.82rem; color: #8C8277; text-decoration: line-through; }
.save-tag { font-size: 0.74rem; background: #F5E3DF; color: #9E2A2B; font-weight: 700; padding: 0.05rem 0.45rem; border-radius: 4px; }

.btn-sb-add { width: 100%; background: #26221F; color: #F7F4ED; border: none; padding: 0.65rem; border-radius: 8px; font-weight: 700; font-size: 0.92rem; cursor: pointer; transition: background 0.22s ease, transform 0.15s ease; }
.btn-sb-add:hover:not(:disabled) { background: #8F5E1E; transform: translateY(-1px); }
.btn-sb-add.just-added { background: #1D8F7A !important; color: #FFFFFF; transform: scale(0.98); }
.btn-sb-add:disabled { background: #BFAEA0; cursor: not-allowed; }
</style>