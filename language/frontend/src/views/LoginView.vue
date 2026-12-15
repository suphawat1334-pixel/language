<template>
  <div class="login-page-wrapper">
    <!-- ✨ พื้นหลังสไตล์ Luxury Atelier + เอฟเฟกต์ฟองอากาศโปร่งแสงลอยขึ้น -->
    <div class="atelier-bg-decor">
      <div class="bg-radial-glow"></div>
      <div class="bg-arch-ring ring-1"></div>
      <div class="bg-arch-ring ring-2"></div>

      <!-- 🫧 ฟองอากาศโปร่งแสงเหลือบทอง-มุก ลอยพริ้วจากด้านล่าง -->
      <div class="atelier-bubbles-layer">
        <span
          v-for="b in bubbles"
          :key="b.id"
          :class="['luxury-bubble', { popped: b.popped }]"
          :style="b.style"
          @click="popBubble(b.id)"
        ></span>
      </div>

      <!-- ข้อความตกแต่งมุมบนซ้าย-ขวา -->
      <div class="editorial-corner top-left">
        <span class="ed-line"></span>
        <span class="ed-text">EST. 2026 • HAUTE LEATHER</span>
      </div>
      <div class="editorial-corner top-right">
        <span class="ed-text">TIMELESS CRAFTSMANSHIP</span>
        <span class="ed-line"></span>
      </div>
    </div>

    <!-- 🐱 น้องแมว 2 ตัวแยกเดี่ยว (เฉพาะแมว ไม่มีดอกไม้) ขยับดุ๊กดิ๊ก + คลิกเปลี่ยนท่าได้ -->
    <div class="login-cats-stage">
      <!-- น้องแมวลายเทาแก้มชมพู (มุมซ้ายล่าง) -->
      <div
        v-if="sprites.greyCat"
        class="login-cat-wrap login-cat-left"
        :title="lang === 'en' ? 'Click to pet me!' : 'คลิกเล่นกับน้องแมวเพื่อเปลี่ยนท่าทาง!'"
        @click="interactGreyCat"
      >
        <div class="login-cat-aura"></div>
        <span v-if="greyBurst" :key="'gr-' + greyClickCount" class="cat-click-ripple"></span>

        <Transition name="bubble-pop">
          <div v-if="greyBubble" :key="greyClickCount" class="login-cat-bubble">
            {{ greyBubble }}
          </div>
        </Transition>
        <div v-if="greyBurst" :key="'lgb-' + greyClickCount" class="login-cat-burst">
          <span>♥</span><span>✦</span><span>♥</span>
        </div>

        <img
          :src="sprites.greyCat"
          alt="Grey Cat Mascot"
          :class="['login-cat-img', 'grey-cat-anim', `pose-grey-${greyPose}`]"
        />
        <div class="cat-floor-cushion"></div>
        <span class="login-cat-hint">🐾 {{ lang === 'en' ? 'Tap me!' : 'คลิกเปลี่ยนท่า' }}</span>
      </div>

      <!-- น้องแมววิเชียรมาศตาสีฟ้า (มุมขวาล่าง) -->
      <div
        v-if="sprites.siameseCat"
        class="login-cat-wrap login-cat-right"
        :title="lang === 'en' ? 'Click to pet me!' : 'คลิกเล่นกับน้องแมวเพื่อเปลี่ยนท่าทาง!'"
        @click="interactSiameseCat"
      >
        <div class="login-cat-aura"></div>
        <span v-if="siameseBurst" :key="'sr-' + siameseClickCount" class="cat-click-ripple"></span>

        <Transition name="bubble-pop">
          <div v-if="siameseBubble" :key="siameseClickCount" class="login-cat-bubble">
            {{ siameseBubble }}
          </div>
        </Transition>
        <div v-if="siameseBurst" :key="'lsb-' + siameseClickCount" class="login-cat-burst">
          <span>✧</span><span>♥</span><span>✦</span>
        </div>

        <img
          :src="sprites.siameseCat"
          alt="Siamese Cat Mascot"
          :class="['login-cat-img', 'siamese-cat-anim', `pose-siamese-${siamesePose}`]"
        />
        <div class="cat-floor-cushion"></div>
        <span class="login-cat-hint">🐾 {{ lang === 'en' ? 'Tap me!' : 'คลิกเปลี่ยนท่า' }}</span>
      </div>
    </div>

    <!-- 🏛️ กล่องฟอร์มเข้าสู่ระบบ / สมัครสมาชิกตรงกลาง -->
    <div class="auth-card">
      <div class="auth-card-shimmer"></div>
      <div class="auth-card-inner-border"></div>

      <div class="auth-header">
        <div class="crest-badge">✦ ATELIER PRIVILEGE ✦</div>
        <h1>
          {{
            isRegisterMode
              ? (lang === 'en' ? 'Create Account' : 'สมัครสมาชิกใหม่')
              : (lang === 'en' ? 'Member Sign In' : 'เข้าสู่ระบบร้านค้า')
          }}
        </h1>
        <p class="auth-subtitle">
          {{
            isRegisterMode
              ? (lang === 'en' ? 'Join our exclusive leather goods boutique' : 'เปิดประสบการณ์ช้อปกระเป๋าหนังแท้ระดับพรีเมียม')
              : (lang === 'en' ? 'Sign in to manage orders & VIP rewards' : 'เข้าสู่ระบบเพื่อจัดการคำสั่งซื้อและรับสิทธิพิเศษสำหรับสมาชิก')
          }}
        </p>
      </div>

      <form @submit.prevent="handleSubmit" class="auth-form">
        <div v-if="isRegisterMode" class="form-group">
          <label>{{ lang === 'en' ? 'Full Name' : 'ชื่อ - นามสกุล' }}</label>
          <input
            v-model="form.full_name"
            type="text"
            :placeholder="lang === 'en' ? 'Enter your full name' : 'กรอกชื่อ-นามสกุลของคุณ'"
            required
          />
        </div>

        <!-- ช่องชื่อผู้ใช้งาน หรือ อีเมล -->
        <div class="form-group">
          <label>{{ lang === 'en' ? 'Username or Email' : 'ชื่อผู้ใช้งาน หรือ อีเมล (Username / Email)' }}</label>
          <input
            v-model.trim="form.identifier"
            type="text"
            autocomplete="username"
            :placeholder="lang === 'en' ? 'Enter username or email address' : 'กรอกชื่อผู้ใช้งาน หรือ อีเมลของคุณ'"
            required
          />
        </div>

        <!-- ช่องรหัสผ่านขั้นต่ำ 9 ตัว + ปุ่มกดแสดง/ซ่อนรหัสผ่าน -->
        <div class="form-group">
          <div class="label-row">
            <label>{{ lang === 'en' ? 'Password (Min 9 characters)' : 'รหัสผ่าน (ขั้นต่ำ 9 ตัวอักษร)' }}</label>
            <span :class="['char-counter', { valid: form.password.length >= 9 }]">
              {{ form.password.length }}/9
            </span>
          </div>

          <div class="password-input-wrap">
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              minlength="9"
              :autocomplete="isRegisterMode ? 'new-password' : 'current-password'"
              :placeholder="lang === 'en' ? 'Enter at least 9 characters' : 'กรอกรหัสผ่านอย่างน้อย 9 ตัวอักษร'"
              required
            />
            <button
              type="button"
              class="btn-toggle-pw"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :title="showPassword ? (lang === 'en' ? 'Hide password' : 'ซ่อนรหัสผ่าน') : (lang === 'en' ? 'Show password' : 'แสดงรหัสผ่าน')"
              @click="showPassword = !showPassword"
            >
              <!-- ไอคอนปิดตา (เมื่อกำลังแสดงรหัสผ่านอยู่) -->
              <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
              <!-- ไอคอนเปิดตา (เมื่อกำลังซ่อนรหัสผ่านอยู่) -->
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
          </div>
        </div>

        <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>
        <p v-if="successMsg" class="success-msg">{{ successMsg }}</p>

        <button type="submit" class="btn-submit-auth" :disabled="loading">
          <span>
            {{
              loading
                ? (lang === 'en' ? 'Please wait...' : 'กำลังดำเนินการ...')
                : isRegisterMode
                  ? (lang === 'en' ? 'Register' : 'ยืนยันการสมัครสมาชิก')
                  : (lang === 'en' ? 'Sign In' : 'เข้าสู่ระบบ')
            }}
          </span>
          <span class="btn-arrow">→</span>
        </button>

        <button type="button" class="toggle-mode-link" @click="toggleMode">
          {{
            isRegisterMode
              ? (lang === 'en' ? 'Already have an account? Sign In' : 'มีบัญชีอยู่แล้ว? เข้าสู่ระบบที่นี่')
              : (lang === 'en' ? "Don't have an account? Register here" : 'ยังไม่มีบัญชี? สมัครสมาชิกที่นี่')
          }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5019/api'
const auth = useAuthStore()
const router = useRouter()

const lang = ref(localStorage.getItem('atelier_lang') || 'th')
const syncLang = () => {
  lang.value = localStorage.getItem('atelier_lang') || 'th'
}

// 🫧 สร้างฟองอากาศ 24 ฟอง หลายขนาด ลอยส่ายพริ้วขึ้นด้านบน และจิ้มแตกได้
const bubbles = ref(
  Array.from({ length: 24 }, (_, idx) => {
    const n = idx + 1
    const left = (n * 4.15) % 96 + 2
    const size = 14 + (n % 5) * 11
    const duration = 7 + (n % 5) * 2.2
    const delay = (n * 0.45) % 6
    const sway = (n % 2 === 0 ? 1 : -1) * (14 + (n % 4) * 6)
    return {
      id: n,
      popped: false,
      style: {
        left: `${left}%`,
        width: `${size}px`,
        height: `${size}px`,
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
        '--sway-x': `${sway}px`
      }
    }
  })
)

const popBubble = (id) => {
  const target = bubbles.value.find((b) => b.id === id)
  if (!target || target.popped) return
  target.popped = true
  setTimeout(() => {
    target.popped = false
  }, 1800)
}

// 🐱 รูปน้องแมวโปร่งใส
const sprites = ref({
  greyCat: '',
  siameseCat: ''
})

const greyPose = ref(0)
const greyClickCount = ref(0)
const greyBubble = ref('')
const greyBurst = ref(false)
let greyTimer = null

const siamesePose = ref(0)
const siameseClickCount = ref(0)
const siameseBubble = ref('')
const siameseBurst = ref(false)
let siameseTimer = null

const greyPhrasesTh = ['เมี๊ยว~ เข้าสู่ระบบกันเถอะ!', 'ล็อกอินแล้วไปช้อปกระเป๋ากัน ♥', 'จิ้มฟองอากาศเล่นได้ด้วยนะ!', 'ลูบหัวอีกได้นะ เมี๊ยว~']
const greyPhrasesEn = ['Meow~ Ready to sign in!', 'Let’s shop luxury bags ♥', 'Try popping the bubbles!', 'Purrrr~ Tap me again!']

const siamesePhrasesTh = ['แง้ว~ ยินดีต้อนรับกลับมา!', 'สมัครสมาชิกใหม่รับสิทธิพิเศษ ✦', 'ตั้งรหัสผ่านอย่างน้อย 9 ตัวนะ!', 'เกาคางหน่อยสิ เมี๊ยว~']
const siamesePhrasesEn = ['Mrrp~ Welcome back!', 'New members get perks ✦', 'Use at least 9 characters!', 'Scratch my chin~']

const interactGreyCat = () => {
  greyClickCount.value++
  greyPose.value = (greyPose.value + 1) % 4
  const list = lang.value === 'en' ? greyPhrasesEn : greyPhrasesTh
  greyBubble.value = list[greyClickCount.value % list.length]
  greyBurst.value = false
  requestAnimationFrame(() => { greyBurst.value = true })

  clearTimeout(greyTimer)
  greyTimer = setTimeout(() => {
    greyBubble.value = ''
    greyBurst.value = false
  }, 2400)
}

const interactSiameseCat = () => {
  siameseClickCount.value++
  siamesePose.value = (siamesePose.value + 1) % 4
  const list = lang.value === 'en' ? siamesePhrasesEn : siamesePhrasesTh
  siameseBubble.value = list[siameseClickCount.value % list.length]
  siameseBurst.value = false
  requestAnimationFrame(() => { siameseBurst.value = true })

  clearTimeout(siameseTimer)
  siameseTimer = setTimeout(() => {
    siameseBubble.value = ''
    siameseBurst.value = false
  }, 2400)
}

const removeWhiteBgFloodFill = (imgUrl, onReady) => {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => {
    const w = img.naturalWidth
    const h = img.naturalHeight
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)

    const imgData = ctx.getImageData(0, 0, w, h)
    const data = imgData.data
    const total = w * h
    const isBg = new Uint8Array(total)
    const visited = new Uint8Array(total)
    const queue = new Int32Array(total)
    let head = 0
    let tail = 0

    const isWhitePixel = (idx) => {
      const p = idx * 4
      const r = data[p]
      const g = data[p + 1]
      const b = data[p + 2]
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      return min > 222 && (max - min) < 18
    }

    const push = (x, y) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return
      const idx = y * w + x
      if (!visited[idx] && isWhitePixel(idx)) {
        visited[idx] = 1
        isBg[idx] = 1
        queue[tail++] = idx
      }
    }

    for (let x = 0; x < w; x++) {
      push(x, 0)
      push(x, h - 1)
    }
    for (let y = 0; y < h; y++) {
      push(0, y)
      push(w - 1, y)
    }

    while (head < tail) {
      const curr = queue[head++]
      const cx = curr % w
      const cy = (curr - cx) / w
      push(cx - 1, cy)
      push(cx + 1, cy)
      push(cx, cy - 1)
      push(cx, cy + 1)
    }

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x
        const p = idx * 4
        if (x < 2 || x >= w - 2 || y < 2 || y >= h - 2 || isBg[idx]) {
          data[p + 3] = 0
        } else {
          const bgNeighbors =
            isBg[idx - 1] + isBg[idx + 1] + isBg[idx - w] + isBg[idx + w]
          if (bgNeighbors > 0) {
            data[p + 3] = Math.round((1 - bgNeighbors * 0.22) * 255)
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0)
    onReady(canvas.toDataURL('image/png'))
  }
  img.src = imgUrl
}

