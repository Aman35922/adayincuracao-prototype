/* ============================================
   Reservation Flow (3 Steps)
   ============================================ */

var Reservation = {
  currentStep: 1,
  restaurantId: null,
  data: {},

  init(restaurantId) {
    this.restaurantId = restaurantId;
    this.currentStep = 1;
    this.data = {};

    const restaurant = Utils.getRestaurant(restaurantId);
    if (!restaurant) {
      Router.navigate('#/');
      return;
    }

    // Set restaurant name
    document.getElementById('reserve-restaurant-name').textContent = restaurant.name;

    // Set min date on date picker
    const dateInput = document.getElementById('reserve-date');
    if (dateInput) {
      dateInput.min = Utils.getMinDate();
      dateInput.value = Utils.getTomorrowDate();
    }

    // Reset steps
    this.showStep(1);
    this.bindEvents();
  },

  showStep(step) {
    this.currentStep = step;
    Components.updateStepper('reserve-stepper', step);

    // Hide all steps
    document.querySelectorAll('.reservation__step').forEach(s => {
      s.classList.remove('active');
    });

    // Show current step
    const stepEl = document.getElementById(`reserve-step-${step}`);
    if (stepEl) stepEl.classList.add('active');
  },

  bindEvents() {
    // Step 1 → Step 2
    const next1 = document.getElementById('reserve-next-1');
    if (next1) {
      next1.onclick = () => this.goToStep2();
    }

    // Step 2 → Back to Step 1
    const back2 = document.getElementById('reserve-back-2');
    if (back2) {
      back2.onclick = () => this.showStep(1);
    }

    // Step 2 → Step 3 (confirm)
    const confirm = document.getElementById('reserve-confirm');
    if (confirm) {
      confirm.onclick = () => this.confirmReservation();
    }
  },

  goToStep2() {
    // Validate step 1
    const valid = Utils.validateRequired([
      { id: 'reserve-date' },
      { id: 'reserve-time' },
      { id: 'reserve-party' }
    ]);

    if (!valid) {
      Utils.showToast('Please fill in all required fields', 'error');
      return;
    }

    // Collect data
    this.data.date = document.getElementById('reserve-date').value;
    this.data.time = document.getElementById('reserve-time').value;
    this.data.party = document.getElementById('reserve-party').value;
    this.data.requests = document.getElementById('reserve-requests').value;

    const restaurant = Utils.getRestaurant(this.restaurantId);

    // Render summary
    const summary = document.getElementById('reserve-summary');
    summary.innerHTML = `
      <h3>Reservation Summary</h3>
      <div class="reservation__summary-row">
        <span>Restaurant</span>
        <span>${restaurant.name}</span>
      </div>
      <div class="reservation__summary-row">
        <span>Date</span>
        <span>${Utils.formatDate(this.data.date)}</span>
      </div>
      <div class="reservation__summary-row">
        <span>Time</span>
        <span>${Utils.formatTime(this.data.time)}</span>
      </div>
      <div class="reservation__summary-row">
        <span>Party Size</span>
        <span>${this.data.party} ${parseInt(this.data.party) === 1 ? 'Guest' : 'Guests'}</span>
      </div>
      ${this.data.requests ? `
      <div class="reservation__summary-row">
        <span>Special Requests</span>
        <span>${this.data.requests}</span>
      </div>` : ''}
    `;

    this.showStep(2);
  },

  confirmReservation() {
    // Validate contact info
    const valid = Utils.validateRequired([
      { id: 'reserve-name' },
      { id: 'reserve-email' },
      { id: 'reserve-phone' }
    ]);

    if (!valid) {
      Utils.showToast('Please fill in your contact information', 'error');
      return;
    }

    this.data.name = document.getElementById('reserve-name').value;
    this.data.email = document.getElementById('reserve-email').value;
    this.data.phone = document.getElementById('reserve-phone').value;

    const restaurant = Utils.getRestaurant(this.restaurantId);
    const confirmNum = Utils.generateConfirmation();

    // Render success
    const successEl = document.getElementById('reserve-success');
    successEl.innerHTML = Components.successScreen(
      '🎉',
      'Reservation Confirmed!',
      `Your table at ${restaurant.name} is booked`,
      [
        { label: 'Confirmation #', value: confirmNum },
        { label: 'Date', value: Utils.formatDate(this.data.date) },
        { label: 'Time', value: Utils.formatTime(this.data.time) },
        { label: 'Party Size', value: `${this.data.party} Guests` },
        { label: 'Name', value: this.data.name },
        { label: 'Email', value: this.data.email },
      ],
      [
        { id: 'reserve-back-home', text: 'Back to Restaurants', class: 'btn--outline btn--lg' },
        { id: 'reserve-view-detail', text: 'View Restaurant', class: 'btn--primary btn--lg' },
      ]
    );

    this.showStep(3);
    Utils.showToast('Reservation confirmed!');

    // Bind success buttons
    setTimeout(() => {
      const backHome = document.getElementById('reserve-back-home');
      if (backHome) backHome.onclick = () => Router.navigate('#/');

      const viewDetail = document.getElementById('reserve-view-detail');
      if (viewDetail) viewDetail.onclick = () => Router.navigate(`#/restaurant/${this.restaurantId}`);
    }, 100);
  }
};
