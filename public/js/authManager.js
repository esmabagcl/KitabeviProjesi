const auth = {
    getRole: () => localStorage.getItem('role'),
    
    requireAuth: () => {
        const role = auth.getRole();
        if (!role) {
            window.location.href = 'login.html';
        }
        return role;
    },

    isAdmin: () => auth.getRole() === 'admin',

    logout: () => {
        localStorage.removeItem('role');
        window.location.href = 'login.html';
    },

    setupLogoutBtn: () => {
        const btn = document.getElementById('logoutBtn');
        if (btn) btn.addEventListener('click', auth.logout);
    }
};
