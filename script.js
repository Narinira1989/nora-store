document.documentElement.classList.add('js');

const header = document.getElementById('header');
const updateHeader = () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
};
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

const burgerBtn = document.getElementById('burgerBtn');
const nav = document.getElementById('nav');
const mobileMenu = window.matchMedia('(max-width: 640px)');

function closeMenu() {
  nav.classList.remove('open');
  burgerBtn.classList.remove('open');
  burgerBtn.setAttribute('aria-expanded', 'false');
  header.classList.remove('menu-open');
}

burgerBtn.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  burgerBtn.classList.toggle('open', isOpen);
  burgerBtn.setAttribute('aria-expanded', String(isOpen));
  header.classList.toggle('menu-open', isOpen);
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMenu);
});

mobileMenu.addEventListener('change', event => {
  if (!event.matches) closeMenu();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (cartDrawer.classList.contains('open')) closeCart();
    if (nav.classList.contains('open')) {
      closeMenu();
      burgerBtn.focus();
    }
  }
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));
}

const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const cartOpenBtn = document.getElementById('cartOpenBtn');
const cartCloseBtn = document.getElementById('cartCloseBtn');
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutNote = document.getElementById('checkoutNote');

let cart = [];

function openCart() {
  closeMenu();
  cartDrawer.inert = false;
  cartDrawer.classList.add('open');
  cartBackdrop.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('cart-open');
  cartCloseBtn.focus();
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartBackdrop.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  cartDrawer.inert = true;
  document.body.classList.remove('cart-open');
  checkoutNote.textContent = '';
  cartOpenBtn.focus();
}

cartOpenBtn.addEventListener('click', openCart);
cartCloseBtn.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);

function renderCart() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalCount;
  cartOpenBtn.setAttribute(
    'aria-label',
    `Shopping bag, ${totalCount} ${totalCount === 1 ? 'item' : 'items'}`
  );
  cartTotalEl.textContent = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(totalPrice);

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Your bag is currently empty.</p>';
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item" data-item-id="${item.id}">
        <img class="cart-item__img" src="${item.image}" alt="${item.name}" />
        <div class="cart-item__details">
          <div class="cart-item__title">${item.name}</div>
          <div class="cart-item__price">€${item.price} × ${item.qty}</div>
          <div class="cart-item__controls">
            <button class="qty-btn" data-cart-action="decrease" aria-label="Remove one ${item.name}">−</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-cart-action="increase" aria-label="Add one ${item.name}">+</button>
            <button class="cart-remove" data-cart-action="remove">Remove</button>
          </div>
        </div>
      </div>
    `
    )
    .join('');
}

cartItemsEl.addEventListener('click', event => {
  const button = event.target.closest('[data-cart-action]');
  if (!button) return;

  const itemElement = button.closest('[data-item-id]');
  const item = cart.find(cartItem => cartItem.id === itemElement.dataset.itemId);
  if (!item) return;

  const action = button.dataset.cartAction;
  if (action === 'remove') {
    cart = cart.filter(cartItem => cartItem.id !== item.id);
  } else {
    item.qty += action === 'increase' ? 1 : -1;
    if (item.qty <= 0) cart = cart.filter(cartItem => cartItem.id !== item.id);
  }
  renderCart();
});

document.querySelectorAll('[data-add-to-cart]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.product-card');
    const id = card.dataset.id;
    const name = card.dataset.name;
    const price = Number(card.dataset.price);
    const image = card.querySelector('img').src;

    const existing = cart.find((item) => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, name, price, image, qty: 1 });
    }
    renderCart();
    openCart();
  });
});

checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    checkoutNote.textContent = 'Add an item to your bag before checking out.';
    return;
  }
  checkoutNote.textContent = 'Your bag is ready for checkout.';
});

const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = new FormData(contactForm);

  fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(formData).toString(),
  })
    .then(() => {
      formStatus.textContent = 'Thank you — your message has been sent.';
      contactForm.reset();
    })
    .catch(() => {
      formStatus.textContent = 'Your message could not be sent. Please try again later.';
    });
});
