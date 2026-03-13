/* ============================================
   Utility Helpers
   ============================================ */

var Utils = {
  formatPrice: function(amount) {
    return 'XCG ' + amount.toFixed(2);
  },

  renderStars: function(rating, reviewCount) {
    var full = Math.floor(rating);
    var hasHalf = rating % 1 >= 0.3;
    var html = '<span class="stars">';
    for (var i = 0; i < 5; i++) {
      if (i < full) {
        html += '&#9733;';
      } else if (i === full && hasHalf) {
        html += '&#9733;';
      } else {
        html += '&#9734;';
      }
    }
    html += '<span class="stars__count">' + rating.toFixed(1) + ' (' + (reviewCount || 0) + ')</span>';
    html += '</span>';
    return html;
  },

  generateConfirmation: function() {
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    var result = 'AC-';
    for (var i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  formatDate: function(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  },

  formatTime: function(timeStr) {
    if (!timeStr) return '';
    var parts = timeStr.split(':');
    var hour = parseInt(parts[0]);
    var min = parts[1];
    var ampm = hour >= 12 ? 'PM' : 'AM';
    var displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
    return displayHour + ':' + min + ' ' + ampm;
  },

  showToast: function(message, type) {
    type = type || 'success';
    var container = document.getElementById('toast-container');
    if (!container) return;
    var icons = { success: '&#9989;', error: '&#10060;', info: '&#8505;&#65039;' };
    var toast = document.createElement('div');
    toast.className = 'toast toast--' + type;
    toast.innerHTML =
      '<span class="toast__icon">' + (icons[type] || icons.success) + '</span>' +
      '<span class="toast__message">' + message + '</span>';
    container.appendChild(toast);

    setTimeout(function() {
      toast.classList.add('removing');
      setTimeout(function() { toast.remove(); }, 300);
    }, 3000);
  },

  getRestaurant: function(id) {
    return RESTAURANTS.find(function(r) { return r.id === parseInt(id); });
  },

  getExperience: function(id) {
    return EXPERIENCES.find(function(e) { return e.id === id; });
  },

  getTomorrowDate: function() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  },

  getMinDate: function() {
    return new Date().toISOString().split('T')[0];
  },

  debounce: function(fn, delay) {
    var timer;
    return function() {
      var args = arguments;
      var context = this;
      clearTimeout(timer);
      timer = setTimeout(function() { fn.apply(context, args); }, delay);
    };
  },

  scrollToTop: function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  getEstimatedTime: function(type) {
    if (type === 'delivery') {
      return (25 + Math.floor(Math.random() * 20)) + ' - ' + (45 + Math.floor(Math.random() * 15)) + ' min';
    }
    return (15 + Math.floor(Math.random() * 10)) + ' - ' + (25 + Math.floor(Math.random() * 10)) + ' min';
  },

  validateRequired: function(fields) {
    var valid = true;
    for (var i = 0; i < fields.length; i++) {
      var el = document.getElementById(fields[i].id);
      if (!el) continue;
      if (!el.value.trim()) {
        el.classList.add('form-input--error');
        valid = false;
      } else {
        el.classList.remove('form-input--error');
      }
    }
    return valid;
  }
};
