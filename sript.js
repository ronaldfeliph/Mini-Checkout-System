const products = [
    { id: 1, name: "Notebook", price: 50, category: "School Supplies", image: "images/notebook.jpeg" },
    { id: 2, name: "Ballpen", price: 20, category: "School Supplies", image: "images/ballpen.jpeg"},
    { id: 3, name: "Backpack", price: 800, category: "School Supplies", image: "images/backpack.jpeg"},
    { id: 4, name: "Mouse", price: 300, category: "Electronics", image: "images/mouse.jpeg"},
    { id: 5, name: "Keyboard", price: 500, category: "Electronics", image: "images/keyboard.jpeg"},
    { id: 6, name: "Water Bottle", price: 50, category: "Accessories", image: "images/waterbottle.jpeg"}
];

let cart = [];

const productList = document.getElementById("productList");
const cartBody = document.getElementById("cartTableBody");

function renderProducts() {
  productList.innerHTML = products.map(p => `
    <div class="col-md-6 mb-3">
        <div class="card h-100 shadow-sm">

        <img src="${p.image}" class="card-img-top product-img" alt="${p.name}">

            <div class="card-body d-flex flex-column">
                <h6 class="card-title">${p.name}</h6>
                <p class="text-muted small">${p.category}</p>
                <p class="fw-bold">₱${p.price}</p>

                <button class="btn btn-dark mt-auto btn-sm" onclick="addToCart(${p.id})">Add to Cart</button>
            </div>
        </div>
    </div>
  `).join("");
}


function addToCart(id) {
    const item = cart.find(i => i.id === id);
    if(item) item.qty++;
    else {
        const p = products.find(p => p.id === id);
        cart.push({...p, qty: 1});
    }
    renderCart();
}

function updateQty(id, qty) {
    const item = cart.find(i => i.id === id);
    item.qty = Math.max(1, qty);
    renderCart(); 
}

function removeItem(id) {
    cart = cart.filter(i => i.id !== id);
    renderCart();
}

function clearCart() {
    cart = [];
    renderCart();
}

function computeTotals() {
    let subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

    let discount = subtotal >= 1000 ? subtotal * 0.1 : 0;

    let tax = (subtotal - discount) * 0.12;
    let shipping = subtotal >= 500 ? 0 : (subtotal > 0 ? 80 : 0);
    let grandTotal = subtotal - discount + tax + shipping;

    document.getElementById("subtotal").textContent = subtotal.toFixed(2);
    document.getElementById("discount").textContent = discount.toFixed(2);
    document.getElementById("tax").textContent = tax.toFixed(2);
    document.getElementById("shipping").textContent = shipping.toFixed(2);
    document.getElementById("grandTotal").textContent = grandTotal.toFixed(2);

    return { subtotal, discount, tax, shipping, grandTotal };
}

function renderCart() {
    cartBody.innerHTML = cart.map(i => `
        <tr>
        <td>${i.name}</td>
        <td>
            <button class="btn btn-sm btn-outline-secondary" onclick="updateQty(${i.id}, ${i.qty-1})">−</button>
            ${i.qty}
            <button class="btn btn-sm btn-outline-secondary" onclick="updateQty(${i.id}, ${i.qty+1})">+</button>
        </td>
        <td>₱${(i.price * i.qty).toFixed(2)}</td>
        <td><button class="btn btn-sm btn-danger" onclick="removeItem(${i.id})"><i class="bi bi-trash"></i></button></td>
        </tr>
    `).join("");
    computeTotals();
}

document.getElementById("delivery").addEventListener("change", e => {
    document.getElementById("address").required = e.target.value === "Delivery";
});

document.getElementById("checkoutForm").addEventListener("submit", e => {
    e.preventDefault();
    const form = e.target;

    if (!form.checkValidity() || cart.length === 0) {
        form.classList.add("was-validated");
        return;
    }

    const totals = computeTotals();
    const orderId = "ORD-" + Date.now();

    const receiptHTML = `
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Name:</strong> ${name.value}</p>
        <p><strong>Email:</strong> ${email.value}</p>
        <hr>
    ${cart.map(i => `
        <div>${i.name} x ${i.qty} — ₱${(i.price*i.qty).toFixed(2)}</div>
        `).join("")}
        <hr>
        <p>Subtotal: ₱${totals.subtotal.toFixed(2)}</p>
        <p>Discount: ₱${totals.discount.toFixed(2)}</p>
        <p>Tax: ₱${totals.tax.toFixed(2)}</p>
        <p>Shipping: ₱${totals.shipping.toFixed(2)}</p>
        <h5>Total: ₱${totals.grandTotal.toFixed(2)}</h5>
    `;

    document.getElementById("receiptContent").innerHTML = receiptHTML;

    const modal = new bootstrap.Modal(document.getElementById("receiptModal"));
    modal.show();
});

renderProducts();