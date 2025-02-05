import axios from 'axios';

export function getCsrfToken() {
    // Check if we're in a browser environment
    if (typeof document === 'undefined') {
        return '';
    }
    
    const name = 'csrftoken=';
    const decodedCookie = decodeURIComponent(document.cookie);
    const ca = decodedCookie.split(';');
    for(let i = 0; i < ca.length; i++) {
        let c = ca[i].trim();
        if (c.indexOf(name) === 0) {
            return c.substring(name.length, c.length);
        }
    }
    return '';
}

// Only set these in browser environment
if (typeof window !== 'undefined') {
    axios.defaults.xsrfCookieName = 'csrftoken';
    axios.defaults.xsrfHeaderName = 'X-CSRFToken';
    axios.defaults.withCredentials = true;
}

export const axiosConfig = {
    headers: {
        'X-CSRFToken': typeof window !== 'undefined' ? getCsrfToken() : '',
    }
};