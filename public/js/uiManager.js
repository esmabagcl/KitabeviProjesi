const ui = {
    elements: {
        bookList: document.getElementById('bookList'),
        dashboardTitle: document.getElementById('dashboardTitle'),
        chartTitle: document.getElementById('chartTitle'),
        resetBtn: document.getElementById('resetBtn'),
        roleBadge: document.getElementById('userRoleBadge'),
        formTitle: document.getElementById('formTitle'),
        saveBtn: document.getElementById('saveBtn'),
        cancelBtn: document.getElementById('cancelBtn'),
        inventorySection: document.getElementById('inventorySection'),
        analyticsSection: document.getElementById('analyticsSection'),
        underConstruction: document.getElementById('underConstruction'),
        revenueChart: document.getElementById('revenueChart'),
        cartBadge: document.getElementById('cartBadge'),
        cartItemsList: document.getElementById('cartItemsList'),
        cartTotal: document.getElementById('cartTotal'),
        cartModal: document.getElementById('cartModal')
    },

    chartInstance: null,

    // 1. Initial State & General UI
    applyRoleUI: (role) => {
        if (ui.elements.roleBadge) ui.elements.roleBadge.textContent = `Rol: ${role.toUpperCase()}`;
        if (role !== 'admin') {
            document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
        }
    },

    updateStateUI: (isGoldenState) => {
        const { dashboardTitle, chartTitle, resetBtn } = ui.elements;
        if (isGoldenState) {
            if(dashboardTitle) dashboardTitle.textContent = "Analitik & Gelir";
            if(chartTitle) chartTitle.textContent = "Aylık Gelir Tablosu";
            if(resetBtn) resetBtn.classList.add("golden-state-glow");
        } else {
            if(dashboardTitle) dashboardTitle.textContent = "Analitik - Test Ortamı";
            if(chartTitle) chartTitle.textContent = "Aylık Satış Adetleri";
            if(resetBtn) resetBtn.classList.remove("golden-state-glow");
        }
    },

    // 2. Navigation
    setupNavigation: () => {
        const navItems = document.querySelectorAll('.nav-item[data-target]');
        const { inventorySection, analyticsSection, underConstruction } = ui.elements;

        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                navItems.forEach(n => n.classList.remove('active'));
                item.classList.add('active');

                const target = item.getAttribute('data-target');
                inventorySection.style.display = 'none';
                analyticsSection.style.display = 'none';
                underConstruction.style.display = 'none';

                if (target === 'inventory') {
                    inventorySection.style.display = 'block';
                } else if (target === 'analytics') {
                    analyticsSection.style.display = 'block';
                } else {
                    underConstruction.style.display = 'block';
                }
            });
        });
    },

    // 3. Book List Rendering
    renderTable: (books, isGoldenState, isAdmin) => {
        if(!ui.elements.bookList) return;
        
        ui.elements.bookList.innerHTML = books.map(book => ui.createBookCard(book, isGoldenState, isAdmin)).join('');
    },

    createBookCard: (book, isGoldenState, isAdmin) => {
        const backendUrl = window.location.origin;
        let coverHtml = '';
        
        if (book.image) {
            const isExternal = book.image.startsWith('http');
            const imageUrl = isExternal ? book.image : `${backendUrl}${book.image}`;
            coverHtml = `<img src="${imageUrl}" alt="${book.title}">`;
        } else {
            coverHtml = `<div class="broken-image">X</div>`;
        }

        const formattedPrice = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(book.price);
        
        let subtitleHtml = book.subtitle || '';

        const actionsHtml = isAdmin ? ui.createAdminActions(book) : '';

        return `
            <div class="book-card">
                <div class="book-cover">
                    ${coverHtml}
                    ${actionsHtml}
                </div>
                <div class="book-info">
                    <div class="book-title">${book.title}</div>
                    ${subtitleHtml ? `<div class="book-subtitle">${subtitleHtml}</div>` : ''}
                    <div class="book-author">${book.author}</div>
                    <div class="book-footer">
                        <div class="book-price">${formattedPrice}</div>
                        <button onclick="cart.add(${book.id}, '${book.title.replace(/'/g, "\\'")}', ${book.price})" class="btn-add-cart">
                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                            Ekle
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    createAdminActions: (book) => {
        const titleEscaped = book.title.replace(/'/g, "\\'");
        const authorEscaped = book.author.replace(/'/g, "\\'");
        return `
            <div class="card-actions">
                <button onclick="bookManager.startEdit(${book.id}, '${titleEscaped}', '${authorEscaped}', ${book.price}, ${book.sales})" class="btn-icon edit">
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button onclick="bookManager.deleteBook(${book.id})" class="btn-icon delete">
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
            </div>
        `;
    },

    // 4. Analytics Chart
    renderChart: (isGoldenState, books) => {
        const { revenueChart } = ui.elements;
        if(!revenueChart) return;
        const ctx = revenueChart.getContext('2d');
        if (ui.chartInstance) ui.chartInstance.destroy();
        
        const labels = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
        Chart.defaults.color = '#64748b';
        Chart.defaults.font.family = 'Outfit';
        
        const config = isGoldenState 
            ? ui.getGoldenStateChartConfig(labels, books) 
            : ui.getTestStateChartConfig(labels);

        ui.chartInstance = new Chart(ctx, config);
    },

    getGoldenStateChartConfig: (labels, books) => {
        const totalDBRevenue = books.reduce((sum, b) => sum + (b.price * (b.sales || 0)), 0);
        const baseData = [12000, 19000, 15000, 22000, 28000, 24000, 30000, 28000, 35000, 45000, 38000, 42000];
        baseData[11] = 42000 + totalDBRevenue;

        return {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Aylık Gelir (TL)',
                    data: baseData,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.15)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#2563eb',
                    pointBorderColor: '#fff',
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: ui.getCommonChartOptions()
        };
    },

    getTestStateChartConfig: (labels) => {
        const randomData = Array.from({length: 12}, () => Math.floor(Math.random() * 300));
        return {
            type: 'line',
            data: { 
                labels: labels, 
                datasets: [{ 
                    label: 'Aylık Satış', 
                    data: randomData, 
                    borderColor: '#cbd5e1',
                    backgroundColor: 'rgba(203, 213, 225, 0.15)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#94a3b8',
                    pointBorderColor: '#fff',
                    pointRadius: 4,
                    pointHoverRadius: 6
                }] 
            },
            options: ui.getCommonChartOptions()
        };
    },

    getCommonChartOptions: () => ({
        responsive: true, 
        maintainAspectRatio: false, 
        plugins: { legend: { display: false } }, 
        scales: { 
            y: { 
                beginAtZero: true, 
                grid: { color: 'rgba(0,0,0,0.05)' } 
            }, 
            x: { 
                grid: { display: false } 
            } 
        } 
    })
};
