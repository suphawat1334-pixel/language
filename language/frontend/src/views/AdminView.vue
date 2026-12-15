<template>
  <div class="admin-fullscreen">

    <!-- Left Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-dot"></div>
        <div>
          <div class="sb-title">ATELIER ADMIN</div>
          <div class="sb-sub">ระบบจัดการหลังบ้าน</div>
        </div>
      </div>

      <div class="sb-section-label">เมนูหลัก (MAIN MENU)</div>
      <nav class="sb-nav">
        <button :class="['sb-item', { active: activeSection === 'dashboard' }]" @click="activeSection = 'dashboard'">
          <span class="sb-icon">📊</span>
          <span>ภาพรวม &amp; สถิติร้านค้า</span>
        </button>

        <button :class="['sb-item', { active: activeSection === 'orders' }]" @click="activeSection = 'orders'">
          <span class="sb-icon">📦</span>
          <span>จัดการคำสั่งซื้อ</span>
          <span class="sb-badge">{{ orders.length }}</span>
        </button>

        <button :class="['sb-item', { active: activeSection === 'reviews' }]" @click="activeSection = 'reviews'">
          <span class="sb-icon">⭐</span>
          <span>รีวิวสินค้า &amp; การจัดส่ง</span>
          <span class="sb-badge">{{ reviews.length }}</span>
        </button>

        <button :class="['sb-item', { active: activeSection === 'inventory' }]" @click="activeSection = 'inventory'">
          <span class="sb-icon">👜</span>
          <span>คลังกระเป๋า &amp; หมวดหมู่</span>
          <span class="sb-badge">{{ products.length }}</span>
        </button>

        <button :class="['sb-item', { active: activeSection === 'coupons' }]" @click="activeSection = 'coupons'">
          <span class="sb-icon">🎟️</span>
          <span>คูปองส่วนลด &amp; โปรโมชั่น</span>
          <span class="sb-badge">{{ coupons.length }}</span>
        </button>
      </nav>

      <div class="sb-section-label">ผู้ใช้งาน &amp; ระบบ (SYSTEM)</div>
      <nav class="sb-nav">
        <button :class="['sb-item', { active: activeSection === 'users' }]" @click="activeSection = 'users'">
          <span class="sb-icon">👥</span>
          <span>สมาชิก &amp; ระดับสิทธิ์</span>
          <span class="sb-badge">{{ users.length }}</span>
        </button>

        <button :class="['sb-item', { active: activeSection === 'logs' }]" @click="activeSection = 'logs'">
          <span class="sb-icon">🕒</span>
          <span>ประวัติการใช้งาน (Logs)</span>
        </button>
      </nav>

      <div class="sb-footer">
        <div class="sb-user-role">สิทธิ์ปัจจุบัน: <strong>{{ auth.role }}</strong></div>
        <button class="sb-refresh-btn" @click="loadData">↻ รีเฟรชข้อมูลล่าสุด</button>
      </div>
    </aside>

    <!-- Main Workspace Area -->
    <section class="workspace">
      <div class="ws-topbar">
        <div>
          <h2 class="ws-title">{{ sectionTitle }}</h2>
          <p class="ws-subtitle">{{ sectionSubtitle }}</p>
        </div>
        <div class="ws-actions">
          <router-link to="/track" class="btn-soft">ดูหน้าติดตามพัสดุลูกค้า ↗</router-link>
        </div>
      </div>

      <!-- =========================================================
           หมวดที่ 1: ภาพรวม & สถิติร้านค้า
      ========================================================== -->
      <div v-if="activeSection === 'dashboard'" class="section-stack">
        <div class="kpi-row">
          <div class="kpi-box card-amber">
            <div class="kpi-top"><span class="kpi-name">ยอดขายรวมสุทธิ</span><span class="kpi-pill pill-amber">ไม่รวมออเดอร์ยกเลิก</span></div>
            <div class="kpi-num">฿{{ summary.total_revenue.toLocaleString() }}</div>
            <svg viewBox="0 0 120 28" class="mini-spark"><path d="M2 24 L22 18 L42 21 L62 11 L82 15 L102 6 L118 8" fill="none" stroke="#8F5E1E" stroke-width="2.5" stroke-linecap="round"/></svg>
          </div>

          <div class="kpi-box card-olive">
            <div class="kpi-top"><span class="kpi-name">คะแนนรีวิวสินค้าเฉลี่ย</span><span class="kpi-pill pill-olive">จาก {{ reviews.length }} รีวิว</span></div>
            <div class="kpi-num">{{ avgProductRating }} <small>/ 5.0 ★</small></div>
            <svg viewBox="0 0 120 28" class="mini-spark"><path d="M2 22 L25 20 L48 14 L70 16 L95 9 L118 5" fill="none" stroke="#536846" stroke-width="2.5" stroke-linecap="round"/></svg>
          </div>

          <div class="kpi-box card-terracotta">
            <div class="kpi-top"><span class="kpi-name">คะแนนการจัดส่งเฉลี่ย</span><span class="kpi-pill pill-terracotta">ขนส่ง &amp; ติดตามสถานะ</span></div>
            <div class="kpi-num">{{ avgDeliveryRating }} <small>/ 5.0 ★</small></div>
            <svg viewBox="0 0 120 28" class="mini-spark"><path d="M2 18 L30 16 L60 12 L90 13 L118 8" fill="none" stroke="#9A4E38" stroke-width="2.5" stroke-linecap="round"/></svg>
          </div>

          <div class="kpi-box card-slate">
            <div class="kpi-top"><span class="kpi-name">สมาชิกทั้งหมด</span><span class="kpi-pill pill-slate">4 ระดับสิทธิ์</span></div>
            <div class="kpi-num">{{ summary.total_users }} <small>บัญชี</small></div>
            <svg viewBox="0 0 120 28" class="mini-spark"><path d="M2 24 L35 19 L68 17 L95 10 L118 7" fill="none" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/></svg>
          </div>
        </div>

        <div class="analytics-grid">
          <div class="panel">
            <div class="panel-head"><h3>อันดับกระเป๋าขายดี (Best Sellers)</h3><span class="panel-hint">เรียงตามจำนวนใบที่ขายได้</span></div>
            <div v-if="bestSellers.length === 0" class="empty-note">ยังไม่มีข้อมูลการสั่งซื้อ</div>
            <div v-else class="bs-list">
              <div v-for="(item, idx) in bestSellers" :key="item.product_id" class="bs-item">
                <div class="bs-rank">{{ idx + 1 }}</div>
                <div class="bs-body">
                  <div class="bs-title-row"><strong>{{ item.product_name }}</strong><span class="soft-tag">{{ item.category }}</span></div>
                  <div class="progress-bg"><div class="progress-fill" :style="{ width: Math.min(100, (item.total_sold / maxSold) * 100) + '%' }"></div></div>
                </div>
                <div class="bs-val"><span>{{ item.total_sold }} ใบ</span><strong>฿{{ Number(item.revenue).toLocaleString() }}</strong></div>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head"><h3>สัดส่วนสินค้าตามหมวดหมู่</h3><span class="panel-hint">แยกตามประเภทกระเป๋า</span></div>
            <div class="donut-wrap">
              <div class="donut-ring" :style="donutGradientStyle">
                <div class="donut-hole"><span class="hole-num">{{ totalStockUnits }}</span><span class="hole-lbl">ใบในคลัง</span></div>
              </div>
              <div class="legend-list">
                <div v-for="cat in categoryStats" :key="cat.name" class="legend-row">
                  <div class="legend-left"><span class="dot-color" :style="{ background: cat.color }"></span><span>{{ cat.name }}</span></div>
                  <div class="legend-right"><strong>{{ cat.percent }}%</strong><small>({{ cat.stock }} ใบ)</small></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="analytics-grid">
          <div class="panel">
            <div class="panel-head"><h3>กิจกรรมล่าสุดในระบบ</h3><button class="link-btn" @click="activeSection = 'logs'">ดูทั้งหมด →</button></div>
            <div class="timeline-list">
              <div v-for="log in activityLogs.slice(0, 5)" :key="log.id" class="tl-row">
                <span :class="['tl-dot', log.action_type]"></span>
                <div class="tl-content"><div class="tl-title">{{ log.detail }}</div><div class="tl-meta">โดย {{ log.actor_username }} • {{ formatDate(log.created_at) }}</div></div>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head"><h3>สถานะคำสั่งซื้อล่าสุด</h3><button class="link-btn" @click="activeSection = 'orders'">จัดการออเดอร์ →</button></div>
            <div class="table-scroll">
              <table class="calm-table">
                <thead><tr><th>ออเดอร์</th><th>ลูกค้า</th><th>ยอดรวม</th><th>สถานะ</th></tr></thead>
                <tbody>
                  <tr v-for="ord in orders.slice(0, 5)" :key="ord.id">
                    <td><strong>#ORD-{{ String(ord.id).padStart(4, '0') }}</strong></td>
                    <td>{{ ord.customer_name }}</td>
                    <td>฿{{ Number(ord.total_amount).toLocaleString() }}</td>
                    <td><span :class="['st-pill', getStatusTone(ord.status)]">{{ ord.status }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- =========================================================
           หมวดที่ 2: จัดการคำสั่งซื้อ
      ========================================================== -->
      <div v-if="activeSection === 'orders'" class="section-stack">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>รายการคำสั่งซื้อทั้งหมด ({{ filteredOrders.length }} รายการ)</h3>
              <span v-if="auth.role === 'SuperAdmin'" class="panel-hint">
                สิทธิ์ SuperAdmin สามารถเปลี่ยนสถานะเป็น "จัดส่งสำเร็จ" เพื่อให้ลูกค้าให้คะแนนรีวิวได้
              </span>
            </div>
            <input v-model="orderSearch" type="text" placeholder="ค้นหาเลขที่ออเดอร์ / ชื่อลูกค้า..." class="soft-input" />
          </div>

          <div class="table-scroll">
            <table class="calm-table">
              <thead>
                <tr>
                  <th>เลขที่ออเดอร์</th>
                  <th>ผู้สั่งซื้อ</th>
                  <th>รายการกระเป๋า</th>
                  <th>ยอดชำระรวม</th>
                  <th>สถานะจัดส่ง / เหตุผลยกเลิก</th>
                  <th>วัน-เวลา</th>
                  <th v-if="auth.role === 'SuperAdmin'">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ord in filteredOrders" :key="ord.id">
                  <td><strong>#ORD-{{ String(ord.id).padStart(4, '0') }}</strong></td>
                  <td>{{ ord.customer_name }}</td>
                  <td>
                    <div v-for="sub in ord.items" :key="sub.id" class="sub-line">{{ sub.product_name }} &times; {{ sub.quantity }}</div>
                  </td>
                  <td><strong>฿{{ Number(ord.total_amount).toLocaleString() }}</strong></td>
                  <td>
                    <select v-if="auth.role === 'SuperAdmin'" v-model="ord.status" @change="updateOrderStatus(ord)" class="soft-select">
                      <option value="ชำระเงินสำเร็จ">ชำระเงินสำเร็จ</option>
                      <option value="รอจัดส่ง">รอจัดส่ง</option>
                      <option value="กำลังจัดส่ง">กำลังจัดส่ง</option>
                      <option value="จัดส่งสำเร็จ">จัดส่งสำเร็จ</option>
                      <option value="ยกเลิกคำสั่งซื้อ">ยกเลิกคำสั่งซื้อ</option>
                    </select>
                    <span v-else :class="['st-pill', getStatusTone(ord.status)]">{{ ord.status }}</span>
                    <div v-if="ord.cancel_reason" class="cancel-note-cell">เหตุผล: {{ ord.cancel_reason }}</div>
                  </td>
                  <td class="muted-cell">{{ formatDate(ord.created_at) }}</td>
                  <td v-if="auth.role === 'SuperAdmin'">
                    <button class="btn-soft-danger" @click="deleteOrder(ord.id)">ลบออเดอร์</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           หมวดที่ 3: รีวิวสินค้า & การจัดส่ง
      ========================================================== -->
      <div v-if="activeSection === 'reviews'" class="section-stack">
        <div class="review-compare-grid">
          <div class="rc-card rc-product">
            <div class="rc-badge">หมวดที่ 1 : คะแนนรีวิวสินค้า</div>
            <div class="rc-score-row">
              <span class="rc-big-num">{{ avgProductRating }}</span>
              <div>
                <div class="rc-stars">★★★★★</div>
                <div class="rc-sub">คะแนนเฉลี่ยคุณภาพกระเป๋าและการตัดเย็บ (จาก {{ reviews.length }} ออเดอร์)</div>
              </div>
            </div>
          </div>

          <div class="rc-card rc-delivery">
            <div class="rc-badge">หมวดที่ 2 : คะแนนการจัดส่ง &amp; ติดตามสถานะ</div>
            <div class="rc-score-row">
              <span class="rc-big-num">{{ avgDeliveryRating }}</span>
              <div>
                <div class="rc-stars">★★★★★</div>
                <div class="rc-sub">คะแนนเฉลี่ยความรวดเร็วในการขนส่งและการอัปเดตสถานะ</div>
              </div>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>รายละเอียดคะแนนรีวิวจากลูกค้าเมื่อได้รับสินค้า ({{ reviews.length }} รายการ)</h3>
              <span class="panel-hint">แยกแสดงคะแนนและคำติชมระหว่าง "ตัวสินค้า" กับ "บริการจัดส่งและติดตามสถานะ"</span>
            </div>
          </div>

          <div v-if="reviews.length === 0" class="empty-note">
            ยังไม่มีคะแนนรีวิวจากลูกค้า (เมื่อเปลี่ยนสถานะออเดอร์เป็น "จัดส่งสำเร็จ" ลูกค้าจะสามารถกดรีวิวในหน้าติดตามสถานะได้ทันที)
          </div>

          <div v-else class="table-scroll">
            <table class="calm-table">
              <thead>
                <tr>
                  <th>ออเดอร์ &amp; ลูกค้า</th>
                  <th>สินค้าที่สั่งซื้อ</th>
                  <th class="col-product-review">1. คะแนนรีวิวสินค้า</th>
                  <th class="col-delivery-review">2. คะแนนการจัดส่ง &amp; ติดตามสถานะ</th>
                  <th>วันที่รีวิว</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="rev in reviews" :key="rev.id">
                  <td>
                    <strong>#ORD-{{ String(rev.order_id).padStart(4, '0') }}</strong>
                    <div class="sub-line">{{ rev.customer_name }}</div>
                  </td>
                  <td>
                    <div v-for="it in rev.items" :key="it.id" class="sub-line">
                      👜 {{ it.product_name }} &times; {{ it.quantity }}
                    </div>
                  </td>
                  <td class="cell-product-review">
                    <div class="star-display">{{ '★'.repeat(rev.product_rating) }}{{ '☆'.repeat(5 - rev.product_rating) }} <strong>({{ rev.product_rating }}/5)</strong></div>
                    <div class="comment-display">{{ rev.product_comment || '-' }}</div>
                  </td>
                  <td class="cell-delivery-review">
                    <div class="star-display">{{ '★'.repeat(rev.delivery_rating) }}{{ '☆'.repeat(5 - rev.delivery_rating) }} <strong>({{ rev.delivery_rating }}/5)</strong></div>
                    <div class="comment-display">{{ rev.delivery_comment || '-' }}</div>
                  </td>
                  <td class="muted-cell">{{ formatDate(rev.created_at) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           หมวดที่ 4: คลังกระเป๋า & หมวดหมู่
      ========================================================== -->
      <div v-if="activeSection === 'inventory'" class="section-stack">
        <div v-if="['SuperAdmin', 'Admin'].includes(auth.role)" class="panel">
          <div class="panel-head">
            <div>
              <h3>เพิ่มรายการกระเป๋าแบบใหม่เข้าคลัง</h3>
              <span class="panel-hint">ช่องรายละเอียดสามารถกด Enter เพื่อขึ้นบรรทัดใหม่ หรือลากมุมขวาล่างเพื่อขยายความสูงได้</span>
            </div>
          </div>

          <form @submit.prevent="addProduct" class="inv-add-layout">
            <div class="inv-top-fields">
              <div class="field-unit">
                <label>ชื่อรุ่นกระเป๋า</label>
                <input v-model="form.name" type="text" placeholder="เช่น กระเป๋าถือทรงไดอาน่า (Diana Bag)" class="soft-input" required />
              </div>

              <div class="field-unit">
                <label>หมวดหมู่</label>
                <select v-model="form.category" class="soft-select">
                  <option value="กระเป๋าถือ">กระเป๋าถือ</option>
                  <option value="กระเป๋าสะพาย">กระเป๋าสะพาย</option>
                  <option value="กระเป๋าสตางค์">กระเป๋าสตางค์</option>
                  <option value="กระเป๋าเป้">กระเป๋าเป้</option>
                </select>
              </div>

              <div class="field-unit">
                <label>วัสดุและขนาด</label>
                <input v-model="form.material_size" type="text" placeholder="เช่น หนังแท้ / 24 × 18 × 10 ซม." class="soft-input" required />
              </div>

              <div class="field-unit">
                <label>ราคา (บาท)</label>
                <input
                  :value="priceDisplay"
                  @input="onPriceInput($event, 'add')"
                  type="text"
                  inputmode="decimal"
                  placeholder="0.00"
                  class="soft-input"
                  required
                />
              </div>

              <div class="field-unit">
                <label>จำนวนสต็อก (ใบ)</label>
                <input v-model.number="form.stock" type="number" min="0" placeholder="10" class="soft-input" required />
              </div>

              <div class="field-unit">
                <label>ลิงก์รูปภาพ / Base64 (เว้นว่างได้)</label>
                <input v-model="form.image_url" type="text" placeholder="https://... หรือ data:image/..." class="soft-input" />
              </div>
            </div>

            <!-- กล่องรายละเอียดสินค้าแบบกว้างหลายบรรทัด -->
            <div class="desc-editor-box">
              <div class="desc-editor-toolbar">
                <label for="new-product-desc">รายละเอียดจุดเด่นกระเป๋า (จัดหัวข้อและขึ้นบรรทัดใหม่ได้เต็มที่)</label>
                <div class="toolbar-btns">
                  <button type="button" class="btn-mini-tool" @click="insertBullet('add')">+ ขึ้นบรรทัดใหม่พร้อม •</button>
                  <button type="button" class="btn-mini-tool" @click="insertTemplate('add')">+ ตัวอย่างหัวข้อ</button>
                </div>
              </div>
              <textarea
                id="new-product-desc"
                v-model="form.description"
                rows="5"
                class="desc-textarea-large"
                placeholder="พิมพ์รายละเอียดสินค้าที่นี่ (กด Enter เพื่อขึ้นบรรทัดใหม่) เช่น&#10;• วัสดุภายนอก: หนังสังเคราะห์เกรดพรีเมียม ผิวเรียบสัมผัสนุ่ม&#10;• ช่องจัดเก็บ: แบ่งเป็นสัดส่วน พร้อมช่องซิปด้านใน&#10;• การใช้งาน: ถือได้และมีสายสะพายยาวปรับระดับได้"
                required
              ></textarea>
            </div>

            <div class="inv-submit-row">
              <button type="submit" class="btn-calm-primary btn-save-large">บันทึกสินค้าใหม่เข้าคลัง</button>
            </div>
          </form>
        </div>

        <div class="panel">
          <div class="panel-head">
            <div class="cat-filter-group">
              <button
                v-for="cat in ['ทั้งหมด', 'กระเป๋าถือ', 'กระเป๋าสะพาย', 'กระเป๋าสตางค์', 'กระเป๋าเป้']"
                :key="cat"
                :class="['cat-chip', { active: invCategoryFilter === cat }]"
                @click="invCategoryFilter = cat"
              >{{ cat }}</button>
            </div>
            <input v-model="invSearch" type="text" placeholder="ค้นหาชื่อรุ่นกระเป๋า..." class="soft-input" />
          </div>

          <div class="table-scroll">
            <table class="calm-table">
              <thead>
                <tr>
                  <th>ชื่อรุ่น &amp; รายละเอียด</th>
                  <th>หมวดหมู่</th>
                  <th>วัสดุ / ขนาด</th>
                  <th>ราคา</th>
                  <th>สต็อก (ใบ)</th>
                  <th v-if="['SuperAdmin', 'Admin'].includes(auth.role)">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in filteredInventory" :key="item.id">
                  <td class="td-product-detail">
                    <strong>{{ item.name }}</strong>
                    <div class="sub-line preline-desc">{{ item.description }}</div>
                  </td>
                  <td><span class="soft-tag">{{ item.category }}</span></td>
                  <td>{{ item.material_size }}</td>
                  <td>฿{{ Number(item.price).toLocaleString() }}</td>
                  <td>
                    <div class="inline-ctrl">
                      <input v-model.number="item.stock" type="number" min="0" class="stock-box" />
                      <button class="btn-soft" @click="updateStock(item)">บันทึก</button>
                    </div>
                  </td>
                  <td v-if="['SuperAdmin', 'Admin'].includes(auth.role)">
                    <div class="inline-ctrl">
                      <button class="btn-soft-amber" @click="openEditModal(item)">แก้ไข</button>
                      <button v-if="auth.role === 'SuperAdmin'" class="btn-soft-danger" @click="deleteProduct(item.id)">ลบ</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           หมวดที่ 5: คูปองส่วนลด & โปรโมชั่น
      ========================================================== -->
      <div v-if="activeSection === 'coupons'" class="section-stack">
        <div v-if="['SuperAdmin', 'Admin'].includes(auth.role)" class="panel">
          <div class="panel-head">
            <div><h3>สร้างคูปองส่วนลดโปรโมชั่นใหม่</h3><span class="panel-hint">โค้ดที่เปิดใช้งานจะไปแสดงให้ลูกค้าคัดลอกที่หน้าแรกทันที</span></div>
          </div>
          <form @submit.prevent="createCoupon" class="form-grid-add">
            <input v-model="couponForm.code" type="text" placeholder="รหัสโค้ด (เช่น SALE20)" class="soft-input" style="text-transform: uppercase" required />
            <select v-model="couponForm.discount_type" class="soft-select">
              <option value="fixed">ลดเป็นจำนวนเงิน (บาท)</option>
              <option value="percent">ลดเป็นเปอร์เซ็นต์ (%)</option>
            </select>
            <input v-model.number="couponForm.discount_value" type="number" step="0.01" placeholder="มูลค่าส่วนลด" class="soft-input" required />
            <input v-model.number="couponForm.min_spend" type="number" step="0.01" placeholder="ยอดซื้อขั้นต่ำ (บาท)" class="soft-input" required />
            <input v-model.number="couponForm.usage_limit" type="number" min="1" placeholder="จำนวนสิทธิ์ (ครั้ง)" class="soft-input" required />
            <input v-model="couponForm.description" type="text" placeholder="คำอธิบายโปรโมชั่น" class="soft-input span-2" required />
            <button type="submit" class="btn-calm-primary">+ สร้างคูปองส่วนลด</button>
          </form>
        </div>

        <div class="panel">
          <div class="panel-head"><h3>รายการคูปองส่วนลดทั้งหมดในระบบ ({{ coupons.length }} โค้ด)</h3></div>
          <div class="table-scroll">
            <table class="calm-table">
              <thead>
                <tr>
                  <th>รหัสคูปอง</th>
                  <th>รายละเอียดโปรโมชั่น</th>
                  <th>ส่วนลด</th>
                  <th>ยอดขั้นต่ำ</th>
                  <th>ใช้ไปแล้ว / สิทธิ์ทั้งหมด</th>
                  <th>สถานะ</th>
                  <th v-if="['SuperAdmin', 'Admin'].includes(auth.role)">จัดการคูปอง</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="cp in coupons" :key="cp.id">
                  <td><strong class="code-pill">{{ cp.code }}</strong></td>
                  <td>{{ cp.description }}</td>
                  <td><strong>{{ cp.discount_type === 'percent' ? `${Number(cp.discount_value)}%` : `฿${Number(cp.discount_value).toLocaleString()}` }}</strong></td>
                  <td>฿{{ Number(cp.min_spend).toLocaleString() }}</td>
                  <td>{{ cp.used_count }} / {{ cp.usage_limit }} ครั้ง</td>
                  <td><span :class="['st-pill', cp.is_active ? 'tone-olive' : 'tone-rose']">{{ cp.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน' }}</span></td>
                  <td v-if="['SuperAdmin', 'Admin'].includes(auth.role)">
                    <div class="inline-ctrl">
                      <button class="btn-soft-amber" @click="toggleCoupon(cp.id)">{{ cp.is_active ? 'ปิดโค้ด' : 'เปิดโค้ด' }}</button>
                      <button class="btn-soft-danger" @click="deleteCoupon(cp)">ลบ</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           หมวดที่ 6: สมาชิก & ระดับสิทธิ์
      ========================================================== -->
      <div v-if="activeSection === 'users'" class="section-stack">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>รายชื่อสมาชิกและระดับสิทธิ์ (4 ระดับ: SuperAdmin, Admin, staff, customer)</h3>
              <span v-if="['SuperAdmin', 'Admin'].includes(auth.role)" class="panel-hint">* สิทธิ์ SuperAdmin และ Admin สามารถลบบัญชีสมาชิกออกจากระบบได้</span>
            </div>
          </div>
          <div class="table-scroll">
            <table class="calm-table">
              <thead>
                <tr>
                  <th>รหัส</th>
                  <th>ชื่อผู้ใช้งาน (Username)</th>
                  <th>ชื่อ-นามสกุล</th>
                  <th>ระดับสิทธิ์</th>
                  <th>วันที่สมัคร</th>
                  <th>เข้าสู่ระบบล่าสุด</th>
                  <th v-if="['SuperAdmin', 'Admin'].includes(auth.role)">จัดการสมาชิก</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in users" :key="u.id">
                  <td>#{{ u.id }}</td>
                  <td><strong>{{ u.username }}</strong></td>
                  <td>{{ u.full_name }}</td>
                  <td>
                    <select v-if="auth.role === 'SuperAdmin'" v-model="u.role" @change="updateUserRole(u)" class="soft-select">
                      <option value="SuperAdmin">SuperAdmin</option>
                      <option value="Admin">Admin</option>
                      <option value="staff">staff</option>
                      <option value="customer">customer</option>
                    </select>
                    <span v-else class="soft-tag">{{ u.role }}</span>
                  </td>
                  <td class="muted-cell">{{ formatDate(u.created_at) }}</td>
                  <td class="muted-cell">{{ u.last_login ? formatDate(u.last_login) : '-' }}</td>
                  <td v-if="['SuperAdmin', 'Admin'].includes(auth.role)">
                    <button v-if="canDeleteUser(u)" class="btn-soft-danger" @click="deleteUser(u)">ลบสมาชิก</button>
                    <span v-else class="muted-cell">-</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           หมวดที่ 7: ประวัติการใช้งาน (Activity Logs)
      ========================================================== -->
      <div v-if="activeSection === 'logs'" class="section-stack">
        <div class="panel">
          <div class="panel-head"><h3>ประวัติการสมัครสมาชิก การเข้าสู่ระบบ และการเปลี่ยนสิทธิ์/ยกเลิก/รีวิว</h3></div>
          <div class="table-scroll">
            <table class="calm-table">
              <thead><tr><th>ประเภทกิจกรรม</th><th>ผู้ดำเนินการ</th><th>รายละเอียด</th><th>วัน-เวลา</th></tr></thead>
              <tbody>
                <tr v-for="log in activityLogs" :key="log.id">
                  <td><span :class="['st-pill', getLogTone(log.action_type)]">{{ translateLogType(log.action_type) }}</span></td>
                  <td><strong>{{ log.actor_username }}</strong></td>
                  <td>{{ log.detail }}</td>
                  <td class="muted-cell">{{ formatDate(log.created_at) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- Modal แก้ไขรายละเอียดสินค้า -->
    <div v-if="editingProduct" class="modal-backdrop" @click.self="editingProduct = null">
      <div class="modal-card modal-card-wide">
        <div class="modal-head">
          <h3>แก้ไขข้อมูลและรายละเอียดสินค้า</h3>
          <button class="close-btn" @click="editingProduct = null">&times;</button>
        </div>
        <form @submit.prevent="saveProductEdit" class="edit-form">
          <div class="form-row">
            <div class="form-field"><label>ชื่อรุ่นกระเป๋า</label><input v-model="editingProduct.name" type="text" class="soft-input" required /></div>
            <div class="form-field">
              <label>หมวดหมู่</label>
              <select v-model="editingProduct.category" class="soft-select" required>
                <option value="กระเป๋าถือ">กระเป๋าถือ</option>
                <option value="กระเป๋าสะพาย">กระเป๋าสะพาย</option>
                <option value="กระเป๋าสตางค์">กระเป๋าสตางค์</option>
                <option value="กระเป๋าเป้">กระเป๋าเป้</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-field"><label>วัสดุและขนาด</label><input v-model="editingProduct.material_size" type="text" class="soft-input" required /></div>
            <div class="form-field">
              <label>ราคา (บาท)</label>
              <input
                :value="editPriceDisplay"
                @input="onPriceInput($event, 'edit')"
                type="text"
                inputmode="decimal"
                placeholder="0.00"
                class="soft-input"
                required
              />
            </div>
          </div>
          <div class="form-row">
            <div class="form-field"><label>จำนวนสต็อก (ใบ)</label><input v-model.number="editingProduct.stock" type="number" min="0" class="soft-input" required /></div>
            <div class="form-field"><label>ลิงก์รูปภาพ (URL / Base64)</label><input v-model="editingProduct.image_url" type="text" class="soft-input" /></div>
          </div>
          <div class="form-field">
            <div class="desc-editor-toolbar">
              <label>รายละเอียดจุดเด่นของกระเป๋า</label>
              <button type="button" class="btn-mini-tool" @click="insertBullet('edit')">+ ขึ้นบรรทัดใหม่พร้อม •</button>
            </div>
            <textarea
              v-model="editingProduct.description"
              rows="6"
              class="desc-textarea-large"
              required
            ></textarea>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-soft" @click="editingProduct = null">ยกเลิก</button>
            <button type="submit" class="btn-calm-primary">บันทึกการแก้ไข</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5019/api'
const auth = useAuthStore()
const activeSection = ref('dashboard')

const summary = ref({ total_revenue: 0, total_orders: 0, total_users: 0 })
const bestSellers = ref([])
const orders = ref([])
const users = ref([])
const activityLogs = ref([])
const products = ref([])
const coupons = ref([])
const reviews = ref([])

const orderSearch = ref('')
const invCategoryFilter = ref('ทั้งหมด')
const invSearch = ref('')

const form = ref({ name: '', category: 'กระเป๋าถือ', material_size: '', price: null, stock: 10, description: '', image_url: '' })
const couponForm = ref({ code: '', description: '', discount_type: 'fixed', discount_value: 200, min_spend: 1000, usage_limit: 50 })
const editingProduct = ref(null)

// ฟังก์ชันจัดรูปแบบราคาใส่คอมมาอัตโนมัติ (เช่น 185000 -> 185,000)
const priceDisplay = ref('')
const editPriceDisplay = ref('')

const formatNumberWithCommas = (val) => {
  if (val === null || val === undefined || val === '') return ''
  const str = String(val).replace(/,/g, '')
  const parts = str.split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0]
}

const onPriceInput = (event, target) => {
  let raw = event.target.value.replace(/[^0-9.]/g, '')
  const dotIdx = raw.indexOf('.')
  if (dotIdx !== -1) {
    raw = raw.slice(0, dotIdx + 1) + raw.slice(dotIdx + 1).replace(/\./g, '')
  }

  const formatted = formatNumberWithCommas(raw)
  const numeric = raw === '' || raw === '.' ? null : parseFloat(raw)

  if (target === 'edit' && editingProduct.value) {
    editPriceDisplay.value = formatted
    editingProduct.value.price = numeric
  } else {
    priceDisplay.value = formatted
    form.value.price = numeric
  }
  event.target.value = formatted
}

const authHeader = () => ({ headers: { Authorization: `Bearer ${auth.token}` } })

const insertBullet = (target) => {
  const refObj = target === 'edit' ? editingProduct.value : form.value
  if (!refObj) return
  const current = refObj.description || ''
  refObj.description = current.trim() === '' ? '• ' : `${current.replace(/\s+$/, '')}\n• `
}

const insertTemplate = (target) => {
  const refObj = target === 'edit' ? editingProduct.value : form.value
  if (!refObj) return
  const sample =
    '• วัสดุภายนอก: หนังสังเคราะห์เกรดพรีเมียม ผิวเรียบสัมผัสนุ่ม ทนทานต่อรอยขีดข่วน\n' +
    '• ดีไซน์และช่องจัดเก็บ: แบ่งช่องเก็บของเป็นสัดส่วน พร้อมช่องซิปนิรภัยด้านใน\n' +
    '• สายสะพาย: มาพร้อมหูหิ้วทรงแข็งและสายสะพายยาวถอดปรับระดับได้'
  refObj.description = refObj.description.trim() === '' ? sample : `${refObj.description.trim()}\n${sample}`
}

const sectionTitle = computed(() => ({
  dashboard: 'ภาพรวม & สถิติร้านค้า (Dashboard)',
  orders: 'จัดการคำสั่งซื้อและเหตุผลการยกเลิก',
  reviews: 'คะแนนรีวิวสินค้า & การจัดส่งเมื่อลูกค้าได้รับของ',
  inventory: 'คลังกระเป๋า & หมวดหมู่สินค้า',
  coupons: 'คูปองส่วนลด & โปรโมชั่นร้านค้า',
  users: 'รายชื่อสมาชิก & ระดับสิทธิ์การใช้งาน',
  logs: 'ประวัติการใช้งานระบบ (Activity Logs)'
}[activeSection.value]))

const sectionSubtitle = computed(() => ({
  dashboard: 'สรุปยอดขาย คะแนนความพึงพอใจเฉลี่ย และสัดส่วนคลังสินค้าแบบเต็มหน้าจอ',
  orders: 'ตรวจสอบรายการสั่งซื้อ อัปเดตสถานะจัดส่ง และดูเหตุผลการยกเลิกออเดอร์จากลูกค้า',
  reviews: 'แยกดูคะแนนรีวิวคุณภาพตัวสินค้า และคะแนนบริการจัดส่ง/ติดตามสถานะอย่างชัดเจน',
  inventory: 'แยกหมวดหมู่กระเป๋าถือ กระเป๋าสะพาย กระเป๋าสตางค์ และกระเป๋าเป้ พร้อมแก้ไขรายละเอียด',
  coupons: 'สร้างโค้ดส่วนลด (ลดเป็นบาท หรือ %) กำหนดยอดขั้นต่ำและจำนวนสิทธิ์การใช้งาน',
  users: 'จัดการสิทธิ์ผู้ใช้ทั้ง 4 ระดับ และลบบัญชีสมาชิก (สิทธิ์ SuperAdmin และ Admin)',
  logs: 'ติดตามความเคลื่อนไหวการสมัครสมาชิก การยกเลิกออเดอร์ และการรีวิวสินค้า'
}[activeSection.value]))

const avgProductRating = computed(() => {
  if (reviews.value.length === 0) return '0.0'
  const sum = reviews.value.reduce((acc, r) => acc + Number(r.product_rating || 0), 0)
  return (sum / reviews.value.length).toFixed(1)
})

const avgDeliveryRating = computed(() => {
  if (reviews.value.length === 0) return '0.0'
  const sum = reviews.value.reduce((acc, r) => acc + Number(r.delivery_rating || 0), 0)
  return (sum / reviews.value.length).toFixed(1)
})

const maxSold = computed(() => (bestSellers.value.length === 0 ? 1 : Math.max(...bestSellers.value.map(b => Number(b.total_sold)), 1)))
const totalStockUnits = computed(() => products.value.reduce((sum, p) => sum + Number(p.stock || 0), 0))

const categoryStats = computed(() => {
  const palette = [
    { name: 'กระเป๋าถือ', color: '#8F5E1E' },
    { name: 'กระเป๋าสะพาย', color: '#536846' },
    { name: 'กระเป๋าสตางค์', color: '#9A4E38' },
    { name: 'กระเป๋าเป้', color: '#475569' }
  ]
  const total = totalStockUnits.value || 1
  return palette.map(c => {
    const stock = products.value.filter(p => p.category === c.name).reduce((sum, p) => sum + Number(p.stock || 0), 0)
    return { ...c, stock, percent: totalStockUnits.value === 0 ? 0 : Math.round((stock / total) * 100) }
  })
})

const donutGradientStyle = computed(() => {
  const [c1, c2, c3, c4] = categoryStats.value
  const p1 = c1.percent
  const p2 = p1 + c2.percent
  const p3 = p2 + c3.percent
  return {
    background: `conic-gradient(${c1.color} 0% ${p1}%, ${c2.color} ${p1}% ${p2}%, ${c3.color} ${p2}% ${p3}%, ${c4.color} ${p3}% 100%)`
  }
})

const filteredOrders = computed(() => {
  if (!orderSearch.value.trim()) return orders.value
  const q = orderSearch.value.toLowerCase().replace('#ord-', '').replace('ord-', '')
  return orders.value.filter(o => String(o.id).padStart(4, '0').includes(q) || o.customer_name.toLowerCase().includes(q))
})

const filteredInventory = computed(() => {
  return products.value.filter(p => {
    const matchCat = invCategoryFilter.value === 'ทั้งหมด' || p.category === invCategoryFilter.value
    const matchText = !invSearch.value.trim() || p.name.toLowerCase().includes(invSearch.value.toLowerCase())
    return matchCat && matchText
  })
})

const canDeleteUser = (targetUser) => {
  if (!['SuperAdmin', 'Admin'].includes(auth.role)) return false
  if (targetUser.id === auth.user?.id) return false
  if (auth.role === 'Admin' && targetUser.role === 'SuperAdmin') return false
  return true
}

const loadData = async () => {
  const [prodRes, dashRes] = await Promise.all([
    axios.get(`${API_URL}/products`),
    axios.get(`${API_URL}/dashboard`, authHeader())
  ])
  products.value = prodRes.data
  summary.value = dashRes.data.summary
  bestSellers.value = dashRes.data.bestSellers
  orders.value = dashRes.data.orders
  users.value = dashRes.data.users
  activityLogs.value = dashRes.data.activityLogs
  coupons.value = dashRes.data.coupons || []
  reviews.value = dashRes.data.reviews || []
}

const formatDate = (d) => (!d ? '-' : new Date(d).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }))
const translateLogType = (t) => ({ REGISTER: 'สมัครสมาชิก', LOGIN: 'เข้าสู่ระบบ', ROLE_CHANGE: 'อัปเดตออเดอร์/รีวิว' }[t] || t)

const getStatusTone = (status) => {
  if (status === 'จัดส่งสำเร็จ' || status === 'ชำระเงินสำเร็จ') return 'tone-olive'
  if (status === 'กำลังจัดส่ง') return 'tone-amber'
  if (status === 'ยกเลิกคำสั่งซื้อ') return 'tone-rose'
  return 'tone-stone'
}

const getLogTone = (type) => {
  if (type === 'REGISTER') return 'tone-olive'
  if (type === 'ROLE_CHANGE') return 'tone-amber'
  return 'tone-stone'
}

const createCoupon = async () => {
  try {
    await axios.post(`${API_URL}/coupons`, couponForm.value, authHeader())
    couponForm.value = { code: '', description: '', discount_type: 'fixed', discount_value: 200, min_spend: 1000, usage_limit: 50 }
    await loadData()
    alert('สร้างคูปองส่วนลดโปรโมชั่นเรียบร้อยแล้ว')
  } catch (err) { alert(err.response?.data?.message || 'สร้างคูปองไม่สำเร็จ') }
}

const toggleCoupon = async (id) => { await axios.patch(`${API_URL}/coupons/${id}/toggle`, {}, authHeader()); await loadData() }

const deleteCoupon = async (cp) => {
  if (!confirm(`ยืนยันการลบคูปอง "${cp.code}" ออกจากระบบ?`)) return
  await axios.delete(`${API_URL}/coupons/${cp.id}`, authHeader())
  await loadData()
}

const updateOrderStatus = async (ord) => {
  try {
    await axios.patch(`${API_URL}/orders/${ord.id}/status`, { status: ord.status }, authHeader())
    await loadData()
    alert(`อัปเดตสถานะ #ORD-${String(ord.id).padStart(4, '0')} เป็น "${ord.status}" เรียบร้อยแล้ว`)
  } catch (err) { alert(err.response?.data?.message || 'ไม่สามารถเปลี่ยนสถานะได้') }
}

const deleteOrder = async (id) => {
  if (!confirm(`ยืนยันการลบคำสั่งซื้อ #ORD-${String(id).padStart(4, '0')} ออกจากระบบ?`)) return
  try {
    await axios.delete(`${API_URL}/orders/${id}`, authHeader())
    await loadData()
    alert('ลบคำสั่งซื้อเรียบร้อยแล้ว')
  } catch (err) { alert(err.response?.data?.message || 'ลบออเดอร์ไม่สำเร็จ') }
}

const addProduct = async () => {
  if (!form.value.price || form.value.price <= 0) {
    alert('กรุณากรอกราคาสินค้าให้ถูกต้อง')
    return
  }
  await axios.post(`${API_URL}/products`, form.value, authHeader())
  form.value = { name: '', category: 'กระเป๋าถือ', material_size: '', price: null, stock: 10, description: '', image_url: '' }
  priceDisplay.value = ''
  await loadData()
  alert('เพิ่มรายการกระเป๋าสำเร็จ')
}

const openEditModal = (item) => {
  editingProduct.value = { ...item }
  editPriceDisplay.value = formatNumberWithCommas(item.price)
}

const saveProductEdit = async () => {
  if (!editingProduct.value.price || editingProduct.value.price <= 0) {
    alert('กรุณากรอกราคาสินค้าให้ถูกต้อง')
    return
  }
  await axios.put(`${API_URL}/products/${editingProduct.value.id}`, editingProduct.value, authHeader())
  editingProduct.value = null
  editPriceDisplay.value = ''
  await loadData()
  alert('บันทึกการแก้ไขเรียบร้อยแล้ว')
}

const updateStock = async (item) => {
  await axios.patch(`${API_URL}/products/${item.id}/stock`, { stock: item.stock }, authHeader())
  alert('อัปเดตสต็อกแล้ว')
}

const deleteProduct = async (id) => {
  if (confirm('ยืนยันการลบรายการกระเป๋านี้?')) { await axios.delete(`${API_URL}/products/${id}`, authHeader()); await loadData() }
}

const updateUserRole = async (u) => {
  await axios.patch(`${API_URL}/users/${u.id}/role`, { role: u.role }, authHeader())
  await loadData()
  alert('เปลี่ยนสิทธิ์และบันทึก Log แล้ว')
}

const deleteUser = async (u) => {
  if (!confirm(`ยืนยันการลบบัญชีสมาชิก "${u.full_name}" (${u.username}) ออกจากระบบ?`)) return
  try {
    await axios.delete(`${API_URL}/users/${u.id}`, authHeader())
    await loadData()
    alert('ลบบัญชีสมาชิกเรียบร้อยแล้ว')
  } catch (err) { alert(err.response?.data?.message || 'ไม่สามารถลบสมาชิกได้') }
}

onMounted(loadData)
</script>

<style scoped>
.admin-fullscreen, .admin-fullscreen * {
  font-family: 'Noto Sans Thai', sans-serif !important;
}
.admin-fullscreen { display: grid; grid-template-columns: 270px 1fr; min-height: calc(100vh - 68px); width: 100%; background: #E8E1D5; }
@media (max-width: 900px) { .admin-fullscreen { grid-template-columns: 1fr; } }

.sidebar { background: #26221F; color: #E8E1D5; padding: 1.75rem 1.15rem; border-right: 2px solid #3D3631; display: flex; flex-direction: column; }
.sidebar-brand { display: flex; align-items: center; gap: 0.75rem; padding: 0 0.5rem 1.25rem; border-bottom: 1px solid rgba(232, 225, 213, 0.14); margin-bottom: 1.25rem; }
.brand-dot { width: 12px; height: 12px; border-radius: 50%; background: #D4AF6A; box-shadow: 0 0 0 4px rgba(212, 175, 106, 0.22); }
.sb-title { font-weight: 700; font-size: 1.1rem; letter-spacing: 0.08em; color: #F7F4ED; }
.sb-sub { font-size: 0.82rem; color: #B5AA9C; }

.sb-section-label { font-size: 0.76rem; letter-spacing: 0.1em; color: #B5AA9C; padding: 0 0.65rem; margin: 1.1rem 0 0.5rem; font-weight: 600; }
.sb-nav { display: flex; flex-direction: column; gap: 0.35rem; }
.sb-item { display: flex; align-items: center; gap: 0.65rem; width: 100%; text-align: left; background: transparent; border: none; color: #D6CEC2; padding: 0.7rem 0.85rem; border-radius: 10px; cursor: pointer; font-family: inherit; font-size: 0.98rem; transition: all 0.18s ease; }
.sb-item:hover { background: rgba(247, 244, 237, 0.08); color: #F7F4ED; }
.sb-item.active { background: #3B342F; color: #F7F4ED; font-weight: 700; border-left: 4px solid #D4AF6A; }
.sb-icon { font-size: 1.05rem; }
.sb-badge { margin-left: auto; background: rgba(212, 175, 106, 0.22); color: #F3DFB9; font-size: 0.8rem; font-weight: 600; padding: 0.05rem 0.55rem; border-radius: 999px; }

.sb-footer { margin-top: auto; padding-top: 1.25rem; border-top: 1px solid rgba(232, 225, 213, 0.14); display: flex; flex-direction: column; gap: 0.65rem; }
.sb-user-role { font-size: 0.88rem; color: #B5AA9C; padding: 0 0.5rem; }
.sb-user-role strong { color: #D4AF6A; }
.sb-refresh-btn { background: #38322E; border: 1px solid #544B44; color: #F7F4ED; padding: 0.55rem; border-radius: 8px; cursor: pointer; font-family: inherit; font-size: 0.9rem; }
.sb-refresh-btn:hover { background: #4A423D; }

.workspace { padding: 1.75rem 2rem 3rem; display: flex; flex-direction: column; gap: 1.35rem; width: 100%; }
.ws-topbar { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; padding: 1.25rem 1.65rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; box-shadow: 0 2px 10px rgba(35, 31, 29, 0.04); }
.ws-title { font-size: 1.45rem; color: #231F1D; font-weight: 700; }
.ws-subtitle { font-size: 0.92rem; color: #5C534B; margin-top: 0.1rem; }
.section-stack { display: flex; flex-direction: column; gap: 1.35rem; }

.kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.15rem; }
.kpi-box { border-radius: 14px; padding: 1.35rem; border: 1px solid #CFC3B0; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 2px 8px rgba(35, 31, 29, 0.04); }
.card-amber { background: #F5ECD9; } .card-olive { background: #E9EFE4; } .card-terracotta { background: #F4E7E1; } .card-slate { background: #E7EBF0; }
.kpi-top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }
.kpi-name { font-size: 0.95rem; color: #3D3631; font-weight: 600; }
.kpi-pill { font-size: 0.78rem; padding: 0.15rem 0.6rem; border-radius: 999px; font-weight: 700; }
.pill-amber { background: #E6D3B1; color: #6E4714; } .pill-olive { background: #D2DFC9; color: #3A4D2F; } .pill-terracotta { background: #E5CBC0; color: #753726; } .pill-slate { background: #D2DAE3; color: #334155; }
.kpi-num { font-size: 1.85rem; font-weight: 700; color: #231F1D; margin: 0.6rem 0 0.4rem; }
.kpi-num small { font-size: 0.92rem; font-weight: 500; color: #5C534B; }
.mini-spark { width: 100%; height: 28px; }

/* Review Compare Cards */
.review-compare-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
@media (max-width: 768px) { .review-compare-grid { grid-template-columns: 1fr; } }
.rc-card { border-radius: 14px; padding: 1.4rem 1.6rem; border: 1px solid #C9BDA9; }
.rc-product { background: #F5ECD9; }
.rc-delivery { background: #E9EFE4; }
.rc-badge { display: inline-block; background: #26221F; color: #F7F4ED; font-size: 0.82rem; font-weight: 700; padding: 0.2rem 0.75rem; border-radius: 999px; margin-bottom: 0.75rem; }
.rc-score-row { display: flex; align-items: center; gap: 1.15rem; }
.rc-big-num { font-size: 2.6rem; font-weight: 700; color: #231F1D; line-height: 1; }
.rc-stars { font-size: 1.3rem; color: #C5892F; letter-spacing: 0.08em; }
.rc-sub { font-size: 0.88rem; color: #4E4640; margin-top: 0.2rem; }

.col-product-review { background: #EFE3CE !important; color: #5B3A0E !important; }
.col-delivery-review { background: #DCE6D5 !important; color: #2D3E23 !important; }
.cell-product-review { background: rgba(245, 236, 217, 0.45); }
.cell-delivery-review { background: rgba(233, 239, 228, 0.45); }
.star-display { color: #C5892F; font-size: 1.02rem; }
.star-display strong { color: #231F1D; font-size: 0.88rem; }
.comment-display { font-size: 0.88rem; color: #3D3631; margin-top: 0.25rem; }

.cancel-note-cell { margin-top: 0.35rem; font-size: 0.82rem; color: #8C3B32; background: #F5E3DF; padding: 0.25rem 0.55rem; border-radius: 6px; border: 1px solid #E5C1B9; }
.empty-note { text-align: center; padding: 2rem; color: #5C534B; }

.analytics-grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: 1.35rem; }
@media (max-width: 1024px) { .analytics-grid { grid-template-columns: 1fr; } }

.panel { background: #F7F4ED; border: 1px solid #D5CBB9; border-radius: 14px; padding: 1.5rem; box-shadow: 0 2px 10px rgba(35, 31, 29, 0.04); }
.panel-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.2rem; }
.panel-head h3 { font-size: 1.15rem; color: #231F1D; font-weight: 700; }
.panel-hint { font-size: 0.88rem; color: #5C534B; display: block; margin-top: 0.15rem; }

.bs-list { display: flex; flex-direction: column; gap: 0.85rem; }
.bs-item { display: flex; align-items: center; gap: 0.85rem; padding: 0.8rem; background: #EFE9DD; border: 1px solid #DCD2C0; border-radius: 10px; }
.bs-rank { width: 30px; height: 30px; border-radius: 8px; background: #26221F; color: #F7F4ED; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.9rem; }
.bs-body { flex: 1; }
.bs-title-row { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem; font-size: 0.98rem; color: #231F1D; }
.progress-bg { height: 8px; background: #D9CFC0; border-radius: 999px; overflow: hidden; }
.progress-fill { height: 100%; background: #8F5E1E; border-radius: 999px; }
.bs-val { text-align: right; font-size: 0.88rem; color: #5C534B; }
.bs-val strong { display: block; color: #231F1D; font-size: 1rem; }

.donut-wrap { display: flex; flex-direction: column; align-items: center; gap: 1.25rem; padding: 0.5rem 0; }
.donut-ring { width: 162px; height: 162px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.donut-hole { width: 106px; height: 106px; border-radius: 50%; background: #F7F4ED; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.hole-num { font-size: 1.5rem; font-weight: 700; color: #231F1D; line-height: 1.1; }
.hole-lbl { font-size: 0.82rem; color: #5C534B; }
.legend-list { width: 100%; display: flex; flex-direction: column; gap: 0.55rem; }
.legend-row { display: flex; justify-content: space-between; align-items: center; font-size: 0.94rem; padding: 0.45rem 0.75rem; background: #EFE9DD; border-radius: 8px; }
.legend-left { display: flex; align-items: center; gap: 0.55rem; color: #231F1D; font-weight: 500; }
.dot-color { width: 11px; height: 11px; border-radius: 50%; }
.legend-right { color: #231F1D; } .legend-right small { color: #5C534B; margin-left: 0.25rem; }

.timeline-list { display: flex; flex-direction: column; gap: 0.85rem; }
.tl-row { display: flex; gap: 0.75rem; align-items: flex-start; }
.tl-dot { width: 11px; height: 11px; border-radius: 50%; margin-top: 0.45rem; background: #756B62; flex-shrink: 0; }
.tl-dot.REGISTER { background: #536846; } .tl-dot.ROLE_CHANGE { background: #8F5E1E; } .tl-dot.LOGIN { background: #475569; }
.tl-title { font-size: 0.95rem; color: #231F1D; } .tl-meta { font-size: 0.82rem; color: #5C534B; }

.table-scroll { overflow-x: auto; }
.calm-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 0.95rem; }
.calm-table th { padding: 0.8rem 0.9rem; background: #DFD6C7; color: #231F1D; font-weight: 700; border-bottom: 2px solid #C9BDA9; }
.calm-table td { padding: 0.85rem 0.9rem; border-bottom: 1px solid #DFD6C7; color: #231F1D; vertical-align: top; }
.sub-line { font-size: 0.85rem; color: #5C534B; margin-top: 0.2rem; }
.preline-desc { white-space: pre-line; line-height: 1.55; max-width: 440px; }
.muted-cell { font-size: 0.86rem; color: #5C534B; white-space: nowrap; }

.code-pill { background: #26221F; color: #D4AF6A; padding: 0.2rem 0.65rem; border-radius: 6px; letter-spacing: 0.06em; font-size: 0.9rem; }
.soft-tag { background: #DFD6C7; color: #231F1D; padding: 0.2rem 0.65rem; border-radius: 999px; font-size: 0.82rem; font-weight: 600; white-space: nowrap; }
.st-pill { display: inline-block; padding: 0.2rem 0.7rem; border-radius: 999px; font-size: 0.82rem; font-weight: 700; white-space: nowrap; }
.tone-olive { background: #D7E3CF; color: #36492B; } .tone-amber { background: #EEDBB8; color: #6E4714; } .tone-stone { background: #DFD6C7; color: #3D3631; } .tone-rose { background: #ECD0C9; color: #7C2D22; }

.cat-filter-group { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.cat-chip { background: #EFE9DD; border: 1px solid #C9BDA9; color: #3D3631; padding: 0.4rem 0.95rem; border-radius: 999px; cursor: pointer; font-family: inherit; font-size: 0.9rem; font-weight: 600; }
.cat-chip.active { background: #26221F; color: #F7F4ED; border-color: #26221F; }

.soft-input, .soft-select { background: #EFE9DD; border: 1px solid #BFAEA0; border-radius: 8px; padding: 0.55rem 0.8rem; font-family: inherit; font-size: 0.94rem; color: #231F1D; width: 100%; }
.soft-input:focus, .soft-select:focus { outline: none; border-color: #8F5E1E; background: #FAF7F2; }

.inv-add-layout { display: flex; flex-direction: column; gap: 1rem; }
.inv-top-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.85rem; }
.field-unit { display: flex; flex-direction: column; gap: 0.3rem; }
.field-unit label { font-size: 0.84rem; font-weight: 700; color: #4E4640; }

.desc-editor-box { display: flex; flex-direction: column; gap: 0.45rem; background: #EFE9DD; border: 1px solid #CFC3B0; border-radius: 12px; padding: 0.9rem 1rem; }
.desc-editor-toolbar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
.desc-editor-toolbar label { font-size: 0.9rem; font-weight: 700; color: #231F1D; }
.toolbar-btns { display: flex; gap: 0.45rem; flex-wrap: wrap; }
.btn-mini-tool { background: #FAF7F2; color: #6E4714; border: 1px solid #C9B79C; border-radius: 6px; padding: 0.25rem 0.65rem; font-size: 0.82rem; font-weight: 700; cursor: pointer; transition: background 0.15s ease; }
.btn-mini-tool:hover { background: #E6D8C0; }

.desc-textarea-large {
  width: 100%;
  min-height: 135px;
  background: #FFFFFF;
  border: 1.5px solid #8F5E1E;
  border-radius: 10px;
  padding: 0.8rem 1rem;
  font-size: 0.95rem;
  line-height: 1.65;
  color: #231F1D;
  resize: vertical;
  white-space: pre-wrap;
}
.desc-textarea-large:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(143, 94, 30, 0.15);
}

.inv-submit-row { display: flex; justify-content: flex-end; }
.btn-save-large { padding: 0.68rem 1.8rem; font-size: 0.98rem; }

.form-grid-add { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.8rem; }
.span-2 { grid-column: span 2; }
@media (max-width: 640px) { .span-2 { grid-column: span 1; } }

.inline-ctrl { display: flex; gap: 0.45rem; align-items: center; }
.stock-box { width: 68px; padding: 0.35rem 0.5rem; border: 1px solid #BFAEA0; background: #EFE9DD; border-radius: 6px; font-family: inherit; font-size: 0.94rem; }

.btn-calm-primary { background: #26221F; color: #F7F4ED; border: none; padding: 0.55rem 1.2rem; border-radius: 8px; cursor: pointer; font-family: inherit; font-size: 0.95rem; font-weight: 600; }
.btn-calm-primary:hover { background: #3B342F; }
.btn-soft { background: #DFD6C7; color: #231F1D; border: 1px solid #C5B8A3; padding: 0.4rem 0.85rem; border-radius: 8px; cursor: pointer; font-family: inherit; font-size: 0.88rem; font-weight: 600; text-decoration: none; }
.btn-soft-amber { background: #EEDBB8; color: #6E4714; border: 1px solid #D5BA8A; padding: 0.35rem 0.75rem; border-radius: 6px; cursor: pointer; font-family: inherit; font-size: 0.86rem; font-weight: 700; white-space: nowrap; }
.btn-soft-danger { background: #ECD0C9; color: #7C2D22; border: 1px solid #D4ACA2; padding: 0.35rem 0.75rem; border-radius: 6px; cursor: pointer; font-family: inherit; font-size: 0.86rem; font-weight: 700; white-space: nowrap; }
.link-btn { background: none; border: none; color: #8F5E1E; cursor: pointer; font-family: inherit; font-size: 0.9rem; font-weight: 700; }

.modal-backdrop { position: fixed; inset: 0; background: rgba(35, 31, 29, 0.55); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-card { background: #F7F4ED; border: 2px solid #C9BDA9; width: 100%; max-width: 560px; border-radius: 14px; padding: 1.5rem; max-height: 92vh; overflow-y: auto; }
.modal-card-wide { max-width: 680px; }
.modal-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.85rem; border-bottom: 1px solid #D5CBB9; margin-bottom: 1rem; }
.close-btn { background: none; border: none; font-size: 1.6rem; cursor: pointer; color: #5C534B; }
.edit-form { display: flex; flex-direction: column; gap: 0.85rem; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
@media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
.form-field { display: flex; flex-direction: column; gap: 0.3rem; }
.form-field label { font-size: 0.9rem; font-weight: 700; color: #3D3631; }
.modal-actions { display: flex; justify-content: flex-end; gap: 0.65rem; margin-top: 0.5rem; padding-top: 0.85rem; border-top: 1px solid #D5CBB9; }
</style>