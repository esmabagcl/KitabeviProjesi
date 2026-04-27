document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    const errorMsg = document.getElementById('errorMsg');
    const successMsg = document.getElementById('successMsg');

    errorMsg.style.display = 'none';
    successMsg.style.display = 'none';

    try {
        const response = await api.register(username, password, role);
        if (response.success) {
            successMsg.style.display = 'block';
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            errorMsg.style.display = 'block';
            errorMsg.textContent = response.message || 'Kayıt başarısız.';
        }
    } catch (error) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Bir hata oluştu.';
    }
});
