let cart = JSON.parse(localStorage.getItem('cart')) || [];
function normalizeCartData(items) {
    return items.map(item => ({
        name: item.name || '',
        price: Number(item.price) || 0,
        img: item.img || '',
        quantity: Math.max(0, Number(item.quantity) || 0)
    })).filter(item => item.name && item.quantity > 0);
}

function getCartTotalValue() {
    return cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
}

function showCartNotification(message, type = 'success') {
    const notification = document.getElementById('cart-notification');
    if (!notification) return;
    notification.textContent = message;
    notification.className = 'cart-notification ' + type;
    notification.style.display = 'flex';
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3600);
}

function goToCheckoutDetails() {
    if (!cart.length) {
        showCartNotification('Your cart is empty. Add items before checkout.', 'error');
        return;
    }
    window.location.href = 'checkout-details.html';
}

let cartCheckoutDetails = {
    name: '',
    phone: '',
    address: ''
};

function startCartCheckout() {
    const panel = document.getElementById('checkout-panel');
    if (!panel) return;
    renderCartCheckoutStep(1);
    panel.style.display = 'block';
}

function closeCheckoutPanel() {
    const panel = document.getElementById('checkout-panel');
    if (!panel) return;
    panel.style.display = 'none';
    const error = document.getElementById('checkout-form-error');
    if (error) error.textContent = '';
}

function renderCartCheckoutStep(step) {
    const step1 = document.getElementById('checkout-step-1');
    const step2 = document.getElementById('checkout-step-2');
    const success = document.getElementById('checkout-success');
    if (step1) step1.style.display = step === 1 ? 'block' : 'none';
    if (step2) step2.style.display = step === 2 ? 'block' : 'none';
    if (success) success.style.display = 'none';

    if (step === 1) {
        const nameInput = document.getElementById('checkout-name');
        const phoneInput = document.getElementById('checkout-phone');
        const addressInput = document.getElementById('checkout-address');
        if (nameInput) nameInput.value = cartCheckoutDetails.name || '';
        if (phoneInput) phoneInput.value = cartCheckoutDetails.phone || '';
        if (addressInput) addressInput.value = cartCheckoutDetails.address || '';
    }

    if (step === 2) {
        const summary = document.getElementById('checkout-confirmation-details');
        if (summary) summary.innerHTML = buildCheckoutConfirmationHtml();
    }
}

function submitCheckoutDetails() {
    const name = document.getElementById('checkout-name')?.value.trim() || '';
    const phone = document.getElementById('checkout-phone')?.value.trim() || '';
    const address = document.getElementById('checkout-address')?.value.trim() || '';
    const error = document.getElementById('checkout-form-error');

    if (!name || !phone || !address) {
        if (error) error.textContent = 'Please fill in name, phone number, and address to continue.';
        return;
    }

    cartCheckoutDetails = { name, phone, address };
    if (error) error.textContent = '';
    renderCartCheckoutStep(2);
}

function buildCheckoutConfirmationHtml() {
    const total = getCartTotalValue();
    const itemsHtml = cart.map(item => `
        <div class="confirmation-row">
            <span>${item.name} x${item.quantity}</span>
            <strong>₹${item.price * item.quantity}</strong>
        </div>
    `).join('');

    return `
        <div class="confirmation-group">
            <h4>Your details</h4>
            <div class="confirmation-row"><span>Name</span><strong>${cartCheckoutDetails.name}</strong></div>
            <div class="confirmation-row"><span>Phone</span><strong>${cartCheckoutDetails.phone}</strong></div>
            <div class="confirmation-row"><span>Address</span><strong>${cartCheckoutDetails.address}</strong></div>
        </div>
        <div class="confirmation-group">
            <h4>Order summary</h4>
            ${itemsHtml}
            <div class="confirmation-row" style="border-top:1px solid rgba(255,255,255,0.08); padding-top:0.75rem; margin-top:0.75rem;">
                <span>Total</span><strong>₹${total}</strong>
            </div>
        </div>
    `;
}

