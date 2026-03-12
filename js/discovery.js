/* ============================================
   Discovery Page - Search, Filter, Grid
   ============================================ */

var Discovery = {
  activeCategory: 'all',
  searchQuery: '',

  init: function() {
    this.renderCategories();
    this.renderGrid();
    this.renderExperiences();
    this.bindEvents();
  },

  renderCategories: function() {
    var container = document.getElementById('category-pills');
    if (!container) return;
    container.innerHTML = '';
    var self = this;

    CATEGORIES.forEach(function(cat) {
      var pill = Components.categoryPill(cat, cat.id === self.activeCategory);
      pill.addEventListener('click', function() {
        self.activeCategory = cat.id;
        self.renderCategories();
        self.renderGrid();
      });
      container.appendChild(pill);
    });
  },

  renderGrid: function() {
    var grid = document.getElementById('restaurant-grid');
    var countEl = document.getElementById('results-count');
    if (!grid) return;

    var filtered = this.getFilteredRestaurants();

    // Clear grid
    grid.innerHTML = '';

    if (filtered.length === 0) {
      grid.innerHTML =
        '<div style="grid-column:1/-1;text-align:center;padding:3rem;color:#94A3B8;">' +
          '<div style="font-size:3rem;margin-bottom:1rem;">&#128269;</div>' +
          '<p style="font-size:1.125rem;">No restaurants found</p>' +
          '<p style="font-size:0.875rem;">Try adjusting your search or filters</p>' +
        '</div>';
      if (countEl) countEl.textContent = '0 results';
      return;
    }

    filtered.forEach(function(restaurant) {
      var card = Components.restaurantCard(restaurant);
      grid.appendChild(card);
    });

    if (countEl) {
      countEl.textContent = filtered.length + ' restaurant' + (filtered.length !== 1 ? 's' : '') + ' found';
    }
  },

  getFilteredRestaurants: function() {
    var results = RESTAURANTS.slice();

    if (this.activeCategory !== 'all') {
      var cat = this.activeCategory;
      results = results.filter(function(r) {
        return r.categories.indexOf(cat) !== -1;
      });
    }

    if (this.searchQuery) {
      var q = this.searchQuery.toLowerCase();
      results = results.filter(function(r) {
        return r.name.toLowerCase().indexOf(q) !== -1 ||
          r.cuisine.some(function(c) { return c.toLowerCase().indexOf(q) !== -1; }) ||
          r.description.toLowerCase().indexOf(q) !== -1 ||
          r.menu.some(function(m) { return m.name.toLowerCase().indexOf(q) !== -1; });
      });
    }

    return results;
  },

  renderExperiences: function() {
    var grid = document.getElementById('experiences-grid');
    if (!grid || typeof EXPERIENCES === 'undefined') return;
    grid.innerHTML = '';
    EXPERIENCES.forEach(function(exp) {
      grid.appendChild(Components.experienceCard(exp));
    });
  },

  bindEvents: function() {
    var self = this;
    var searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(function(e) {
        self.searchQuery = e.target.value;
        self.renderGrid();
      }, 300));
    }
  }
};
