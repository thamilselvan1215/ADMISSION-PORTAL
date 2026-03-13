/* ============================================================
   MVIT ADMISSION PORTAL 2026 — auth.js
   Authentication Manager
   ============================================================ */

const AUTH_CONFIG = {
    SESSION_KEY: 'mvit_admin_session',
    EXPIRY_HOURS: 12
};

const auth = {
    /* ──────────────────────────────────────────────
       LOGIN ACTION
       ────────────────────────────────────────────── */
    async login(adminId, password) {
        try {
            // Using SUPABASE_URL and SUPABASE_KEY from script.js logic or defining if not available
            // Note: SUPABASE_URL/KEY are typically in script.js which might not be loaded here.
            // We'll define them or expect them. Better to define them here for standalone auth.
            
            // Re-defining for standalone use in login.html
            const SUPABASE_URL = 'https://mxbkwpoehnhhwglfdmgp.supabase.co';
            const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14Ymt3cG9laG5oaHdnbGZkbWdwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxMjE3MDEsImV4cCI6MjA4ODY5NzcwMX0.pvst5o2_blNN28v3KYXINQVlUbBwWKyhTkPckBfwOE8';

            const url = `${SUPABASE_URL}/rest/v1/admins?admin_id=eq.${encodeURIComponent(adminId)}&password=eq.${encodeURIComponent(password)}&select=*`;
            
            const res = await fetch(url, {
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': `Bearer ${SUPABASE_KEY}`
                }
            });

            if (!res.ok) throw new Error('Database connection failed');
            
            const data = await res.json();

            if (data.length > 0) {
                const user = data[0];
                this.createSession(user);
                return true;
            } else {
                alert('Invalid ID or Password');
                return false;
            }
        } catch (err) {
            console.error('Login error:', err);
            alert('An error occurred during login. Please check your connection.');
            return false;
        }
    },

    /* ──────────────────────────────────────────────
       ADMIN MASTER LOGIN
       ────────────────────────────────────────────── */
    async adminLogin(password) {
        try {
            const SUPABASE_URL = 'https://mxbkwpoehnhhwglfdmgp.supabase.co';
            const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14Ymt3cG9laG5oaHdnbGZkbWdwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxMjE3MDEsImV4cCI6MjA4ODY5NzcwMX0.pvst5o2_blNN28v3KYXINQVlUbBwWKyhTkPckBfwOE8';

            // Check if any admin has this password (specifically the master 'admin' account)
            const url = `${SUPABASE_URL}/rest/v1/admins?admin_id=eq.admin&password=eq.${encodeURIComponent(password)}&select=*`;
            
            const res = await fetch(url, {
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': `Bearer ${SUPABASE_KEY}`
                }
            });

            if (!res.ok) throw new Error('Database connection failed');
            
            const data = await res.json();

            if (data.length > 0) {
                this.createSession(data[0]);
                return true;
            } else {
                alert('Invalid Admin Password');
                return false;
            }
        } catch (err) {
            console.error('Admin login error:', err);
            alert('An error occurred. Please check your connection.');
            return false;
        }
    },

    /* ──────────────────────────────────────────────
       SESSION MANAGEMENT
       ────────────────────────────────────────────── */
    createSession(user) {
        const session = {
            id: user.admin_id,
            name: user.name,
            timestamp: Date.now()
        };
        localStorage.setItem(AUTH_CONFIG.SESSION_KEY, JSON.stringify(session));
    },

    checkSession() {
        const sessionStr = localStorage.getItem(AUTH_CONFIG.SESSION_KEY);
        if (!sessionStr) return false;

        const session = JSON.parse(sessionStr);
        const now = Date.now();
        const diff = (now - session.timestamp) / (1000 * 60 * 60);

        if (diff > AUTH_CONFIG.EXPIRY_HOURS) {
            this.logout();
            return false;
        }
        return session;
    },

    logout() {
        localStorage.removeItem(AUTH_CONFIG.SESSION_KEY);
        window.location.href = 'login.html';
    },

    /* ──────────────────────────────────────────────
       PROTECT ROUTE
       ────────────────────────────────────────────── */
    protect() {
        if (!this.checkSession()) {
            window.location.href = 'login.html';
        }
    }
};

// Auto-protect if on admin.html
if (window.location.pathname.includes('admin.html')) {
    auth.protect();
}