function confirmOrder() {
    clearCart();
    const step1 = document.getElementById('checkout-step-1');
    const step2 = document.getElementById('checkout-step-2');
    const success = document.getElementById('checkout-success');
    if (step1) step1.style.display = 'none';
    if (step2) step2.style.display = 'none';
    if (success) success.style.display = 'block';
}

cart = normalizeCartData(cart);
let currentStep = 1;
let checkoutData = {
    name: '', address: '', city: '', pincode: '', phone: '', payment: ''
};

function addToCart(name, price, img) {
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.quantity = Number(existing.quantity) + 1;
    } else {
        cart.push({ name, price: Number(price) || 0, img, quantity: 1 });
    }
    updateCartUI();
    showToast(name);
}

function addToCartClick(event, name, price, img) {
    event = event || window.event;
    if (event) {
        if (event.stopImmediatePropagation) event.stopImmediatePropagation();
        if (event.stopPropagation) event.stopPropagation();
        if (event.preventDefault) event.preventDefault();
        event.cancelBubble = true;
        event.returnValue = false;
    }
    addToCart(name, price, img);
    return false;
}

function setupProductButtons() {
    document.querySelectorAll('.product-card .add-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            e = e || window.event;
            if (e && e.preventDefault) e.preventDefault();
            if (e && e.stopPropagation) e.stopPropagation();
            const card = button.closest('.product-card');
            if (!card) return;
            const name = card.dataset.name;
            const price = Number(card.dataset.price);
            const img = card.dataset.img;
            if (name) {
                addToCart(name, price, img);
            }
            return false;
        });
    });
}

function showToast(name) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-product-name').innerText = name;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function hideToast() {
    document.getElementById('toast').classList.remove('show');
}

function closeProductModal() {
    const modal = document.getElementById('product-modal');
    if (modal) modal.style.display = 'none';
}

function showProductDetail(name, description, price, img) {
    const modal = document.getElementById('product-modal');
    const content = document.getElementById('product-detail-content');
    const imgHtml = img ? `<img src="${img}" alt="${name}" class="product-detail-img">` : `<div class="placeholder-img" style="font-size: 4rem; text-align: center; margin-bottom: 20px;">${getEmoji(name)}<br>${name}</div>`;
    content.innerHTML = `
        <div class="product-detail">
            <div class="product-detail-image">
                ${imgHtml}
            </div>
            <div class="product-detail-info">
                <span class="premium-tag">PREMIUM QUALITY</span>
                <h2>${name}</h2>
                <div class="product-rating">
                    <span>★★★★★</span>
                    <span class="reviews">(128 reviews)</span>
                </div>
                <p class="product-description">${description}</p>
                <ul class="product-features">
                    <li>Premium build materials</li>
                    <li>Fast shipping and support</li>
                    <li>1-year warranty included</li>
                </ul>
                <div class="price-box">
                    <div class="price">₹${price}</div>
                    <div class="price-old">₹${Math.round(price * 1.2)}</div>
                </div>
                <button class="add-btn" onclick="addToCartClick(event || window.event, '${name}', ${price}, '${img}'); closeProductModal(); return false;">+ Add to Cart</button>
            </div>
        </div>
    `;
    modal.style.display = 'block';
}

function initCartPageButtons() {
    // Use event delegation on the cart container for better reliability
    var cartContainer = document.getElementById('cart-items-container');
    if (cartContainer) {
        cartContainer.addEventListener('click', function(e) {
            var target = e.target;
            
            // Check for decrease button
            if (target.classList.contains('qty-dec')) {
                e.preventDefault();
                e.stopPropagation();
                var idx = parseInt(target.getAttribute('data-idx'));
                if (!isNaN(idx)) {
                    decreaseQuantity(idx);
                }
                return false;
            }
            
            // Check for increase button
            if (target.classList.contains('qty-inc')) {
                e.preventDefault();
                e.stopPropagation();
                var idx = parseInt(target.getAttribute('data-idx'));
                if (!isNaN(idx)) {
                    increaseQuantity(idx);
                }
                return false;
            }
            
            // Check for remove button
            if (target.classList.contains('remove-btn') || target.closest('.remove-btn')) {
                e.preventDefault();
                e.stopPropagation();
                var btn = target.closest('.remove-btn');
                var idx = parseInt(btn.getAttribute('data-idx'));
                if (!isNaN(idx)) {
                    removeFromCart(idx);
                }
                return false;
            }
        });
    }
}

