const cart = {
    items: [],

    init: () => {
        const stored = localStorage.getItem('cart');
        if (stored) cart.items = JSON.parse(stored);
        cart.updateUI();
    },

    add: (id, title, price) => {
        cart.items.push({ id, title, price });
        cart.save();
        cart.updateUI();
        alert(`${title} sepete eklendi!`);
    },

    remove: (index) => {
        cart.items.splice(index, 1);
        cart.save();
        cart.updateUI();
    },

    save: () => {
        localStorage.setItem('cart', JSON.stringify(cart.items));
    },

    clear: () => {
        cart.items = [];
        cart.save();
        cart.updateUI();
    },

    checkout: async () => {
        if (cart.items.length === 0) return alert("Sepetiniz boş!");
        const bookIds = cart.items.map(item => item.id);
        
        try {
            await api.checkout(bookIds);
            alert("Satın alma başarılı! Teşekkür ederiz.");
            cart.clear();
            cart.toggleModal(false);
            app.render(); 
        } catch (e) {
            alert("Satın alma sırasında hata oluştu.");
        }
    },

    updateUI: () => {
        const { cartBadge, cartItemsList, cartTotal } = ui.elements;
        
        if (cartBadge) cartBadge.textContent = cart.items.length;
        if (!cartItemsList) return;

        if (cart.items.length === 0) {
            cartItemsList.innerHTML = "<p style='color:#6b7280; text-align:center;'>Sepetiniz boş.</p>";
            if (cartTotal) cartTotal.textContent = "0.00 TL";
            return;
        }

        let total = 0;
        cartItemsList.innerHTML = cart.items.map((item, index) => {
            total += item.price;
            return `
                <div class="cart-item">
                    <div>
                        <strong>${item.title}</strong><br>
                        <span style="color:#6b7280">${item.price} TL</span>
                    </div>
                    <button onclick="cart.remove(${index})" class="btn" style="padding:4px 8px; font-size:0.75rem; background:#fee2e2; color:#ef4444;">Sil</button>
                </div>
            `;
        }).join('');

        if (cartTotal) {
            cartTotal.textContent = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(total);
        }
    },

    toggleModal: (show) => {
        const { cartModal } = ui.elements;
        if (!cartModal) return;
        cartModal.style.display = show ? 'flex' : 'none';
    }
};

window.addEventListener('DOMContentLoaded', cart.init);
