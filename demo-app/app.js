/**
 * Keycloak SPA Demo Application
 * 
 * This script handles authentication with Keycloak using the official JavaScript adapter.
 * It demonstrates the standard OpenID Connect (OIDC) authorization code flow with PKCE.
 */

// ===== Configuration =====
// Update these values to match your Keycloak setup
const KEYCLOAK_CONFIG = {
    url: 'http://localhost:8080',      // Keycloak server URL
    realm: 'demo-realm',                // Your realm name
    clientId: 'demo-spa'                // Your client ID
};

// ===== Keycloak Instance =====
let keycloak = null;

// ===== DOM Elements =====
const elements = {
    loginBtn: document.getElementById('loginBtn'),
    logoutBtn: document.getElementById('logoutBtn'),
    welcomeSection: document.getElementById('welcomeSection'),
    dashboardSection: document.getElementById('dashboardSection'),
    userName: document.getElementById('userName'),
    userEmail: document.getElementById('userEmail'),
    detailUsername: document.getElementById('detailUsername'),
    detailEmail: document.getElementById('detailEmail'),
    detailName: document.getElementById('detailName'),
    detailRealm: document.getElementById('detailRealm'),
    detailClient: document.getElementById('detailClient'),
    detailExpires: document.getElementById('detailExpires'),
    tokenDisplay: document.getElementById('tokenDisplay')
};

// ===== Initialize Keycloak =====
async function initKeycloak() {
    try {
        // Create Keycloak instance
        keycloak = new Keycloak(KEYCLOAK_CONFIG);

        // Initialize - this will check if the user is already authenticated
        const authenticated = await keycloak.init({
            onLoad: 'check-sso',           // Check if user is already logged in
            checkLoginIframe: false,        // Disable iframe check (simpler for demo)
            pkceMethod: 'S256',             // Use PKCE for security
            silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html'
        });

        console.log('Keycloak initialized, authenticated:', authenticated);

        if (authenticated) {
            onLoginSuccess();
        } else {
            showLoggedOutState();
        }

        // Set up token refresh
        setInterval(() => {
            if (keycloak.authenticated) {
                keycloak.updateToken(60).then(refreshed => {
                    if (refreshed) {
                        console.log('Token refreshed');
                        updateTokenDisplay();
                    }
                }).catch(() => {
                    console.error('Failed to refresh token');
                });
            }
        }, 30000); // Check every 30 seconds

    } catch (error) {
        console.error('Failed to initialize Keycloak:', error);
        showError('Failed to connect to Keycloak. Please ensure it is running on ' + KEYCLOAK_CONFIG.url);
    }
}

// ===== Login Function =====
function login() {
    if (keycloak) {
        keycloak.login({
            redirectUri: window.location.origin + window.location.pathname
        });
    } else {
        showError('Keycloak not initialized');
    }
}

// ===== Logout Function =====
function logout() {
    if (keycloak) {
        keycloak.logout({
            redirectUri: window.location.origin + window.location.pathname
        });
    }
}

// ===== On Login Success =====
function onLoginSuccess() {
    console.log('User logged in successfully');

    // Update UI
    showLoggedInState();

    // Display user info from token
    const tokenParsed = keycloak.tokenParsed;

    if (tokenParsed) {
        // User card
        elements.userName.textContent = `Welcome, ${tokenParsed.preferred_username || tokenParsed.name || 'User'}!`;
        elements.userEmail.textContent = tokenParsed.email || '';

        // Details
        elements.detailUsername.textContent = tokenParsed.preferred_username || '-';
        elements.detailEmail.textContent = tokenParsed.email || '-';
        elements.detailName.textContent = tokenParsed.name || `${tokenParsed.given_name || ''} ${tokenParsed.family_name || ''}`.trim() || '-';

        // Session info
        elements.detailRealm.textContent = KEYCLOAK_CONFIG.realm;
        elements.detailClient.textContent = KEYCLOAK_CONFIG.clientId;

        // Token expiration
        if (tokenParsed.exp) {
            const expDate = new Date(tokenParsed.exp * 1000);
            elements.detailExpires.textContent = expDate.toLocaleTimeString();
        }
    }

    // Display token
    updateTokenDisplay();
}

// ===== Update Token Display =====
function updateTokenDisplay() {
    if (keycloak && keycloak.token) {
        // Decode and pretty-print the token payload
        try {
            const payload = JSON.parse(atob(keycloak.token.split('.')[1]));
            elements.tokenDisplay.textContent = JSON.stringify(payload, null, 2);
        } catch (e) {
            elements.tokenDisplay.textContent = keycloak.token;
        }
    }
}

// ===== Copy Token to Clipboard =====
function copyToken() {
    if (keycloak && keycloak.token) {
        navigator.clipboard.writeText(keycloak.token).then(() => {
            // Show feedback
            const btn = document.querySelector('.token-section .btn');
            const originalText = btn.innerHTML;
            btn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"/>
                </svg>
                Copied!
            `;
            setTimeout(() => {
                btn.innerHTML = originalText;
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy token:', err);
        });
    }
}

// ===== UI State Functions =====
function showLoggedInState() {
    elements.loginBtn.classList.add('hidden');
    elements.logoutBtn.classList.remove('hidden');
    elements.welcomeSection.classList.add('hidden');
    elements.dashboardSection.classList.remove('hidden');
}

function showLoggedOutState() {
    elements.loginBtn.classList.remove('hidden');
    elements.logoutBtn.classList.add('hidden');
    elements.welcomeSection.classList.remove('hidden');
    elements.dashboardSection.classList.add('hidden');
}

function showError(message) {
    // Create error toast
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #ef4444;
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 1000;
        animation: slideUp 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideUp {
        from { transform: translateX(-50%) translateY(100%); opacity: 0; }
        to { transform: translateX(-50%) translateY(0); opacity: 1; }
    }
`;
document.head.appendChild(style);

// ===== Initialize on Page Load =====
document.addEventListener('DOMContentLoaded', () => {
    initKeycloak();
});
