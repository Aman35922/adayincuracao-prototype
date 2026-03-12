/* ============================================
   Ordering Flow (4 Steps) - Take-Out & Delivery
   ============================================ */

var Order = {
  currentStep: 1,
  restaurantId: null,
  orderType: 'takeout', // 'takeout' or 'delivery'
  cart: {}, // { itemId: quantity }
  selectedPayment: 'card',

  DELIVERY_FEE: 7.50,
  TAX_RATE: 0.06,

  init(restaurantId, type) {
    this.restaurantId = restaurantId;
    this.orderType = type || 'takeout';
    this.currentStep = 1;
    this.cart = {};
    this.selectedPayment = 'card';

    const restaurant = Utils.getRestaurant(restaurantId);
    if (!restaurant) {
      Router.navigate('#/');
      return;
    }

    // Header info
    document.getElementById('order-title').textContent =
      this.orderType === 'delivery' ? 'Order Delivery' : 'Order Take-Out';
    document.getElementById('order-restaurant-name').textContent = restaurant.name;

    const typeBadge = document.getElementById('order-type-badge');
    typeBadge.innerHTML = this.orderType === 'delivery'
      ? '<span class="badge badge--secondary">🛵 Delivery</span>'
      : '<span class="badge badge--primary">🥡 Take-Out</span>';

    // Reset and show step 1
    this.showStep(1);
    this.renderMenuTabs();
    this.renderMenuItems('starters');
    this.updateCartBar();
  },

  showStep(step) {
    this.currentStep = step;
    Components.updateStepper('order-stepper', step);

    document.querySelectorAll('.order-page__step').forEach(s => {
      s.classList.remove('active');
    });

    const stepEl = document.getElementById(`order-step-${step}`);
    if (stepEl) stepEl.classList.add('active');

    // Show/hide cart bar only on step 1
    const cartBar = document.getElementById('cart-bar');
    if (cartBar) {
      cartBar.classList.toggle('visible', step === 1 && this.getCartCount() > 0);
    }
  },

  // ---- Menu Tabs ----
  renderMenuTabs() {
    const tabs = document.getElementById('menu-tabs');
    if (!tabs) return;

    tabs.innerHTML = MENU_CATEGORIES.map(cat =>
      `<button class="menu-tab${cat.id === 'starters' ? ' active' : ''}" data-category="${cat.id}">
        ${cat.emoji} ${cat.label}
      </button>`
    ).join('');

    tabs.addEventListener('click', (e) => {
      const tab = e.target.closest('.menu-tab');
      if (!tab) return;

      tabs.querySelectorAll('.menu-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      this.renderMenuItems(tab.dataset.category);
    });
  },

  // ---- Menu Items ----
  _menuListenerBound: false,

  renderMenuItems(category) {
    const restaurant = Utils.getRestaurant(this.restaurantId);
    if (!restaurant) return;

    const container = document.getElementById('menu-items-list');
    const items = restaurant.menu.filter(m => m.category === category);

    container.innerHTML = items.map(item =>
      Components.menuItemOrder(item, this.cart[item.id] || 0)
    ).join('');

    // Bind item actions (once only)
    if (!this._menuListenerBound) {
      this._menuListenerBound = true;
      container.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;

        const action = btn.dataset.action;
        const itemId = parseInt(btn.dataset.itemId);

        if (action === 'add' || action === 'increase') {
          this.cart[itemId] = (this.cart[itemId] || 0) + 1;
          Utils.showToast('Item added to cart', 'info');
        } else if (action === 'decrease') {
          if (this.cart[itemId] > 1) {
            this.cart[itemId]--;
          } else {
            delete this.cart[itemId];
          }
        }

        // Re-render current tab
        const activeTab = document.querySelector('.menu-tab.active');
        if (activeTab) this.renderMenuItems(activeTab.dataset.category);
        this.updateCartBar();
      });
    }
  },

  // ---- Cart Bar ----
  updateCartBar() {
    const count = this.getCartCount();
    const total = this.getSubtotal();

    const countEl = document.getElementById('cart-count');
    const totalEl = document.getElementById('cart-total');
    const cartBar = document.getElementById('cart-bar');
    const cartBtn = document.getElementById('cart-bar-btn');

    if (countEl) countEl.textContent = count;
    if (totalEl) totalEl.textContent = Utils.formatPrice(total);
    if (cartBar) cartBar.classList.toggle('visible', count > 0 && this.currentStep === 1);

    if (cartBtn) {
      cartBtn.onclick = () => {
        if (count > 0) {
          this.renderCartReview();
          this.showStep(2);
        }
      };
    }
  },

  // ---- Cart Helpers ----
  getCartCount() {
    return Object.values(this.cart).reduce((sum, qty) => sum + qty, 0);
  },

  getSubtotal() {
    const restaurant = Utils.getRestaurant(this.restaurantId);
    if (!restaurant) return 0;

    let total = 0;
    for (const [itemId, qty] of Object.entries(this.cart)) {
      const item = restaurant.menu.find(m => m.id === parseInt(itemId));
      if (item) total += item.price * qty;
    }
    return total;
  },

  getCartItems() {
    const restaurant = Utils.getRestaurant(this.restaurantId);
    if (!restaurant) return [];

    const items = [];
    for (const [itemId, qty] of Object.entries(this.cart)) {
      const item = restaurant.menu.find(m => m.id === parseInt(itemId));
      if (item) items.push({ ...item, qty });
    }
    return items;
  },

  // ---- Step 2: Cart Review ----
  renderCartReview() {
    const container = document.getElementById('cart-review-content');
    const items = this.getCartItems();

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-cart">
          <div class="empty-cart__icon">🛒</div>
          <p class="empty-cart__text">Your cart is empty</p>
          <p class="empty-cart__hint">Go back to the menu to add items</p>
          <button class="btn btn--primary" style="margin-top: var(--space-4);" id="cart-back-menu">Back to Menu</button>
        </div>
      `;
      setTimeout(() => {
        const btn = document.getElementById('cart-back-menu');
        if (btn) btn.onclick = () => this.showStep(1);
      }, 50);
      return;
    }

    const subtotal = this.getSubtotal();
    const tax = subtotal * this.TAX_RATE;
    const deliveryFee = this.orderType === 'delivery' ? this.DELIVERY_FEE : 0;
    const grandTotal = subtotal + tax + deliveryFee;

    const itemRows = items.map(item => `
      <div class="cart-review__item">
        <span class="menu-item__emoji" style="font-size:1.5rem;">${item.emoji}</span>
        <div class="cart-review__item-info">
          <div class="cart-review__item-name">${item.name}</div>
          <div class="cart-review__item-price">${Utils.formatPrice(item.price)} each</div>
        </div>
        <div class="qty-control">
          <button class="qty-control__btn" data-cart-action="decrease" data-item-id="${item.id}">−</button>
          <span class="qty-control__count">${item.qty}</span>
          <button class="qty-control__btn" data-cart-action="increase" data-item-id="${item.id}">+</button>
        </div>
        <span class="cart-review__item-total">${Utils.formatPrice(item.price * item.qty)}</span>
      </div>
    `).join('');

    container.innerHTML = `
      <div class="cart-review">
        ${itemRows}
        <div class="cart-review__totals">
          <div class="cart-review__total-row">
            <span>Subtotal</span>
            <span>${Utils.formatPrice(subtotal)}</span>
          </div>
          <div class="cart-review__total-row">
            <span>Tax (6%)</span>
            <span>${Utils.formatPrice(tax)}</span>
          </div>
          ${this.orderType === 'delivery' ? `
          <div class="cart-review__total-row">
            <span>Delivery Fee</span>
            <span>${Utils.formatPrice(deliveryFee)}</span>
          </div>` : ''}
          <div class="cart-review__total-row cart-review__total-row--grand">
            <span>Total</span>
            <span>${Utils.formatPrice(grandTotal)}</span>
          </div>
        </div>
      </div>
      <div style="display:flex;gap:var(--space-3);margin-top:var(--space-6);">
        <button class="btn btn--ghost btn--lg" id="cart-review-back" style="flex:1;">Back to Menu</button>
        <button class="btn btn--primary btn--lg" id="cart-review-checkout" style="flex:2;">Proceed to Checkout</button>
      </div>
    `;

    // Bind qty controls in cart review
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cart-action]');
      if (!btn) return;

      const action = btn.dataset.cartAction;
      const itemId = parseInt(btn.dataset.itemId);

      if (action === 'increase') {
        this.cart[itemId] = (this.cart[itemId] || 0) + 1;
      } else if (action === 'decrease') {
        if (this.cart[itemId] > 1) {
          this.cart[itemId]--;
        } else {
          delete this.cart[itemId];
        }
      }

      this.renderCartReview();
      this.updateCartBar();
    });

    // Bind nav buttons
    setTimeout(() => {
      const backBtn = document.getElementById('cart-review-back');
      if (backBtn) backBtn.onclick = () => {
        this.showStep(1);
        const activeTab = document.querySelector('.menu-tab.active');
        if (activeTab) this.renderMenuItems(activeTab.dataset.category);
      };

      const checkoutBtn = document.getElementById('cart-review-checkout');
      if (checkoutBtn) checkoutBtn.onclick = () => {
        this.renderCheckout();
        this.showStep(3);
      };
    }, 50);
  },

  // ---- Step 3: Checkout ----
  renderCheckout() {
    const container = document.getElementById('checkout-content');
    const subtotal = this.getSubtotal();
    const tax = subtotal * this.TAX_RATE;
    const deliveryFee = this.orderType === 'delivery' ? this.DELIVERY_FEE : 0;
    const grandTotal = subtotal + tax + deliveryFee;

    const deliveryFields = this.orderType === 'delivery' ? `
      <div class="checkout-section">
        <h3 class="checkout-section__title">Delivery Address</h3>
        <div class="form-group">
          <label class="form-label" for="delivery-address">Street Address</label>
          <input type="text" class="form-input" id="delivery-address" placeholder="123 Beach Road">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="delivery-area">Area / Neighborhood</label>
            <input type="text" class="form-input" id="delivery-area" placeholder="Pietermaai">
          </div>
          <div class="form-group">
            <label class="form-label" for="delivery-notes">Delivery Notes</label>
            <input type="text" class="form-input" id="delivery-notes" placeholder="Gate code, landmarks...">
          </div>
        </div>
      </div>
    ` : '';

    container.innerHTML = `
      ${deliveryFields}
      <div class="checkout-section">
        <h3 class="checkout-section__title">Contact Information</h3>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="order-name">Full Name</label>
            <input type="text" class="form-input" id="order-name" placeholder="John Doe">
          </div>
          <div class="form-group">
            <label class="form-label" for="order-phone">Phone</label>
            <input type="tel" class="form-input" id="order-phone" placeholder="+5999 XXX XXXX">
          </div>
        </div>
      </div>

      <div class="checkout-section">
        <h3 class="checkout-section__title">Payment Method</h3>
        <div class="payment-methods" id="payment-methods">
          <div class="payment-method selected" data-payment="card">
            <div class="payment-method__icon">💳</div>
            <div class="payment-method__name">Credit Card</div>
          </div>
          <div class="payment-method" data-payment="cash">
            <div class="payment-method__icon">💵</div>
            <div class="payment-method__name">Cash</div>
          </div>
          <div class="payment-method" data-payment="online">
            <div class="payment-method__icon">📱</div>
            <div class="payment-method__name">Online Pay</div>
          </div>
        </div>
      </div>

      <div class="checkout-section">
        <h3 class="checkout-section__title">Order Summary</h3>
        <div class="cart-review__totals" style="background: transparent; padding: 0;">
          <div class="cart-review__total-row">
            <span>${this.getCartCount()} items</span>
            <span>${Utils.formatPrice(subtotal)}</span>
          </div>
          <div class="cart-review__total-row">
            <span>Tax (6%)</span>
            <span>${Utils.formatPrice(tax)}</span>
          </div>
          ${this.orderType === 'delivery' ? `
          <div class="cart-review__total-row">
            <span>Delivery Fee</span>
            <span>${Utils.formatPrice(deliveryFee)}</span>
          </div>` : ''}
          <div class="cart-review__total-row cart-review__total-row--grand">
            <span>Total</span>
            <span>${Utils.formatPrice(grandTotal)}</span>
          </div>
        </div>
      </div>

      <div style="display:flex;gap:var(--space-3);margin-top:var(--space-4);">
        <button class="btn btn--ghost btn--lg" id="checkout-back" style="flex:1;">Back</button>
        <button class="btn btn--secondary btn--lg" id="checkout-place" style="flex:2;">Place Order - ${Utils.formatPrice(grandTotal)}</button>
      </div>
    `;

    // Payment method selection
    const paymentMethods = container.querySelector('#payment-methods');
    if (paymentMethods) {
      paymentMethods.addEventListener('click', (e) => {
        const method = e.target.closest('.payment-method');
        if (!method) return;
        paymentMethods.querySelectorAll('.payment-method').forEach(m => m.classList.remove('selected'));
        method.classList.add('selected');
        this.selectedPayment = method.dataset.payment;
      });
    }

    // Nav buttons
    setTimeout(() => {
      const backBtn = document.getElementById('checkout-back');
      if (backBtn) backBtn.onclick = () => {
        this.renderCartReview();
        this.showStep(2);
      };

      const placeBtn = document.getElementById('checkout-place');
      if (placeBtn) placeBtn.onclick = () => this.placeOrder();
    }, 50);
  },

  // ---- Step 4: Place Order ----
  placeOrder() {
    // Validate required fields
    const requiredFields = [
      { id: 'order-name' },
      { id: 'order-phone' },
    ];

    if (this.orderType === 'delivery') {
      requiredFields.push({ id: 'delivery-address' });
    }

    const valid = Utils.validateRequired(requiredFields);
    if (!valid) {
      Utils.showToast('Please fill in all required fields', 'error');
      return;
    }

    const restaurant = Utils.getRestaurant(this.restaurantId);
    const orderNum = Utils.generateConfirmation();
    const estimatedTime = Utils.getEstimatedTime(this.orderType);
    const subtotal = this.getSubtotal();
    const tax = subtotal * this.TAX_RATE;
    const deliveryFee = this.orderType === 'delivery' ? this.DELIVERY_FEE : 0;
    const grandTotal = subtotal + tax + deliveryFee;

    const details = [
      { label: 'Order #', value: orderNum },
      { label: 'Restaurant', value: restaurant.name },
      { label: 'Type', value: this.orderType === 'delivery' ? '🛵 Delivery' : '🥡 Take-Out' },
      { label: 'Items', value: `${this.getCartCount()} items` },
      { label: 'Total', value: Utils.formatPrice(grandTotal) },
      { label: 'Payment', value: this.selectedPayment === 'card' ? '💳 Credit Card' : this.selectedPayment === 'cash' ? '💵 Cash' : '📱 Online Pay' },
      { label: 'Estimated Time', value: estimatedTime },
    ];

    const successEl = document.getElementById('order-success');
    successEl.innerHTML = Components.successScreen(
      '🎉',
      'Order Placed!',
      `Your ${this.orderType === 'delivery' ? 'delivery' : 'take-out'} order from ${restaurant.name} is being prepared`,
      details,
      [
        { id: 'order-back-home', text: 'Back to Restaurants', class: 'btn--outline btn--lg' },
        { id: 'order-new-order', text: 'New Order', class: 'btn--primary btn--lg' },
      ]
    );

    this.showStep(4);
    Utils.showToast('Order placed successfully!');

    // Bind success buttons
    setTimeout(() => {
      const backHome = document.getElementById('order-back-home');
      if (backHome) backHome.onclick = () => Router.navigate('#/');

      const newOrder = document.getElementById('order-new-order');
      if (newOrder) newOrder.onclick = () => Router.navigate(`#/restaurant/${this.restaurantId}`);
    }, 100);
  }
};
