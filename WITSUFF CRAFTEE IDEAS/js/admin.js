

const STORAGE_PRODUCTS = 'wc_products_v1';
const STORAGE_ORDERS = 'wc_orders_v1';

function getProductsAdmin(){ return JSON.parse(localStorage.getItem(STORAGE_PRODUCTS) || '[]'); }
function setProductsAdmin(arr){ localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(arr)); }
function getOrdersAdmin(){ return JSON.parse(localStorage.getItem(STORAGE_ORDERS) || '[]'); }
function setOrdersAdmin(arr){ localStorage.setItem(STORAGE_ORDERS, JSON.stringify(arr)); }

document.addEventListener('DOMContentLoaded', ()=> {
  
  const prodCountEl = document.getElementById('adm-prod-count');
  const orderCountEl = document.getElementById('adm-order-count');
  const revEl = document.getElementById('adm-revenue');
  if(prodCountEl){ prodCountEl.textContent = getProductsAdmin().length; }
  if(orderCountEl){ orderCountEl.textContent = getOrdersAdmin().length; }
  if(revEl){
    const rev = getOrdersAdmin().reduce((s,o)=>s+(o.total||0),0);
    revEl.textContent = '₱' + rev.toFixed(2);
  }
  
  const recentEl = document.getElementById('adm-recent-orders');
  if(recentEl){
    const orders = getOrdersAdmin().slice(-5).reverse();
    if(orders.length===0) recentEl.innerHTML = '<p>No orders yet.</p>';
    else recentEl.innerHTML = orders.map(o=>`<div class="card"><strong>${o.id}</strong><br>${new Date(o.createdAt).toLocaleString()}<br>Total: ₱${o.total.toFixed(2)}</div>`).join('');
  }

  
  const adminProductsEl = document.getElementById('adminProducts');
  if(adminProductsEl){
    renderAdminProducts();
    document.getElementById('addProductBtn').addEventListener('click', ()=>{
      const t = document.getElementById('newTitle').value.trim();
      const p = parseFloat(document.getElementById('newPrice').value) || 0;
      const img = document.getElementById('newImg').value.trim() || 'https://via.placeholder.com/300';
      if(!t || p<=0){ alert('Please enter title and price'); return; }
      const products = getProductsAdmin();
      const id = 'p' + Date.now();
      products.push({id, title:t, price:p, img});
      setProductsAdmin(products);
      renderAdminProducts();
      document.getElementById('newTitle').value=''; document.getElementById('newPrice').value=''; document.getElementById('newImg').value='';
      alert('Product added (front-end only).');
    });
  }

  
  const ordersListEl = document.getElementById('ordersList');
  if(ordersListEl){
    const orders = getOrdersAdmin().slice().reverse();
    if(orders.length===0) ordersListEl.innerHTML='<p>No orders yet.</p>';
    else ordersListEl.innerHTML = orders.map(o=>{
      return `<div class="card"><strong>${o.id}</strong> — ${new Date(o.createdAt).toLocaleString()}<br>
      Items: ${o.items.map(i=>i.title+' x'+i.qty).join(', ')}<br>
      Total: ₱${o.total.toFixed(2)} <button data-id="${o.id}" class="markDone">Delete</button></div>`;
    }).join('');
   
    document.querySelectorAll('.markDone').forEach(b=>{
      b.addEventListener('click', ()=>{
        const id = b.dataset.id;
        if(!confirm('Delete this order (simulate)?')) return;
        let arr = getOrdersAdmin();
        arr = arr.filter(o=>o.id!==id);
        setOrdersAdmin(arr);
        location.reload();
      });
    });
  }
});

function renderAdminProducts(){
  const adminProductsEl = document.getElementById('adminProducts');
  if(!adminProductsEl) return;
  const prods = getProductsAdmin();
  if(prods.length===0){ adminProductsEl.innerHTML = '<p>No products.</p>'; return; }
  adminProductsEl.innerHTML = prods.map(p=>{
    return `<div class="prod-row"><div><img src="${p.img}" style="width:60px;height:40px;object-fit:cover;border-radius:6px;margin-right:10px;vertical-align:middle"><strong>${p.title}</strong><div style="font-size:.85em;color:#9fb4d1">₱${p.price.toFixed(2)}</div></div><div><button data-id="${p.id}" class="delProd">Remove</button></div></div>`;
  }).join('');
  document.querySelectorAll('.delProd').forEach(b=>{
    b.addEventListener('click', ()=>{
      const id = b.dataset.id;
      if(!confirm('Remove product (simulate)?')) return;
      let arr = getProductsAdmin();
      arr = arr.filter(p=>p.id!==id);
      setProductsAdmin(arr);
      renderAdminProducts();
    });
  });
}
