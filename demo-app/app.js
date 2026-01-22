/**
 * Keycloak & Ping Identity SPA Demo Application
 */

// ===== Configuration =====
const KEYCLOAK_CONFIG = {
    url: 'http://localhost:8080',
    realm: 'demo-realm',
    clientId: 'demo-spa'
};

let PING_CONFIG = {
    url: 'https://auth.pingone.com/your-env-id/as',
    clientId: 'ping-spa-client'
};

let currentConfig = KEYCLOAK_CONFIG;
let currentProvider = 'keycloak';

// ===== Auth Instances =====
let keycloak = null; // for keycloak-js
let userManager = null; // for oidc-client (Ping)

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
    tokenDisplay: document.getElementById('tokenDisplay'),
    providerName: document.getElementById('providerName'),
    pingClientIdInput: document.getElementById('pingClientId'),
    pingIssuerInput: document.getElementById('pingIssuer')
};

// ===== Load Preferences =====
function loadSavedConfig() {
    const savedProvider = sessionStorage.getItem('auth_provider');
    const savedPingClientId = localStorage.getItem('ping_client_id');
    const savedPingIssuer = localStorage.getItem('ping_issuer');

    if (savedPingClientId) elements.pingClientIdInput.value = savedPingClientId;
    if (savedPingIssuer) elements.pingIssuerInput.value = savedPingIssuer;

    PING_CONFIG.clientId = elements.pingClientIdInput.value;
    PING_CONFIG.url = elements.pingIssuerInput.value;

    if (savedProvider) {
        currentProvider = savedProvider;
        currentConfig = (currentProvider === 'ping') ? PING_CONFIG : KEYCLOAK_CONFIG;
    }
}

function savePingConfig() {
    localStorage.setItem('ping_client_id', elements.pingClientIdInput.value);
    localStorage.setItem('ping_issuer', elements.pingIssuerInput.value);
    PING_CONFIG.clientId = elements.pingClientIdInput.value;
    PING_CONFIG.url = elements.pingIssuerInput.value;
    alert('Configuration saved!');
}

// ===== Initialization Routing =====
async function initAuth() {
    loadSavedConfig();

    // Check if we are in a redirection callback (Ping redirects here)
    if (window.location.search.includes('code=') && sessionStorage.getItem('auth_provider') === 'ping') {
        currentProvider = 'ping';
        await initPing();
        return;
    }

    // Normal generic init
    if (currentProvider === 'keycloak') {
        await initKeycloak();
    } else {
        await initPing();
    }
}

// ===== Keycloak Init =====
async function initKeycloak() {
    try {
        console.log('Initializing Keycloak...');
        keycloak = new Keycloak(KEYCLOAK_CONFIG);

        const authenticated = await keycloak.init({
            onLoad: 'check-sso',
            checkLoginIframe: false,
            pkceMethod: 'S256',
            silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html'
        });

        if (authenticated) {
            onLoginSuccess(keycloak.tokenParsed, keycloak.token);
        } else {
            showLoggedOutState();
        }
    } catch (e) {
        console.error("Keycloak init failed", e);
        showLoggedOutState();
    }
}

// ===== Ping Init (oidc-client) =====
async function initPing() {
    try {
        console.log('Initializing Ping Identity (oidc-client)...');

        userManager = new Oidc.UserManager({
            authority: PING_CONFIG.url,
            client_id: PING_CONFIG.clientId,
            redirect_uri: window.location.origin + window.location.pathname,
            response_type: 'code',
            scope: 'openid profile email',
            post_logout_redirect_uri: window.location.origin + window.location.pathname,
            userStore: new Oidc.WebStorageStateStore({ store: window.sessionStorage }),
            automaticSilentRenew: false // Keep simple for demo
        });

        // Handle Redirect Callback
        if (window.location.search.includes('code=')) {
            console.log('Handling Ping Callback...');
            try {
                const user = await userManager.signinRedirectCallback();
                console.log('Ping authenticated callback:', user);
                window.history.replaceState({}, document.title, window.location.pathname);
                onLoginSuccess(user.profile, user.access_token);
                return;
            } catch (err) {
                console.error("Callback error", err);
                alert("Login Callback Failed: " + (err.message || err));
            }
        }

        // Check Existing Session
        try {
            const user = await userManager.getUser();
            if (user && !user.expired) {
                console.log('Ping authenticated session:', user);
                onLoginSuccess(user.profile, user.access_token);
            } else {
                showLoggedOutState();
            }
        } catch (e) {
            showLoggedOutState();
        }

    } catch (error) {
        console.error('Ping init failed:', error);
        showLoggedOutState();
    }
}

