const bookManager = {
    determineState: (books) => {
        return books.length === 3 && books.some(b => b.title === "Saatleri Ayarlama Enstitüsü");
    },

    saveBook: async (e) => {
        e.preventDefault();
        const id = document.getElementById('editId').value;
        const imageFile = document.getElementById('bookImage').files[0];
        
        const formData = new FormData();
        formData.append('title', document.getElementById('title').value);
        formData.append('author', document.getElementById('author').value);
        formData.append('price', document.getElementById('price').value);
        formData.append('sales', document.getElementById('sales').value);
        if (imageFile) {
            formData.append('image', imageFile);
        }

        if (id) {
            await api.updateBook(id, formData);
        } else {
            await api.addBook(formData);
        }
        bookManager.resetForm();
        app.render(); 
    },

    deleteBook: async (id) => {
        if (confirm('Bu kitabı silmek istediğinize emin misiniz?')) {
            await api.deleteBook(id);
            app.render();
        }
    },

    startEdit: (id, title, author, price, sales) => {
        const { formTitle, saveBtn, cancelBtn } = ui.elements;
        
        document.getElementById('editId').value = id;
        document.getElementById('title').value = title;
        document.getElementById('author').value = author;
        document.getElementById('price').value = price;
        document.getElementById('sales').value = sales;
        
        if (formTitle) formTitle.textContent = "Kitabı Düzenle";
        if (saveBtn) saveBtn.textContent = "Güncelle";
        if (cancelBtn) cancelBtn.style.display = "inline-block";
    },

    resetForm: () => {
        const { formTitle, saveBtn, cancelBtn } = ui.elements;

        document.getElementById('editId').value = "";
        document.getElementById('title').value = "";
        document.getElementById('author').value = "";
        document.getElementById('price').value = "";
        document.getElementById('sales').value = "";
        document.getElementById('bookImage').value = "";
        
        if (formTitle) formTitle.textContent = "Yeni Kitap Ekle";
        if (saveBtn) saveBtn.textContent = "Ekle";
        if (cancelBtn) cancelBtn.style.display = "none";
    },

    addRandomData: async () => {
        const titles = ["Geleceğin Fiziği", "Derin Öğrenme", "Uzay Zaman", "Sefiller", "Suç ve Ceza", "Simyacı"];
        const authors = ["Michio Kaku", "Victor Hugo", "Fyodor Dostoyevski", "Paulo Coelho", "Admin"];
        
        await api.addBook({ 
            title: titles[Math.floor(Math.random() * titles.length)], 
            author: authors[Math.floor(Math.random() * authors.length)], 
            price: Math.floor(Math.random() * 200) + 1, 
            sales: Math.floor(Math.random() * 50) 
        });
        app.render();
    },

    resetSystem: async () => {
        if(confirm("Tüm test verileri silinip, Golden State demosu yüklenecek. Emin misiniz?")) {
            await api.resetSystem();
            app.render();
        }
    }
};
