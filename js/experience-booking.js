/* ============================================
   Experience Booking Flow (3 Steps)
   ============================================ */

var ExperienceBooking = {
  currentStep: 1,
  experienceId: null,
  data: {},

  init: function(experienceId) {
    var self = this;
    this.experienceId = experienceId;
    this.currentStep = 1;
    this.data = {};

    var exp = Utils.getExperience(experienceId);
    if (!exp) {
      Router.navigate('#/');
      return;
    }

    // Populate header
    document.getElementById('exp-emoji').textContent = exp.image ? '' : exp.emoji;
    document.getElementById('exp-name').textContent = exp.name;
    document.getElementById('exp-type-badge').textContent = exp.type;
    document.getElementById('exp-duration').textContent = exp.duration;
    document.getElementById('exp-price').textContent = exp.price;
    document.getElementById('exp-description').textContent = exp.description;

    // Set gradient on header, with image background if available
    var expHeader = document.getElementById('exp-header');
    if (exp.image) {
      expHeader.style.background = 'url(' + exp.image + ') center/cover no-repeat';
    } else {
      expHeader.style.background = exp.gradient;
    }

    // Set min date on date picker
    var dateInput = document.getElementById('exp-date');
    if (dateInput) {
      dateInput.min = Utils.getMinDate();
      dateInput.value = Utils.getTomorrowDate();
    }

    // Reset form fields
    var timeSelect = document.getElementById('exp-time');
    if (timeSelect) timeSelect.value = '';
    var partSelect = document.getElementById('exp-participants');
    if (partSelect) partSelect.value = '';
    var reqField = document.getElementById('exp-requests');
    if (reqField) reqField.value = '';
    var nameField = document.getElementById('exp-contact-name');
    if (nameField) nameField.value = '';
    var emailField = document.getElementById('exp-contact-email');
    if (emailField) emailField.value = '';
    var phoneField = document.getElementById('exp-contact-phone');
    if (phoneField) phoneField.value = '';

    // Reset steps
    this.showStep(1);
    this.bindEvents();
  },

  showStep: function(step) {
    this.currentStep = step;
    Components.updateStepper('exp-stepper', step);

    // Hide all steps
    document.querySelectorAll('.experience-booking__step').forEach(function(s) {
      s.classList.remove('active');
    });

    // Show current step
    var stepEl = document.getElementById('exp-step-' + step);
    if (stepEl) stepEl.classList.add('active');
  },

  bindEvents: function() {
    var self = this;

    // Step 1 → Step 2
    var next1 = document.getElementById('exp-next-1');
    if (next1) {
      next1.onclick = function() { self.goToStep2(); };
    }

    // Step 2 → Back to Step 1
    var back2 = document.getElementById('exp-back-2');
    if (back2) {
      back2.onclick = function() { self.showStep(1); };
    }

    // Step 2 → Step 3 (confirm)
    var confirmBtn = document.getElementById('exp-confirm');
    if (confirmBtn) {
      confirmBtn.onclick = function() { self.confirmBooking(); };
    }
  },

  goToStep2: function() {
    // Validate step 1
    var valid = Utils.validateRequired([
      { id: 'exp-date' },
      { id: 'exp-time' },
      { id: 'exp-participants' }
    ]);

    if (!valid) {
      Utils.showToast('Please fill in all required fields', 'error');
      return;
    }

    // Collect data
    this.data.date = document.getElementById('exp-date').value;
    this.data.time = document.getElementById('exp-time').value;
    this.data.participants = document.getElementById('exp-participants').value;
    this.data.requests = document.getElementById('exp-requests').value;

    var exp = Utils.getExperience(this.experienceId);

    // Render summary
    var summary = document.getElementById('exp-summary');
    var requestsRow = this.data.requests
      ? '<div class="reservation__summary-row">' +
          '<span>Special Requests</span>' +
          '<span>' + this.data.requests + '</span>' +
        '</div>'
      : '';

    summary.innerHTML =
      '<h3>Booking Summary</h3>' +
      '<div class="reservation__summary-row">' +
        '<span>Experience</span>' +
        '<span>' + exp.name + '</span>' +
      '</div>' +
      '<div class="reservation__summary-row">' +
        '<span>Type</span>' +
        '<span>' + exp.type + '</span>' +
      '</div>' +
      '<div class="reservation__summary-row">' +
        '<span>Date</span>' +
        '<span>' + Utils.formatDate(this.data.date) + '</span>' +
      '</div>' +
      '<div class="reservation__summary-row">' +
        '<span>Time</span>' +
        '<span>' + Utils.formatTime(this.data.time) + '</span>' +
      '</div>' +
      '<div class="reservation__summary-row">' +
        '<span>Participants</span>' +
        '<span>' + this.data.participants + (parseInt(this.data.participants) === 1 ? ' Person' : ' People') + '</span>' +
      '</div>' +
      '<div class="reservation__summary-row">' +
        '<span>Duration</span>' +
        '<span>' + exp.duration + '</span>' +
      '</div>' +
      '<div class="reservation__summary-row">' +
        '<span>Price</span>' +
        '<span>' + exp.price + '</span>' +
      '</div>' +
      requestsRow;

    this.showStep(2);
  },

  confirmBooking: function() {
    // Validate contact info
    var valid = Utils.validateRequired([
      { id: 'exp-contact-name' },
      { id: 'exp-contact-email' },
      { id: 'exp-contact-phone' }
    ]);

    if (!valid) {
      Utils.showToast('Please fill in your contact information', 'error');
      return;
    }

    this.data.name = document.getElementById('exp-contact-name').value;
    this.data.email = document.getElementById('exp-contact-email').value;
    this.data.phone = document.getElementById('exp-contact-phone').value;

    var exp = Utils.getExperience(this.experienceId);
    var confirmNum = Utils.generateConfirmation();

    // Render success
    var successEl = document.getElementById('exp-success');
    successEl.innerHTML = Components.successScreen(
      '🎉',
      'Booking Confirmed!',
      'Your ' + exp.name + ' experience is booked',
      [
        { label: 'Confirmation #', value: confirmNum },
        { label: 'Experience', value: exp.name },
        { label: 'Type', value: exp.type },
        { label: 'Date', value: Utils.formatDate(this.data.date) },
        { label: 'Time', value: Utils.formatTime(this.data.time) },
        { label: 'Participants', value: this.data.participants + (parseInt(this.data.participants) === 1 ? ' Person' : ' People') },
        { label: 'Duration', value: exp.duration },
        { label: 'Name', value: this.data.name },
        { label: 'Email', value: this.data.email }
      ],
      [
        { id: 'exp-back-home', text: 'Back to Explore', class: 'btn--outline btn--lg' },
        { id: 'exp-book-another', text: 'Book Another', class: 'btn--primary btn--lg' }
      ]
    );

    this.showStep(3);
    Utils.showToast('Experience booking confirmed!');

    // Bind success buttons
    setTimeout(function() {
      var backHome = document.getElementById('exp-back-home');
      if (backHome) {
        backHome.onclick = function() { Router.navigate('#/'); };
      }

      var bookAnother = document.getElementById('exp-book-another');
      if (bookAnother) {
        bookAnother.onclick = function() { Router.navigate('#/'); };
      }
    }, 100);
  }
};
