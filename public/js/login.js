document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('errorMsg');

    try {
        const response = await api.login(username, password);
        if (response.success) {
            localStorage.setItem('role', response.role);
            window.location.href = 'index.html';
        } else {
            errorMsg.style.display = 'block';
            errorMsg.textContent = response.message || 'Giriş başarısız.';
        }
    } catch (error) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Bir hata oluştu.';
    }
});
