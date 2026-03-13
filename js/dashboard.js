/* ============================================
   Dashboard - Restaurant Owner Panel
   ============================================ */

var Dashboard = {

  currentRestaurant: null,

  init: function() {
    var container = document.getElementById('dashboard-content');
    if (!container) return;

    // Hide header and footer for dashboard
    var header = document.getElementById('header');
    var footer = document.getElementById('footer');
    if (header) header.style.display = 'none';
    if (footer) footer.style.display = 'none';

    // Default to first restaurant (owner's restaurant)
    this.currentRestaurant = RESTAURANTS[0];
    this.renderSidebar();
    this.renderContent(container);
  },

  cleanup: function() {
    var header = document.getElementById('header');
    var footer = document.getElementById('footer');
    if (header) header.style.display = '';
    if (footer) footer.style.display = '';
  },

  renderSidebar: function() {
    var sidebar = document.getElementById('dashboard-sidebar');
    if (!sidebar) return;
    var r = this.currentRestaurant;

    var html = '<div class="dash-sidebar__brand">' +
      '<div class="dash-sidebar__brand-avatar" style="background:' + r.gradient + '">';
    if (r.image) {
      html += '<img src="' + r.image + '" alt="' + r.name + '">';
    } else {
      html += '<span>' + r.emoji + '</span>';
    }
    html += '</div>' +
      '<div class="dash-sidebar__brand-text">' +
        '<span class="dash-sidebar__brand-name">' + r.name + '</span>' +
        '<span class="dash-sidebar__brand-sub">Restaurant Owner</span>' +
      '</div>' +
    '</div>';

    // Nav
    var navItems = [
      { id: 'overview', icon: '&#128202;', label: 'Overview', active: true },
      { id: 'menu', icon: '&#127869;', label: 'My Menu', active: false },
      { id: 'orders', icon: '&#128230;', label: 'Orders', active: false },
      { id: 'reservations', icon: '&#128197;', label: 'Reservations', active: false },
      { id: 'reviews', icon: '&#11088;', label: 'Reviews', active: false },
      { id: 'analytics', icon: '&#128200;', label: 'Analytics', active: false },
      { id: 'settings', icon: '&#9881;', label: 'Settings', active: false }
    ];

    html += '<nav class="dash-sidebar__nav">';
    navItems.forEach(function(item) {
      var cls = item.active ? ' dash-sidebar__link--active' : '';
      html += '<a class="dash-sidebar__link' + cls + '" data-section="' + item.id + '">' +
        '<span class="dash-sidebar__link-icon">' + item.icon + '</span>' +
        '<span>' + item.label + '</span>' +
      '</a>';
    });
    html += '</nav>';

    // Back to site
    html += '<div class="dash-sidebar__footer">' +
      '<a class="dash-sidebar__link" id="dash-back-to-site">' +
        '<span class="dash-sidebar__link-icon">&#8592;</span>' +
        '<span>Back to Site</span>' +
      '</a>' +
    '</div>';

    sidebar.innerHTML = html;

    // Back handler
    document.getElementById('dash-back-to-site').addEventListener('click', function() {
      Dashboard.cleanup();
      Router.navigate('#/');
    });

    // Nav click
    sidebar.addEventListener('click', function(e) {
      var link = e.target.closest('.dash-sidebar__link');
      if (link && !link.id && link.dataset.section) {
        sidebar.querySelectorAll('.dash-sidebar__link').forEach(function(l) {
          l.classList.remove('dash-sidebar__link--active');
        });
        link.classList.add('dash-sidebar__link--active');

        var section = link.dataset.section;
        if (section === 'overview') {
          Dashboard.renderContent(document.getElementById('dashboard-content'));
        } else if (section === 'menu') {
          Dashboard.renderMenuPage(document.getElementById('dashboard-content'));
        } else if (section === 'orders') {
          Dashboard.renderOrdersPage(document.getElementById('dashboard-content'));
        } else if (section === 'reservations') {
          Dashboard.renderReservationsPage(document.getElementById('dashboard-content'));
        } else {
          Utils.showToast(link.textContent.trim() + ' \u2014 coming soon', 'info');
        }
      }

    });
  },

  // ---- Overview Page ----
  renderContent: function(container) {
    var r = this.currentRestaurant;
    var now = new Date();
    var dateStr = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    var html = '';

    // Top bar
    html += '<div class="dash-topbar">' +
      '<div>' +
        '<h1 class="dash-topbar__title">Welcome back!</h1>' +
        '<p class="dash-topbar__date">' + dateStr + '</p>' +
      '</div>' +
      '<div class="dash-topbar__badge">' +
        '<span class="dash-status-dot dash-status-dot--ok"></span>' +
        '<span>Restaurant Active</span>' +
      '</div>' +
    '</div>';

    // Stats
    var menuCount = r.menu.length;
    var mockOrders = Math.floor(Math.random() * 40) + 20;
    var mockRevenue = Math.floor(Math.random() * 3000) + 1500;
    var mockReservations = Math.floor(Math.random() * 12) + 3;

    var stats = [
      { label: "Today's Orders", value: mockOrders, change: '+12%', icon: '&#128230;' },
      { label: "Today's Revenue", value: 'XCG ' + mockRevenue.toLocaleString(), change: '+8%', icon: '&#128176;' },
      { label: 'Reservations', value: mockReservations, change: '+5%', icon: '&#128197;' },
      { label: 'Menu Items', value: menuCount, change: '', icon: '&#127869;' }
    ];

    html += '<div class="dash-stats">';
    stats.forEach(function(stat) {
      html += '<div class="dash-stat-card">' +
        '<div class="dash-stat-card__header">' +
          '<span class="dash-stat-card__label">' + stat.label + '</span>' +
          '<span class="dash-stat-card__icon">' + stat.icon + '</span>' +
        '</div>' +
        '<div class="dash-stat-card__value">' + stat.value + '</div>' +
        (stat.change ? '<div class="dash-stat-card__change dash-stat-card__change--up">&#9650; ' + stat.change + ' vs yesterday</div>' : '<div class="dash-stat-card__change" style="color:var(--text-muted);">Total active items</div>') +
      '</div>';
    });
    html += '</div>';

    // Menu categories summary
    var categories = {};
    r.menu.forEach(function(item) {
      if (!categories[item.category]) categories[item.category] = [];
      categories[item.category].push(item);
    });

    html += '<div class="dash-charts">';

    // Menu overview card
    html += '<div class="dash-chart-card">' +
      '<div class="dash-chart-card__header-row">' +
        '<h3 class="dash-chart-card__title">Menu Overview</h3>' +
        '<a class="dash-chart-card__action" data-goto="menu">View Full Menu &#8594;</a>' +
      '</div>' +
      '<div class="dash-chart-card__subtitle">Items by category</div>';

    var catKeys = Object.keys(categories);
    var maxItems = 0;
    catKeys.forEach(function(k) { if (categories[k].length > maxItems) maxItems = categories[k].length; });

    var catColors = { starters: '#0891B2', mains: '#10B981', sides: '#F97316', drinks: '#8B5CF6', desserts: '#EC4899' };

    html += '<div class="dash-bar-chart">';
    catKeys.forEach(function(cat) {
      var count = categories[cat].length;
      var pct = Math.round(count / maxItems * 100);
      var color = catColors[cat] || '#94A3B8';
      var catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);
      html += '<div class="dash-bar-chart__row">' +
        '<span class="dash-bar-chart__label">' + catLabel + '</span>' +
        '<div class="dash-bar-chart__track">' +
          '<div class="dash-bar-chart__fill" style="width:' + pct + '%;background:' + color + '"></div>' +
        '</div>' +
        '<span class="dash-bar-chart__value">' + count + '</span>' +
      '</div>';
    });
    html += '</div></div>';

    // Recent orders card
    html += '<div class="dash-chart-card">' +
      '<div class="dash-chart-card__header-row">' +
        '<h3 class="dash-chart-card__title">Recent Orders</h3>' +
        '<a class="dash-chart-card__action" data-goto="orders">View All &#8594;</a>' +
      '</div>' +
      '<div class="dash-chart-card__subtitle">Latest activity</div>' +
      '<div class="dash-recent-orders">';

    var orderTypes = ['Take-Out', 'Delivery', 'Take-Out', 'Delivery', 'Take-Out'];
    var statuses = ['Preparing', 'Ready', 'Delivered', 'Preparing', 'Ready'];
    var statusColors = { Preparing: '#F59E0B', Ready: '#10B981', Delivered: '#94A3B8' };

    for (var i = 0; i < 5; i++) {
      var randItem = r.menu[Math.floor(Math.random() * r.menu.length)];
      var qty = Math.floor(Math.random() * 3) + 1;
      var orderTime = (Math.floor(Math.random() * 45) + 5) + ' min ago';
      html += '<div class="dash-recent-order">' +
        '<div class="dash-recent-order__info">' +
          '<span class="dash-recent-order__id">#' + (1000 + Math.floor(Math.random() * 900)) + '</span>' +
          '<span class="dash-recent-order__items">' + qty + 'x ' + randItem.name + '</span>' +
        '</div>' +
        '<div class="dash-recent-order__meta">' +
          '<span class="dash-recent-order__type">' + orderTypes[i] + '</span>' +
          '<span class="dash-recent-order__status" style="color:' + statusColors[statuses[i]] + '">' + statuses[i] + '</span>' +
          '<span class="dash-recent-order__time">' + orderTime + '</span>' +
        '</div>' +
      '</div>';
    }

    html += '</div></div>';
    html += '</div>';

    // Quick menu links - top items by category
    html += '<div class="dash-menu-links">' +
      '<h3 class="dash-menu-links__title">Quick Menu Links</h3>' +
      '<div class="dash-menu-links__grid">';

    catKeys.forEach(function(cat) {
      var catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);
      var items = categories[cat];
      var color = catColors[cat] || '#94A3B8';

      html += '<div class="dash-menu-cat-card">' +
        '<div class="dash-menu-cat-card__header" style="border-left:3px solid ' + color + '">' +
          '<span class="dash-menu-cat-card__name">' + catLabel + '</span>' +
          '<span class="dash-menu-cat-card__count">' + items.length + ' items</span>' +
        '</div>';

      items.forEach(function(item) {
        html += '<div class="dash-menu-cat-card__item">' +
          '<div class="dash-menu-cat-card__item-img">';
        if (item.image) {
          html += '<img src="' + item.image + '" alt="' + item.name + '" loading="lazy">';
        } else {
          html += '<span>' + item.emoji + '</span>';
        }
        html += '</div>' +
          '<div class="dash-menu-cat-card__item-info">' +
            '<span class="dash-menu-cat-card__item-name">' + item.name + '</span>' +
            '<span class="dash-menu-cat-card__item-price">XCG ' + item.price + '</span>' +
          '</div>' +
        '</div>';
      });

      html += '</div>';
    });

    html += '</div></div>';

    container.innerHTML = html;

    // "View Full Menu" / "View All" link handlers
    container.addEventListener('click', function(e) {
      var action = e.target.closest('[data-goto]');
      if (!action) return;
      var target = action.dataset.goto;
      var navLink = document.querySelector('.dash-sidebar__link[data-section="' + target + '"]');
      if (navLink) navLink.click();
    });
  },

  // ---- Full Menu Page ----
  renderMenuPage: function(container) {
    var r = this.currentRestaurant;
    var categories = {};
    r.menu.forEach(function(item) {
      if (!categories[item.category]) categories[item.category] = [];
      categories[item.category].push(item);
    });

    var catColors = { starters: '#0891B2', mains: '#10B981', sides: '#F97316', drinks: '#8B5CF6', desserts: '#EC4899' };
    var html = '';

    html += '<div class="dash-topbar">' +
      '<div>' +
        '<h1 class="dash-topbar__title">My Menu</h1>' +
        '<p class="dash-topbar__date">' + r.name + ' \u2014 ' + r.menu.length + ' items</p>' +
      '</div>' +
    '</div>';

    var catKeys = Object.keys(categories);
    catKeys.forEach(function(cat) {
      var catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);
      var items = categories[cat];
      var color = catColors[cat] || '#94A3B8';

      html += '<div class="dash-menu-section">' +
        '<div class="dash-menu-section__header">' +
          '<span class="dash-menu-section__dot" style="background:' + color + '"></span>' +
          '<h3 class="dash-menu-section__title">' + catLabel + '</h3>' +
          '<span class="dash-menu-section__count">' + items.length + ' items</span>' +
        '</div>' +
        '<div class="dash-menu-section__grid">';

      items.forEach(function(item) {
        html += '<div class="dash-menu-item">' +
          '<div class="dash-menu-item__img">';
        if (item.image) {
          html += '<img src="' + item.image + '" alt="' + item.name + '" loading="lazy">';
        } else {
          html += '<span class="dash-menu-item__emoji">' + item.emoji + '</span>';
        }
        html += '</div>' +
          '<div class="dash-menu-item__info">' +
            '<span class="dash-menu-item__name">' + item.name + '</span>' +
            '<span class="dash-menu-item__desc">' + item.description + '</span>' +
          '</div>' +
          '<span class="dash-menu-item__price">XCG ' + item.price + '</span>' +
        '</div>';
      });

      html += '</div></div>';
    });

    container.innerHTML = html;
  },

  // ---- Orders Page ----
  renderOrdersPage: function(container) {
    var r = this.currentRestaurant;
    var html = '';

    html += '<div class="dash-topbar">' +
      '<div>' +
        '<h1 class="dash-topbar__title">Orders</h1>' +
        '<p class="dash-topbar__date">' + r.name + '</p>' +
      '</div>' +
    '</div>';

    var orderTypes = ['Take-Out', 'Delivery'];
    var statuses = ['Preparing', 'Ready', 'Delivered', 'Preparing', 'Ready', 'Delivered', 'Preparing', 'Delivered'];
    var statusColors = { Preparing: '#F59E0B', Ready: '#10B981', Delivered: '#94A3B8' };

    html += '<div class="dash-orders-list">';
    for (var i = 0; i < 8; i++) {
      var randItems = [];
      var itemCount = Math.floor(Math.random() * 3) + 1;
      for (var j = 0; j < itemCount; j++) {
        var mi = r.menu[Math.floor(Math.random() * r.menu.length)];
        randItems.push((Math.floor(Math.random() * 2) + 1) + 'x ' + mi.name);
      }
      var total = Math.floor(Math.random() * 80) + 25;
      var time = (Math.floor(Math.random() * 120) + 5) + ' min ago';
      var type = orderTypes[Math.floor(Math.random() * 2)];
      var status = statuses[i];

      html += '<div class="dash-order-card">' +
        '<div class="dash-order-card__top">' +
          '<div>' +
            '<span class="dash-order-card__id">#' + (1001 + i) + '</span>' +
            '<span class="dash-order-card__type-badge dash-order-card__type-badge--' + type.toLowerCase().replace('-', '') + '">' + type + '</span>' +
          '</div>' +
          '<span class="dash-order-card__status" style="color:' + statusColors[status] + '">&#9679; ' + status + '</span>' +
        '</div>' +
        '<div class="dash-order-card__items">' + randItems.join(', ') + '</div>' +
        '<div class="dash-order-card__bottom">' +
          '<span class="dash-order-card__total">XCG ' + total + '</span>' +
          '<span class="dash-order-card__time">' + time + '</span>' +
        '</div>' +
      '</div>';
    }
    html += '</div>';

    container.innerHTML = html;
  },

  // ---- Reservations Page ----
  renderReservationsPage: function(container) {
    var r = this.currentRestaurant;
    var html = '';

    html += '<div class="dash-topbar">' +
      '<div>' +
        '<h1 class="dash-topbar__title">Reservations</h1>' +
        '<p class="dash-topbar__date">' + r.name + '</p>' +
      '</div>' +
    '</div>';

    var names = ['Maria Santos', 'John de Vries', 'Ana Sophia', 'Carlos Mendez', 'Lisa van Berg', 'David Cohen'];
    var times = ['5:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '9:00 PM'];
    var parties = [2, 4, 3, 6, 2, 5];
    var resStatuses = ['Confirmed', 'Confirmed', 'Pending', 'Confirmed', 'Pending', 'Confirmed'];
    var resStatusColors = { Confirmed: '#10B981', Pending: '#F59E0B' };

    var today = new Date();
    var dateStr = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    html += '<div class="dash-reservations">';
    html += '<h3 class="dash-reservations__date">Today \u2014 ' + dateStr + '</h3>';

    for (var i = 0; i < 6; i++) {
      html += '<div class="dash-reservation-card">' +
        '<div class="dash-reservation-card__time">' +
          '<span class="dash-reservation-card__time-value">' + times[i] + '</span>' +
        '</div>' +
        '<div class="dash-reservation-card__info">' +
          '<span class="dash-reservation-card__name">' + names[i] + '</span>' +
          '<span class="dash-reservation-card__detail">' + parties[i] + ' guests</span>' +
        '</div>' +
        '<span class="dash-reservation-card__status" style="color:' + resStatusColors[resStatuses[i]] + '">&#9679; ' + resStatuses[i] + '</span>' +
      '</div>';
    }
    html += '</div>';

    container.innerHTML = html;
  }
};
