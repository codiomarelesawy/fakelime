# Ping Identity OIDC Setup Guide

This guide details how to set up an OpenID Connect (OIDC) application in **Ping Identity (PingOne)** for use with the demo application.

## Prerequisites

- A Ping Identity account (PingOne for Workforce or Customer). You can sign up for a free trial at [pingidentity.com](https://www.pingidentity.com/).
- Access to the PingOne Administration Console.

## Configuration Steps

### 1. Create a New Application

1.  Log in to the **PingOne Admin Console**.
2.  Navigate to your Environment (e.g., "Administrators" or create a new one).
3.  Click on **Connections** in the sidebar, then select **Applications**.
4.  Click the **+** button (Add Application).
5.  Select **Single Page App** (or OIDC App).
6.  Enter a name, e.g., `Demo SPA`.
7.  Click **Save**.

### 2. Configure Protocol Settings

1.  Go to the **Configuration** tab.
2.  **General**:
    - **Client ID**: Copy this value. You will need it for the Demo App.
3.  **URLs**:
    - **Redirect URIs**: Add the URL where your local app is running (e.g., `http://localhost:5500/`).
        - *Note*: Ensure it ends with a slash `/` if that's how your browser visits it, or match exactly what `keycloak-js` uses (usually `window.location.origin + window.location.pathname`). For this demo, `http://localhost:5500/` and `http://localhost:5500/index.html` are good to add.
    - **Signoff URLs**: `http://localhost:5500/`
    - **Allowed Origins**: `http://localhost:5500`
4.  **Grant Types**:
    - Ensure **Authorization Code** is checked.
    - Ensure **PKCE Enforcement** is set to **S256_REQUIRED** (or allowing S256).
    - **Token Endpoint Authentication Method**: Set to **None** (this is critical for Single Page Apps to assume Public Client behavior).
5.  Click **Save**.

### 3. Grant Resource Access (Scopes)

1.  Go to the **Resources** tab (or "Access" tab depending on version).
2.  Add the following scopes from the `openid` resource:
    - `openid`
    - `profile`
    - `email`
3.  Click **Save**.

### 4. Enable the Application

- Toggle the switch at the top right to **Enable** the application.

## Getting the Issuer URL

1.  In the PingOne Console, go to **Configuration** (Icon usually looks like settings gear).
2.  Look for **Tenant ID** or **IDs and URLs**.
3.  Find the **OIDC Issuer** URL. It usually looks like:
    `https://auth.pingone.com/<YOUR-ENV-ID>/as`
4.  Copy this URL. You will need it for the Demo App.

## Connecting to the Demo App

1.  Open the Demo App in your browser (`http://localhost:5500`).
2.  Expand the **Ping Identity Configuration** section.
3.  Paste your **Client ID**.
4.  Paste your **Issuer URL**.
5.  Click **Save Config**.
6.  Click **Login with Ping Identity**.