function getEmoji(name) {
    if (name.includes('Headphones')) return '🎧';
    if (name.includes('Smartphone') || name.includes('Tablet')) return '📱';
    if (name.includes('Laptop')) return '💻';
    if (name.includes('Watch')) return '⌚';
    if (name.includes('Speaker')) return '🔊';
    if (name.includes('Mouse')) return '🖱️';
    if (name.includes('Keyboard')) return '⌨️';
    return '📦';
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function increaseQuantity(index) {
    if (!cart[index]) return;
    cart[index].quantity = Number(cart[index].quantity) + 1;
    updateCartUI();
}

function decreaseQuantity(index) {
    if (!cart[index]) return;
    const currentQuantity = Number(cart[index].quantity);
    if (currentQuantity > 1) {
        cart[index].quantity = currentQuantity - 1;
    } else {
        cart.splice(index, 1);
    }
    updateCartUI();
}

window.increaseQuantity = increaseQuantity;
window.decreaseQuantity = decreaseQuantity;
window.removeFromCart = removeFromCart;

function isCodAllowed() {
    const total = cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    return total < 5000;
}

function setPayment(method, element) {
    if (method === 'COD' && !isCodAllowed()) {
        showCheckoutError('Cash on Delivery is only available for orders below ₹5,000.');
        return;
    }
    checkoutData.payment = method;
    document.querySelectorAll('.pay-box').forEach(box => box.classList.remove('selected'));
    if (element && element.classList) {
        element.classList.add('selected');
    }
    clearCheckoutError();
    if (method === 'COD') {
        const codWarning = document.getElementById('cod-warning');
        if (codWarning) codWarning.textContent = 'COD selected for this order.';
    }
}

function showCheckoutError(message) {
    const errorEl = document.getElementById('checkout-step-error');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
    } else {
        alert(message);
    }
}

function clearCheckoutError() {
    const errorEl = document.getElementById('checkout-step-error');
    if (errorEl) {
        errorEl.textContent = '';
        errorEl.style.display = 'none';
    }
}

function validateCheckoutStep1() {
    if (!cart.length) {
        showCheckoutError('Your cart is empty. Add items before continuing to checkout.');
        return;
    }
    if (!checkoutData.payment) {
        showCheckoutError('Please select a payment method before continuing.');
        return;
    }
    if (checkoutData.payment === 'COD' && !isCodAllowed()) {
        showCheckoutError('Cash on Delivery is only available for orders below ₹5,000.');
        checkoutData.payment = '';
        document.querySelectorAll('.pay-box').forEach(box => box.classList.remove('selected'));
        return;
    }
    clearCheckoutError();
    renderCheckoutStep(2);
}

function validateCheckoutStep2() {
    const required = ['name', 'address', 'city', 'pincode', 'phone'];
    const missing = required.filter(field => !checkoutData[field] || !checkoutData[field].toString().trim());
    if (missing.length) {
        showCheckoutError('Please fill in all shipping details before continuing.');
        return;
    }
    if (!/^[0-9]{4,6}$/.test(checkoutData.pincode.toString())) {
        showCheckoutError('Please enter a valid numeric pincode.');
        return;
    }
    if (!/^[0-9]{6,15}$/.test(checkoutData.phone.toString())) {
        showCheckoutError('Please enter a valid numeric phone number.');
        return;
    }
    clearCheckoutError();
    renderCheckoutStep(3);
}

function clearCart() {
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    // Force update cart count with multiple selectors to ensure it's found
    var countElements = document.querySelectorAll('#cart-count, .cart-count, [data-cart-count]');
    countElements.forEach(el => {
        if (el) el.innerText = '0';
    });
    // Also try direct DOM manipulation if elements exist
    var cartTrigger = document.querySelector('.cart-trigger');
    if (cartTrigger) {
        var span = cartTrigger.querySelector('span');
        if (span) span.innerText = '0';
    }
}

