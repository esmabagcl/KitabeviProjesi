const API_URL = "/api";

const api = {
    fetchBooks: () => fetch(`${API_URL}/books`).then(res => res.json()),
    
    resetSystem: () => fetch(`${API_URL}/books/admin/reset`, { 
        method: 'POST' 
    }).then(res => res.json()),
    
    addBook: (bookData) => {
        const isFormData = bookData instanceof FormData;
        return fetch(`${API_URL}/books`, {
            method: 'POST',
            headers: isFormData ? {} : { 'Content-Type': 'application/json' },
            body: isFormData ? bookData : JSON.stringify(bookData)
        }).then(res => res.json());
    },
    
    updateBook: (id, bookData) => {
        const isFormData = bookData instanceof FormData;
        return fetch(`${API_URL}/books/${id}`, {
            method: 'PUT',
            headers: isFormData ? {} : { 'Content-Type': 'application/json' },
            body: isFormData ? bookData : JSON.stringify(bookData)
        }).then(res => res.json());
    },
    
    deleteBook: (id) => fetch(`${API_URL}/books/${id}`, {
        method: 'DELETE'
    }).then(res => res.json()),
    
    checkout: (bookIds) => fetch(`${API_URL}/books/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookIds })
    }).then(res => res.json()),
    
    login: (username, password) => fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    }).then(res => res.json()),
    
    register: (username, password, role) => fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
    }).then(res => res.json())
};