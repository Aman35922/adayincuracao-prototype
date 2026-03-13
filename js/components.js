/* ============================================
   Reusable Render Functions
   ============================================ */

var Components = {

  /**
   * Restaurant card for discovery grid
   */
  restaurantCard: function(restaurant) {
    var card = document.createElement('div');
    card.className = 'card';

    var comingSoonBadge = restaurant.comingSoon
      ? '<span class="badge badge--coming-soon">Coming Soon</span>'
      : '';

    var cuisineTags = restaurant.cuisine
      .map(function(c) { return '<span class="badge badge--primary">' + c + '</span>'; })
      .join(' ');

    card.innerHTML =
      '<div class="card__image">' +
        '<div class="card__image-gradient" style="background:' + restaurant.gradient + '"></div>' +
        (restaurant.image ? '<img class="card__image-photo" src="' + restaurant.image + '" alt="' + restaurant.name + '" loading="lazy">' : '') +
        (comingSoonBadge ? '<div class="card__badge">' + comingSoonBadge + '</div>' : '') +
        '<div class="card__price-overlay">' + restaurant.priceRange + '</div>' +
      '</div>' +
      '<div class="card__body">' +
        '<h3 class="card__title">' + restaurant.name + '</h3>' +
        '<div class="card__subtitle">' +
          Utils.renderStars(restaurant.rating, restaurant.reviewCount) +
        '</div>' +
        '<div class="card__meta">' +
          '<span>' + cuisineTags + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="card__footer">' +
        '<span style="font-size:0.8rem;color:var(--text-muted);">' + restaurant.cuisine.join(' · ') + '</span>' +
        '<span style="font-size:0.875rem;color:var(--primary);font-weight:600;">' +
          'View Details &rarr;' +
        '</span>' +
      '</div>';

    card.addEventListener('click', function() {
      Router.navigate('#/restaurant/' + restaurant.id);
    });

    return card;
  },

  /**
   * Experience card for partner marketplace
   */
  experienceCard: function(exp) {
    var card = document.createElement('div');
    card.className = 'card';
    card.innerHTML =
      '<div class="card__image">' +
        '<div class="card__image-gradient" style="background:' + exp.gradient + '"></div>' +
        (exp.image ? '<img class="card__image-photo" src="' + exp.image + '" alt="' + exp.name + '" loading="lazy">' : '') +
        '<div class="card__badge"><span class="badge badge--secondary">' + exp.type + '</span></div>' +
      '</div>' +
      '<div class="card__body">' +
        '<h3 class="card__title">' + exp.name + '</h3>' +
        '<div class="card__subtitle" style="margin-bottom:0.5rem;">' + exp.description + '</div>' +
        '<div class="card__meta">' +
          '<span class="badge badge--primary">' + exp.duration + '</span>' +
          '<span style="font-weight:600;color:var(--primary-dark);">' + exp.price + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="card__footer">' +
        '<span class="badge badge--accent">Partner Experience</span>' +
        '<span style="font-size:0.875rem;color:var(--secondary);font-weight:600;cursor:pointer;">Book Now &rarr;</span>' +
      '</div>';

    card.addEventListener('click', function() {
      Router.navigate('#/experience/' + exp.id);
    });

    return card;
  },

  /**
   * Category pill
   */
  categoryPill: function(category, isActive) {
    var pill = document.createElement('button');
    pill.className = 'pill' + (isActive ? ' active' : '');
    pill.textContent = category.emoji + ' ' + category.label;
    pill.dataset.category = category.id;
    return pill;
  },

  /**
   * Action card (Reserve, Take-Out, Delivery, Contact)
   */
  actionCard: function(icon, title, desc, onClick, disabled) {
    var card = document.createElement('div');
    card.className = 'action-card' + (disabled ? ' coming-soon-overlay' : '');
    card.innerHTML =
      '<div class="action-card__icon">' + icon + '</div>' +
      '<h3 class="action-card__title">' + title + '</h3>' +
      '<p class="action-card__desc">' + desc + '</p>';
    if (!disabled && onClick) {
      card.addEventListener('click', onClick);
    }
    return card;
  },

  /**
   * Menu item row (for detail page preview)
   */
  menuItemPreview: function(item) {
    var imgHtml = item.image
      ? '<img class="menu-item__img" src="' + item.image + '" alt="' + item.name + '" loading="lazy">'
      : '<span class="menu-item__emoji">' + item.emoji + '</span>';
    return '<div class="menu-item">' +
      imgHtml +
      '<div class="menu-item__info">' +
        '<div class="menu-item__name">' + item.name + '</div>' +
        '<div class="menu-item__desc">' + item.description + '</div>' +
      '</div>' +
      '<span class="menu-item__price">' + Utils.formatPrice(item.price) + '</span>' +
    '</div>';
  },

  /**
   * Menu item row with add-to-cart (for order page)
   */
  menuItemOrder: function(item, qty) {
    var qtyControl = qty > 0
      ? '<div class="qty-control">' +
           '<button class="qty-control__btn" data-action="decrease" data-item-id="' + item.id + '">&minus;</button>' +
           '<span class="qty-control__count">' + qty + '</span>' +
           '<button class="qty-control__btn" data-action="increase" data-item-id="' + item.id + '">+</button>' +
         '</div>'
      : '<button class="btn btn--primary btn--sm" data-action="add" data-item-id="' + item.id + '">+ Add</button>';

    var imgHtml = item.image
      ? '<img class="menu-item__img" src="' + item.image + '" alt="' + item.name + '" loading="lazy">'
      : '<span class="menu-item__emoji">' + item.emoji + '</span>';

    return '<div class="menu-item">' +
      imgHtml +
      '<div class="menu-item__info">' +
        '<div class="menu-item__name">' + item.name + '</div>' +
        '<div class="menu-item__desc">' + item.description + '</div>' +
      '</div>' +
      '<div class="menu-item__actions">' +
        '<span class="menu-item__price">' + Utils.formatPrice(item.price) + '</span>' +
        qtyControl +
      '</div>' +
    '</div>';
  },

  /**
   * Stepper update
   */
  updateStepper: function(stepperId, currentStep) {
    var stepper = document.getElementById(stepperId);
    if (!stepper) return;

    var steps = stepper.querySelectorAll('.stepper__step');
    var lines = stepper.querySelectorAll('.stepper__line');

    steps.forEach(function(step, i) {
      var stepNum = i + 1;
      step.classList.remove('active', 'completed');

      if (stepNum < currentStep) {
        step.classList.add('completed');
        step.querySelector('.stepper__circle').innerHTML = '&#10003;';
      } else if (stepNum === currentStep) {
        step.classList.add('active');
        step.querySelector('.stepper__circle').textContent = stepNum;
      } else {
        step.querySelector('.stepper__circle').textContent = stepNum;
      }
    });

    lines.forEach(function(line, i) {
      line.classList.toggle('completed', i < currentStep - 1);
    });
  },

  /**
   * Success screen
   */
  successScreen: function(icon, title, subtitle, details, buttons) {
    var detailRows = '';
    if (details) {
      detailRows = details.map(function(d) {
        return '<div class="success-screen__detail-row">' +
          '<span>' + d.label + '</span>' +
          '<span>' + d.value + '</span>' +
        '</div>';
      }).join('');
    }

    var buttonHtml = buttons
      ? buttons.map(function(b) {
          return '<button class="btn ' + b.class + '" id="' + b.id + '">' + b.text + '</button>';
        }).join(' ')
      : '';

    return '<div class="success-screen__icon">' + icon + '</div>' +
      '<h2 class="success-screen__title">' + title + '</h2>' +
      '<p class="success-screen__subtitle">' + subtitle + '</p>' +
      (detailRows ? '<div class="success-screen__detail">' + detailRows + '</div>' : '') +
      '<div style="display:flex;gap:0.75rem;justify-content:center;">' +
        buttonHtml +
      '</div>';
  },

  /**
   * Feature badge
   */
  featureBadge: function(text) {
    return '<div class="detail__feature">&#10022; ' + text + '</div>';
  },

  /**
   * Hours row
   */
  hoursRow: function(day, hours) {
    var today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    var isToday = today === day;
    return '<div class="detail__hours-row"' + (isToday ? ' style="font-weight:600;color:var(--primary-dark);"' : '') + '>' +
      '<span>' + day + (isToday ? ' (Today)' : '') + '</span>' +
      '<span>' + hours + '</span>' +
    '</div>';
  }
};
