import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // בזכות ה-proxy ב-package.json זה יפנה לשרת שלך
});

// הוספת הטוקן אוטומטית לכל בקשה אם הוא קיים ב-sessionStorage
api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
        config.headers['x-auth-token'] = token;
    }
    return config;
});

export default api;