function updateCartUI() {
    cart = normalizeCartData(cart);
    localStorage.setItem('cart', JSON.stringify(cart));
    document.querySelectorAll('#cart-count').forEach(el => el.innerText = cart.reduce((sum, item) => sum + item.quantity, 0));
    const container = document.getElementById('cart-items-container');
    const codWarning = document.getElementById('cod-warning');
    const total = getCartTotalValue();
    if (codWarning) {
        if (!cart.length) {
            codWarning.textContent = '';
        } else if (total >= 5000) {
            codWarning.textContent = 'COD not available for orders of ₹5,000 or more.';
        } else {
            codWarning.textContent = 'COD is available for orders below ₹5,000.';
        }
    }
    if (container) {
        if (!cart.length) {
            container.innerHTML = `
                <div class="cart-empty">
                    <strong>Your cart is empty</strong>
                    <p>Browse the collection and add premium tech items to continue.</p>
                </div>
            `;
        } else {
            container.innerHTML = cart.map((item, index) => `
                <div class="cart-item-row">
                    <img src="${item.img}" alt="${item.name}">
                    <div>
                        <h4>${item.name}</h4>
                        <p>₹${item.price}</p>
                    </div>
                    <div class="quantity-controls">
                        <button type="button" class="qty-btn qty-dec" data-idx="${index}">-</button>
                        <span>${item.quantity}</span>
                        <button type="button" class="qty-btn qty-inc" data-idx="${index}">+</button>
                    </div>
                    <button type="button" class="remove-btn" data-idx="${index}"><i class="fas fa-trash"></i></button>
                </div>
            `).join('');
        }
    }
    const cartTotalDisplay = document.getElementById('cart-total-display');
    const checkoutTotal = document.getElementById('checkout-total');
    const checkoutSubtotal = document.getElementById('checkout-subtotal');
    const miniTotal = document.getElementById('mini-total');
    const checkoutButton = document.getElementById('checkout-next-btn');
    if (cartTotalDisplay) cartTotalDisplay.innerText = `₹${total}`;
    if (checkoutTotal) checkoutTotal.innerText = `₹${total}`;
    if (checkoutSubtotal) checkoutSubtotal.innerText = `₹${total.toFixed(2)}`;
    if (miniTotal) miniTotal.innerText = `₹${total.toFixed(2)}`;
    if (checkoutButton) checkoutButton.disabled = cart.length === 0;
    updateCartPageSummary();
}

