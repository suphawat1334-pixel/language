<template>
  <div class="track-page">
    <div class="track-header">
      <div>
        <span class="eyebrow">ORDER &amp; PARCEL TRACKING</span>
        <h1>{{ lang === 'en' ? 'Order & Parcel Tracking' : 'ติดตามสถานะการจัดส่งสินค้า' }}</h1>
        <p>{{ lang === 'en' ? 'Track shipments, cancel orders, or leave a review (quantities are locked after checkout)' : 'ตรวจสอบพัสดุ ยกเลิกคำสั่งซื้อ หรือให้คะแนนรีวิว (ออเดอร์ที่สั่งซื้อแล้วจะไม่สามารถเพิ่มจำนวนสินค้าได้)' }}</p>
      </div>
      <div class="search-box">
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="lang === 'en' ? 'Search order ID / tracking number / name...' : 'ค้นหาเลขที่ออเดอร์ / เลขพัสดุ / ชื่อลูกค้า...'"
          class="track-input"
        />
        <button class="btn-refresh" @click="fetchOrders">{{ lang === 'en' ? '↻ Refresh' : '↻ อัปเดต' }}</button>
      </div>
    </div>

    <div v-if="loading" class="state-card">{{ lang === 'en' ? 'Loading parcel tracking information...' : 'กำลังโหลดข้อมูลการจัดส่งพัสดุ...' }}</div>
    <div v-else-if="filteredOrders.length === 0" class="state-card">{{ lang === 'en' ? 'No orders found matching your search.' : 'ไม่พบรายการคำสั่งซื้อที่ตรงกับคำค้นหา' }}</div>

    <div v-else class="track-layout">
      <aside class="order-selector">
        <div class="selector-title">{{ lang === 'en' ? 'Order List' : 'รายการคำสั่งซื้อ' }} ({{ filteredOrders.length }})</div>
        <button
          v-for="ord in filteredOrders"
          :key="ord.id"
          :class="['ord-tab', { active: selectedOrder?.id === ord.id }]"
          @click="selectedOrder = ord"
        >
          <div class="ord-tab-top">
            <strong>#ORD-{{ String(ord.id).padStart(4, '0') }}</strong>
            <span :class="['mini-badge', getBadgeTone(ord.status)]">{{ translateStatus(ord.status) }}</span>
          </div>
          <div class="ord-tab-name">{{ ord.customer_name }}</div>
          <div class="ord-tab-meta">
            <span>{{ ord.items?.length || 0 }} {{ lang === 'en' ? 'items' : 'รายการ' }}</span>
            <strong>฿{{ Number(ord.total_amount).toLocaleString() }}</strong>
          </div>
          <div v-if="ord.review" class="ord-reviewed-tag">★ {{ lang === 'en' ? 'Reviewed' : 'รีวิวแล้ว' }} ({{ ord.review.display_name }})</div>
        </button>
      </aside>

      <section v-if="selectedOrder" class="tracking-detail-col">
        <div class="delivery-summary-card">
          <div class="delivery-icon-box" :class="getBadgeTone(selectedOrder.status)">
            <span v-if="selectedOrder.status === 'จัดส่งสำเร็จ'">✓</span>
            <span v-else-if="selectedOrder.status === 'ยกเลิกคำสั่งซื้อ'">✕</span>
            <span v-else>🚚</span>
          </div>
          <div class="delivery-summary-info">
            <div class="summary-top-row">
              <h2 :class="['summary-headline', getHeadlineTone(selectedOrder.status)]">
                {{ getSummaryHeadline(selectedOrder) }}
              </h2>

              <div class="action-btn-group">
                <router-link to="/" class="btn-order-more">{{ lang === 'en' ? '+ Shop More' : '+ สั่งซื้อสินค้าเพิ่ม' }}</router-link>

                <button
                  v-if="canCancelOrder(selectedOrder.status)"
                  class="btn-cancel-order"
                  @click="openCancelModal(selectedOrder)"
                >
                  {{ lang === 'en' ? '✕ Cancel Order' : '✕ ยกเลิกออเดอร์' }}
                </button>

                <button
                  v-if="selectedOrder.status !== 'ยกเลิกคำสั่งซื้อ'"
                  class="btn-review-order"
                  @click="openReviewModal(selectedOrder)"
                >
                  {{ selectedOrder.review ? (lang === 'en' ? '★ Edit Review' : '★ แก้ไขรีวิว') : (lang === 'en' ? '★ Write Review' : '★ ให้คะแนนรีวิว') }}
                </button>
              </div>
            </div>

            <p class="carrier-sub">
              {{ lang === 'en' ? 'Delivered by Standard Delivery - ATELIER Express • Payment:' : 'ให้บริการจัดส่งโดย Standard Delivery - ATELIER Express • วิธีชำระเงิน:' }} <strong>{{ selectedOrder.payment_method || 'เก็บเงินปลายทาง (COD)' }}</strong>
            </p>

            <div v-if="selectedOrder.shipping_address && selectedOrder.shipping_address !== '-'" class="addr-banner">
              📍 <strong>{{ lang === 'en' ? 'Shipping Address:' : 'ที่อยู่จัดส่ง:' }}</strong> {{ selectedOrder.shipping_address }}
            </div>

            <div v-if="selectedOrder.status === 'ยกเลิกคำสั่งซื้อ' && selectedOrder.cancel_reason" class="cancel-reason-banner">
              <strong>{{ lang === 'en' ? 'Cancellation Reason:' : 'เหตุผลที่ยกเลิกออเดอร์:' }}</strong> {{ selectedOrder.cancel_reason }}
            </div>

            <div class="order-items-strip">
              <span v-for="item in selectedOrder.items" :key="item.id" class="item-chip">
                👜 {{ item.product_name }} &times; {{ item.quantity }} {{ lang === 'en' ? '(Locked)' : '(ล็อกจำนวนแล้ว)' }}
              </span>
            </div>
          </div>
        </div>

        <div v-if="selectedOrder.review" class="submitted-review-card">
          <div class="sr-head">
            <div>
              <h3>{{ lang === 'en' ? 'Customer Satisfaction Review' : 'คะแนนรีวิวความพึงพอใจ' }}</h3>
              <span class="sr-reviewer">{{ lang === 'en' ? 'Reviewer:' : 'ผู้รีวิว:' }} <strong>{{ selectedOrder.review.display_name }}</strong></span>
            </div>
            <button class="btn-edit-sr" @click="openReviewModal(selectedOrder)">{{ lang === 'en' ? 'Edit Review' : 'แก้ไขรีวิว' }}</button>
          </div>
          <div class="sr-grid">
            <div class="sr-box">
              <div class="sr-cat">{{ lang === 'en' ? '1. Product Quality & Design' : '1. รีวิวคุณภาพสินค้าและดีไซน์' }}</div>
              <div class="sr-stars">{{ '★'.repeat(selectedOrder.review.product_rating) }}{{ '☆'.repeat(5 - selectedOrder.review.product_rating) }} <span>({{ selectedOrder.review.product_rating }}/5)</span></div>
              <p class="sr-comment">{{ selectedOrder.review.product_comment || (lang === 'en' ? 'No additional comment' : 'ไม่ได้ระบุความคิดเห็นเพิ่มเติม') }}</p>
            </div>
            <div class="sr-box">
              <div class="sr-cat">{{ lang === 'en' ? '2. Delivery & Tracking Service' : '2. รีวิวการจัดส่งและติดตามสถานะ' }}</div>
              <div class="sr-stars">{{ '★'.repeat(selectedOrder.review.delivery_rating) }}{{ '☆'.repeat(5 - selectedOrder.review.delivery_rating) }} <span>({{ selectedOrder.review.delivery_rating }}/5)</span></div>
              <p class="sr-comment">{{ selectedOrder.review.delivery_comment || (lang === 'en' ? 'No additional comment' : 'ไม่ได้ระบุความคิดเห็นเพิ่มเติม') }}</p>
            </div>
          </div>
        </div>

        <div class="timeline-card">
          <div class="tracking-code-bar">
            <span class="tc-label">{{ lang === 'en' ? 'Tracking Number' : 'หมายเลขติดตามพัสดุ' }}</span>
            <div class="tc-right">
              <span class="tc-number">{{ formatTrackingNo(selectedOrder.id) }}</span>
              <button class="btn-copy-tc" @click="copyTracking(formatTrackingNo(selectedOrder.id))">
                {{ copied ? (lang === 'en' ? 'Copied ✓' : 'คัดลอกแล้ว ✓') : (lang === 'en' ? 'Copy' : 'คัดลอก') }}
              </button>
            </div>
          </div>

          <div class="timeline-body">
            <div
              v-for="(step, index) in buildTimeline(selectedOrder)"
              :key="index"
              :class="['tl-step', { 'is-latest': index === 0, 'is-cancelled': selectedOrder.status === 'ยกเลิกคำสั่งซื้อ' && index === 0 }]"
            >
              <div class="tl-time-col">
                <div class="tl-date">{{ step.dateStr }}</div>
                <div class="tl-clock">{{ step.timeStr }}</div>
              </div>
              <div class="tl-axis-col">
                <span class="tl-node"></span>
                <span v-if="index < buildTimeline(selectedOrder).length - 1" class="tl-line"></span>
              </div>
              <div class="tl-desc-col">
                <div class="tl-status-text">{{ step.text }}</div>
                <div v-if="step.subText" class="tl-status-sub">{{ step.subText }}</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <div v-if="showCancelModal" class="modal-backdrop" @click.self="showCancelModal = false">
      <div class="modal-card">
        <div class="modal-head">
          <h3>{{ lang === 'en' ? 'Cancel Order' : 'ยกเลิกคำสั่งซื้อ' }} #ORD-{{ String(selectedOrder.id).padStart(4, '0') }}</h3>
          <button class="close-btn" @click="showCancelModal = false">&times;</button>
        </div>
        <form @submit.prevent="submitCancelOrder" class="modal-form">
          <p class="modal-intro">{{ lang === 'en' ? 'Please select a reason for cancellation (stock will be restored automatically):' : 'กรุณาเลือกเหตุผลในการยกเลิกคำสั่งซื้อ (ระบบจะคืนสต็อกกระเป๋าให้อัตโนมัติ):' }}</p>
          <div class="reason-list">
            <label v-for="r in cancelReasonsList" :key="r" class="reason-radio">
              <input type="radio" v-model="selectedCancelReason" :value="r" />
              <span>{{ r }}</span>
            </label>
          </div>
          <div class="field-group">
            <label>{{ lang === 'en' ? 'Additional Notes (Optional)' : 'รายละเอียดเพิ่มเติม (ระบุหรือไม่ระบุก็ได้)' }}</label>
            <textarea v-model="customCancelNote" rows="2" :placeholder="lang === 'en' ? 'Type additional details...' : 'พิมพ์เหตุผลเพิ่มเติม...'" class="modal-textarea"></textarea>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="showCancelModal = false">{{ lang === 'en' ? 'Close' : 'ปิดหน้าต่าง' }}</button>
            <button type="submit" class="btn-danger-solid" :disabled="submitting">{{ lang === 'en' ? 'Confirm Cancellation' : 'ยืนยันการยกเลิกคำสั่งซื้อ' }}</button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="showReviewModal" class="modal-backdrop" @click.self="showReviewModal = false">
      <div class="modal-card modal-lg">
        <div class="modal-head">
          <h3>{{ lang === 'en' ? 'Rate Order' : 'ให้คะแนนรีวิวคำสั่งซื้อ' }} #ORD-{{ String(selectedOrder.id).padStart(4, '0') }}</h3>
          <button type="button" class="btn-secondary" @click="showReviewModal = false">{{ lang === 'en' ? 'Skip / Finish' : 'ข้าม / จบการรีวิว' }}</button>
        </div>
        <form @submit.prevent="submitOrderReview" class="modal-form">
          <div class="review-section-box">
            <div class="rs-title">{{ lang === 'en' ? '1. Product Quality & Design' : '1. รีวิวคุณภาพสินค้าและดีไซน์กระเป๋า' }}</div>
            <div class="star-picker">
              <button v-for="star in 5" :key="'p-' + star" type="button" :class="['star-btn', { active: star <= reviewForm.product_rating }]" @click="reviewForm.product_rating = star">★</button>
              <span class="star-label">({{ reviewForm.product_rating }}/5)</span>
            </div>
            <textarea v-model="reviewForm.product_comment" rows="2" :placeholder="lang === 'en' ? 'Share your thoughts about the bag...' : 'เขียนความประทับใจเกี่ยวกับตัวกระเป๋า วัสดุ การตัดเย็บ...'" class="modal-textarea"></textarea>
          </div>

          <div class="review-section-box">
            <div class="rs-title">{{ lang === 'en' ? '2. Delivery & Tracking Service' : '2. รีวิวการให้บริการจัดส่งและการติดตามสถานะ' }}</div>
            <div class="star-picker">
              <button v-for="star in 5" :key="'d-' + star" type="button" :class="['star-btn', { active: star <= reviewForm.delivery_rating }]" @click="reviewForm.delivery_rating = star">★</button>
              <span class="star-label">({{ reviewForm.delivery_rating }}/5)</span>
            </div>
            <textarea v-model="reviewForm.delivery_comment" rows="2" :placeholder="lang === 'en' ? 'Share your thoughts about delivery...' : 'เขียนความคิดเห็นเกี่ยวกับความรวดเร็วในการจัดส่ง...'" class="modal-textarea"></textarea>
          </div>

          <label class="anon-checkbox">
            <input type="checkbox" v-model="reviewForm.is_anonymous" />
            <span><strong>{{ lang === 'en' ? 'Anonymous Review' : 'ไม่แสดงชื่อบัญชีของฉัน (ซ่อนบัญชีลูกค้า)' }}</strong></span>
          </label>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="showReviewModal = false">{{ lang === 'en' ? 'Skip / Finish' : 'ข้าม / จบการรีวิว' }}</button>
            <button type="submit" class="btn-primary-solid" :disabled="submitting">{{ lang === 'en' ? 'Submit Review' : 'ส่งคะแนนรีวิว' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5019/api'
const orders = ref([])
const selectedOrder = ref(null)
const searchQuery = ref('')
const loading = ref(true)
const copied = ref(false)
const submitting = ref(false)

const lang = ref(localStorage.getItem('atelier_lang') || 'th')
const syncLang = () => { lang.value = localStorage.getItem('atelier_lang') || 'th' }

const translateStatus = (status) => {
  if (lang.value !== 'en') return status
  return {
    'ชำระเงินสำเร็จ': 'Paid',
    'รอจัดส่ง': 'Pending Shipment',
    'กำลังจัดส่ง': 'In Transit',
    'จัดส่งสำเร็จ': 'Delivered',
    'ยกเลิกคำสั่งซื้อ': 'Cancelled'
  }[status] || status
}

const showCancelModal = ref(false)
const cancelReasonsList = computed(() => lang.value === 'en' ? [
  'Want to reorder to change quantity or bag model',
  'Need to update shipping address',
  'Changed mind / Found another promo code',
  'Selected wrong payment method'
] : [
  'ต้องการสั่งซื้อใหม่เพื่อเพิ่มจำนวนหรือเปลี่ยนรุ่นกระเป๋า',
  'ต้องการแก้ไขที่อยู่ในการจัดส่งพัสดุ',
  'เปลี่ยนใจ / พบโปรโมชั่นหรือคูปองส่วนลดอื่น',
  'เลือกช่องทางการชำระเงินผิด'
])
const selectedCancelReason = ref('')
const customCancelNote = ref('')

const showReviewModal = ref(false)
const reviewForm = ref({
  product_rating: 5,
  product_comment: '',
  delivery_rating: 5,
  delivery_comment: '',
  is_anonymous: false
})

const formatTrackingNo = (id) => `ATB2026${String(id).padStart(5, '0')}TH`

const copyTracking = async (code) => {
  try { await navigator.clipboard.writeText(code) } catch (e) {}
  copied.value = true
  setTimeout(() => { copied.value = false }, 2200)
}

const fetchOrders = async () => {
  loading.value = true
  try {
    const res = await axios.get(`${API_URL}/orders/track`)
    orders.value = res.data
    if (orders.value.length > 0) {
      if (selectedOrder.value) {
        const updated = orders.value.find(o => o.id === selectedOrder.value.id)
        selectedOrder.value = updated || orders.value[0]
      } else {
        selectedOrder.value = orders.value[0]
      }
    }
  } finally {
    loading.value = false
  }
}

const filteredOrders = computed(() => {
  if (!searchQuery.value.trim()) return orders.value
  const q = searchQuery.value.toLowerCase().replace('#ord-', '').replace('ord-', '')
  return orders.value.filter(o =>
    String(o.id).padStart(4, '0').includes(q) ||
    formatTrackingNo(o.id).toLowerCase().includes(q) ||
    o.customer_name.toLowerCase().includes(q)
  )
})

const canCancelOrder = (status) => ['รอจัดส่ง', 'ชำระเงินสำเร็จ'].includes(status)

const openCancelModal = () => {
  selectedCancelReason.value = cancelReasonsList.value[0]
  customCancelNote.value = ''
  showCancelModal.value = true
}

const submitCancelOrder = async () => {
  submitting.value = true
  const finalReason = customCancelNote.value.trim()
    ? `${selectedCancelReason.value} (${customCancelNote.value.trim()})`
    : selectedCancelReason.value
  try {
    await axios.post(`${API_URL}/orders/${selectedOrder.value.id}/cancel`, { reason: finalReason })
    showCancelModal.value = false
    await fetchOrders()
  } catch (err) {
    alert(err.response?.data?.message || 'ไม่สามารถยกเลิกคำสั่งซื้อได้')
  } finally {
    submitting.value = false
  }
}

const openReviewModal = (ord) => {
  if (ord.review) {
    reviewForm.value = {
      product_rating: ord.review.product_rating,
      product_comment: ord.review.product_comment || '',
      delivery_rating: ord.review.delivery_rating,
      delivery_comment: ord.review.delivery_comment || '',
      is_anonymous: Boolean(ord.review.is_anonymous)
    }
  } else {
    reviewForm.value = { product_rating: 5, product_comment: '', delivery_rating: 5, delivery_comment: '', is_anonymous: false }
  }
  showReviewModal.value = true
}

const submitOrderReview = async () => {
  submitting.value = true
  try {
    await axios.post(`${API_URL}/orders/${selectedOrder.value.id}/review`, reviewForm.value)
    showReviewModal.value = false
    await fetchOrders()
  } catch (err) {
    alert(err.response?.data?.message || 'ไม่สามารถบันทึกรีวิวได้')
  } finally {
    submitting.value = false
  }
}

const formatThaiDateRange = (createdAt) => {
  const d1 = new Date(createdAt || Date.now())
  d1.setDate(d1.getDate() + 2)
  const d2 = new Date(d1)
  d2.setDate(d2.getDate() + 1)
  const months = lang.value === 'en'
    ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    : ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
  return `${d1.getDate()} ${months[d1.getMonth()]} - ${d2.getDate()} ${months[d2.getMonth()]}`
}

const formatShortStepTime = (baseDate, addMinutes) => {
  const d = new Date(new Date(baseDate).getTime() + addMinutes * 60000)
  return {
    dateStr: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
    timeStr: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }
}

const getSummaryHeadline = (ord) => {
  if (ord.status === 'จัดส่งสำเร็จ') return lang.value === 'en' ? 'Parcel Delivered Successfully' : 'จัดส่งพัสดุสำเร็จเรียบร้อยแล้ว'
  if (ord.status === 'ยกเลิกคำสั่งซื้อ') return lang.value === 'en' ? 'This Order Has Been Cancelled' : 'คำสั่งซื้อนี้ถูกยกเลิกแล้ว'
  return lang.value === 'en' ? `Estimated Delivery: ${formatThaiDateRange(ord.created_at)}` : `จะได้รับสินค้าภายใน ${formatThaiDateRange(ord.created_at)}`
}

const getHeadlineTone = (status) => (status === 'จัดส่งสำเร็จ' ? 'tone-green' : status === 'ยกเลิกคำสั่งซื้อ' ? 'tone-red' : 'tone-amber')
const getBadgeTone = (status) => (status === 'จัดส่งสำเร็จ' || status === 'ชำระเงินสำเร็จ' ? 'badge-green' : status === 'ยกเลิกคำสั่งซื้อ' ? 'badge-red' : 'badge-amber')

const buildTimeline = (ord) => {
  const created = ord.created_at || new Date().toISOString()
  const en = lang.value === 'en'
  const step1 = { ...formatShortStepTime(created, 0), text: en ? 'ATELIER Express received order details and confirmed payment' : 'ATELIER Express ได้รับข้อมูลคำสั่งซื้อและยืนยันการชำระเงินเรียบร้อย' }
  const step2 = { ...formatShortStepTime(created, 95), text: en ? 'Boutique team inspected quality and packed in signature box' : 'เจ้าหน้าที่บูทีคตรวจสอบคุณภาพและบรรจุกระเป๋าลงกล่องพรีเมียมเรียบร้อย' }
  const step3 = { ...formatShortStepTime(created, 340), text: en ? 'ATELIER Express picked up the parcel from boutique' : 'ATELIER Express ได้ทำการเข้ารับพัสดุจากบูทีคเรียบร้อย' }
  const step4 = { ...formatShortStepTime(created, 780), text: en ? 'Parcel arrived at Bangkok Main Sorting Hub' : 'พัสดุถูกจัดส่งถึงศูนย์คัดแยกสินค้าหลัก กรุงเทพฯ' }
  const step5 = { ...formatShortStepTime(created, 1420), text: en ? 'Parcel is in transit to destination hub' : 'พัสดุอยู่ระหว่างการจัดส่งไปยังสาขาปลายทาง' }
  const step6 = { ...formatShortStepTime(created, 2150), text: en ? 'Parcel arrived at destination delivery hub' : 'พัสดุถูกจัดส่งถึงสาขาปลายทางเรียบร้อยแล้ว' }
  const step7 = { ...formatShortStepTime(created, 2410), text: en ? 'ATELIER Express courier is out for delivery' : 'ATELIER Express กำลังนำส่งพัสดุของคุณ', subText: en ? 'Courier is on the way to your address' : 'พนักงานจัดส่งกำลังเดินทางไปยังที่อยู่จัดส่ง กรุณารับสายโทรศัพท์' }
  const step8 = { ...formatShortStepTime(created, 2880), text: en ? 'Parcel delivered successfully' : 'การจัดส่งพัสดุสำเร็จแล้ว', subText: en ? 'Thank you for shopping with ATELIER BAG' : 'ขอบคุณที่ไว้วางใจเลือกช้อปกับ ATELIER BAG' }

  if (ord.status === 'ยกเลิกคำสั่งซื้อ') {
    return [
      { ...formatShortStepTime(created, 25), text: en ? 'Order has been cancelled' : 'คำสั่งซื้อถูกยกเลิกเรียบร้อยแล้ว', subText: ord.cancel_reason || (en ? 'Cancelled by customer' : 'ยกเลิกโดยลูกค้า') },
      step1
    ]
  }
  if (ord.status === 'จัดส่งสำเร็จ') return [step8, step7, step6, step5, step4, step3, step2, step1]
  if (ord.status === 'กำลังจัดส่ง') return [step7, step6, step5, step4, step3, step2, step1]
  return [step3, step2, step1]
}

onMounted(() => {
  fetchOrders()
  window.addEventListener('atelier-lang-change', syncLang)
})
onUnmounted(() => {
  window.removeEventListener('atelier-lang-change', syncLang)
})
</script>

<style scoped>
.track-page { max-width: 1220px; margin: 0 auto; }
.track-header { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; padding: 1.5rem 1.75rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
.eyebrow { font-size: 0.78rem; font-weight: 700; letter-spacing: 0.14em; color: #8F5E1E; }
.track-header h1 { font-size: 1.6rem; color: #231F1D; margin: 0.15rem 0; }
.track-header p { font-size: 0.9rem; color: #5C534B; }
.search-box { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.track-input { background: #EFE9DD; border: 1px solid #BFAEA0; border-radius: 8px; padding: 0.55rem 0.95rem; min-width: 260px; font-size: 0.95rem; color: #231F1D; }
.btn-refresh { background: #26221F; color: #F7F4ED; border: none; padding: 0.55rem 1rem; border-radius: 8px; cursor: pointer; font-size: 0.92rem; font-weight: 600; }
.state-card { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; padding: 3rem; text-align: center; color: #5C534B; }

.track-layout { display: grid; grid-template-columns: 320px 1fr; gap: 1.5rem; align-items: start; }
@media (max-width: 860px) { .track-layout { grid-template-columns: 1fr; } }
.order-selector { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; padding: 1.15rem; display: flex; flex-direction: column; gap: 0.65rem; }
.selector-title { font-size: 0.95rem; font-weight: 700; color: #3D3631; padding-bottom: 0.5rem; border-bottom: 1px solid #DFD6C7; }
.ord-tab { text-align: left; background: #EFE9DD; border: 1px solid #D5CBB9; border-radius: 10px; padding: 0.85rem; cursor: pointer; }
.ord-tab.active { background: #26221F; color: #F7F4ED; border-color: #26221F; }
.ord-tab-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem; }
.ord-tab-name { font-size: 0.88rem; opacity: 0.9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ord-tab-meta { display: flex; justify-content: space-between; font-size: 0.82rem; margin-top: 0.35rem; opacity: 0.85; }
.ord-reviewed-tag { margin-top: 0.4rem; font-size: 0.78rem; color: #D4AF6A; font-weight: 700; }
.ord-tab:not(.active) .ord-reviewed-tag { color: #8F5E1E; }

.mini-badge { font-size: 0.72rem; padding: 0.1rem 0.5rem; border-radius: 999px; font-weight: 700; }
.badge-green { background: #1D8F7A; color: #FFFFFF; } .badge-amber { background: #EEDBB8; color: #6E4714; } .badge-red { background: #ECD0C9; color: #7C2D22; }

.tracking-detail-col { display: flex; flex-direction: column; gap: 1.15rem; }
.delivery-summary-card { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 12px; padding: 1.35rem 1.5rem; display: flex; align-items: flex-start; gap: 1.15rem; }
.delivery-icon-box { width: 56px; height: 56px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.55rem; font-weight: 700; flex-shrink: 0; }
.delivery-summary-info { flex: 1; }
.summary-top-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem; flex-wrap: wrap; }
.summary-headline { font-size: 1.25rem; font-weight: 700; line-height: 1.35; }
.tone-green { color: #16806C; } .tone-amber { color: #8F5E1E; } .tone-red { color: #9E2A2B; }

.action-btn-group { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.btn-order-more { background: #26221F; color: #F7F4ED; text-decoration: none; padding: 0.4rem 0.85rem; border-radius: 8px; font-size: 0.86rem; font-weight: 600; }
.btn-cancel-order { background: #ECD0C9; color: #7C2D22; border: 1px solid #D4ACA2; padding: 0.4rem 0.85rem; border-radius: 8px; cursor: pointer; font-size: 0.86rem; font-weight: 700; }
.btn-review-order { background: #8F5E1E; color: #FAF7F2; border: none; padding: 0.4rem 0.95rem; border-radius: 8px; cursor: pointer; font-size: 0.88rem; font-weight: 700; }

.carrier-sub { font-size: 0.92rem; color: #5C534B; margin-top: 0.3rem; }
.addr-banner { margin-top: 0.55rem; background: #EFE9DD; border: 1px solid #D5CBB9; padding: 0.45rem 0.8rem; border-radius: 8px; font-size: 0.88rem; color: #231F1D; }
.cancel-reason-banner { margin-top: 0.65rem; background: #F5E3DF; border: 1px solid #DFB8AF; color: #7C2D22; padding: 0.5rem 0.85rem; border-radius: 8px; font-size: 0.9rem; }
.order-items-strip { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-top: 0.75rem; }
.item-chip { background: #EFE9DD; border: 1px solid #D5CBB9; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.84rem; color: #231F1D; }

.submitted-review-card { background: #F5ECD9; border: 1px solid #D5BA8A; border-radius: 12px; padding: 1.25rem 1.5rem; }
.sr-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem; }
.sr-reviewer { font-size: 0.86rem; color: #5C534B; }
.btn-edit-sr { background: #26221F; color: #F7F4ED; border: none; padding: 0.25rem 0.75rem; border-radius: 6px; cursor: pointer; font-size: 0.82rem; }
.sr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
@media (max-width: 640px) { .sr-grid { grid-template-columns: 1fr; } }
.sr-box { background: #FAF7F2; border: 1px solid #DFD6C7; border-radius: 10px; padding: 0.9rem; }
.sr-cat { font-size: 0.86rem; font-weight: 700; color: #5C534B; }
.sr-stars { font-size: 1.15rem; color: #C5892F; margin: 0.2rem 0; }
.sr-stars span { font-size: 0.85rem; color: #231F1D; font-weight: 700; }
.sr-comment { font-size: 0.9rem; color: #3D3631; }

.timeline-card { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 12px; overflow: hidden; }
.tracking-code-bar { padding: 1rem 1.5rem; border-bottom: 1px solid #DFD6C7; background: #EFE9DD; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; }
.tc-label { font-size: 1.02rem; font-weight: 700; color: #231F1D; }
.tc-right { display: flex; align-items: center; gap: 0.65rem; }
.tc-number { font-weight: 700; letter-spacing: 0.08em; color: #231F1D; background: #FAF7F2; border: 1px solid #C9BDA9; padding: 0.2rem 0.75rem; border-radius: 6px; font-size: 0.96rem; }
.btn-copy-tc { background: #26221F; color: #F7F4ED; border: none; padding: 0.28rem 0.75rem; border-radius: 6px; cursor: pointer; font-size: 0.85rem; font-weight: 600; }

.timeline-body { padding: 1.65rem 1.5rem; display: flex; flex-direction: column; }
.tl-step { display: grid; grid-template-columns: 82px 32px 1fr; gap: 0.5rem; min-height: 68px; }
.tl-time-col { text-align: right; padding-right: 0.35rem; color: #8C8277; line-height: 1.25; }
.tl-date { font-size: 0.88rem; } .tl-clock { font-size: 0.84rem; }
.tl-step.is-latest .tl-time-col { color: #231F1D; font-weight: 700; }
.tl-axis-col { display: flex; flex-direction: column; align-items: center; position: relative; }
.tl-node { width: 11px; height: 11px; border-radius: 50%; background: #B8AEA0; margin-top: 0.32rem; z-index: 2; flex-shrink: 0; }
.tl-step.is-latest .tl-node { width: 16px; height: 16px; background: #1D8F7A; box-shadow: 0 0 0 4px rgba(29, 143, 122, 0.18); margin-top: 0.2rem; }
.tl-step.is-cancelled .tl-node { background: #9E2A2B; box-shadow: 0 0 0 4px rgba(158, 42, 43, 0.18); }
.tl-line { width: 2px; flex: 1; background: #D5CBB9; margin-top: 2px; }
.tl-desc-col { padding-bottom: 1.35rem; padding-left: 0.25rem; }
.tl-status-text { font-size: 1.02rem; color: #756B62; line-height: 1.4; }
.tl-step.is-latest .tl-status-text { color: #16806C; font-weight: 700; font-size: 1.08rem; }
.tl-step.is-cancelled .tl-status-text { color: #9E2A2B; }
.tl-status-sub { font-size: 0.86rem; color: #5C534B; margin-top: 0.15rem; }

.modal-backdrop { position: fixed; inset: 0; background: rgba(35, 31, 29, 0.58); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-card { background: #F7F4ED; border: 2px solid #C9BDA9; width: 100%; max-width: 520px; border-radius: 14px; padding: 1.5rem; max-height: 92vh; overflow-y: auto; }
.modal-card.modal-lg { max-width: 640px; }
.modal-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.85rem; border-bottom: 1px solid #D5CBB9; margin-bottom: 1rem; }
.close-btn { background: none; border: none; font-size: 1.6rem; cursor: pointer; color: #5C534B; }
.modal-form { display: flex; flex-direction: column; gap: 1rem; }
.modal-intro { font-size: 0.94rem; color: #4E4640; }
.reason-list { display: flex; flex-direction: column; gap: 0.5rem; }
.reason-radio { display: flex; align-items: center; gap: 0.6rem; background: #EFE9DD; border: 1px solid #D5CBB9; padding: 0.55rem 0.8rem; border-radius: 8px; cursor: pointer; font-size: 0.92rem; }
.field-group { display: flex; flex-direction: column; gap: 0.35rem; }
.field-group label { font-size: 0.88rem; font-weight: 700; color: #3D3631; }
.modal-textarea { background: #EFE9DD; border: 1px solid #BFAEA0; border-radius: 8px; padding: 0.6rem 0.75rem; font-size: 0.94rem; color: #231F1D; width: 100%; }
.review-section-box { background: #EFE9DD; border: 1px solid #D5CBB9; border-radius: 10px; padding: 1rem 1.15rem; display: flex; flex-direction: column; gap: 0.6rem; }
.rs-title { font-size: 0.98rem; font-weight: 700; color: #231F1D; }
.star-picker { display: flex; align-items: center; gap: 0.35rem; }
.star-btn { background: none; border: none; font-size: 1.75rem; color: #C9BDA9; cursor: pointer; line-height: 1; padding: 0; }
.star-btn.active { color: #C5892F; }
.star-label { margin-left: 0.5rem; font-size: 0.9rem; font-weight: 700; color: #6E4714; }
.anon-checkbox { display: flex; align-items: flex-start; gap: 0.6rem; background: #F5ECD9; border: 1px solid #D5BA8A; padding: 0.75rem 0.9rem; border-radius: 10px; cursor: pointer; font-size: 0.9rem; color: #231F1D; }
.anon-checkbox input { margin-top: 0.3rem; }
.modal-actions { display: flex; justify-content: flex-end; gap: 0.65rem; padding-top: 0.75rem; border-top: 1px solid #D5CBB9; }
.btn-secondary { background: #DFD6C7; color: #231F1D; border: 1px solid #C5B8A3; padding: 0.5rem 1rem; border-radius: 8px; cursor: pointer; font-weight: 600; }
.btn-danger-solid { background: #9E2A2B; color: #FAF7F2; border: none; padding: 0.5rem 1.15rem; border-radius: 8px; cursor: pointer; font-weight: 700; }
.btn-primary-solid { background: #8F5E1E; color: #FAF7F2; border: none; padding: 0.5rem 1.25rem; border-radius: 8px; cursor: pointer; font-weight: 700; }
</style>