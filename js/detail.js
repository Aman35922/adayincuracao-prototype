/* ============================================
   Restaurant Detail Page
   ============================================ */

var Detail = {

  render: function(restaurantId) {
    var restaurant = Utils.getRestaurant(restaurantId);
    if (!restaurant) {
      Router.navigate('#/');
      return;
    }

    // Hero
    var heroGradient = document.getElementById('detail-hero-gradient');
    heroGradient.style.background = restaurant.gradient;
    heroGradient.textContent = '';

    // Set hero background image (use higher res for hero)
    var detailHero = document.getElementById('detail-hero');
    if (restaurant.image) {
      var heroImage = restaurant.image.replace('w=600&h=400', 'w=1200&h=600');
      detailHero.style.backgroundImage = 'url(' + heroImage + ')';
      detailHero.style.backgroundSize = 'cover';
      detailHero.style.backgroundPosition = 'center';
      heroGradient.style.opacity = '0';
    } else {
      detailHero.style.backgroundImage = '';
      heroGradient.style.opacity = '1';
      heroGradient.textContent = restaurant.emoji;
    }

    // Name
    document.getElementById('detail-name').textContent = restaurant.name;

    // Meta
    var meta = document.getElementById('detail-meta');
    meta.innerHTML =
      Utils.renderStars(restaurant.rating, restaurant.reviewCount) +
      ' <span>&middot;</span> ' +
      '<span>' + restaurant.cuisine.join(' &middot; ') + '</span>' +
      ' <span>&middot;</span> ' +
      '<span>' + restaurant.priceRange + '</span>' +
      (restaurant.comingSoon ? ' <span class="badge badge--coming-soon">Coming Soon</span>' : '');

    // Description
    document.getElementById('detail-description').textContent = restaurant.description;

    // Features
    var features = document.getElementById('detail-features');
    features.innerHTML = restaurant.features.map(function(f) {
      return Components.featureBadge(f);
    }).join('');

    // Action cards (Concierge Interface: Reserve, Take-Out, Delivery, Contact)
    var actions = document.getElementById('detail-actions');
    actions.innerHTML = '';

    actions.appendChild(
      Components.actionCard(
        '&#128197;', 'Reserve a Table',
        'Book your spot for a memorable dining experience',
        function() { Router.navigate('#/reserve/' + restaurant.id); },
        restaurant.comingSoon
      )
    );

    actions.appendChild(
      Components.actionCard(
        '&#129377;', 'Order Take-Out',
        'Pick up your order freshly prepared',
        function() { Router.navigate('#/order/' + restaurant.id + '/takeout'); },
        restaurant.comingSoon
      )
    );

    actions.appendChild(
      Components.actionCard(
        '&#128757;', 'Order Delivery',
        'Enjoy restaurant quality at your door',
        function() { Router.navigate('#/order/' + restaurant.id + '/delivery'); },
        restaurant.comingSoon
      )
    );

    actions.appendChild(
      Components.actionCard(
        '&#128172;', 'Contact via WhatsApp',
        'Chat with the restaurant directly',
        function() {
          var phone = restaurant.phone.replace(/[^0-9+]/g, '');
          window.open('https://wa.me/' + phone.replace('+', '') + '?text=Hi! I found you on adayincuracao.com', '_blank');
        },
        false
      )
    );

    // Menu preview (first 4 mains)
    var menuContainer = document.getElementById('detail-menu-items');
    var featured = restaurant.menu.filter(function(m) { return m.category === 'mains'; }).slice(0, 4);
    menuContainer.innerHTML = featured.map(function(item) {
      return Components.menuItemPreview(item);
    }).join('');

    // Hours
    var hoursContainer = document.getElementById('detail-hours');
    var hoursEntries = Object.keys(restaurant.hours).map(function(day) {
      return Components.hoursRow(day, restaurant.hours[day]);
    });
    hoursContainer.innerHTML = hoursEntries.join('');
  }
};
