function addToCart(name, price) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.push({ name, price });
  localStorage.setItem("cart", JSON.stringify(cart));
  alert(`${name} added to cart!`);
}

function displayCart() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let cartContainer = document.getElementById("cart-items");
  let total = 0;

  if (cartContainer) {
    cartContainer.innerHTML = "";
    cart.forEach((item, index) => {
      total += item.price;
      cartContainer.innerHTML += `
        <div class="product-card">
          <h3>${item.name}</h3>
          <span>₱${item.price}</span>
          <button onclick="removeItem(${index})">Remove</button>
        </div>`;
    });
    document.getElementById("total").textContent = `Total: ₱${total}`;
  }
}

function removeItem(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
}

window.onload = displayCart;