// ===== Login Action =====
function login(provider) {
    currentProvider = provider || 'keycloak';
    sessionStorage.setItem('auth_provider', currentProvider);

    if (currentProvider === 'ping') {
        // Auto-save config to ensure persistence across redirect
        savePingConfig();

        // Re-init to ensure config is fresh
        userManager = new Oidc.UserManager({
            authority: PING_CONFIG.url,
            client_id: PING_CONFIG.clientId,
            redirect_uri: window.location.origin + window.location.pathname,
            response_type: 'code',
            scope: 'openid profile email',
            userStore: new Oidc.WebStorageStateStore({ store: window.sessionStorage }),
        });

        userManager.signinRedirect().catch(err => {
            console.error("Ping Login Error", err);
            alert("Failed to start Ping login: " + err.message);
        });

    } else {
        // Keycloak
        keycloak = new Keycloak(KEYCLOAK_CONFIG);
        keycloak.init({ checkLoginIframe: false }).then(() => {
            keycloak.login({
                redirectUri: window.location.origin + window.location.pathname
            });
        });
    }
}

// ===== Logout Action =====
function logout() {
    sessionStorage.removeItem('auth_provider');

    if (currentProvider === 'keycloak' && keycloak) {
        keycloak.logout({
            redirectUri: window.location.origin + window.location.pathname
        });
    } else if (currentProvider === 'ping' && userManager) {
        userManager.signoutRedirect();
    } else {
        window.location.reload();
    }
}

// ===== UI Helper: Success =====
function onLoginSuccess(profile, token) {
    console.log('User logged in via ' + currentProvider);
    showLoggedInState();
    elements.providerName.textContent = (currentProvider === 'ping') ? 'Ping Identity' : 'Keycloak';

    // Normalize profile fields
    const name = profile.name || profile.preferred_username || 'User';
    const email = profile.email || '';
    const username = profile.preferred_username || profile.sub || '-';

    elements.userName.textContent = `Welcome, ${name}!`;
    elements.userEmail.textContent = email;

    elements.detailUsername.textContent = username;
    elements.detailEmail.textContent = email;
    elements.detailName.textContent = name;

    const config = (currentProvider === 'ping') ? PING_CONFIG : KEYCLOAK_CONFIG;
    elements.detailRealm.textContent = config.realm || 'N/A';
    elements.detailClient.textContent = config.clientId;

    // Token
    if (token) {
        try {
            // Check if it looks like JWT
            const parts = token.split('.');
            if (parts.length === 3) {
                const payload = JSON.parse(atob(parts[1]));
                elements.tokenDisplay.textContent = JSON.stringify(payload, null, 2);
                if (payload.exp) {
                    const expDate = new Date(payload.exp * 1000);
                    elements.detailExpires.textContent = expDate.toLocaleTimeString();
                }
            } else {
                elements.tokenDisplay.textContent = token;
            }
        } catch (e) {
            elements.tokenDisplay.textContent = token;
        }
    }
}

// ===== UI Helpers =====
function copyToken() {
    const text = elements.tokenDisplay.textContent;
    if (text) {
        navigator.clipboard.writeText(text).then(() => {
            const btn = document.querySelector('.token-section .btn');
            const originalText = btn.innerHTML;
            btn.innerHTML = 'Copied!';
            setTimeout(() => btn.innerHTML = originalText, 2000);
        });
    }
}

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

function showError(msg) {
    alert(msg);
}

// ===== Startup =====
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
});