function updateCartPageSummary() {
    const checkoutItems = document.getElementById('checkout-cart-items');
    if (!checkoutItems) return;
    if (!cart.length) {
        checkoutItems.innerHTML = `
            <div class="cart-empty">
                <strong>No items in checkout</strong>
                <p>Add products from the store to see them here.</p>
            </div>
        `;
    } else {
        checkoutItems.innerHTML = cart.map((item) => `
            <div class="checkout-item">
                <img src="${item.img}" alt="${item.name}">
                <span class="item-name">${item.name} (x${item.quantity})</span>
                <span class="item-price">₹${item.price * item.quantity}</span>
            </div>
        `).join('');
    }
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalLabel = document.getElementById('checkout-total');
    if (totalLabel) totalLabel.innerText = `₹${total}`;
    const itemCount = document.getElementById('cart-item-count');
    if (itemCount) itemCount.innerText = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function renderCheckoutStep(step) {
    console.log('Rendering checkout step:', step);
    currentStep = step;
    const content = document.getElementById('checkout-step-content');
    
    // Update marker UI
    document.getElementById('step1-marker').classList.toggle('active', step >= 1);
    document.getElementById('step2-marker').classList.toggle('active', step >= 2);
    document.getElementById('step3-marker').classList.toggle('active', step >= 3);

    clearCheckoutError();

    if (step === 1) {
        const codAllowed = isCodAllowed();
        content.innerHTML = `
            <div id="checkout-step-error" class="step-error" style="display:none;color:#f87171;margin-bottom:1rem;"></div>
            <h3>Select Payment Method</h3>
            <div class="pay-options">
                <div class="pay-box" data-method="Card" onclick="setPayment('Card', this)">Credit/Debit Card</div>
                <div class="pay-box" data-method="UPI" onclick="setPayment('UPI', this)">UPI Payment</div>
                <div class="pay-box${codAllowed ? '' : ' disabled'}" data-method="COD" onclick="setPayment('COD', this)">Cash on Delivery</div>
            </div>
            ${codAllowed ? '' : '<p class="cod-note">COD only available for orders below ₹5,000.</p>'}
            <div class="checkout-nav">
                <button type="button" class="secondary-btn" onclick="window.location.href='cart.html'">Back to Cart</button>
                <button type="button" class="add-btn" onclick="validateCheckoutStep1()">Next</button>
            </div>
        `;
        if (checkoutData.payment) {
            document.querySelectorAll('.pay-box').forEach(box => {
                if (box.dataset.method === checkoutData.payment) {
                    box.classList.add('selected');
                }
            });
        }
    } else if (step === 2) {
        content.innerHTML = `
            <div id="checkout-step-error" class="step-error" style="display:none;color:#f87171;margin-bottom:1rem;"></div>
            <h3>Shipping Details</h3>
            <input type="text" placeholder="Full Name" value="${checkoutData.name || ''}" oninput="checkoutData.name=this.value">
            <input type="text" placeholder="Address" value="${checkoutData.address || ''}" oninput="checkoutData.address=this.value">
            <div class="row">
                <input type="text" placeholder="City" value="${checkoutData.city || ''}" oninput="checkoutData.city=this.value">
                <input type="text" inputmode="numeric" pattern="[0-9]*" placeholder="Pincode" value="${checkoutData.pincode || ''}" oninput="checkoutData.pincode=this.value.replace(/\D/g, '')">
            </div>
            <input type="text" inputmode="numeric" pattern="[0-9]*" placeholder="Phone" value="${checkoutData.phone || ''}" oninput="checkoutData.phone=this.value.replace(/\D/g, '')">
            <div class="checkout-nav">
                <button type="button" class="secondary-btn" onclick="renderCheckoutStep(1)">Back</button>
                <button type="button" class="add-btn" onclick="validateCheckoutStep2()">Next</button>
            </div>
        `;
    } else if (step === 3) {
        content.innerHTML = `
            <h3>Review Order</h3>
            <p><strong>Name:</strong> ${checkoutData.name}</p>
            <p><strong>Address:</strong> ${checkoutData.address}, ${checkoutData.city} - ${checkoutData.pincode}</p>
            <p><strong>Phone:</strong> ${checkoutData.phone}</p>
            <p><strong>Payment:</strong> ${checkoutData.payment}</p>
            <p><strong>Total:</strong> ₹${cart.reduce((sum, item) => sum + item.price * item.quantity, 0)}</p>
            <div class="checkout-nav">
                <button type="button" class="secondary-btn" onclick="renderCheckoutStep(2)">Back</button>
                <button class="add-btn" onclick="finalSubmit()">Place Order</button>
            </div>
        `;
    }
}

async function finalSubmit() {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const response = await fetch('cart.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ 
            action: 'place_order', 
            ...checkoutData, 
            total: total 
        })
    });
    const result = await response.json();
    if(result.status === 'success') {
        // Clear cart
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartUI();
        
        // Show success message
        const content = document.getElementById('checkout-step-content');
        content.innerHTML = `
            <div style="text-align: center; padding: 40px 20px;">
                <div style="font-size: 4rem; margin-bottom: 20px;">✅</div>
                <h2 style="color: #10b981; margin-bottom: 10px;">Order Placed Successfully!</h2>
                <p style="color: var(--text-dim); margin-bottom: 30px;">Thank you for your purchase. Your order has been confirmed and will be processed shortly.</p>
                <button class="add-btn" onclick="window.location.href='index.html'">Continue Shopping</button>
            </div>
        `;
        alert('Thank you for placing this order!!');
    } else {
        alert('Order failed: ' + (result.message || 'Please try again.'));
    }
}