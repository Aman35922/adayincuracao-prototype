/* ============================================
   Hash-Based SPA Router
   ============================================ */

var Router = {
  routes: {},
  currentView: null,

  /**
   * Register a route handler
   */
  on(pattern, handler) {
    this.routes[pattern] = handler;
  },

  /**
   * Navigate to a hash route
   */
  navigate(hash) {
    window.location.hash = hash;
  },

  /**
   * Get current hash path
   */
  getPath() {
    return window.location.hash || '#/';
  },

  /**
   * Parse the current hash and match a route
   */
  resolve() {
    const path = this.getPath();

    for (const pattern in this.routes) {
      const match = this._matchRoute(pattern, path);
      if (match) {
        this._showView(match.viewId);
        this.routes[pattern](match.params);
        this._updateNav(match.viewId);
        window.scrollTo(0, 0);
        return;
      }
    }

    // Default: go to discovery
    this.navigate('#/');
  },

  /**
   * Match a route pattern against a path
   */
  _matchRoute(pattern, path) {
    const patternParts = pattern.split('/');
    const pathParts = path.split('/');

    if (patternParts.length !== pathParts.length) return null;

    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) {
        params[patternParts[i].slice(1)] = pathParts[i];
      } else if (patternParts[i] !== pathParts[i]) {
        return null;
      }
    }

    let viewId = 'view-discovery';
    if (pattern.includes('dashboard')) viewId = 'view-dashboard';
    else if (pattern.includes('reserve')) viewId = 'view-reservation';
    else if (pattern.includes('order')) viewId = 'view-order';
    else if (pattern.includes('experience')) viewId = 'view-experience';
    else if (pattern.includes('restaurant')) viewId = 'view-detail';

    return { params, viewId };
  },

  /**
   * Show a view, hide all others
   */
  _showView(viewId) {
    // Cleanup dashboard when leaving it
    if (this.currentView === 'view-dashboard' && viewId !== 'view-dashboard') {
      if (typeof Dashboard !== 'undefined' && Dashboard.cleanup) {
        Dashboard.cleanup();
      }
    }

    document.querySelectorAll('.view').forEach(function(v) {
      v.classList.remove('active');
    });
    var target = document.getElementById(viewId);
    if (target) {
      target.classList.add('active');
    }
    this.currentView = viewId;
  },

  /**
   * Update nav active state
   */
  _updateNav(viewId) {
    var navLinks = document.querySelectorAll('.header__nav-link');
    navLinks.forEach(function(link) { link.classList.remove('active'); });

    if (viewId === 'view-discovery') {
      var discoverLink = document.querySelector('[data-nav="discover"]');
      if (discoverLink) discoverLink.classList.add('active');
    }
  },

  /**
   * Initialize
   */
  init() {
    var self = this;
    window.addEventListener('hashchange', function() { self.resolve(); });
    this.resolve();
  }
};
