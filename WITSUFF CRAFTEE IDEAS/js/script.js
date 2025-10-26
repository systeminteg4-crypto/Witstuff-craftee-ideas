/* script.js - seller front-end logic (products, cart, contact popup) */

/*
Data model:
- products are seeded if not in localStorage
- cart stored in localStorage as 'wc_cart' (array of {id,qty})
- orders stored in localStorage as 'wc_orders' when checkout occurs (admin can read)
*/

const STORAGE_PRODUCTS = 'wc_products_v1';
const STORAGE_CART = 'wc_cart_v1';
const STORAGE_ORDERS = 'wc_orders_v1';

// Seed products (only once)
const seedProducts = () => {
  const existing = localStorage.getItem(STORAGE_PRODUCTS);
  if (existing) return JSON.parse(existing);
  const sample = [
    {id: 'p1', title: 'Pastel Bloom Bouquet', price: 799, img: 'https://i.imgur.com/RrfTThh.jpg'},
    {id: 'p2', title: 'Sunshine Petal Basket', price: 999, img: 'https://i.imgur.com/T8KytWu.jpg'},
    {id: 'p3', title: 'Rustic Dried Flower Set', price: 599, img: 'https://i.imgur.com/Ex5gFWF.jpg'},
    {id: 'p4', title: 'Love Box Arrangement', price: 899, img: 'https://i.imgur.com/1s9dN7r.jpg'}
  ];
  localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(sample));
  return sample;
};

// Helpers
const getProducts = () => JSON.parse(localStorage.getItem(STORAGE_PRODUCTS) || '[]');
const setProducts = (arr) => localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(arr));
const getCart = () => JSON.parse(localStorage.getItem(STORAGE_CART) || '[]');
const setCart = (c) => localStorage.setItem(STORAGE_CART, JSON.stringify(c));
const getOrders = () => JSON.parse(localStorage.getItem(STORAGE_ORDERS) || '[]');
const setOrders = (o) => localStorage.setItem(STORAGE_ORDERS, JSON.stringify(o));

seedProducts();

