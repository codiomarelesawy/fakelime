# FakeLime Keycloak SPA Demo

A simple Single Page Application demonstrating Keycloak authentication.

## Prerequisites

- Keycloak running on `http://localhost:8080`
- A modern web browser
- A local web server (e.g., VS Code Live Server extension, or Python's http.server)

## Keycloak Setup

Follow these steps to configure Keycloak for this demo:

### Step 1: Access Keycloak Admin Console

1. Open `http://localhost:8080` in your browser
2. Click "Administration Console"
3. Login with:
   - Username: `admin`
   - Password: `admin`

### Step 2: Create a New Realm

1. Hover over "master" dropdown in the top-left corner
2. Click "Create Realm"
3. Enter:
   - **Realm name**: `demo-realm`
4. Click "Create"

### Step 3: Create a Client

1. In the left sidebar, click "Clients"
2. Click "Create client"
3. Configure:
   - **Client type**: OpenID Connect
   - **Client ID**: `demo-spa`
4. Click "Next"
5. Configure:
   - **Client authentication**: OFF (this is a public SPA client)
   - **Standard flow**: ON
   - **Direct access grants**: ON
6. Click "Next"
7. Configure URLs:
   - **Root URL**: `http://localhost:5500`
   - **Valid redirect URIs**: `http://localhost:5500/*`
   - **Valid post logout redirect URIs**: `http://localhost:5500/*`
   - **Web origins**: `http://localhost:5500`
8. Click "Save"

### Step 4: Create a Test User

1. In the left sidebar, click "Users"
2. Click "Add user"
3. Enter:
   - **Username**: `testuser`
   - **Email**: `test@example.com`
   - **First name**: `Test`
   - **Last name**: `User`
   - **Email verified**: ON
4. Click "Create"
5. Go to the "Credentials" tab
6. Click "Set password"
7. Enter password: `test123`
8. Set "Temporary" to OFF
9. Click "Save" → "Save password"

## Ping Identity Setup

For detailed instructions on creating and configuring an OIDC application in PingOne, please refer to the [Ping Identity Setup Guide](../docs/ping-identity-setup.md).

**Quick Summary:**
1. Create a **Single Page App** in PingOne.
2. Add `http://localhost:5500/` as a **Redirect URI** and **Allowed Origin**.
3. Enable **Authorization Code** grant with **PKCE**.
4. Copy the **Client ID** and **Issuer URL** into the Demo App configuration panel.

## Running the Demo

### Option 1: VS Code Live Server (Recommended)

1. Install the "Live Server" extension in VS Code
2. Open `demo-app/index.html`
3. Right-click → "Open with Live Server"
4. The app will open at `http://localhost:5500`

### Option 2: Python HTTP Server

```bash
cd demo-app
python3 -m http.server 5500
```

Then open `http://localhost:5500` in your browser.

### Option 3: Node.js HTTP Server

```bash
npx http-server demo-app -p 5500
```

## Usage

1. Open the app at `http://localhost:5500`
2. Click "Login" or "Get Started"
3. You'll be redirected to Keycloak login page
4. Enter credentials: `testuser` / `test123`
5. After successful login, you'll see:
   - Your user information
   - Session details
   - JWT access token

## Troubleshooting

### "Failed to connect to Keycloak"
- Ensure Keycloak is running: `docker compose up`
- Check that port 8080 is accessible

### "Invalid redirect URI"
- Make sure the client's redirect URI matches your app's URL
- If using a different port, update both Keycloak and `app.js`

### CORS Errors
- Ensure "Web origins" is set to your app's URL in Keycloak client settings

## Configuration

To modify the Keycloak connection settings, edit `app.js`:

```javascript
const KEYCLOAK_CONFIG = {
    url: 'http://localhost:8080',
    realm: 'demo-realm',
    clientId: 'demo-spa'
};
```
