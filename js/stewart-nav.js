// Stewart Navigation Component
// Include in any page: <script src="/js/stewart-nav.js"></script>
// Then call: StewartNav.init({ activePage: 'dashboard' });

const StewartNav = {
  // Admin/Owner emails for role checking
  ADMIN_EMAILS: ['nickmc123@gmail.com', 'nick@casablancaexpress.com'],
  OWNER_EMAILS: [
    'nickmc123@gmail.com',
    'nick@casablancaexpress.com',
    'jeff@taitllc.com',
    'jonathan@casablancaexpress.com'
  ],

  // Navigation items
  NAV_ITEMS: [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠', href: '/dashboard/' },
    { id: 'ai-journey', label: 'AI Journey', icon: '✨', href: '/ai-journey/' },
    { id: 'projects', label: 'Projects', icon: '📁', href: '/projects/' },
    { id: 'account', label: 'Account', icon: '👤', href: '/account/' },
    { id: 'agents', label: 'Agents', icon: '🤖', href: '/agents/' },
    { id: 'plans', label: 'Plans', icon: '💎', href: '/plans/' },
    { id: 'admin', label: 'Admin', icon: '⚡', href: '/admin/', adminOnly: true }
  ],

  isAdmin: function () {
    try {
      var user = JSON.parse(localStorage.getItem('stewart_user'));
      return user && this.ADMIN_EMAILS.includes(user.email);
    } catch (e) { return false; }
  },

  isOwner: function () {
    try {
      var user = JSON.parse(localStorage.getItem('stewart_user'));
      return user && this.OWNER_EMAILS.includes(user.email);
    } catch (e) { return false; }
  },

  getUser: function () {
    try { return JSON.parse(localStorage.getItem('stewart_user')); }
    catch (e) { return null; }
  },

  checkAuth: function () {
    if (!localStorage.getItem('stewart_token')) {
      window.location.href = '/login/';
      return false;
    }
    return true;
  },

  logout: function () {
    localStorage.removeItem('stewart_token');
    localStorage.removeItem('stewart_user');
    localStorage.removeItem('stewart_user_id');
    localStorage.removeItem('stewart_google_user');
    localStorage.removeItem('stewart_google_permissions');
    window.location.href = '/';
  },

  _injectStyles: function () {
    if (document.getElementById('stewart-nav-styles')) return;
    var style = document.createElement('style');
    style.id = 'stewart-nav-styles';
    style.textContent = [
      '.sn-topbar{display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.03);border-bottom:1px solid rgba(255,255,255,0.06);padding:0 32px;height:60px;font-family:"Inter",sans-serif;position:sticky;top:0;z-index:1000;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}',
      '.sn-logo{display:flex;align-items:center;gap:10px;text-decoration:none}',
      '.sn-logo-icon{width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,#c9a227,#d4af37);display:flex;align-items:center;justify-content:center;font-weight:700;color:#0a0a14;font-size:16px}',
      '.sn-logo-text{font-size:18px;font-weight:700;color:#fff;letter-spacing:-0.3px}',
      '.sn-links{display:flex;align-items:center;gap:4px}',
      '.sn-link{display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:8px;text-decoration:none;color:#a0a0a0;font-size:13px;font-weight:500;transition:all .2s;border:1px solid transparent}',
      '.sn-link:hover{color:#fff;background:rgba(255,255,255,0.05)}',
      '.sn-link.active{color:#d4af37;background:rgba(201,162,39,0.1);border-color:rgba(201,162,39,0.2)}',
      '.sn-link-icon{font-size:15px}',
      '.sn-right{display:flex;align-items:center;gap:16px}',
      '.sn-user-pill{display:flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border-radius:20px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);cursor:pointer;transition:all .2s}',
      '.sn-user-pill:hover{border-color:rgba(201,162,39,0.3);background:rgba(255,255,255,0.08)}',
      '.sn-avatar-sm{width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#c9a227,#d4af37);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#0a0a14}',
      '.sn-user-name{font-size:13px;color:#fff;font-weight:500}',
      '.sn-dropdown{position:absolute;top:calc(100% + 6px);right:0;min-width:180px;background:#15152a;border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:6px;display:none;box-shadow:0 12px 32px rgba(0,0,0,0.5)}',
      '.sn-dropdown.open{display:block}',
      '.sn-dd-item{display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:6px;text-decoration:none;color:#a0a0a0;font-size:13px;cursor:pointer;transition:all .15s;border:none;background:none;width:100%;text-align:left;font-family:"Inter",sans-serif}',
      '.sn-dd-item:hover{background:rgba(255,255,255,0.06);color:#fff}',
      '.sn-dd-item.danger{color:#e74c3c}',
      '.sn-dd-item.danger:hover{background:rgba(231,76,60,0.1);color:#e74c3c}',
      '.sn-dd-divider{height:1px;background:rgba(255,255,255,0.06);margin:4px 0}',
      '@media(max-width:768px){.sn-topbar{padding:0 16px;overflow-x:auto}.sn-link span:not(.sn-link-icon){display:none}.sn-link{padding:8px 10px}.sn-user-name{display:none}}'
    ].join('\n');
    document.head.appendChild(style);
  },

  init: function (options) {
    options = options || {};
    var activePage = options.activePage || '';
    var containerId = options.containerId || 'stewart-nav';

    this._injectStyles();

    var user = this.getUser();
    var isAdmin = this.isAdmin();
    var initial = user && user.name ? user.name.charAt(0).toUpperCase() : '?';
    var displayName = user ? (user.name || user.email || 'User') : 'User';

    // Build nav links
    var linksHtml = '';
    for (var i = 0; i < this.NAV_ITEMS.length; i++) {
      var item = this.NAV_ITEMS[i];
      if (item.adminOnly && !isAdmin) continue;
      var cls = 'sn-link' + (activePage === item.id ? ' active' : '');
      linksHtml += '<a class="' + cls + '" href="' + item.href + '">' +
        '<span class="sn-link-icon">' + item.icon + '</span>' +
        '<span>' + item.label + '</span></a>';
    }

    var html = '<nav class="sn-topbar">' +
      '<a href="/dashboard/" class="sn-logo">' +
        '<div class="sn-logo-icon">S</div>' +
        '<span class="sn-logo-text">Stewart AI</span>' +
      '</a>' +
      '<div class="sn-links">' + linksHtml + '</div>' +
      '<div class="sn-right">' +
        '<div style="position:relative" id="sn-user-wrap">' +
          '<div class="sn-user-pill" id="sn-user-btn">' +
            '<div class="sn-avatar-sm">' + initial + '</div>' +
            '<span class="sn-user-name">' + displayName + '</span>' +
          '</div>' +
          '<div class="sn-dropdown" id="sn-dropdown">' +
            '<a class="sn-dd-item" href="/account/">👤 Account Settings</a>' +
            '<a class="sn-dd-item" href="/plans/">💎 Subscription</a>' +
            '<div class="sn-dd-divider"></div>' +
            '<button class="sn-dd-item danger" id="sn-logout-btn">🚪 Sign Out</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</nav>';

    var container = document.getElementById(containerId);
    if (container) {
      container.innerHTML = html;
    } else {
      // If no container found, prepend to body
      var div = document.createElement('div');
      div.id = containerId;
      div.innerHTML = html;
      document.body.prepend(div);
    }

    // Dropdown toggle
    var btn = document.getElementById('sn-user-btn');
    var dd = document.getElementById('sn-dropdown');
    if (btn && dd) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        dd.classList.toggle('open');
      });
      document.addEventListener('click', function () {
        dd.classList.remove('open');
      });
    }

    // Logout
    var logoutBtn = document.getElementById('sn-logout-btn');
    if (logoutBtn) {
      var self = this;
      logoutBtn.addEventListener('click', function () {
        self.logout();
      });
    }
  }
};
