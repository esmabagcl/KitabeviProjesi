const app = {
    init: () => {
        const role = auth.requireAuth();
        auth.setupLogoutBtn();
        ui.applyRoleUI(role);
        ui.setupNavigation(role === 'admin');
        
        app.setupEventListeners();
        app.render();
    },

    render: async () => {
        const books = await api.fetchBooks();
        const isGoldenState = bookManager.determineState(books);
        const isAdmin = auth.isAdmin();

        ui.updateStateUI(isGoldenState);
        ui.renderTable(books, isGoldenState, isAdmin);
        ui.renderChart(isGoldenState, books);
    },

    setupEventListeners: () => {
        const bookForm = document.getElementById('bookForm');
        if (bookForm) bookForm.addEventListener('submit', bookManager.saveBook);

        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) resetBtn.addEventListener('click', bookManager.resetSystem);

        document.addEventListener('keydown', async (event) => {
            if (auth.isAdmin() && event.ctrlKey && event.shiftKey && (event.key === 'r' || event.key === 'R')) {
                event.preventDefault();
                if (confirm("GİZLİ KISAYOL TETİKLENDİ: Sistem altın standart demosuyla yeniden kurulacak.")) {
                    await api.resetSystem();
                    app.render();
                    alert("Sistem hazır!");
                }
            }
        });
    }
};

// Expose random data globally for onclick
window.addRandomData = bookManager.addRandomData;

// Start app
app.init();