// Render product grid on shop and home
function renderProductsGrid() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;
  const products = getProducts();
  grid.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p>₱${p.price.toFixed(2)}</p>
      <button data-id="${p.id}">Add to Cart</button>
    `;
    grid.appendChild(card);
  });
  // attach listeners
  document.querySelectorAll('.product-card button').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = e.target.dataset.id;
      addToCart(id,1);
      showToast('🌸 Added to cart');
    });
  });
}

// Small toast (non-blocking)
function showToast(msg) {
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.position = 'fixed';
  t.style.bottom = '20px';
  t.style.left = '50%';
  t.style.transform = 'translateX(-50%)';
  t.style.background = '#b34d9d';
  t.style.color = '#fff';
  t.style.padding = '10px 18px';
  t.style.borderRadius = '8px';
  t.style.boxShadow = '0 6px 18px rgba(0,0,0,0.12)';
  t.style.zIndex = 999;
  document.body.appendChild(t);
  setTimeout(()=>{ t.style.opacity = '0'; },1500);
  setTimeout(()=> t.remove(),2200);
}

// Add to cart
function addToCart(productId, qty=1) {
  const cart = getCart();
  const existing = cart.find(i=>i.id===productId);
  if (existing) existing.qty += qty;
  else cart.push({id: productId, qty});
  setCart(cart);
  updateCartCount();
}

// Update cart count in header
function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((s,i)=>s+i.qty,0);
  document.querySelectorAll('#cart-count').forEach(el=>el.textContent = count);
}

// Render home sample products (first 3)
function renderHomeProducts() {
  const container = document.getElementById('home-products');
  if (!container) return;
  const products = getProducts().slice(0,3);
  container.innerHTML = '';
  products.forEach(p=>{
    const el = document.createElement('div');
    el.className = 'product-card';
    el.innerHTML = `<img src="${p.img}" alt="${p.title}"><h3>${p.title}</h3><p>₱${p.price.toFixed(2)}</p><button data-id="${p.id}">Add to Cart</button>`;
    container.appendChild(el);
  });
  container.querySelectorAll('button').forEach(btn=>{
    btn.addEventListener('click', ()=>{ addToCart(btn.dataset.id,1); showToast('🌸 Added to cart'); });
  });
}

// Render cart page items
function renderCartPage() {
  const el = document.getElementById('cart-items');
  if (!el) return;
  const cart = getCart();
  const products = getProducts();
  if (cart.length===0) {
    el.innerHTML = '<p>Your cart is empty. <a href="shop.html">Browse products</a></p>';
    document.getElementById('cart-subtotal') && (document.getElementById('cart-subtotal').textContent = '0.00');
    document.getElementById('cart-total') && (document.getElementById('cart-total').textContent = '0.00');
    return;
  }
  el.innerHTML = '';
  let subtotal = 0;
  cart.forEach(item=>{
    const prod = products.find(p=>p.id===item.id);
    const row = document.createElement('div');
    row.className = 'cart-row';
    const lineTotal = (prod.price * item.qty);
    subtotal += lineTotal;
    row.innerHTML = `
      <div style="flex:1">
        <strong>${prod.title}</strong><br>
        ₱${prod.price.toFixed(2)} x <input class="cart-qty" data-id="${item.id}" type="number" min="1" value="${item.qty}" />
      </div>
      <div style="width:110px; text-align:right;">
        ₱${lineTotal.toFixed(2)}<br>
        <button data-id="${item.id}" class="removeItem">Remove</button>
      </div>
    `;
    el.appendChild(row);
  });
  const delivery = 80;
  const total = subtotal + delivery;
  document.getElementById('cart-subtotal').textContent = subtotal.toFixed(2);
  document.getElementById('cart-total').textContent = total.toFixed(2);
  // qty change
  document.querySelectorAll('.cart-qty').forEach(inp=>{
    inp.addEventListener('change', (e)=>{
      const id = e.target.dataset.id;
      const newQty = parseInt(e.target.value) || 1;
      const cart = getCart();
      const it = cart.find(i=>i.id===id);
      if(it) it.qty = newQty;
      setCart(cart);
      renderCartPage();
      updateCartCount();
    });
  });
  // remove
  document.querySelectorAll('.removeItem').forEach(b=>{
    b.addEventListener('click', (e)=>{
      const id = e.target.dataset.id;
      let cart = getCart();
      cart = cart.filter(i=>i.id!==id);
      setCart(cart);
      renderCartPage();
      updateCartCount();
    });
  });
}

// Checkout simulation
function setupCheckout() {
  const btn = document.getElementById('checkout-btn');
  if(!btn) return;
  btn.addEventListener('click', ()=>{
    const cart = getCart();
    if(cart.length===0){ alert('Cart empty'); return; }
    const products = getProducts();
    // build order
    const orderItems = cart.map(c=>{
      const p = products.find(x=>x.id===c.id);
      return {id:c.id, title:p.title, price:p.price, qty:c.qty};
    });
    const subtotal = orderItems.reduce((s,i)=>s + (i.price*i.qty),0);
    const order = {
      id: 'ord_' + Date.now(),
      items: orderItems,
      subtotal,
      delivery: 80,
      total: subtotal + 80,
      createdAt: new Date().toISOString()
    };
    // push to orders storage
    const orders = getOrders();
    orders.push(order);
    setOrders(orders);
    // clear cart
    setCart([]);
    updateCartCount();
    // show popup
    document.getElementById('checkoutPopup').style.display = 'flex';
    renderCartPage();
  });
}

// Contact popups (global)
function setupContactPopups() {
  const popups = document.querySelectorAll('.popup');
  document.querySelectorAll('form').forEach(f=>{
    // specific forms already handled where needed.
  });
}

// Wire up general things on load
document.addEventListener('DOMContentLoaded', ()=>{
  updateCartCount();
  renderProductsGrid();
  renderHomeProducts();
  renderCartPage();
  setupCheckout();
  setupContactPopups();
});