const loadCatSprites = () => {
  try {
    const greyUrl = new URL('../cat-grey.jpg', import.meta.url).href
    removeWhiteBgFloodFill(greyUrl, (png) => { sprites.value.greyCat = png })
  } catch (e) {}

  try {
    const siameseUrl = new URL('../cat-siamese.jpg', import.meta.url).href
    removeWhiteBgFloodFill(siameseUrl, (png) => { sprites.value.siameseCat = png })
  } catch (e) {}
}

onMounted(() => {
  window.addEventListener('atelier-lang-change', syncLang)
  loadCatSprites()
})

onUnmounted(() => {
  window.removeEventListener('atelier-lang-change', syncLang)
  clearTimeout(greyTimer)
  clearTimeout(siameseTimer)
})

// Auth Form Logic
const isRegisterMode = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

const form = ref({
  full_name: '',
  identifier: '',
  password: ''
})

const toggleMode = () => {
  isRegisterMode.value = !isRegisterMode.value
  errorMsg.value = ''
  successMsg.value = ''
}

const handleSubmit = async () => {
  errorMsg.value = ''
  successMsg.value = ''

  if (!form.value.identifier.trim()) {
    errorMsg.value = lang.value === 'en'
      ? 'Please enter your username or email.'
      : 'กรุณากรอกชื่อผู้ใช้งาน หรือ อีเมล'
    return
  }

  if (form.value.password.length < 9) {
    errorMsg.value = lang.value === 'en'
      ? 'Password must be at least 9 characters long.'
      : 'รหัสผ่านต้องมีความยาวอย่างน้อย 9 ตัวอักษร'
    return
  }

  const isEmail = form.value.identifier.includes('@')
  const payloadBase = {
    username: form.value.identifier,
    email: isEmail ? form.value.identifier : undefined,
    password: form.value.password
  }

  loading.value = true
  try {
    if (isRegisterMode.value) {
      await axios.post(`${API_URL}/auth/register`, {
        full_name: form.value.full_name,
        ...payloadBase
      })
      successMsg.value = lang.value === 'en'
        ? 'Registration successful! Please sign in.'
        : 'สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ'
      isRegisterMode.value = false
    } else {
      const res = await axios.post(`${API_URL}/auth/login`, payloadBase)
      auth.setAuth(res.data.user, res.data.token)
      if (['SuperAdmin', 'Admin', 'staff'].includes(res.data.user.role)) {
        router.push('/manage')
      } else {
        router.push('/')
      }
    }
  } catch (err) {
    errorMsg.value = err.response?.data?.message || (
      lang.value === 'en'
        ? 'Invalid username/email or password'
        : 'ชื่อผู้ใช้งาน/อีเมล หรือรหัสผ่านไม่ถูกต้อง'
    )
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page-wrapper {
  position: relative;
  min-height: calc(100vh - 135px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem 1rem;
}

/* ✨ ฉากหลัง Luxury Atelier */
.atelier-bg-decor {
  position: fixed;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;
  background:
    radial-gradient(circle at 50% 45%, rgba(255, 250, 240, 0.78) 0%, rgba(232, 225, 213, 0.38) 55%, rgba(208, 194, 172, 0.7) 100%);
}

.bg-radial-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 720px;
  height: 720px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(circle, rgba(212, 175, 106, 0.28) 0%, transparent 70%);
  filter: blur(32px);
  animation: auraBreathe 5s ease-in-out infinite alternate;
}

@keyframes auraBreathe {
  0% { transform: translate(-50%, -50%) scale(0.92); opacity: 0.65; }
  100% { transform: translate(-50%, -50%) scale(1.12); opacity: 1; }
}

.bg-arch-ring {
  position: absolute;
  top: 52%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 1.5px solid rgba(143, 94, 30, 0.18);
}
.ring-1 {
  width: 660px;
  height: 660px;
  animation: slowRotate 45s linear infinite;
}
.ring-2 {
  width: 900px;
  height: 900px;
  border-style: dashed;
  border-color: rgba(143, 94, 30, 0.15);
  animation: slowRotateRev 65s linear infinite;
}

@keyframes slowRotate {
  0% { transform: translate(-50%, -50%) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
}
@keyframes slowRotateRev {
  0% { transform: translate(-50%, -50%) rotate(360deg); }
  100% { transform: translate(-50%, -50%) rotate(0deg); }
}

/* 🫧 เอฟเฟกต์ฟองอากาศโปร่งแสงเหลือบทอง-มุก ลอยส่ายขึ้นจากด้านล่าง */
.atelier-bubbles-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.luxury-bubble {
  position: absolute;
  bottom: -70px;
  border-radius: 50%;
  pointer-events: auto;
  cursor: pointer;
  background: radial-gradient(
    circle at 30% 30%,
    rgba(255, 255, 255, 0.88) 0%,
    rgba(255, 247, 230, 0.35) 30%,
    rgba(212, 175, 106, 0.16) 68%,
    rgba(143, 94, 30, 0.28) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.72);
  box-shadow:
    inset -4px -4px 10px rgba(143, 94, 30, 0.18),
    inset 3px 3px 8px rgba(255, 255, 255, 0.85),
    0 4px 14px rgba(143, 94, 30, 0.12);
  animation: bubbleFloatSway linear infinite;
  transition: transform 0.2s ease;
}

.luxury-bubble::before {
  content: '';
  position: absolute;
  top: 18%;
  left: 22%;
  width: 26%;
  height: 18%;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  transform: rotate(-28deg);
}

.luxury-bubble:hover {
  border-color: #D4AF6A;
  box-shadow:
    inset 0 0 12px rgba(255, 255, 255, 0.95),
    0 0 18px rgba(212, 175, 106, 0.55);
}

.luxury-bubble.popped {
  animation: bubblePopBurst 0.35s ease-out forwards !important;
  pointer-events: none;
}

@keyframes bubblePopBurst {
  0% { transform: scale(1); opacity: 0.9; }
  55% { transform: scale(1.45); opacity: 0.5; }
  100% { transform: scale(1.85); opacity: 0; }
}

@keyframes bubbleFloatSway {
  0% {
    transform: translateY(0) translateX(0) scale(0.75);
    opacity: 0;
  }
  15% {
    opacity: 0.85;
  }
  35% {
    transform: translateY(-32vh) translateX(var(--sway-x, 18px)) scale(0.95);
  }
  70% {
    transform: translateY(-68vh) translateX(calc(var(--sway-x, 18px) * -0.85)) scale(1.04);
    opacity: 0.78;
  }
  100% {
    transform: translateY(-108vh) translateX(calc(var(--sway-x, 18px) * 0.5)) scale(1.12);
    opacity: 0;
  }
}

/* ข้อความตกแต่งมุมบนซ้าย-ขวา */
.editorial-corner {
  position: absolute;
  top: 96px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  opacity: 0.72;
  animation: fadeSlideIn 1s ease both;
}
.editorial-corner.top-left {
  left: 3%;
}
.editorial-corner.top-right {
  right: 3%;
}
.ed-line {
  width: 48px;
  height: 1px;
  background: #8F5E1E;
}
.ed-text {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.24em;
  color: #6E4714;
}

@keyframes fadeSlideIn {
  0% { opacity: 0; transform: translateY(-10px); }
  100% { opacity: 0.72; transform: translateY(0); }
}

@media (max-width: 1024px) {
  .editorial-corner {
    display: none;
  }
}

/* 🐱 น้องแมว 2 ตัวแยกเดี่ยว */
.login-cats-stage {
  position: fixed;
  inset: 0;
  z-index: 20;
  pointer-events: none;
}

.login-cat-wrap {
  position: absolute;
  bottom: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: auto;
  cursor: pointer;
  user-select: none;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.login-cat-wrap:hover {
  transform: translateY(-6px) scale(1.04);
}
.login-cat-wrap:active {
  transform: scale(0.94);
}

.login-cat-left {
  left: 3.5%;
  animation: catSlideInLeft 0.85s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.login-cat-right {
  right: 3.5%;
  animation: catSlideInRight 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;
}

.login-cat-aura {
  position: absolute;
  inset: 10px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(212, 175, 106, 0.42) 0%, transparent 72%);
  filter: blur(22px);
  z-index: 0;
  animation: catAuraPulse 3s ease-in-out infinite alternate;
}
@keyframes catAuraPulse {
  0% { transform: scale(0.92); opacity: 0.65; }
  100% { transform: scale(1.1); opacity: 1; }
}

.cat-click-ripple {
  position: absolute;
  top: 42%;
  left: 50%;
  width: 60px;
  height: 60px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 2.5px solid #D4AF6A;
  pointer-events: none;
  z-index: 1;
  animation: rippleExpand 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes rippleExpand {
  0% { width: 40px; height: 40px; opacity: 0.95; }
  100% { width: 260px; height: 260px; opacity: 0; }
}

.login-cat-img {
  position: relative;
  z-index: 3;
  width: 225px;
  object-fit: contain;
  transform-origin: bottom center;
  filter: drop-shadow(0 12px 20px rgba(35, 31, 29, 0.24));
}

.cat-floor-cushion {
  position: relative;
  z-index: 2;
  width: 175px;
  height: 22px;
  margin-top: -14px;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(38, 34, 31, 0.28) 0%, rgba(143, 94, 30, 0.14) 55%, transparent 78%);
  border: 1px solid rgba(143, 94, 30, 0.28);
  box-shadow: 0 4px 12px rgba(143, 94, 30, 0.16);
}

.grey-cat-anim.pose-grey-0 {
  animation: greyIdle 2.6s ease-in-out infinite;
}
.grey-cat-anim.pose-grey-1 {
  animation: catJump 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) infinite alternate;
}
.grey-cat-anim.pose-grey-2 {
  animation: catTilt 0.68s ease-in-out infinite alternate;
}
.grey-cat-anim.pose-grey-3 {
  animation: catWiggle 0.82s ease-in-out infinite;
}

.siamese-cat-anim.pose-siamese-0 {
  animation: siameseIdle 2.4s ease-in-out infinite;
}
.siamese-cat-anim.pose-siamese-1 {
  animation: catJump 0.48s cubic-bezier(0.175, 0.885, 0.32, 1.275) infinite alternate;
}
.siamese-cat-anim.pose-siamese-2 {
  animation: catStretch 0.78s ease-in-out infinite alternate;
}
.siamese-cat-anim.pose-siamese-3 {
  animation: catWiggle 0.8s ease-in-out infinite;
}

@keyframes greyIdle {
  0%, 100% { transform: rotate(0deg) translateY(0px) scale(1); }
  25% { transform: rotate(-5deg) translateY(-9px) scale(1.03, 0.98); }
  50% { transform: rotate(0deg) translateY(-3px) scale(0.98, 1.03); }
  75% { transform: rotate(4.8deg) translateY(-9px) scale(1.03, 0.98); }
}
@keyframes siameseIdle {
  0%, 100% { transform: rotate(0deg) translateY(0px) scale(1); }
  30% { transform: rotate(5deg) translateY(-10px) scale(1.03); }
  65% { transform: rotate(-4.5deg) translateY(-5px) scale(1.02); }
}
@keyframes catJump {
  0% { transform: translateY(0) scale(1.05, 0.93); }
  100% { transform: translateY(-24px) scale(0.95, 1.07); }
}
@keyframes catTilt {
  0% { transform: rotate(-10deg) translateY(-5px) scale(1.04); }
  100% { transform: rotate(10deg) translateY(-10px) scale(1.04); }
}
@keyframes catStretch {
  0% { transform: scale(0.94, 1.08) translateY(-8px); }
  100% { transform: scale(1.09, 0.92) translateY(0px); }
}
@keyframes catWiggle {
  0%, 100% { transform: rotate(0deg) scale(1.02); }
  25% { transform: rotate(-12deg) translateY(-12px) scale(1.06); }
  50% { transform: rotate(0deg) translateY(-18px) scale(1.08); }
  75% { transform: rotate(12deg) translateY(-12px) scale(1.06); }
}

@keyframes catSlideInLeft {
  0% { opacity: 0; transform: translate(-50px, 40px) scale(0.88); }
  100% { opacity: 1; transform: translate(0, 0) scale(1); }
}
@keyframes catSlideInRight {
  0% { opacity: 0; transform: translate(50px, 40px) scale(0.88); }
  100% { opacity: 1; transform: translate(0, 0) scale(1); }
}

.login-cat-bubble {
  position: absolute;
  top: -36px;
  z-index: 10;
  background: #26221F;
  color: #F7E7C4;
  border: 1.5px solid #D4AF6A;
  padding: 0.35rem 0.95rem;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 8px 18px rgba(35, 31, 29, 0.25);
}
.login-cat-bubble::after {
  content: '';
  position: absolute;
  bottom: -5px;
  left: 50%;
  transform: translateX(-50%) rotate(45deg);
  width: 9px;
  height: 9px;
  background: #26221F;
  border-right: 1.5px solid #D4AF6A;
  border-bottom: 1.5px solid #D4AF6A;
}

.bubble-pop-enter-active {
  animation: bubblePopIn 0.32s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.bubble-pop-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.bubble-pop-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.9);
}
@keyframes bubblePopIn {
  0% { opacity: 0; transform: translateY(10px) scale(0.7); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

.login-cat-burst {
  position: absolute;
  top: 10%;
  inset-inline: 0;
  display: flex;
  justify-content: space-around;
  pointer-events: none;
  z-index: 9;
}
.login-cat-burst span {
  color: #B86B84;
  font-size: 1.35rem;
  text-shadow: 0 2px 8px rgba(212, 175, 106, 0.6);
  animation: burstFloatUp 1.05s ease-out forwards;
}
.login-cat-burst span:nth-child(2) {
  color: #8F5E1E;
  animation-delay: 0.08s;
}
@keyframes burstFloatUp {
  0% { opacity: 1; transform: translateY(0) scale(0.6); }
  100% { opacity: 0; transform: translateY(-50px) scale(1.3); }
}

.login-cat-hint {
  position: relative;
  z-index: 6;
  margin-top: 6px;
  background: #26221F;
  color: #E8C782;
  border: 1px solid #8F5E1E;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.18rem 0.8rem;
  border-radius: 999px;
  box-shadow: 0 4px 12px rgba(35, 31, 29, 0.18);
  animation: hintPulse 2.4s ease-in-out infinite;
}
@keyframes hintPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.06); }
}

@media (max-width: 960px) {
  .login-cats-stage {
    display: none;
  }
}

/* 🏛️ Auth Card ลอยนุ่มนวล + แสงวิบวับพาดผ่าน */
.auth-card {
  position: relative;
  z-index: 30;
  width: 100%;
  max-width: 455px;
  overflow: hidden;
  background: linear-gradient(180deg, #FAF7F2 0%, #F4EFE6 100%);
  border: 1.5px solid #C9B79C;
  border-radius: 22px;
  padding: 2.5rem 2.2rem;
  box-shadow:
    0 20px 50px rgba(35, 31, 29, 0.12),
    0 4px 14px rgba(143, 94, 30, 0.08);
  animation:
    cardEntrance 0.75s cubic-bezier(0.16, 1, 0.3, 1) both,
    cardGentleFloat 4.8s ease-in-out 0.8s infinite alternate;
}

@keyframes cardEntrance {
  0% { opacity: 0; transform: translateY(24px) scale(0.96); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes cardGentleFloat {
  0% { transform: translateY(0px); box-shadow: 0 20px 50px rgba(35, 31, 29, 0.12); }
  100% { transform: translateY(-7px); box-shadow: 0 28px 58px rgba(143, 94, 30, 0.16); }
}

.auth-card-shimmer {
  position: absolute;
  top: 0;
  left: -130%;
  width: 75%;
  height: 100%;
  background: linear-gradient(
    115deg,
    transparent 20%,
    rgba(255, 255, 255, 0.55) 50%,
    transparent 80%
  );
  transform: skewX(-22deg);
  pointer-events: none;
  z-index: 2;
  animation: cardShimmer 5.5s ease-in-out infinite;
}
@keyframes cardShimmer {
  0%, 40% { left: -130%; }
  80%, 100% { left: 160%; }
}

.auth-card-inner-border {
  position: absolute;
  inset: 7px;
  border-radius: 16px;
  border: 1px solid rgba(143, 94, 30, 0.22);
  pointer-events: none;
  z-index: 3;
}

.auth-header {
  position: relative;
  z-index: 4;
  text-align: center;
  margin-bottom: 1.65rem;
}
.crest-badge {
  display: inline-block;
  background: #EFE3CE;
  color: #7A4E15;
  border: 1px solid #D5BA8A;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  padding: 0.2rem 0.9rem;
  border-radius: 999px;
  margin-bottom: 0.55rem;
}
.auth-header h1 {
  font-size: 1.72rem;
  font-weight: 700;
  color: #231F1D;
  line-height: 1.25;
}
.auth-subtitle {
  font-size: 0.84rem;
  color: #6B6057;
  margin-top: 0.3rem;
}

.auth-form {
  position: relative;
  z-index: 4;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.38rem;
}
.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.form-group label {
  font-size: 0.88rem;
  font-weight: 700;
  color: #231F1D;
}
.char-counter {
  font-size: 0.76rem;
  font-weight: 700;
  color: #8C7F73;
  background: #EFE9DD;
  padding: 0.08rem 0.5rem;
  border-radius: 999px;
  transition: color 0.2s ease, background 0.2s ease;
}
.char-counter.valid {
  color: #16806C;
  background: #DFEFEA;
}

.form-group input {
  width: 100%;
  background: #FFFFFF;
  border: 1px solid #C9BDA9;
  border-radius: 10px;
  padding: 0.7rem 0.95rem;
  font-size: 0.95rem;
  color: #231F1D;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.15s ease;
}
.form-group input:focus {
  outline: none;
  border-color: #8F5E1E;
  box-shadow: 0 0 0 3px rgba(143, 94, 30, 0.14);
  transform: translateY(-1px);
}

/* ช่องรหัสผ่านพร้อมปุ่มไอคอนดวงตาแสดง/ซ่อน */
.password-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.password-input-wrap input {
  padding-right: 2.75rem;
}
.btn-toggle-pw {
  position: absolute;
  right: 0.65rem;
  background: none;
  border: none;
  color: #6B6057;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.3rem;
  border-radius: 6px;
  transition: color 0.2s ease, background 0.2s ease;
}
.btn-toggle-pw:hover {
  color: #8F5E1E;
  background: #F3ECE0;
}

.error-msg {
  color: #9E2A2B;
  font-size: 0.86rem;
  font-weight: 600;
  text-align: center;
}
.success-msg {
  color: #16806C;
  font-size: 0.86rem;
  font-weight: 600;
  text-align: center;
}

.btn-submit-auth {
  position: relative;
  overflow: hidden;
  margin-top: 0.35rem;
  background: linear-gradient(135deg, #9C6823 0%, #7C4F15 100%);
  color: #FAF7F2;
  border: 1px solid #6E4511;
  border-radius: 10px;
  padding: 0.82rem;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  box-shadow: 0 6px 16px rgba(143, 94, 30, 0.25);
  transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
}
.btn-submit-auth::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 55%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent);
  transform: skewX(-25deg);
  animation: btnSweep 3.8s infinite;
}
@keyframes btnSweep {
  0%, 45% { left: -100%; }
  85%, 100% { left: 160%; }
}
.btn-submit-auth:hover:not(:disabled) {
  filter: brightness(1.07);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(143, 94, 30, 0.32);
}
.btn-submit-auth:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}
.btn-arrow {
  transition: transform 0.2s ease;
}
.btn-submit-auth:hover .btn-arrow {
  transform: translateX(4px);
}

.toggle-mode-link {
  background: none;
  border: none;
  color: #6E4714;
  font-size: 0.86rem;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  margin-top: 0.2rem;
}
</style>