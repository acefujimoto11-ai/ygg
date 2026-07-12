// ============================================================
// YOUNG GOD — shared behavior across all pages
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Splash loader ---------- */
  const splash = document.getElementById('splash');
  if (splash) {
    const finishSplash = () => document.body.classList.add('splash-hidden');
    window.setTimeout(finishSplash, 1200);
    splash.addEventListener('click', finishSplash);
  }

  /* ---------- Mobile nav toggle ---------- */
  const burger = document.querySelector('.nav-burger');
  const navLinks = document.querySelector('.nav-links');
  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open-mobile');
      if (open) {
        navLinks.style.cssText = 'display:flex;position:absolute;top:var(--nav-h);left:0;right:0;flex-direction:column;background:#0a0a0bf2;border-bottom:1px solid var(--line);padding:18px 28px;gap:16px;';
      } else {
        navLinks.style.cssText = '';
      }
    });
  }

  /* ---------- Toast ---------- */
  window.ygToast = function (msg) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(window._ygToastTimer);
    window._ygToastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };

  /* ---------- Cart (real, localStorage-backed) ---------- */
  const CART_KEY = 'yg_cart';

  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderCart();
  }
  function money(n) {
    return '₱' + n.toLocaleString('en-PH', { minimumFractionDigits: 2 });
  }
  function addToCart(item) {
    const items = getCart();
    const existing = items.find(i => i.id === item.id && i.size === item.size);
    if (existing) existing.qty += 1;
    else items.push(Object.assign({ qty: 1 }, item));
    saveCart(items);
    window.ygToast(item.name + ' added to bag');
    openCart();
  }
  function changeQty(id, size, delta) {
    let items = getCart();
    const it = items.find(i => i.id === id && i.size === size);
    if (it) {
      it.qty += delta;
      if (it.qty <= 0) items = items.filter(i => i !== it);
    }
    saveCart(items);
  }
  function removeFromCart(id, size) {
    const items = getCart().filter(i => !(i.id === id && i.size === size));
    saveCart(items);
  }

  function buildCartDrawer() {
    if (document.getElementById('cart-drawer')) return;
    const overlay = document.createElement('div');
    overlay.id = 'cart-overlay';
    const drawer = document.createElement('aside');
    drawer.id = 'cart-drawer';
    drawer.innerHTML = `
      <div class="cart-head">
        <h3>Your Bag</h3>
        <button class="cart-close" type="button">Close ✕</button>
      </div>
      <div class="cart-items" id="cart-items"></div>
      <div class="cart-foot">
        <div class="cart-subtotal"><span>Subtotal</span><span id="cart-subtotal">₱0.00</span></div>
        <button class="btn solid block" id="cart-checkout">Checkout</button>
        <p class="cart-note">Members-only checkout — invites roll out with each drop.</p>
      </div>`;
    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    overlay.addEventListener('click', closeCart);
    drawer.querySelector('.cart-close').addEventListener('click', closeCart);
    drawer.querySelector('#cart-checkout').addEventListener('click', () => {
      window.ygToast('Checkout drops with the next release');
    });
  }

  function openCart() {
    document.getElementById('cart-overlay').classList.add('show');
    document.getElementById('cart-drawer').classList.add('show');
  }
  function closeCart() {
    document.getElementById('cart-overlay').classList.remove('show');
    document.getElementById('cart-drawer').classList.remove('show');
  }

  function renderCart() {
    const items = getCart();
    const count = items.reduce((s, i) => s + i.qty, 0);
    document.querySelectorAll('.bag-count').forEach(el => { el.textContent = count; });

    const list = document.getElementById('cart-items');
    if (!list) return;

    if (!items.length) {
      list.innerHTML = '<div class="cart-empty">Your bag is empty</div>';
    } else {
      list.innerHTML = items.map(i => `
        <div class="cart-row" data-id="${i.id}" data-size="${i.size || ''}">
          <img src="${i.image}" alt="${i.name}">
          <div class="cart-row-body">
            <h4>${i.name}</h4>
            <div class="cart-row-meta">${i.size ? 'Size ' + i.size : 'One size'}</div>
            <div class="cart-row-controls">
              <div class="qty-stepper">
                <button type="button" data-step="-1" aria-label="Decrease quantity">–</button>
                <span>${i.qty}</span>
                <button type="button" data-step="1" aria-label="Increase quantity">+</button>
              </div>
              <span class="cart-row-price">${money(i.price * i.qty)}</span>
            </div>
            <button type="button" class="cart-row-remove">Remove</button>
          </div>
        </div>`).join('');
    }

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const subEl = document.getElementById('cart-subtotal');
    if (subEl) subEl.textContent = money(subtotal);

    list.querySelectorAll('.cart-row').forEach(row => {
      const id = row.getAttribute('data-id');
      const size = row.getAttribute('data-size') || null;
      row.querySelectorAll('[data-step]').forEach(btn => {
        btn.addEventListener('click', () => changeQty(id, size, parseInt(btn.getAttribute('data-step'), 10)));
      });
      row.querySelector('.cart-row-remove').addEventListener('click', () => removeFromCart(id, size));
    });
  }

  buildCartDrawer();
  renderCart();

  document.querySelectorAll('.bag-btn').forEach(btn => {
    btn.addEventListener('click', openCart);
  });
  document.querySelectorAll('.account-btn').forEach(btn => {
    btn.addEventListener('click', () => window.ygToast('Member accounts launching soon'));
  });

  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sizeGroup = btn.closest('.product-info') ? btn.closest('.product-info').querySelector('.sizes .active') : null;
      addToCart({
        id: btn.getAttribute('data-id'),
        name: btn.getAttribute('data-add-to-cart'),
        price: parseFloat(btn.getAttribute('data-price') || '0'),
        image: btn.getAttribute('data-image'),
        size: sizeGroup ? sizeGroup.textContent.trim() : null
      });
    });
  });

  /* ---------- Size selector ---------- */
  document.querySelectorAll('.sizes').forEach(group => {
    group.querySelectorAll('button').forEach(b => {
      b.addEventListener('click', () => {
        group.querySelectorAll('button').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
      });
    });
  });

  /* ---------- Newsletter (decorative) ---------- */
  document.querySelectorAll('.newsletter').forEach(form => {
    const btn = form.querySelector('button');
    const input = form.querySelector('input');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (input && input.value.trim()) {
          window.ygToast('Welcome to the family');
          input.value = '';
        } else {
          window.ygToast('Enter an email first');
        }
      });
    }
  });

  /* ---------- Contact form (decorative) ---------- */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.ygToast('Message sent — we\'ll hit you back');
      contactForm.reset();
    });
  }

  /* ---------- Magazine lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lbImg = lightbox.querySelector('img');
    document.querySelectorAll('[data-lightbox]').forEach(el => {
      el.addEventListener('click', () => {
        lbImg.src = el.getAttribute('data-lightbox');
        lightbox.classList.add('show');
      });
    });
    lightbox.addEventListener('click', () => lightbox.classList.remove('show'));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.card, .mag-card, .editorial');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(ent => {
        if (ent.isIntersecting) {
          ent.target.style.opacity = 1;
          ent.target.style.transform = 'translateY(0)';
          io.unobserve(ent.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => {
      el.style.opacity = 0;
      el.style.transform = 'translateY(18px)';
      el.style.transition = 'opacity .6s ease, transform .6s ease';
      io.observe(el);
    });
  }
});
