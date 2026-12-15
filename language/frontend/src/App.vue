<template>
  <div class="app-shell">
    <!-- 🎬 Luxury Haute Couture Welcome Gate -->
    <Transition name="curtain-fade">
      <div v-if="showIntro" class="luxury-intro-overlay">
        <div class="curtain-panel curtain-top"></div>
        <div class="curtain-panel curtain-bottom"></div>

        <div class="luxury-backdrop-glow"></div>
        <div class="bokeh-orbs">
          <span class="orb orb-1"></span>
          <span class="orb orb-2"></span>
          <span class="orb orb-3"></span>
        </div>

        <div class="floating-particles">
          <span v-for="n in 28" :key="n" :class="['petal-sparkle', n % 2 === 0 ? 'gold-dust' : 'rose-petal']" :style="getParticleStyle(n)"></span>
        </div>

        <!-- 🌸 ช่อดอกไม้ไดคัทโปร่งใส 100% ขนาดใหญ่ขึ้นกำลังดี -->
        <div v-if="sprites.flower" class="decor-flowers-layer">
          <img :src="sprites.flower" alt="" class="pure-flower-cutout f-left-top" />
          <img :src="sprites.flower" alt="" class="pure-flower-cutout f-left-mid" />
          <img :src="sprites.flower" alt="" class="pure-flower-cutout f-right-top" />
          <img :src="sprites.flower" alt="" class="pure-flower-cutout f-right-mid" />
        </div>

        <!-- 🐱 น้องแมว 2 ตัวแยกเดี่ยวเต็มตัว คลิกเปลี่ยนท่าทางได้! -->
        <div class="corner-cats-stage">
          <!-- น้องแมวลายเทาแก้มชมพู (มุมซ้ายล่าง) -->
          <div
            v-if="sprites.greyCat"
            class="solo-cat-wrap solo-cat-left clickable-cat"
            :title="lang === 'en' ? 'Click to pet me!' : 'คลิกเล่นกับน้องแมวเพื่อเปลี่ยนท่าทาง!'"
            @click="interactGreyCat"
          >
            <div class="solo-cat-aura"></div>

            <!-- กล่องข้อความและหัวใจลอยเวลาคลิก -->
            <Transition name="bubble-pop">
              <div v-if="greyBubble" :key="greyClickCount" class="cat-speech-bubble bubble-left">
                {{ greyBubble }}
              </div>
            </Transition>
            <div v-if="greyBurst" :key="'gb-' + greyClickCount" class="cat-heart-burst">
              <span>♥</span><span>✦</span><span>♥</span>
            </div>

            <img
              :src="sprites.greyCat"
              alt="Grey Cat Mascot"
              :class="['pure-cat-cutout', 'grey-cat-anim', `pose-grey-${greyPose}`]"
            />
            <img v-if="sprites.flower" :src="sprites.flower" alt="" class="cat-side-flower flower-beside-grey" />
            <span class="cat-click-hint">🐾 {{ lang === 'en' ? 'Tap me!' : 'คลิกเปลี่ยนท่า' }}</span>
          </div>

          <!-- น้องแมววิเชียรมาศตาสีฟ้า (มุมขวาล่าง) -->
          <div
            v-if="sprites.siameseCat"
            class="solo-cat-wrap solo-cat-right clickable-cat"
            :title="lang === 'en' ? 'Click to pet me!' : 'คลิกเล่นกับน้องแมวเพื่อเปลี่ยนท่าทาง!'"
            @click="interactSiameseCat"
          >
            <div class="solo-cat-aura"></div>

            <!-- กล่องข้อความและประกายดาวเวลาคลิก -->
            <Transition name="bubble-pop">
              <div v-if="siameseBubble" :key="siameseClickCount" class="cat-speech-bubble bubble-right">
                {{ siameseBubble }}
              </div>
            </Transition>
            <div v-if="siameseBurst" :key="'sb-' + siameseClickCount" class="cat-heart-burst">
              <span>✧</span><span>♥</span><span>✦</span>
            </div>

            <img
              :src="sprites.siameseCat"
              alt="Siamese Cat Mascot"
              :class="['pure-cat-cutout', 'siamese-cat-anim', `pose-siamese-${siamesePose}`]"
            />
            <img v-if="sprites.flower" :src="sprites.flower" alt="" class="cat-side-flower flower-beside-siamese" />
            <span class="cat-click-hint">🐾 {{ lang === 'en' ? 'Tap me!' : 'คลิกเปลี่ยนท่า' }}</span>
          </div>
        </div>

        <div class="intro-center-stage">
          <!-- กรอบรูปหลักตรงกลาง -->
          <div class="cat-live-frame">
            <div class="luxury-conic-halo"></div>
            <div class="luxury-orbit-ring ring-outer"></div>
            <div class="cat-glow-aura"></div>

            <div class="cat-motion-box">
              <img :src="catImgSrc" alt="ATELIER BAG Cute Cats" class="cat-animated-img" @error="onImgError" />
              <div class="luxury-shimmer-sweep"></div>
              <span class="cute-sparkle s1">✦</span>
              <span class="cute-sparkle s2">✧</span>
              <span class="cute-sparkle s3">✦</span>
              <span class="cute-sparkle s4">✧</span>
            </div>

            <div class="cat-heart-badge">✦ ATELIER HAUTE MASCOT ✦</div>
          </div>

          <div class="intro-brand-wrap">
            <h1 class="intro-brand-title">ATELIER BAG</h1>
          </div>
          <div class="intro-gold-divider"></div>
          <p class="intro-tagline">LEATHER &amp; TIMELESS DESIGN</p>
          <p class="intro-welcome-sub">
            {{
              auth.isAuthenticated
                ? (lang === 'en' ? `Welcome back, ${auth.user?.full_name}` : `ยินดีต้อนรับคุณ ${auth.user?.full_name} สู่คอลเลกชันระดับพรีเมียม`)
                : (lang === 'en' ? 'Handcrafted Genuine Leather Collection 2026' : 'คอลเลกชันกระเป๋าหนังแท้ระดับพรีเมียม ประจำปี 2026')
            }}
          </p>

          <button type="button" class="btn-enter-boutique" @click="finishIntro">
            <span>{{ lang === 'en' ? 'Enter Boutique' : 'เข้าสู่เว็บไซต์' }}</span>
            <span class="enter-arrow">→</span>
          </button>

          <div class="intro-lang-bar">
            <button type="button" :class="['intro-lang-btn', { active: lang === 'th' }]" @click="setLang('th')">ภาษาไทย</button>
            <span>•</span>
            <button type="button" :class="['intro-lang-btn', { active: lang === 'en' }]" @click="setLang('en')">English</button>
          </div>
        </div>
      </div>
    </Transition>

    <header class="navbar">
      <div class="nav-container">
        <router-link to="/" class="brand">
          <span class="brand-title">ATELIER BAG</span>
          <span class="brand-sub">LEATHER &amp; TIMELESS DESIGN</span>
        </router-link>
        <nav class="nav-links">
          <router-link to="/" class="nav-item">{{ lang === 'en' ? 'Bag Collection' : 'คอลเลกชันกระเป๋า' }}</router-link>
          <router-link to="/track" class="nav-item">{{ lang === 'en' ? 'Track Order' : 'ติดตามสถานะสินค้า' }}</router-link>
          <router-link v-if="['SuperAdmin', 'Admin', 'staff'].includes(auth.role)" to="/manage" class="nav-item">Dashboard &amp; จัดการระบบ</router-link>
        </nav>
        <div class="nav-actions">
          <div v-if="!isAdminPage" class="lang-switch">
            <button type="button" :class="['lang-btn', { active: lang === 'th' }]" @click="setLang('th')">TH</button>
            <span class="lang-div">|</span>
            <button type="button" :class="['lang-btn', { active: lang === 'en' }]" @click="setLang('en')">EN</button>
          </div>

          <button class="cart-pill" @click="showCart = true">
            <span>{{ lang === 'en' ? 'Shopping Bag' : 'ถุงช้อปปิ้ง' }}</span>
            <span :key="auth.cartCount" class="cart-badge badge-pop">{{ auth.cartCount }}</span>
          </button>
          <template v-if="auth.isAuthenticated">
            <div class="user-chip"><span>{{ auth.user.full_name }}</span><span class="role-tag">{{ auth.role }}</span></div>
            <button class="btn-outline-sm" @click="handleLogout">{{ lang === 'en' ? 'Logout' : 'ออกจากระบบ' }}</button>
          </template>
          <router-link v-else to="/login" class="btn-primary-sm">{{ lang === 'en' ? 'Sign In' : 'เข้าสู่ระบบ' }}</router-link>
        </div>
      </div>
    </header>

    <main :class="['main-content', { 'full-bleed': isAdminPage, 'content-revealed': !showIntro }]">
      <router-view v-slot="{ Component }">
        <Transition name="page-slide" mode="out-in">
          <component :is="Component" />
        </Transition>
      </router-view>
    </main>

    <!-- 1. ถุงช้อปปิ้ง (Shopping Cart Drawer) -->
    <Transition name="drawer-slide">
      <div v-if="showCart" class="drawer-backdrop" @click.self="showCart = false">
        <div class="drawer-panel">
          <div class="drawer-header">
            <h3>{{ lang === 'en' ? 'Shopping Bag' : 'ถุงช้อปปิ้ง' }} ({{ auth.cartCount }})</h3>
            <button class="close-btn" @click="showCart = false">&times;</button>
          </div>

          <div v-if="auth.cart.length === 0" class="drawer-empty">
            <p>{{ lang === 'en' ? 'Your shopping bag is empty' : 'ยังไม่มีสินค้าในถุงช้อปปิ้ง' }}</p>
          </div>

          <div v-else class="drawer-body">
            <div v-for="item in auth.cart" :key="item.id" class="cart-item">
              <img :src="item.image_url" class="cart-thumb" />
              <div class="cart-info">
                <span class="cart-cat">{{ item.category }}</span>
                <h4>{{ item.name }}</h4>
                <p class="cart-price">฿{{ Number(item.price).toLocaleString() }}</p>
                <div class="qty-stepper">
                  <button type="button" class="qty-btn" @click="changeQty(item.id, -1)">−</button>
                  <span class="qty-val">{{ item.qty }}</span>
                  <button type="button" class="qty-btn" @click="changeQty(item.id, 1)">+</button>
                </div>
              </div>
              <button class="remove-link" @click="removeItem(item.id)">{{ lang === 'en' ? 'Remove' : 'ลบ' }}</button>
            </div>
          </div>

          <div v-if="auth.cart.length > 0" class="drawer-footer">
            <div class="total-row">
              <span>{{ lang === 'en' ? `Subtotal (${auth.cartCount} items)` : `ยอดรวมสินค้า (${auth.cartCount} ใบ)` }}</span>
              <strong>฿{{ auth.cartTotal.toLocaleString() }}</strong>
            </div>
            <button class="btn-primary full-width" @click="openCheckoutModal">
              {{ lang === 'en' ? 'Proceed to Checkout →' : 'ดำเนินการสั่งซื้อสินค้า →' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 2. หน้าดำเนินการสั่งซื้อสินค้า -->
    <Transition name="modal-zoom">
      <div v-if="showCheckoutModal" class="modal-backdrop" @click.self="showCheckoutModal = false">
        <div class="checkout-modal">
          <div class="cm-header">
            <button type="button" class="cm-back-btn" @click="showCheckoutModal = false">{{ lang === 'en' ? '‹ Back' : '‹ กลับ' }}</button>
            <h3>{{ lang === 'en' ? 'Order Summary & Payment' : 'สรุปคำสั่งซื้อ & ชำระเงิน' }}</h3>
            <span class="cm-lock-note">{{ lang === 'en' ? '🔒 Quantities cannot be changed once confirmed' : '🔒 เมื่อยืนยันแล้วจะไม่สามารถแก้ไขจำนวนในออเดอร์นี้ได้' }}</span>
          </div>

          <div class="cm-scroll-body">
            <div class="cm-section address-card">
              <div class="sec-title">{{ lang === 'en' ? '📍 Shipping Address' : '📍 ที่อยู่สำหรับจัดส่งพัสดุ' }}</div>
              <div class="addr-grid">
                <input v-model="checkoutForm.recipient_name" type="text" :placeholder="lang === 'en' ? 'Recipient Full Name' : 'ชื่อ-นามสกุลผู้รับ'" class="cm-input" required />
                <input v-model="checkoutForm.recipient_phone" type="text" :placeholder="lang === 'en' ? 'Phone Number' : 'เบอร์โทรศัพท์ติดต่อ (เช่น 09x-xxx-xxxx)'" class="cm-input" required />
              </div>
              <textarea
                v-model="checkoutForm.shipping_address"
                rows="2"
                :placeholder="lang === 'en' ? 'Full Delivery Address & Postal Code' : 'บ้านเลขที่ หมู่บ้าน ซอย ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์'"
                class="cm-textarea"
                required
              ></textarea>
            </div>

            <div class="cm-section">
              <div class="sec-title">{{ lang === 'en' ? '👜 Ordered Items' : '👜 รายการกระเป๋าที่สั่งซื้อ (ปรับจำนวนได้ก่อนยืนยัน)' }}</div>
              <div v-for="item in auth.cart" :key="item.id" class="cm-product-row">
                <img :src="item.image_url" class="cm-prod-img" />
                <div class="cm-prod-info">
                  <div class="cm-prod-name">{{ item.name }}</div>
                  <div class="cm-prod-meta">{{ item.category }} • {{ item.material_size }}</div>
                  <div class="cm-prod-price">
                    <span class="sale-p">฿{{ Number(item.price).toLocaleString() }}</span>
                    <span class="orig-p">฿{{ Math.round(Number(item.price) * 1.15).toLocaleString() }}</span>
                  </div>
                </div>
                <div class="qty-stepper">
                  <button type="button" class="qty-btn" @click="changeQty(item.id, -1)">−</button>
                  <span class="qty-val">{{ item.qty }}</span>
                  <button type="button" class="qty-btn" @click="changeQty(item.id, 1)">+</button>
                </div>
              </div>

              <div class="delivery-est-bar">
                <span>{{ lang === 'en' ? '🚚 Estimated delivery: 2 - 3 business days (ATELIER Express)' : '🚚 คาดว่าจะได้รับสินค้าภายใน 2 - 3 วันทำการ (ATELIER Express)' }}</span>
                <strong>{{ shippingFee === 0 ? (lang === 'en' ? 'Free Shipping' : 'จัดส่งฟรี') : `฿${shippingFee}` }}</strong>
              </div>
            </div>

            <div class="cm-section">
              <div class="sec-title">{{ lang === 'en' ? '🎟️ ATELIER BAG Vouchers' : '🎟️ ส่วนลดจาก ATELIER BAG' }}</div>
              <div class="coupon-input-row">
                <input
                  v-model="couponInput"
                  type="text"
                  :placeholder="lang === 'en' ? 'Enter promo code e.g. WELCOME300' : 'กรอกโค้ดส่วนลด เช่น WELCOME300, ATELIER10'"
                  class="coupon-field"
                  @keyup.enter="applyCoupon"
                />
                <button type="button" class="btn-apply-cp" @click="applyCoupon">{{ lang === 'en' ? 'Apply' : 'ใช้โค้ด' }}</button>
              </div>
              <div v-if="couponMessage" :class="['cp-msg', couponValid ? 'ok' : 'err']">
                <span>{{ couponMessage }}</span>
                <button v-if="couponValid" type="button" class="cp-clear" @click="clearCoupon">{{ lang === 'en' ? 'Remove' : 'ยกเลิกโค้ด' }}</button>
              </div>
            </div>

            <div class="cm-section">
              <div class="sec-title">{{ lang === 'en' ? '💳 Payment Method' : '💳 วิธีการชำระเงิน' }}</div>
              <div class="pay-options">
                <label :class="['pay-card', { active: checkoutForm.payment_method === 'เก็บเงินปลายทาง (COD)' }]">
                  <input type="radio" v-model="checkoutForm.payment_method" value="เก็บเงินปลายทาง (COD)" />
                  <div class="pay-info">
                    <strong>{{ lang === 'en' ? '💵 Cash on Delivery (COD)' : '💵 เก็บเงินปลายทาง (Cash on Delivery)' }}</strong>
                    <span>{{ lang === 'en' ? 'Pay upon parcel delivery' : 'ชำระเงินสดหรือสแกนจ่ายกับพนักงานเมื่อได้รับพัสดุ' }}</span>
                  </div>
                </label>

                <label :class="['pay-card', { active: checkoutForm.payment_method === 'โอนผ่านธนาคาร / QR PromptPay' }]">
                  <input type="radio" v-model="checkoutForm.payment_method" value="โอนผ่านธนาคาร / QR PromptPay" />
                  <div class="pay-info">
                    <strong>{{ lang === 'en' ? '🏦 Bank Transfer / QR PromptPay' : '🏦 โอนผ่านธนาคาร / QR PromptPay' }}</strong>
                    <span>{{ lang === 'en' ? 'Instant automated verification' : 'กสิกรไทย / ไทยพาณิชย์ / กรุงไทย (ยืนยันยอดอัตโนมัติ)' }}</span>
                  </div>
                </label>

                <label :class="['pay-card', { active: checkoutForm.payment_method === 'ตัดเงินผ่านบัตรเดบิต / เครดิต' }]">
                  <input type="radio" v-model="checkoutForm.payment_method" value="ตัดเงินผ่านบัตรเดบิต / เครดิต" />
                  <div class="pay-info">
                    <strong>{{ lang === 'en' ? '💳 Debit / Credit Card (VISA / Mastercard)' : '💳 ตัดเงินผ่านบัตรเดบิต / เครดิต (VISA / Mastercard)' }}</strong>
                    <span>{{ lang === 'en' ? 'Zero extra fees' : 'รองรับทุกธนาคาร ไม่มีค่าธรรมเนียมเพิ่มเติม' }}</span>
                  </div>
                </label>

                <label :class="['pay-card', { active: checkoutForm.payment_method === 'วงเงินในบัญชี (ATELIER Wallet)' }]">
                  <input type="radio" v-model="checkoutForm.payment_method" value="วงเงินในบัญชี (ATELIER Wallet)" />
                  <div class="pay-info">
                    <strong>{{ lang === 'en' ? '👛 Account Balance (ATELIER Wallet)' : '👛 วงเงินที่มีให้ในบัญชี (ATELIER Wallet)' }}</strong>
                    <span>
                      {{ lang === 'en' ? 'Available balance:' : 'วงเงินคงเหลือในบัญชีของคุณ:' }}
                      <strong class="wallet-amt">฿{{ auth.walletBalance.toLocaleString() }}</strong>
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <div class="cm-section summary-card">
              <div class="sec-title">{{ lang === 'en' ? 'Order Summary' : 'สรุปคำสั่งซื้อ' }}</div>
              <div class="sum-detail-row">
                <span>{{ lang === 'en' ? 'Subtotal' : 'ยอดรวมค่าสินค้า' }}</span>
                <strong>฿{{ auth.cartTotal.toLocaleString() }}</strong>
              </div>
              <div class="sum-detail-row sub-indent">
                <span>{{ lang === 'en' ? 'Original Price' : 'ราคาเดิมก่อนลด' }}</span>
                <span>฿{{ originalCartTotal.toLocaleString() }}</span>
              </div>
              <div v-if="discountAmount > 0" class="sum-detail-row sub-indent green-txt">
                <span>{{ lang === 'en' ? `Voucher (${appliedCouponCode})` : `ส่วนลดคูปอง (${appliedCouponCode})` }}</span>
                <span>-฿{{ discountAmount.toLocaleString() }}</span>
              </div>
              <div class="sum-detail-row">
                <span>{{ lang === 'en' ? 'Shipping Fee' : 'ยอดรวมค่าจัดส่ง' }}</span>
                <strong>฿{{ shippingFee.toLocaleString() }}</strong>
              </div>
              <div v-if="shippingDiscount > 0" class="sum-detail-row sub-indent green-txt">
                <span>{{ lang === 'en' ? 'Free Shipping Discount' : 'ส่วนลดค่าจัดส่ง (ช้อปครบ ฿3,000)' }}</span>
                <span>-฿{{ shippingDiscount.toLocaleString() }}</span>
              </div>
              <div class="sum-grand-row">
                <span>{{ lang === 'en' ? `Total (${auth.cartCount} items)` : `ทั้งหมด (${auth.cartCount} รายการ)` }}</span>
                <strong>฿{{ finalPayableTotal.toLocaleString() }}</strong>
              </div>
            </div>
          </div>

          <div class="cm-footer">
            <div class="cm-footer-total">
              <span>{{ lang === 'en' ? `Total (${auth.cartCount} items)` : `ยอดรวม (${auth.cartCount} รายการ)` }}</span>
              <strong>฿{{ finalPayableTotal.toLocaleString() }}</strong>
            </div>
            <button
              type="button"
              class="btn-place-order"
              :disabled="submittingOrder || auth.cart.length === 0"
              @click="submitCheckout"
            >
              {{ submittingOrder ? (lang === 'en' ? 'Processing...' : 'กำลังบันทึกคำสั่งซื้อ...') : (lang === 'en' ? 'Place Order' : 'สั่งซื้อสินค้า') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 3. หน้าต่างรีวิวสินค้าทันทีหลังสั่งซื้อเสร็จ -->
    <Transition name="modal-zoom">
      <div v-if="showPostOrderReview" class="modal-backdrop">
        <div class="review-popup">
          <div class="rp-header">
            <div>
              <span class="rp-badge">#ORD-{{ String(lastCreatedOrderId).padStart(4, '0') }}</span>
              <h3>{{ lang === 'en' ? 'Rate Your Purchase' : 'ให้คะแนนรีวิวการสั่งซื้อสินค้า' }}</h3>
            </div>
            <button type="button" class="btn-skip-review" @click="skipAndFinishReview">
              {{ lang === 'en' ? 'Skip →' : 'ข้าม / จบการรีวิว →' }}
            </button>
          </div>

          <form @submit.prevent="submitPostOrderReview" class="rp-body">
            <div class="rp-box">
              <label class="rp-label">{{ lang === 'en' ? '1. Product Quality & Ordering' : '1. ให้คะแนนความพึงพอใจสินค้าและขั้นตอนการสั่งซื้อ' }}</label>
              <div class="star-row">
                <button
                  v-for="s in 5"
                  :key="'post-p-' + s"
                  type="button"
                  :class="['star-pick', { active: s <= postReviewForm.product_rating }]"
                  @click="postReviewForm.product_rating = s"
                >★</button>
                <span class="star-desc">({{ postReviewForm.product_rating }}/5)</span>
              </div>
              <textarea
                v-model="postReviewForm.product_comment"
                rows="2"
                :placeholder="lang === 'en' ? 'Write your comment (optional)...' : 'แสดงความคิดเห็นเกี่ยวกับสินค้าหรือการสั่งซื้อ (ไม่บังคับ)...'"
                class="cm-textarea"
              ></textarea>
            </div>

            <div class="rp-box">
              <label class="rp-label">{{ lang === 'en' ? '2. Delivery & Tracking Experience' : '2. ให้คะแนนความคาดหวังด้านการจัดส่งและติดตามสถานะ' }}</label>
              <div class="star-row">
                <button
                  v-for="s in 5"
                  :key="'post-d-' + s"
                  type="button"
                  :class="['star-pick', { active: s <= postReviewForm.delivery_rating }]"
                  @click="postReviewForm.delivery_rating = s"
                >★</button>
                <span class="star-desc">({{ postReviewForm.delivery_rating }}/5)</span>
              </div>
              <textarea
                v-model="postReviewForm.delivery_comment"
                rows="2"
                :placeholder="lang === 'en' ? 'Additional feedback...' : 'ความคิดเห็นเพิ่มเติมเกี่ยวกับการให้บริการ...'"
                class="cm-textarea"
              ></textarea>
            </div>

            <label class="anon-checkbox">
              <input type="checkbox" v-model="postReviewForm.is_anonymous" />
              <span>
                <strong>{{ lang === 'en' ? 'Anonymous Review' : 'ไม่แสดงชื่อบัญชีของฉัน (ซ่อนบัญชีลูกค้า)' }}</strong>
              </span>
            </label>

            <div class="rp-actions">
              <button type="button" class="btn-skip-outline" @click="skipAndFinishReview">
                {{ lang === 'en' ? 'Skip' : 'ข้าม / จบการรีวิว' }}
              </button>
              <button type="submit" class="btn-submit-review" :disabled="submittingReview">
                {{ lang === 'en' ? 'Submit Review' : 'ส่งคะแนนรีวิว' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import { useAuthStore } from './stores/auth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5019/api'
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

// 🎬 Luxury Welcome Gate
const showIntro = ref(true)
const catImgSrc = ref(new URL('./welcome-cats.jpg', import.meta.url).href)

const sprites = ref({
  greyCat: '',
  siameseCat: '',
  flower: ''
})

// 🐾 Interactive Cat States (คลิกเปลี่ยนท่าทางได้ 4 ท่า)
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

const greyPhrasesTh = ['เมี๊ยว~ ♥', 'ยินดีต้อนรับสู่ ATELIER!', 'กระเป๋าหนังแท้สวยมากเลย', 'ลูบหัวอีกได้นะ เมี๊ยว~']
const greyPhrasesEn = ['Meow~ ♥', 'Welcome to ATELIER!', 'Love these leather bags!', 'Purrrr~ Tap again!']

const siamesePhrasesTh = ['แง้ว~ ✦', 'มีโค้ดส่วนลดด้วยนะ!', 'คอลเลกชันใหม่มาแล้ว!', 'เกาคางหน่อยสิ เมี๊ยว~']
const siamesePhrasesEn = ['Mrrp~ ✦', 'Check out new arrivals!', 'So comfy & chic!', 'Scratch my chin~']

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

// ✨ เจาะพื้นหลังสีขาว/เทาจางออกทั้งหมด และตัดเส้นขอบ 2px รอบรูปทิ้ง ไม่ให้เหลือกรอบสี่เหลี่ยมใส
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

const loadAllSprites = () => {
  try {
    const greyUrl = new URL('./cat-grey.jpg', import.meta.url).href
    removeWhiteBgFloodFill(greyUrl, (png) => { sprites.value.greyCat = png })
  } catch (e) {}

  try {
    const siameseUrl = new URL('./cat-siamese.jpg', import.meta.url).href
    removeWhiteBgFloodFill(siameseUrl, (png) => { sprites.value.siameseCat = png })
  } catch (e) {}

  try {
    const flowerUrl = new URL('./flower-pink.jpg', import.meta.url).href
    removeWhiteBgFloodFill(flowerUrl, (png) => { sprites.value.flower = png })
  } catch (e) {}
}

const onImgError = () => {
  if (catImgSrc.value.endsWith('.jpg')) {
    catImgSrc.value = new URL('./welcome-cats.png', import.meta.url).href
  }
}

const finishIntro = () => {
  showIntro.value = false
}

watch(() => auth.isAuthenticated, (isLoggedIn, wasLoggedIn) => {
  if (isLoggedIn && !wasLoggedIn) {
    showIntro.value = true
  }
})

const getParticleStyle = (n) => {
  const left = (n * 3.57) % 100
  const delay = (n * 0.32) % 5
  const duration = 5 + (n % 4) * 1.4
  const size = n % 2 === 0 ? 4 + (n % 3) * 2 : 7 + (n % 4) * 3
  return {
    left: `${left}%`,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
    width: `${size}px`,
    height: `${size}px`
  }
}

const handleKeyEnter = (e) => {
  if (showIntro.value && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault()
    finishIntro()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyEnter)
  loadAllSprites()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyEnter)
  clearTimeout(greyTimer)
  clearTimeout(siameseTimer)
})

const lang = ref(localStorage.getItem('atelier_lang') || 'th')
const setLang = (code) => {
  lang.value = code
  localStorage.setItem('atelier_lang', code)
  window.dispatchEvent(new Event('atelier-lang-change'))
}

const showCart = ref(false)
const showCheckoutModal = ref(false)
const submittingOrder = ref(false)

const couponInput = ref('')
const appliedCouponCode = ref('')
const discountAmount = ref(0)
const couponMessage = ref('')
const couponValid = ref(false)

const checkoutForm = ref({
  recipient_name: '',
  recipient_phone: '098-765-4321',
  shipping_address: '275 หมู่ 13 ตำบลสว่างแดนดิน อำเภอสว่างแดนดิน จังหวัดสกลนคร 47110',
  payment_method: 'เก็บเงินปลายทาง (COD)'
})

const showPostOrderReview = ref(false)
const lastCreatedOrderId = ref(null)
const submittingReview = ref(false)
const postReviewForm = ref({
  product_rating: 5,
  product_comment: '',
  delivery_rating: 5,
  delivery_comment: '',
  is_anonymous: false
})

const isAdminPage = computed(() => route.path.startsWith('/manage'))

watch(isAdminPage, (val) => {
  if (val && lang.value !== 'th') setLang('th')
}, { immediate: true })

const originalCartTotal = computed(() =>
  auth.cart.reduce((sum, item) => sum + Math.round(Number(item.price) * 1.15) * item.qty, 0)
)
const baseShipping = 60
const shippingDiscount = computed(() => (auth.cartTotal >= 3000 ? baseShipping : 0))
const shippingFee = computed(() => Math.max(0, baseShipping - shippingDiscount.value))

const finalPayableTotal = computed(() =>
  Math.max(0, auth.cartTotal - discountAmount.value + shippingFee.value)
)

const changeQty = (id, delta) => {
  if (delta > 0) auth.increaseQty(id)
  else auth.decreaseQty(id)

  if (auth.cart.length === 0) {
    clearCoupon()
    showCheckoutModal.value = false
  } else if (appliedCouponCode.value) {
    applyCoupon()
  }
}

const removeItem = (id) => {
  auth.removeFromCart(id)
  if (appliedCouponCode.value && auth.cartTotal > 0) applyCoupon()
  else if (auth.cartTotal === 0) clearCoupon()
}

const openCheckoutModal = () => {
  checkoutForm.value.recipient_name = auth.user?.full_name || 'ลูกค้าทั่วไป (Guest)'
  showCart.value = false
  showCheckoutModal.value = true
}

const applyCoupon = async () => {
  if (!couponInput.value.trim()) return
  try {
    const res = await axios.post(`${API_URL}/coupons/validate`, {
      code: couponInput.value,
      subtotal: auth.cartTotal
    })
    appliedCouponCode.value = res.data.coupon.code
    discountAmount.value = res.data.discountAmount
    couponMessage.value = res.data.message
    couponValid.value = true
  } catch (err) {
    appliedCouponCode.value = ''
    discountAmount.value = 0
    couponMessage.value = err.response?.data?.message || 'ไม่สามารถใช้คูปองนี้ได้'
    couponValid.value = false
  }
}

const clearCoupon = () => {
  couponInput.value = ''
  appliedCouponCode.value = ''
  discountAmount.value = 0
  couponMessage.value = ''
  couponValid.value = false
}

watch(() => auth.cartTotal, (newTotal) => {
  if (appliedCouponCode.value && newTotal > 0) applyCoupon()
})

const handleLogout = () => { auth.logout(); router.push('/login') }

const submitCheckout = async () => {
  if (!checkoutForm.value.recipient_name.trim() || !checkoutForm.value.shipping_address.trim()) {
    alert('กรุณากรอกชื่อผู้รับและที่อยู่จัดส่งให้ครบถ้วน')
    return
  }

  if (checkoutForm.value.payment_method === 'วงเงินในบัญชี (ATELIER Wallet)') {
    if (auth.walletBalance < finalPayableTotal.value) {
      alert(`วงเงินในบัญชีไม่เพียงพอ (คงเหลือ ฿${auth.walletBalance.toLocaleString()})`)
      return
    }
  }

  submittingOrder.value = true
  try {
    const res = await axios.post(`${API_URL}/orders`, {
      items: auth.cart,
      total_amount: finalPayableTotal.value,
      user: auth.user,
      coupon_code: appliedCouponCode.value || null,
      recipient_name: checkoutForm.value.recipient_name,
      recipient_phone: checkoutForm.value.recipient_phone,
      shipping_address: checkoutForm.value.shipping_address,
      payment_method: checkoutForm.value.payment_method
    })

    if (checkoutForm.value.payment_method === 'วงเงินในบัญชี (ATELIER Wallet)') {
      auth.deductWallet(finalPayableTotal.value)
    }

    lastCreatedOrderId.value = res.data.orderId
    auth.clearCart()
    clearCoupon()
    showCheckoutModal.value = false

    postReviewForm.value = {
      product_rating: 5,
      product_comment: '',
      delivery_rating: 5,
      delivery_comment: '',
      is_anonymous: false
    }
    showPostOrderReview.value = true
  } catch (err) {
    alert(err.response?.data?.message || 'เกิดข้อผิดพลาดในการสั่งซื้อ')
  } finally {
    submittingOrder.value = false
  }
}

const skipAndFinishReview = () => {
  showPostOrderReview.value = false
  router.push('/track')
}

const submitPostOrderReview = async () => {
  submittingReview.value = true
  try {
    await axios.post(`${API_URL}/orders/${lastCreatedOrderId.value}/review`, postReviewForm.value)
    showPostOrderReview.value = false
    router.push('/track')
  } catch (err) {
    alert(err.response?.data?.message || 'ไม่สามารถบันทึกรีวิวได้')
  } finally {
    submittingReview.value = false
  }
}
</script>

<style>
html, body, *, input, button, select, textarea {
  font-family: 'Noto Sans Thai', sans-serif !important;
}
:root {
  --bg-page: #E8E1D5;
  --bg-surface: #F7F4ED;
  --bg-subtle: #DFD6C7;
  --text-primary: #231F1D;
  --text-secondary: #4E4640;
  --text-muted: #756B62;
  --accent-gold: #8F5E1E;
  --accent-gold-soft: #EFE3CE;
  --border-light: #D5CBB9;
  --border-strong: #BFAEA0;
  --shadow-soft: 0 4px 16px rgba(35, 31, 29, 0.06);
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: var(--bg-page);
  color: var(--text-primary);
  line-height: 1.6;
  font-size: 15px;
}

/* =========================================================
   🎬 LUXURY HAUTE COUTURE WELCOME GATE + INTERACTIVE CATS
   ========================================================= */
.luxury-intro-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.curtain-panel {
  position: absolute;
  left: 0;
  width: 100%;
  height: 50.5%;
  background: radial-gradient(circle at center, #2D251F 0%, #13100E 100%);
  transition: transform 0.95s cubic-bezier(0.77, 0, 0.175, 1);
  z-index: 1;
}
.curtain-top {
  top: 0;
  border-bottom: 1px solid rgba(212, 175, 106, 0.35);
}
.curtain-bottom {
  bottom: 0;
  border-top: 1px solid rgba(212, 175, 106, 0.35);
}

.curtain-fade-leave-active {
  transition: opacity 1s ease;
}
.curtain-fade-leave-to .curtain-top {
  transform: translateY(-102%);
}
.curtain-fade-leave-to .curtain-bottom {
  transform: translateY(102%);
}
.curtain-fade-leave-to .intro-center-stage,
.curtain-fade-leave-to .corner-cats-stage,
.curtain-fade-leave-to .decor-flowers-layer {
  opacity: 0;
  transform: scale(0.95);
}

.luxury-backdrop-glow {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background:
    radial-gradient(circle at 50% 36%, rgba(212, 175, 106, 0.22) 0%, rgba(184, 139, 68, 0.08) 38%, transparent 68%),
    radial-gradient(circle at 12% 88%, rgba(212, 175, 106, 0.18) 0%, transparent 42%),
    radial-gradient(circle at 88% 88%, rgba(212, 175, 106, 0.18) 0%, transparent 42%);
}

.bokeh-orbs {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
}
.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(45px);
  opacity: 0.4;
  animation: orbDrift 9s ease-in-out infinite alternate;
}
.orb-1 {
  width: 320px;
  height: 320px;
  background: radial-gradient(circle, rgba(226, 192, 125, 0.45), transparent 70%);
  top: 12%;
  left: 22%;
}
.orb-2 {
  width: 280px;
  height: 280px;
  background: radial-gradient(circle, rgba(249, 197, 218, 0.35), transparent 70%);
  top: 18%;
  right: 20%;
  animation-delay: -3s;
}
.orb-3 {
  width: 360px;
  height: 360px;
  background: radial-gradient(circle, rgba(212, 175, 106, 0.3), transparent 70%);
  bottom: 10%;
  left: 38%;
  animation-delay: -6s;
}
@keyframes orbDrift {
  0% { transform: translate(0, 0) scale(0.95); }
  100% { transform: translate(24px, -18px) scale(1.08); }
}

.floating-particles {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
}
.petal-sparkle {
  position: absolute;
  bottom: -20px;
  animation: floatPetalUp linear infinite;
}
.petal-sparkle.rose-petal {
  border-radius: 50% 0 50% 50%;
  background: radial-gradient(circle, #FCE1EC 0%, #E5A9C0 100%);
  opacity: 0.45;
}
.petal-sparkle.gold-dust {
  border-radius: 50%;
  background: radial-gradient(circle, #FFF5CC 0%, #D4AF6A 100%);
  box-shadow: 0 0 10px rgba(212, 175, 106, 0.85);
  opacity: 0.75;
}
@keyframes floatPetalUp {
  0% { transform: translateY(0) rotate(0deg) scale(0.6); opacity: 0; }
  20% { opacity: 0.8; }
  80% { opacity: 0.6; }
  100% { transform: translateY(-105vh) rotate(360deg) scale(1.1); opacity: 0; }
}

/* 🌸 ดอกไม้ไดคัทโปร่งใส 100% ขยายใหญ่ขึ้นกำลังดี (ไม่ใหญ่เกินแมว 225px) */
.decor-flowers-layer {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  transition: opacity 0.45s ease;
}
.pure-flower-cutout {
  position: absolute;
  object-fit: contain;
  filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.65));
  user-select: none;
}
.f-left-top {
  left: 4.5%;
  top: 14%;
  width: 150px;
  animation: flowerFloatA 5.2s ease-in-out infinite alternate;
}
.f-left-mid {
  left: 16%;
  top: 44%;
  width: 125px;
  opacity: 0.94;
  animation: flowerFloatB 4.6s ease-in-out infinite alternate;
}
.f-right-top {
  right: 4.5%;
  top: 14%;
  width: 150px;
  animation: flowerFloatB 5.5s ease-in-out infinite alternate;
}
.f-right-mid {
  right: 16%;
  top: 44%;
  width: 125px;
  opacity: 0.94;
  animation: flowerFloatA 4.8s ease-in-out infinite alternate;
}

@keyframes flowerFloatA {
  0% { transform: rotate(-6deg) translateY(0px) scale(0.98); }
  100% { transform: rotate(6deg) translateY(-10px) scale(1.03); }
}
@keyframes flowerFloatB {
  0% { transform: rotate(5deg) translateY(0px) scale(0.98); }
  100% { transform: rotate(-6deg) translateY(-9px) scale(1.03); }
}

/* 🐱 น้องแมว 2 ตัวแยกเดี่ยวเต็มตัว คลิกเปลี่ยนท่าทางได้ */
.corner-cats-stage {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  transition: opacity 0.45s ease;
}

.solo-cat-wrap {
  position: absolute;
  bottom: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: auto;
  cursor: pointer;
  user-select: none;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.solo-cat-wrap:hover {
  transform: translateY(-4px) scale(1.03);
}
.solo-cat-wrap:active {
  transform: scale(0.96);
}

.solo-cat-left {
  left: 2.5%;
  animation: catEntranceLeft 1.05s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
}
.solo-cat-right {
  right: 2.5%;
  animation: catEntranceRight 1.05s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both;
}

.solo-cat-aura {
  position: absolute;
  inset: 10px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(226, 192, 125, 0.38) 0%, transparent 72%);
  filter: blur(24px);
  z-index: 0;
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.solo-cat-wrap:hover .solo-cat-aura {
  background: radial-gradient(circle, rgba(255, 215, 130, 0.65) 0%, transparent 74%);
  transform: scale(1.12);
}

.pure-cat-cutout {
  position: relative;
  z-index: 2;
  object-fit: contain;
  filter: drop-shadow(0 14px 28px rgba(0, 0, 0, 0.75));
  user-select: none;
}

/* ท่าทางเริ่มต้นของแมวเทา & แมววิเชียรมาศ */
.grey-cat-anim {
  width: 225px;
  transform-origin: bottom center;
}
.pose-grey-0 {
  animation: greyCatDance 3.3s ease-in-out infinite;
}
.pose-grey-1 {
  animation: catHappyJump 0.55s cubic-bezier(0.175, 0.885, 0.32, 1.275) infinite alternate;
}
.pose-grey-2 {
  animation: catHeadTilt 0.75s ease-in-out infinite alternate;
}
.pose-grey-3 {
  animation: catSpinWiggle 0.9s ease-in-out infinite;
}

.siamese-cat-anim {
  width: 225px;
  transform-origin: bottom center;
}
.pose-siamese-0 {
  animation: siameseCatPeek 3s ease-in-out infinite;
}
.pose-siamese-1 {
  animation: catHappyJump 0.52s cubic-bezier(0.175, 0.885, 0.32, 1.275) infinite alternate;
}
.pose-siamese-2 {
  animation: catStretchPurr 0.85s ease-in-out infinite alternate;
}
.pose-siamese-3 {
  animation: catSpinWiggle 0.85s ease-in-out infinite;
}

/* Keyframes ท่าทางต่างๆ เมื่อคลิกเล่น */
@keyframes catHappyJump {
  0% { transform: translateY(0) scale(1.04, 0.94); }
  100% { transform: translateY(-22px) scale(0.96, 1.06); }
}

@keyframes catHeadTilt {
  0% { transform: rotate(-9deg) translateY(-4px) scale(1.03); }
  100% { transform: rotate(9deg) translateY(-8px) scale(1.03); }
}

@keyframes catStretchPurr {
  0% { transform: scale(0.95, 1.07) translateY(-6px); }
  100% { transform: scale(1.08, 0.93) translateY(0px); }
}

@keyframes catSpinWiggle {
  0%, 100% { transform: rotate(0deg) scale(1.02); }
  25% { transform: rotate(-11deg) translateY(-10px) scale(1.05); }
  50% { transform: rotate(0deg) translateY(-16px) scale(1.07); }
  75% { transform: rotate(11deg) translateY(-10px) scale(1.05); }
}

/* กล่องคำพูดน่ารักๆ เวลาคลิกน้องแมว */
.cat-speech-bubble {
  position: absolute;
  top: -34px;
  z-index: 10;
  background: linear-gradient(135deg, #FFFDF8 0%, #F7E9CE 100%);
  color: #26221F;
  border: 1.5px solid #D4AF6A;
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45);
}
.cat-speech-bubble::after {
  content: '';
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%) rotate(45deg);
  width: 10px;
  height: 10px;
  background: #F7E9CE;
  border-right: 1.5px solid #D4AF6A;
  border-bottom: 1.5px solid #D4AF6A;
}

.bubble-pop-enter-active {
  animation: bubbleIn 0.32s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.bubble-pop-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.bubble-pop-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.9);
}
@keyframes bubbleIn {
  0% { opacity: 0; transform: translateY(10px) scale(0.7); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

/* หัวใจ & ดาวพุ่งกระจายเวลาคลิก */
.cat-heart-burst {
  position: absolute;
  top: 12%;
  inset-inline: 0;
  display: flex;
  justify-content: space-around;
  pointer-events: none;
  z-index: 9;
}
.cat-heart-burst span {
  color: #FFAED0;
  font-size: 1.35rem;
  text-shadow: 0 0 10px #D4AF6A;
  animation: heartFloatBurst 1.1s ease-out forwards;
}
.cat-heart-burst span:nth-child(2) {
  color: #FFF3B8;
  animation-delay: 0.08s;
}
.cat-heart-burst span:nth-child(3) {
  animation-delay: 0.16s;
}
@keyframes heartFloatBurst {
  0% { opacity: 1; transform: translateY(0) scale(0.6); }
  100% { opacity: 0; transform: translateY(-55px) scale(1.35); }
}

/* ป้ายเล็กๆ บอกว่าคลิกเปลี่ยนท่าได้ */
.cat-click-hint {
  position: relative;
  z-index: 6;
  margin-top: -8px;
  margin-bottom: 6px;
  background: rgba(38, 34, 31, 0.82);
  color: #E8C782;
  border: 1px solid rgba(212, 175, 106, 0.55);
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.14rem 0.65rem;
  border-radius: 999px;
  opacity: 0.75;
  transition: opacity 0.2s ease, background 0.2s ease;
}
.solo-cat-wrap:hover .cat-click-hint {
  opacity: 1;
  background: #26221F;
}

/* ดอกไม้ไดคัทวางแซมข้างตัวน้องแมว (ใหญ่ขึ้นแต่ไม่เกินตัวแมว 225px) */
.cat-side-flower {
  position: absolute;
  z-index: 3;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.65));
}
.flower-beside-grey {
  width: 135px;
  bottom: 18px;
  left: -14px;
  animation: flowerFloatA 3.8s ease-in-out infinite alternate;
}
.flower-beside-siamese {
  width: 135px;
  bottom: 18px;
  right: -14px;
  animation: flowerFloatB 4s ease-in-out infinite alternate;
}

@keyframes greyCatDance {
  0%, 100% { transform: rotate(0deg) translateY(0px) scale(1); }
  25% { transform: rotate(-3.5deg) translateY(-7px) scale(1.02, 0.99); }
  50% { transform: rotate(0deg) translateY(-2px) scale(0.99, 1.02); }
  75% { transform: rotate(3.2deg) translateY(-7px) scale(1.02, 0.99); }
}

@keyframes siameseCatPeek {
  0%, 100% { transform: rotate(0deg) translateY(0px) scale(1); }
  30% { transform: rotate(3.5deg) translateY(-8px) scale(1.02); }
  65% { transform: rotate(-2.8deg) translateY(-4px) scale(1.01); }
}

@keyframes catEntranceLeft {
  0% { opacity: 0; transform: translate(-60px, 60px) scale(0.85); }
  100% { opacity: 1; transform: translate(0, 0) scale(1); }
}
@keyframes catEntranceRight {
  0% { opacity: 0; transform: translate(60px, 60px) scale(0.85); }
  100% { opacity: 1; transform: translate(0, 0) scale(1); }
}

@media (max-width: 920px) {
  .corner-cats-stage,
  .decor-flowers-layer {
    display: none;
  }
}

.intro-center-stage {
  position: relative;
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 1rem;
  transition: opacity 0.45s ease, transform 0.45s ease;
}

/* 🐱 Large Center Frame */
.cat-live-frame {
  position: relative;
  margin-bottom: 0.85rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: frameEntrance 0.95s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.luxury-conic-halo {
  position: absolute;
  top: 50%;
  left: 50%;
  width: clamp(440px, 58vw, 660px);
  height: clamp(350px, 46vw, 520px);
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: repeating-conic-gradient(
    from 0deg,
    rgba(212, 175, 106, 0.16) 0deg 10deg,
    transparent 10deg 25deg
  );
  -webkit-mask-image: radial-gradient(circle, #000 30%, transparent 72%);
  mask-image: radial-gradient(circle, #000 30%, transparent 72%);
  pointer-events: none;
  z-index: 1;
  animation: spinSlowCW 36s linear infinite;
}

.luxury-orbit-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  pointer-events: none;
  z-index: 1;
}
.ring-outer {
  width: clamp(430px, 56vw, 630px);
  height: clamp(340px, 45vw, 495px);
  border: 1.5px solid rgba(226, 192, 125, 0.38);
  box-shadow:
    0 0 35px rgba(212, 175, 106, 0.22),
    inset 0 0 25px rgba(212, 175, 106, 0.14);
  animation: spinSlowCCW 28s linear infinite;
}
.ring-outer::before {
  content: '';
  position: absolute;
  inset: 10px;
  border-radius: 50%;
  border: 1px solid rgba(247, 231, 196, 0.2);
}

@keyframes spinSlowCW {
  0% { transform: translate(-50%, -50%) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
}
@keyframes spinSlowCCW {
  0% { transform: translate(-50%, -50%) rotate(360deg); }
  100% { transform: translate(-50%, -50%) rotate(0deg); }
}

.cat-glow-aura {
  position: absolute;
  inset: -25px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(226, 192, 125, 0.48) 0%, rgba(212, 175, 106, 0.18) 52%, transparent 75%);
  filter: blur(24px);
  animation: auraPulse 3.2s ease-in-out infinite alternate;
  z-index: 1;
}

.cat-motion-box {
  position: relative;
  z-index: 5;
  width: clamp(360px, 46vw, 520px);
  aspect-ratio: 4 / 3;
  border-radius: 26px;
  overflow: hidden;
  -webkit-mask-image:
    linear-gradient(to right, transparent 0%, #000 5.5%, #000 94.5%, transparent 100%),
    linear-gradient(to bottom, transparent 0%, #000 6%, #000 94%, transparent 100%);
  -webkit-mask-composite: source-in;
  mask-image:
    linear-gradient(to right, transparent 0%, #000 5.5%, #000 94.5%, transparent 100%),
    linear-gradient(to bottom, transparent 0%, #000 6%, #000 94%, transparent 100%);
  mask-composite: intersect;
  animation: cuteCatBreatheAndSway 3.5s ease-in-out infinite;
  transform-origin: bottom center;
}

.cat-animated-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  animation: catSoftZoom 4.4s ease-in-out infinite alternate;
}

.luxury-shimmer-sweep {
  position: absolute;
  top: 0;
  left: -120%;
  width: 75%;
  height: 100%;
  background: linear-gradient(
    115deg,
    transparent 20%,
    rgba(255, 246, 214, 0.25) 50%,
    transparent 80%
  );
  transform: skewX(-22deg);
  pointer-events: none;
  animation: shimmerSweep 4.8s ease-in-out infinite;
}
@keyframes shimmerSweep {
  0%, 35% { left: -120%; }
  75%, 100% { left: 150%; }
}

.cute-sparkle {
  position: absolute;
  color: #FFF7D6;
  text-shadow: 0 0 10px #D4AF6A, 0 0 18px #FF9EC4;
  pointer-events: none;
  animation: twinkleStar 2.2s ease-in-out infinite;
}
.cute-sparkle.s1 { top: 14%; left: 15%; font-size: 1.25rem; animation-delay: 0s; }
.cute-sparkle.s2 { top: 18%; right: 16%; font-size: 1rem; animation-delay: 0.6s; }
.cute-sparkle.s3 { bottom: 22%; left: 48%; font-size: 1.15rem; animation-delay: 1.2s; }
.cute-sparkle.s4 { top: 42%; right: 12%; font-size: 0.95rem; animation-delay: 1.8s; }

.cat-heart-badge {
  position: relative;
  z-index: 6;
  display: inline-block;
  margin-top: -10px;
  background: linear-gradient(135deg, #2B241F 0%, #191512 100%);
  color: #E8C782;
  border: 1px solid rgba(212, 175, 106, 0.8);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  padding: 0.22rem 1.1rem;
  border-radius: 999px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6), 0 0 16px rgba(212, 175, 106, 0.35);
}

@keyframes cuteCatBreatheAndSway {
  0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
  25% { transform: translateY(-6px) rotate(-1.3deg) scale(1.015, 0.99); }
  50% { transform: translateY(-2px) rotate(0deg) scale(0.995, 1.02); }
  75% { transform: translateY(-6px) rotate(1.3deg) scale(1.015, 0.99); }
}

@keyframes catSoftZoom {
  0% { transform: scale(1.03) translate(0, 0); }
  100% { transform: scale(1.09) translate(0, -4px); }
}

@keyframes auraPulse {
  0% { opacity: 0.65; transform: scale(0.96); }
  100% { opacity: 1; transform: scale(1.05); }
}

@keyframes twinkleStar {
  0%, 100% { opacity: 0.15; transform: scale(0.7) rotate(0deg); }
  50% { opacity: 1; transform: scale(1.3) rotate(25deg); }
}

@keyframes frameEntrance {
  0% { opacity: 0; transform: translateY(24px) scale(0.88); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

.intro-brand-wrap {
  overflow: hidden;
}
.intro-brand-title {
  font-size: clamp(1.9rem, 4.2vw, 2.9rem);
  font-weight: 700;
  letter-spacing: 0.26em;
  color: #FAF7F2;
  text-shadow: 0 4px 22px rgba(212, 175, 106, 0.28);
  animation: titleReveal 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.15s both;
}

.intro-gold-divider {
  height: 1.5px;
  width: 200px;
  background: linear-gradient(90deg, transparent, #D4AF6A, transparent);
  margin: 0.55rem 0;
  animation: lineExpand 0.8s ease 0.3s both;
}

.intro-tagline {
  font-size: 0.8rem;
  letter-spacing: 0.32em;
  color: #D4AF6A;
  font-weight: 600;
  animation: fadeUpSoft 0.7s ease 0.4s both;
}

.intro-welcome-sub {
  margin-top: 0.35rem;
  font-size: 0.9rem;
  color: #D6CEC2;
  animation: fadeUpSoft 0.7s ease 0.5s both;
}

.btn-enter-boutique {
  position: relative;
  overflow: hidden;
  margin-top: 1.2rem;
  background: linear-gradient(135deg, #E2C07D 0%, #B88B44 50%, #D4AF6A 100%);
  color: #1C1815;
  border: 1px solid #F7E7C4;
  padding: 0.8rem 2.4rem;
  border-radius: 999px;
  font-size: 1.02rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  box-shadow: 0 10px 32px rgba(212, 175, 106, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.6);
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease, filter 0.25s ease;
  animation: fadeUpSoft 0.8s ease 0.65s both;
}
.btn-enter-boutique::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 60%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.55), transparent);
  transform: skewX(-25deg);
  animation: btnShimmer 3.5s infinite;
}
@keyframes btnShimmer {
  0%, 45% { left: -100%; }
  85%, 100% { left: 160%; }
}
.btn-enter-boutique:hover {
  transform: translateY(-3px) scale(1.04);
  box-shadow: 0 14px 40px rgba(212, 175, 106, 0.6);
  filter: brightness(1.06);
}
.btn-enter-boutique:active {
  transform: scale(0.98);
}
.enter-arrow {
  font-size: 1.2rem;
  transition: transform 0.25s ease;
}
.btn-enter-boutique:hover .enter-arrow {
  transform: translateX(5px);
}

.intro-lang-bar {
  margin-top: 0.95rem;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  color: rgba(247, 244, 237, 0.35);
  font-size: 0.85rem;
  animation: fadeUpSoft 0.8s ease 0.78s both;
}
.intro-lang-btn {
  background: none;
  border: none;
  color: #A69B8E;
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0.2rem 0.5rem;
  transition: color 0.2s ease;
}
.intro-lang-btn:hover,
.intro-lang-btn.active {
  color: #D4AF6A;
  text-decoration: underline;
  text-underline-offset: 4px;
}

@keyframes titleReveal {
  0% { opacity: 0; transform: translateY(100%); letter-spacing: 0.38em; }
  100% { opacity: 1; transform: translateY(0); letter-spacing: 0.26em; }
}
@keyframes lineExpand {
  0% { transform: scaleX(0); opacity: 0; }
  100% { transform: scaleX(1); opacity: 1; }
}
@keyframes fadeUpSoft {
  0% { opacity: 0; transform: translateY(14px); }
  100% { opacity: 1; transform: translateY(0); }
}

/* Page Route Transition */
.page-slide-enter-active,
.page-slide-leave-active {
  transition: opacity 0.32s ease, transform 0.32s cubic-bezier(0.16, 1, 0.3, 1);
}
.page-slide-enter-from {
  opacity: 0;
  transform: translateY(14px);
}
.page-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Cart Badge Bounce when adding item */
.badge-pop {
  animation: badgePopAnim 0.38s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
@keyframes badgePopAnim {
  0% { transform: scale(0.6); }
  60% { transform: scale(1.28); }
  100% { transform: scale(1); }
}

/* Drawer & Modal Transitions */
.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition: opacity 0.3s ease;
}
.drawer-slide-enter-active .drawer-panel,
.drawer-slide-leave-active .drawer-panel {
  transition: transform 0.36s cubic-bezier(0.16, 1, 0.3, 1);
}
.drawer-slide-enter-from,
.drawer-slide-leave-to {
  opacity: 0;
}
.drawer-slide-enter-from .drawer-panel,
.drawer-slide-leave-to .drawer-panel {
  transform: translateX(100%);
}

.modal-zoom-enter-active,
.modal-zoom-leave-active {
  transition: opacity 0.28s ease;
}
.modal-zoom-enter-active .checkout-modal,
.modal-zoom-enter-active .review-popup,
.modal-zoom-leave-active .checkout-modal,
.modal-zoom-leave-active .review-popup {
  transition: transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease;
}
.modal-zoom-enter-from,
.modal-zoom-leave-to {
  opacity: 0;
}
.modal-zoom-enter-from .checkout-modal,
.modal-zoom-enter-from .review-popup,
.modal-zoom-leave-to .checkout-modal,
.modal-zoom-leave-to .review-popup {
  transform: scale(0.94) translateY(16px);
  opacity: 0;
}

/* Navbar & Base Layout */
.navbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: #26221F;
  border-bottom: 2px solid #3D3631;
  color: #F7F4ED;
}
.nav-container {
  width: 100%;
  padding: 0.85rem 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
.brand { text-decoration: none; display: flex; flex-direction: column; transition: opacity 0.2s ease; }
.brand:hover { opacity: 0.88; }
.brand-title { font-size: 1.6rem; font-weight: 700; letter-spacing: 0.1em; color: #F7F4ED; line-height: 1.1; }
.brand-sub { font-size: 0.7rem; letter-spacing: 0.16em; color: #D4AF6A; font-weight: 600; }
.nav-links { display: flex; gap: 1.5rem; flex-wrap: wrap; }
.nav-item { text-decoration: none; color: #D6CEC2; font-size: 0.98rem; font-weight: 500; padding: 0.25rem 0; border-bottom: 2px solid transparent; transition: color 0.2s ease, border-color 0.2s ease; }
.nav-item:hover, .nav-item.router-link-active { color: #F7F4ED; border-bottom-color: #D4AF6A; }
.nav-actions { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
.lang-switch { display: inline-flex; align-items: center; background: #38322E; border: 1px solid #544B44; border-radius: 999px; padding: 0.2rem 0.55rem; gap: 0.25rem; }
.lang-btn { background: none; border: none; color: #B8AEA0; font-size: 0.8rem; font-weight: 700; cursor: pointer; padding: 0.12rem 0.45rem; border-radius: 999px; transition: all 0.2s ease; }
.lang-btn.active { background: #D4AF6A; color: #231F1D; }
.lang-div { color: #6B6057; font-size: 0.78rem; }
.cart-pill { background: #38322E; color: #F7F4ED; border: 1px solid #544B44; padding: 0.4rem 0.95rem; border-radius: 999px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-size: 0.92rem; transition: border-color 0.2s ease, transform 0.15s ease; }
.cart-pill:hover { border-color: #D4AF6A; transform: translateY(-1px); }
.cart-badge { background: #D4AF6A; color: #231F1D; font-weight: 700; font-size: 0.8rem; padding: 0.05rem 0.5rem; border-radius: 999px; display: inline-block; }
.user-chip { display: flex; align-items: center; gap: 0.45rem; background: #38322E; color: #F7F4ED; padding: 0.35rem 0.8rem; border-radius: 999px; font-size: 0.88rem; }
.role-tag { background: #D4AF6A; color: #231F1D; font-size: 0.75rem; font-weight: 700; padding: 0.05rem 0.45rem; border-radius: 4px; }
.btn-primary, .btn-primary-sm { background: #8F5E1E; color: #FAF7F2; border: 1px solid #754B15; border-radius: 8px; cursor: pointer; text-decoration: none; font-weight: 600; transition: background 0.2s ease, transform 0.15s ease; }
.btn-primary:hover, .btn-primary-sm:hover { background: #A36D25; transform: translateY(-1px); }
.btn-primary { padding: 0.75rem 1.4rem; font-size: 1rem; } .btn-primary-sm { padding: 0.4rem 1rem; font-size: 0.92rem; }
.btn-outline-sm { background: transparent; color: #F7F4ED; border: 1px solid #6B6057; border-radius: 8px; padding: 0.35rem 0.85rem; cursor: pointer; font-size: 0.88rem; transition: border-color 0.2s ease; }
.btn-outline-sm:hover { border-color: #D4AF6A; }

.main-content { width: 100%; max-width: 1440px; margin: 0 auto; padding: 2rem 2rem 4rem; }
.main-content.full-bleed { max-width: 100%; padding: 0; margin: 0; }

/* Drawer */
.drawer-backdrop { position: fixed; inset: 0; background: rgba(35, 31, 29, 0.55); z-index: 50; display: flex; justify-content: flex-end; }
.drawer-panel { width: 100%; max-width: 440px; background: var(--bg-surface); height: 100%; display: flex; flex-direction: column; padding: 1.5rem; box-shadow: -10px 0 30px rgba(0,0,0,0.2); }
.drawer-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 1rem; border-bottom: 1px solid var(--border-light); }
.close-btn { background: none; border: none; font-size: 1.6rem; cursor: pointer; }
.drawer-empty { flex: 1; display: flex; align-items: center; justify-content: center; color: var(--text-muted); }
.drawer-body { flex: 1; overflow-y: auto; padding: 1rem 0; display: flex; flex-direction: column; gap: 1rem; }
.cart-item { display: flex; gap: 0.85rem; align-items: center; padding-bottom: 1rem; border-bottom: 1px solid var(--border-light); }
.cart-thumb { width: 68px; height: 68px; object-fit: cover; border-radius: 8px; }
.cart-info { flex: 1; }
.cart-cat { font-size: 0.78rem; color: var(--accent-gold); font-weight: 700; }
.cart-price { font-weight: 700; color: #231F1D; margin-bottom: 0.35rem; }

.qty-stepper { display: inline-flex; align-items: center; background: #EFE9DD; border: 1px solid #BFAEA0; border-radius: 6px; overflow: hidden; }
.qty-btn { background: #DFD6C7; border: none; width: 28px; height: 26px; font-weight: 700; font-size: 1rem; cursor: pointer; color: #231F1D; }
.qty-val { padding: 0 0.7rem; font-weight: 700; font-size: 0.9rem; }

.remove-link { background: none; border: none; color: #9E2A2B; cursor: pointer; font-weight: 700; font-size: 0.88rem; }
.drawer-footer { padding-top: 1rem; border-top: 1px solid var(--border-light); display: flex; flex-direction: column; gap: 0.85rem; }
.total-row { display: flex; justify-content: space-between; font-size: 1.1rem; }
.full-width { width: 100%; }

/* Checkout Modal */
.modal-backdrop { position: fixed; inset: 0; background: rgba(35, 31, 29, 0.62); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.checkout-modal { background: #E8E1D5; border: 2px solid #BFAEA0; width: 100%; max-width: 700px; max-height: 92vh; border-radius: 16px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 18px 40px rgba(0,0,0,0.25); }
.cm-header { background: #26221F; color: #F7F4ED; padding: 0.95rem 1.35rem; display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; }
.cm-back-btn { background: #38322E; color: #F7F4ED; border: 1px solid #544B44; padding: 0.25rem 0.75rem; border-radius: 6px; cursor: pointer; }
.cm-lock-note { font-size: 0.76rem; color: #D4AF6A; }
.cm-scroll-body { padding: 1.15rem; overflow-y: auto; display: flex; flex-direction: column; gap: 0.95rem; }
.cm-section { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 12px; padding: 1rem 1.15rem; display: flex; flex-direction: column; gap: 0.65rem; }
.address-card { border-top: 4px solid #8F5E1E; }
.sec-title { font-size: 0.98rem; font-weight: 700; color: #231F1D; }
.addr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem; }
@media (max-width: 560px) { .addr-grid { grid-template-columns: 1fr; } }
.cm-input, .cm-textarea { background: #EFE9DD; border: 1px solid #BFAEA0; border-radius: 8px; padding: 0.5rem 0.75rem; font-size: 0.9rem; color: #231F1D; width: 100%; }

.cm-product-row { display: flex; align-items: center; gap: 0.85rem; padding: 0.65rem; background: #EFE9DD; border-radius: 10px; }
.cm-prod-img { width: 62px; height: 62px; object-fit: cover; border-radius: 8px; }
.cm-prod-info { flex: 1; }
.cm-prod-name { font-weight: 700; font-size: 0.95rem; color: #231F1D; }
.cm-prod-meta { font-size: 0.78rem; color: #5C534B; }
.cm-prod-price { display: flex; align-items: center; gap: 0.5rem; margin-top: 0.15rem; }
.sale-p { font-weight: 700; color: #9E2A2B; font-size: 0.98rem; }
.orig-p { font-size: 0.8rem; color: #756B62; text-decoration: line-through; }

.delivery-est-bar { display: flex; justify-content: space-between; align-items: center; background: #E9EFE4; border: 1px solid #C6D5BC; padding: 0.55rem 0.85rem; border-radius: 8px; font-size: 0.85rem; color: #2D3E23; }

.coupon-input-row { display: flex; gap: 0.5rem; }
.coupon-field { flex: 1; padding: 0.45rem 0.75rem; border: 1px solid #BFAEA0; border-radius: 8px; background: #EFE9DD; font-size: 0.9rem; text-transform: uppercase; }
.btn-apply-cp { background: #26221F; color: #F7F4ED; border: none; padding: 0.45rem 1rem; border-radius: 8px; cursor: pointer; font-weight: 600; }
.cp-msg { font-size: 0.84rem; font-weight: 600; display: flex; justify-content: space-between; }
.cp-msg.ok { color: #36492B; } .cp-msg.err { color: #8C3B32; }
.cp-clear { background: none; border: none; color: #7C2D22; text-decoration: underline; cursor: pointer; }

.pay-options { display: flex; flex-direction: column; gap: 0.5rem; }
.pay-card { display: flex; align-items: flex-start; gap: 0.7rem; background: #EFE9DD; border: 1px solid #D5CBB9; border-radius: 10px; padding: 0.65rem 0.85rem; cursor: pointer; }
.pay-card.active { background: #F5ECD9; border: 2px solid #8F5E1E; }
.pay-card input { margin-top: 0.3rem; }
.pay-info { display: flex; flex-direction: column; font-size: 0.88rem; }
.pay-info span { font-size: 0.8rem; color: #5C534B; }
.wallet-amt { color: #16806C; font-size: 0.92rem; }

.sum-detail-row { display: flex; justify-content: space-between; font-size: 0.9rem; color: #231F1D; }
.sum-detail-row.sub-indent { padding-left: 0.85rem; font-size: 0.84rem; color: #5C534B; }
.green-txt { color: #16806C !important; font-weight: 700; }
.sum-grand-row { display: flex; justify-content: space-between; padding-top: 0.6rem; border-top: 1px solid #D5CBB9; font-size: 1.1rem; font-weight: 700; }

.cm-footer { background: #F7F4ED; border-top: 2px solid #D5CBB9; padding: 0.95rem 1.35rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
.cm-footer-total { display: flex; flex-direction: column; }
.cm-footer-total span { font-size: 0.8rem; color: #5C534B; }
.cm-footer-total strong { font-size: 1.3rem; color: #9E2A2B; }
.btn-place-order { background: #9E2A2B; color: #FAF7F2; border: none; padding: 0.75rem 1.85rem; border-radius: 10px; font-size: 1.02rem; font-weight: 700; cursor: pointer; }

/* Post-Order Review Popup */
.review-popup { background: #F7F4ED; border: 2px solid #C9BDA9; width: 100%; max-width: 600px; border-radius: 16px; padding: 1.5rem; max-height: 92vh; overflow-y: auto; }
.rp-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem; padding-bottom: 0.9rem; border-bottom: 1px solid #D5CBB9; margin-bottom: 1rem; }
.rp-badge { display: inline-block; background: #1D8F7A; color: #FFF; font-size: 0.76rem; font-weight: 700; padding: 0.15rem 0.65rem; border-radius: 999px; margin-bottom: 0.25rem; }
.btn-skip-review { background: #DFD6C7; color: #231F1D; border: 1px solid #BFAEA0; padding: 0.4rem 0.85rem; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
.rp-body { display: flex; flex-direction: column; gap: 0.95rem; }
.rp-box { background: #EFE9DD; border: 1px solid #D5CBB9; border-radius: 10px; padding: 0.95rem; display: flex; flex-direction: column; gap: 0.45rem; }
.rp-label { font-weight: 700; font-size: 0.92rem; color: #231F1D; }
.star-row { display: flex; align-items: center; gap: 0.3rem; }
.star-pick { background: none; border: none; font-size: 1.65rem; color: #C9BDA9; cursor: pointer; line-height: 1; }
.star-pick.active { color: #C5892F; }
.star-desc { font-size: 0.85rem; font-weight: 700; color: #6E4714; margin-left: 0.4rem; }
.anon-checkbox { display: flex; align-items: flex-start; gap: 0.6rem; background: #F5ECD9; border: 1px solid #D5BA8A; padding: 0.75rem 0.9rem; border-radius: 10px; cursor: pointer; font-size: 0.88rem; color: #231F1D; }
.anon-checkbox input { margin-top: 0.3rem; }
.rp-actions { display: flex; justify-content: flex-end; gap: 0.75rem; padding-top: 0.75rem; border-top: 1px solid #D5CBB9; }
.btn-skip-outline { background: #DFD6C7; color: #231F1D; border: 1px solid #BFAEA0; padding: 0.55rem 1.1rem; border-radius: 8px; cursor: pointer; font-weight: 700; }
.btn-submit-review { background: #8F5E1E; color: #FAF7F2; border: none; padding: 0.55rem 1.35rem; border-radius: 8px; cursor: pointer; font-weight: 700; }
</style>