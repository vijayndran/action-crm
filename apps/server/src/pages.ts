const STYLE = `
  :root {
    --ink: #0f172a;
    --ink-soft: #475569;
    --paper: #f9f9ff;
    --card: #ffffff;
    --line: #e2e8f0;
    --primary: #2456a6;
    --primary-dark: #2963bf;
    --accent: #adc6ff;
    --muted: #475569;
    --placeholder: #94a3b8;
    --error: #ef4444;
    --ok: #10b981;
    --surface-dim: #f8fafc;
    --surface-container: #f1f5f9;
    --radius-sm: 2px;
    --radius: 4px;
    --radius-md: 6px;
    --radius-lg: 8px;
    --radius-xl: 12px;
    --radius-full: 9999px;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: "Instrument Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    background: var(--paper);
    color: var(--ink);
    line-height: 1.5;
  }
  h1, h2, h3, .serif, .side-brand, .topbar-title, .stat-num, .summary-num, .exec-big, .metric-value, .detail-value {
    font-family: "Afacad Flux", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  button, input, select, textarea { font-family: inherit; }
  input::placeholder, textarea::placeholder { color: var(--placeholder); }
  .serif { font-family: "Afacad Flux", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
`;

export const LOGIN_PAGE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Afacad+Flux:wght@400..700&family=Instrument+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
<title>Sign in · Action CRM</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%230f1b2d'/><text x='50' y='70' font-size='60' text-anchor='middle' fill='%23e8a33d' font-family='Georgia'>A</text></svg>" />
<style>
${STYLE}
  .shell { display: grid; grid-template-columns: 1.1fr 1fr; min-height: 100vh; }
  .brand {
    background: var(--ink); color: #eef2f8; padding: 48px 56px;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .wordmark { font-size: 15px; letter-spacing: .02em; color: #aebfd6; }
  .brand h1 {
    font-family: "Afacad Flux", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: clamp(34px, 4.5vw, 56px); line-height: 1.12; font-weight: 600;
    margin: 0 0 28px; max-width: 12em;
  }
  .brand ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; max-width: 26em; }
  .brand li { font-size: 16px; color: #c6d4e8; padding-left: 22px; position: relative; }
  .brand li::before { content: ""; position: absolute; left: 0; top: .62em; width: 8px; height: 8px; background: var(--accent); }
  .foot { font-size: 13px; color: #7e93b3; }
  .form-side { display: flex; align-items: center; justify-content: center; padding: 40px 24px; }
  .form-box { width: 100%; max-width: 360px; }
  .form-box h2 { font-size: 26px; margin: 0 0 6px; }
  .form-box .sub { color: var(--muted); margin: 0 0 28px; font-size: 15px; }
  label { display: block; font-size: 14px; font-weight: 600; margin: 18px 0 6px; }
  input {
    width: 100%; padding: 11px 12px; font-size: 16px;
    border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink);
  }
  button {
    width: 100%; margin-top: 26px; padding: 12px 16px; font-size: 16px; font-weight: 600;
    background: var(--primary); color: #fff; border: 0; border-radius: 8px; cursor: pointer;
  }
  button:hover { background: var(--primary-dark); }
  button:disabled { opacity: .6; cursor: wait; }
  .error { color: var(--error); font-size: 14px; margin-top: 16px; min-height: 1.4em; }
  .reset-link { margin: 10px 0 0; }
  .linkish { background: none; border: 0; color: var(--primary); font: inherit; font-weight: 600; cursor: pointer; padding: 0; width: auto; margin-top: 0; }
  .linkish:hover { text-decoration: underline; background: none; }
  button.secondary { background: var(--card); color: var(--ink); border: 1px solid var(--line); margin-top: 10px; }
  button.secondary:hover { background: var(--paper); }
  .demo {
    margin-top: 32px; border-top: 1px solid var(--line); padding-top: 18px;
    font-size: 14px; color: var(--muted);
  }
  .demo strong { color: var(--ink); font-weight: 600; }
  @media (max-width: 860px) {
    .shell { grid-template-columns: 1fr; }
    .brand { padding: 32px 24px; }
    .brand ul, .foot { display: none; }
  }
</style>
</head>
<body>
<main class="shell">
  <aside class="brand">
    <div>
      <p class="wordmark">Action CRM</p>
      <h1>The CRM that takes the next step.</h1>
      <ul>
        <li>Your record builds itself from email and calls. Nothing to type in.</li>
        <li>Every field shows where it came from and how sure we are.</li>
        <li>The next action is drafted for you. Nothing sends without your approval.</li>
      </ul>
    </div>
    <p class="foot">Built for revenue teams who would rather sell than log.</p>
  </aside>
  <section class="form-side">
    <div class="form-box">
      <h2>Sign in</h2>
      <p class="sub">Use your work email to continue.</p>
      <form id="login-form" novalidate>
        <label for="email">Email</label>
        <input id="email" name="email" type="email" autocomplete="username" required />
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required />
        <div id="mfa-wrap" hidden>
          <label for="mfa-code">Authenticator code</label>
          <input id="mfa-code" name="mfaCode" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="6-digit code" />
        </div>
        <button id="submit" type="submit">Sign in</button>
        <button id="sso-login" type="button" class="secondary" onclick="var t = prompt('Workspace name:'); if (t) { window.location.href = '/api/v1/auth/sso/login?tenant=' + encodeURIComponent(t); }">Sign in with SSO</button>
        <p class="error" id="error" role="alert" hidden></p>
      </form>
      <p class="reset-link"><button type="button" class="linkish" id="reset-toggle">Forgot password?</button></p>
      <form id="reset-form" novalidate hidden>
        <label for="reset-email">Work email</label>
        <input id="reset-email" type="email" autocomplete="username" />
        <button id="reset-request" type="button" class="secondary">Send reset link</button>
        <label for="reset-token">Reset token (from your email)</label>
        <input id="reset-token" type="text" autocomplete="off" />
        <label for="reset-password">New password (min 8 characters)</label>
        <input id="reset-password" type="password" autocomplete="new-password" />
        <button id="reset-submit" type="button" class="secondary">Set new password</button>
        <p class="error" id="reset-status" role="alert" hidden></p>
      </form>
      <p class="reset-link"><button type="button" class="linkish" id="signup-toggle">Create a workspace</button></p>
      <form id="signup-form" novalidate hidden>
        <label for="signup-tenant">Workspace name</label>
        <input id="signup-tenant" type="text" autocomplete="organization" />
        <label for="signup-email">Work email</label>
        <input id="signup-email" type="email" autocomplete="username" />
        <label for="signup-password">Password (min 8 characters)</label>
        <input id="signup-password" type="password" autocomplete="new-password" />
        <button id="signup-submit" type="button" class="secondary">Create workspace</button>
        <p class="error" id="signup-status" role="alert" hidden></p>
      </form>
      <div class="demo">
        <p><strong>Demo account</strong></p>
        <p>Email: demo@acme.com</p>
        <p>Password: password123</p>
      </div>
    </div>
  </section>
</main>
<script>
  var form = document.getElementById("login-form");
  var errorBox = document.getElementById("error");
  var submit = document.getElementById("submit");
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    errorBox.hidden = true;
    submit.disabled = true;
    submit.textContent = "Signing in…";
    try {
      var res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: document.getElementById("email").value,
          password: document.getElementById("password").value,
          mfaCode: document.getElementById("mfa-code").value || undefined,
        }),
      });
      var data = await res.json().catch(function () { return {}; });
      if (res.status === 429) {
        var retry = res.headers.get("Retry-After");
        var mins = retry ? Math.max(1, Math.ceil(Number(retry) / 60)) : 15;
        errorBox.textContent = "Too many failed sign-ins. This account is locked — try again in about " + mins + (mins === 1 ? " minute." : " minutes.");
        errorBox.hidden = false;
        return;
      }
      if (data.mfaRequired) {
        document.getElementById("mfa-wrap").hidden = false;
        document.getElementById("mfa-code").focus();
        errorBox.textContent = data.message || "Enter your authenticator code.";
        errorBox.hidden = false;
        return;
      }
      if (!res.ok || !data.token) {
        errorBox.textContent = res.status >= 500
          ? "The server could not process that. Wait a moment and try again."
          : "Email or password is incorrect. Check both and try again.";
        errorBox.hidden = false;
        return;
      }
      localStorage.setItem("actioncrm.token", data.token);
      if (data.refreshToken) localStorage.setItem("actioncrm.refresh", data.refreshToken);
      localStorage.setItem("actioncrm.email", data.user ? data.user.email : "");
      localStorage.setItem("actioncrm.roles", JSON.stringify(data.user && data.user.roles ? data.user.roles : []));
      localStorage.setItem("actioncrm.locale", JSON.stringify(data.localeProfile || null));
      window.location.href = "/app";
    } catch (err) {
      errorBox.textContent = "Could not reach the server. Check your connection and try again.";
      errorBox.hidden = false;
    } finally {
      submit.disabled = false;
      submit.textContent = "Sign in";
    }
  });
  document.getElementById("reset-toggle").addEventListener("click", function () {
    var f = document.getElementById("reset-form");
    f.hidden = !f.hidden;
    if (!f.hidden) document.getElementById("reset-email").focus();
  });
  document.getElementById("reset-request").addEventListener("click", async function () {
    var status = document.getElementById("reset-status");
    var email = document.getElementById("reset-email").value.trim();
    if (!email) { status.hidden = false; status.textContent = "Enter your work email first."; return; }
    try {
      var res = await fetch("/api/v1/auth/request-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email }),
      });
      var data = await res.json().catch(function () { return {}; });
      status.hidden = false;
      status.textContent = data.message || "If that email exists, a reset link has been sent.";
    } catch (err) {
      status.hidden = false;
      status.textContent = "Could not reach the server. Check your connection and try again.";
    }
  });
  document.getElementById("signup-toggle").addEventListener("click", function () {
    var f = document.getElementById("signup-form");
    f.hidden = !f.hidden;
    if (!f.hidden) document.getElementById("signup-tenant").focus();
  });
  document.getElementById("signup-submit").addEventListener("click", async function () {
    var status = document.getElementById("signup-status");
    var tenantName = document.getElementById("signup-tenant").value.trim();
    var email = document.getElementById("signup-email").value.trim();
    var password = document.getElementById("signup-password").value;
    status.hidden = false;
    if (!tenantName || !email || password.length < 8) {
      status.textContent = "Add a workspace name, a valid email, and a password of at least 8 characters.";
      return;
    }
    var btn = document.getElementById("signup-submit");
    btn.disabled = true;
    try {
      var res = await fetch("/api/v1/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantName: tenantName, email: email, password: password }),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok || !data.token) {
        status.textContent = data.message || "Could not create the workspace. Try again.";
        return;
      }
      localStorage.setItem("actioncrm.token", data.token);
      if (data.refreshToken) localStorage.setItem("actioncrm.refresh", data.refreshToken);
      localStorage.setItem("actioncrm.email", data.user ? data.user.email : "");
      localStorage.setItem("actioncrm.roles", JSON.stringify(data.user && data.user.roles ? data.user.roles : []));
      localStorage.setItem("actioncrm.locale", JSON.stringify(data.localeProfile || null));
      window.location.href = "/app";
    } catch (err) {
      status.textContent = "Could not reach the server. Check your connection and try again.";
    } finally {
      btn.disabled = false;
    }
  });
  document.getElementById("reset-submit").addEventListener("click", async function () {
    var status = document.getElementById("reset-status");
    var token = document.getElementById("reset-token").value.trim();
    var newPassword = document.getElementById("reset-password").value;
    if (!token || newPassword.length < 8) {
      status.hidden = false;
      status.textContent = "Paste the reset token and a new password of at least 8 characters.";
      return;
    }
    try {
      var res = await fetch("/api/v1/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token, newPassword: newPassword }),
      });
      var data = await res.json().catch(function () { return {}; });
      status.hidden = false;
      if (!res.ok) {
        status.textContent = data.message || "Could not reset the password. Request a new token and try again.";
        return;
      }
      document.getElementById("reset-form").hidden = true;
      document.getElementById("reset-token").value = "";
      document.getElementById("reset-password").value = "";
      errorBox.hidden = false;
      errorBox.textContent = "Password updated. Sign in with the new password.";
    } catch (err) {
      status.hidden = false;
      status.textContent = "Could not reach the server. Check your connection and try again.";
    }
  });
</script>
</body>
</html>`;

export const UNSUBSCRIBE_PAGE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Unsubscribe · Action CRM</title>
<style>
${STYLE}
  .wrap { max-width: 420px; margin: 12vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 28px; }
  h1 { font-size: 22px; margin: 0 0 8px; }
  p { color: var(--muted); margin: 0 0 18px; }
  button { width: 100%; padding: 11px 16px; font-size: 15px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; }
  button:disabled { opacity: .6; cursor: default; }
  .status { min-height: 1.4em; color: var(--muted); margin-top: 14px; }
  .status.ok { color: var(--ok); }
  .status.error { color: var(--error); }
</style>
</head>
<body>
<main class="wrap">
  <h1>Unsubscribe</h1>
  <p id="unsub-copy">Confirm you no longer want to receive these emails.</p>
  <button id="unsub-btn" type="button">Unsubscribe me</button>
  <p class="status" id="unsub-status" role="status"></p>
</main>
<script>
  var params = new URLSearchParams(window.location.search);
  var payload = params.get("p") || "";
  var btn = document.getElementById("unsub-btn");
  var status = document.getElementById("unsub-status");
  if (!payload) {
    btn.disabled = true;
    status.textContent = "This link is incomplete - open the unsubscribe link from your email.";
    status.className = "status error";
  }
  btn.addEventListener("click", async function () {
    btn.disabled = true;
    try {
      var res = await fetch("/api/v1/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p: payload }),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        status.textContent = data.message || "Could not unsubscribe. Try again later.";
        status.className = "status error";
        btn.disabled = false;
        return;
      }
      document.getElementById("unsub-copy").textContent = "You have been unsubscribed.";
      status.textContent = data.email ? data.email + " will no longer receive campaign email." : "";
      status.className = "status ok";
    } catch (err) {
      status.textContent = "Could not reach the server. Check your connection and try again.";
      status.className = "status error";
      btn.disabled = false;
    }
  });
</script>
</body>
</html>`;

export const PORTAL_PAGE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Portal · Action CRM</title>
<style>
${STYLE}
  .wrap { max-width: 560px; margin: 10vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  p { color: var(--muted); margin: 0 0 24px; }
  .btn-row { display: flex; gap: 10px; margin-bottom: 24px; }
  button { padding: 11px 18px; font-size: 15px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; }
  button.outline { background: transparent; color: var(--ink); border: 1px solid var(--line); }
  .card { border: 1px solid var(--line); border-radius: 8px; padding: 18px; margin-bottom: 16px; }
  .card h3 { margin: 0 0 10px; font-size: 17px; }
</style>
</head>
<body>
<main class="wrap">
  <h1>Customer Portal</h1>
  <p>Welcome. Submit a new request or get in touch with your account team.</p>
  <div class="btn-row">
    <button class="outline" onclick="location.href='/portal/submit-lead'">New Lead</button>
    <button class="outline" onclick="location.href='/portal/submit-contact'">Contact Us</button>
    <button class="outline" onclick="location.href='/portal/quotes'">My Quotes</button>
    <button class="outline" onclick="location.href='/portal/documents'">My Documents</button>
    <button class="outline" onclick="location.href='/portal/knowledge'">Help Center</button>
    <button class="outline" onclick="location.href='/portal/profile'">My Profile</button>
  </div>
  <div class="card">
    <h3>Tenant header</h3>
    <p id="portal-tenant">Loading&hellip;</p>
  </div>
  <div class="card">
    <h3>Customer sign-in</h3>
    <p id="portal-who">Sign in with the email and password for your contact record. Quotes, documents, and profile then load without re-typing your email.</p>
    <label for="portal-auth-email">Email</label>
    <input id="portal-auth-email" type="email" autocomplete="username" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)" />
    <label for="portal-auth-password">Password</label>
    <input id="portal-auth-password" type="password" autocomplete="current-password" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)" />
    <div class="btn-row" style="margin-top:12px">
      <button type="button" id="portal-login-btn">Sign in</button>
      <button type="button" class="outline" id="portal-register-btn">Create account</button>
      <button type="button" class="outline" id="portal-logout-btn" hidden>Sign out</button>
    </div>
    <p id="portal-auth-status" role="status"></p>
  </div>
</main>
<script>
  async function loadTenant() {
    try {
      var hdr = window.location.search.match(/[?&]tenant=([^&]+)/);
      var name = hdr ? decodeURIComponent(hdr[1]) : "Demo Tenant";
      var res = await fetch("/api/v1/portal/tenant?tenant=" + encodeURIComponent(name));
      if (res.ok) {
        var data = await res.json();
        document.getElementById("portal-tenant").textContent = data.tenant.name;
      } else {
        document.getElementById("portal-tenant").textContent = "Tenant not found";
      }
    } catch (e) {
      document.getElementById("portal-tenant").textContent = "Error loading tenant";
    }
  }
  function portalTenantParam() {
    var hdr = window.location.search.match(/[?&]tenant=([^&]+)/);
    return hdr ? decodeURIComponent(hdr[1]) : (localStorage.getItem("crm.portal.tenant") || "Demo Tenant");
  }
  async function portalAuthFetch(path, options) {
    var opts = options || {};
    var token = localStorage.getItem("crm.customer.token") || "";
    var headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {}, token ? { Authorization: "Bearer " + token } : {});
    var res = await fetch(path, Object.assign({}, opts, { headers: headers }));
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) throw new Error(data.message || "Request failed (" + res.status + ")");
    return data;
  }
  async function refreshPortalWho() {
    var token = localStorage.getItem("crm.customer.token");
    var who = document.getElementById("portal-who");
    var logoutBtn = document.getElementById("portal-logout-btn");
    if (!token) { logoutBtn.hidden = true; return; }
    try {
      var data = await portalAuthFetch("/api/v1/portal/auth/me?tenant=" + encodeURIComponent(portalTenantParam()));
      who.textContent = "Signed in as " + data.portalUser.email;
      logoutBtn.hidden = false;
    } catch (e) {
      localStorage.removeItem("crm.customer.token");
      logoutBtn.hidden = true;
    }
  }
  document.getElementById("portal-login-btn").addEventListener("click", async function () {
    var status = document.getElementById("portal-auth-status");
    try {
      localStorage.setItem("crm.portal.tenant", portalTenantParam());
      var data = await portalAuthFetch("/api/v1/portal/auth/login?tenant=" + encodeURIComponent(portalTenantParam()), {
        method: "POST",
        body: JSON.stringify({ email: document.getElementById("portal-auth-email").value.trim(), password: document.getElementById("portal-auth-password").value }),
      });
      if (data.mfaRequired) {
        var code = prompt("Enter your authenticator code:");
        if (!code) return;
        data = await portalAuthFetch("/api/v1/portal/auth/mfa?tenant=" + encodeURIComponent(portalTenantParam()), {
          method: "POST",
          body: JSON.stringify({ challengeToken: data.challengeToken, code: code.trim() }),
        });
      }
      localStorage.setItem("crm.customer.token", data.token);
      localStorage.setItem("crm.portal.email", document.getElementById("portal-auth-email").value.trim().toLowerCase());
      status.textContent = "Signed in.";
      refreshPortalWho();
    } catch (err) {
      status.textContent = err.message;
    }
  });
  document.getElementById("portal-register-btn").addEventListener("click", async function () {
    var status = document.getElementById("portal-auth-status");
    try {
      localStorage.setItem("crm.portal.tenant", portalTenantParam());
      await portalAuthFetch("/api/v1/portal/auth/register?tenant=" + encodeURIComponent(portalTenantParam()), {
        method: "POST",
        body: JSON.stringify({ email: document.getElementById("portal-auth-email").value.trim(), password: document.getElementById("portal-auth-password").value }),
      });
      status.textContent = "Account created — sign in above. Check your email to verify it.";
    } catch (err) {
      status.textContent = err.message;
    }
  });
  document.getElementById("portal-logout-btn").addEventListener("click", async function () {
    try { await portalAuthFetch("/api/v1/portal/auth/logout?tenant=" + encodeURIComponent(portalTenantParam()), { method: "POST" }); } catch (e) { /* already gone */ }
    localStorage.removeItem("crm.customer.token");
    document.getElementById("portal-who").textContent = "Sign in with the email and password for your contact record. Quotes, documents, and profile then load without re-typing your email.";
    document.getElementById("portal-logout-btn").hidden = true;
  });
  refreshPortalWho();
  loadTenant();
</script>
</body>
</html>`;

export const PORTAL_SUBMIT_LEAD_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>New Lead · Portal</title>
<style>
${STYLE}
  .wrap { max-width: 560px; margin: 10vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  p { color: var(--muted); margin: 0 0 20px; }
  label { display: block; font-size: 13px; color: var(--ink-soft); margin-bottom: 4px; }
  input, select, textarea { width: 100%; padding: 10px; border: 1px solid var(--line); border-radius: 6px; font-size: 14px; margin-bottom: 14px; box-sizing: border-box; }
  button { width: 100%; padding: 12px; font-size: 16px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; }
  button:disabled { opacity: .6; cursor: default; }
  .status { min-height: 1.4em; color: var(--muted); margin-top: 14px; }
  .status.ok { color: var(--ok); }
  .status.error { color: var(--error); }
  .back { display: inline-block; margin-bottom: 16px; color: var(--primary); text-decoration: none; font-size: 14px; }
  .back:hover { text-decoration: underline; }
</style>
</head>
<body>
<main class="wrap">
  <a class="back" href="/portal">Back to portal</a>
  <h1>New Lead</h1>
  <p>Tell us about your opportunity so a rep can follow up.</p>
  <form id="lead-form">
    <label>First name</label><input id="f-firstName" type="text" placeholder="First name" />
    <label>Last name</label><input id="f-lastName" type="text" placeholder="Last name" />
    <label>Company</label><input id="f-company" type="text" placeholder="Company" />
    <label>Email</label><input id="f-email" type="email" placeholder="email@example.com" />
    <label>Title</label><input id="f-title" type="text" placeholder="Job title" />
    <label>Source</label><select id="f-source"><option value="website">Website</option><option value="referral">Referral</option><option value="event">Event</option><option value="other">Other</option></select>
    <label>Description</label><textarea id="f-description" rows="3" placeholder="What are you looking for?"></textarea>
    <button type="submit">Submit lead</button>
  </form>
  <p class="status" id="lead-status" role="status"></p>
</main>
<script>
  var params = new URLSearchParams(window.location.search);
  var tenant = params.get("tenant") || "Demo Tenant";
  document.getElementById("lead-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var btn = e.target.querySelector("button");
    var status = document.getElementById("lead-status");
    btn.disabled = true;
    status.textContent = "";
    try {
      var res = await fetch("/api/v1/portal/leads?tenant=" + encodeURIComponent(tenant), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: document.getElementById("f-firstName").value,
          lastName: document.getElementById("f-lastName").value,
          company: document.getElementById("f-company").value,
          email: document.getElementById("f-email").value,
          title: document.getElementById("f-title").value,
          source: document.getElementById("f-source").value,
          description: document.getElementById("f-description").value,
        }),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        status.textContent = data.message || "Could not submit. Try again.";
        status.className = "status error";
        btn.disabled = false;
        return;
      }
      status.textContent = "Thank you! Your lead has been submitted.";
      status.className = "status ok";
      e.target.reset();
    } catch (err) {
      status.textContent = "Could not reach the server. Check your connection.";
      status.className = "status error";
      btn.disabled = false;
    }
  });
</script>
</body>
</html>`;

export const PORTAL_SUBMIT_CONTACT_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Contact Us · Portal</title>
<style>
${STYLE}
  .wrap { max-width: 560px; margin: 10vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  p { color: var(--muted); margin: 0 0 20px; }
  label { display: block; font-size: 13px; color: var(--ink-soft); margin-bottom: 4px; }
  input, select, textarea { width: 100%; padding: 10px; border: 1px solid var(--line); border-radius: 6px; font-size: 14px; margin-bottom: 14px; box-sizing: border-box; }
  button { width: 100%; padding: 12px; font-size: 16px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; }
  button:disabled { opacity: .6; cursor: default; }
  .status { min-height: 1.4em; color: var(--muted); margin-top: 14px; }
  .status.ok { color: var(--ok); }
  .status.error { color: var(--error); }
  .back { display: inline-block; margin-bottom: 16px; color: var(--primary); text-decoration: none; font-size: 14px; }
  .back:hover { text-decoration: underline; }
</style>
</head>
<body>
<main class="wrap">
  <a class="back" href="/portal">Back to portal</a>
  <h1>Contact Us</h1>
  <p>Send a message to your account team.</p>
  <form id="contact-form">
    <label>First name</label><input id="f-firstName" type="text" placeholder="First name" />
    <label>Last name</label><input id="f-lastName" type="text" placeholder="Last name" />
    <label>Email</label><input id="f-email" type="email" placeholder="email@example.com" />
    <label>Phone</label><input id="f-phone" type="tel" placeholder="Phone number" />
    <label>Company</label><input id="f-company" type="text" placeholder="Company" />
    <label>Title</label><input id="f-title" type="text" placeholder="Job title" />
    <label>Message</label><textarea id="f-description" rows="4" placeholder="How can we help?"></textarea>
    <button type="submit">Send message</button>
  </form>
  <p class="status" id="contact-status" role="status"></p>
</main>
<script>
  var params = new URLSearchParams(window.location.search);
  var tenant = params.get("tenant") || "Demo Tenant";
  document.getElementById("contact-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var btn = e.target.querySelector("button");
    var status = document.getElementById("contact-status");
    btn.disabled = true;
    status.textContent = "";
    try {
      var res = await fetch("/api/v1/portal/contacts?tenant=" + encodeURIComponent(tenant), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: document.getElementById("f-firstName").value,
          lastName: document.getElementById("f-lastName").value,
          email: document.getElementById("f-email").value,
          phone: document.getElementById("f-phone").value,
          company: document.getElementById("f-company").value,
          title: document.getElementById("f-title").value,
          description: document.getElementById("f-description").value,
        }),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        status.textContent = data.message || "Could not send. Try again.";
        status.className = "status error";
        btn.disabled = false;
        return;
      }
      status.textContent = "Thank you! Your message has been sent.";
      status.className = "status ok";
      e.target.reset();
    } catch (err) {
      status.textContent = "Could not reach the server. Check your connection.";
      status.className = "status error";
      btn.disabled = false;
    }
  });
</script>
</body>
</html>`;

export const PORTAL_QUOTES_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Your Quotes · Portal</title>
<style>
${STYLE}
  .wrap { max-width: 640px; margin: 6vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  p { color: var(--muted); margin: 0 0 16px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 4px; }
  input { width: 100%; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); color: var(--ink); }
  button { padding: 10px 16px; font-size: 14px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; margin-top: 14px; }
  button.outline { background: transparent; color: var(--ink); border: 1px solid var(--line); }
  button:disabled { opacity: .5; cursor: wait; }
  .card { border: 1px solid var(--line); border-radius: 8px; padding: 16px; margin-bottom: 14px; }
  .card h3 { margin: 0 0 6px; font-size: 16px; }
  .status { color: var(--muted); margin: 14px 0; }
  .status.error { color: #b3261e; }
  .row { display: flex; gap: 10px; flex-wrap: wrap; }
</style>
</head>
<body>
<main class="wrap">
  <h1>Your quotes</h1>
  <p>Enter your workspace name and the email your quote was sent to. Quotes shown are only those addressed to you.</p>
  <label for="pq-tenant">Workspace name</label>
  <input id="pq-tenant" type="text" placeholder="Acme Sdn Bhd" />
  <label for="pq-email">Your email</label>
  <input id="pq-email" type="email" placeholder="you@example.com" />
  <button type="button" id="pq-load">Load my quotes</button>
  <p class="status" id="pq-status" role="status"></p>
  <div id="pq-list"></div>
</main>
<script>
  var tenantEl = document.getElementById("pq-tenant");
  var emailEl = document.getElementById("pq-email");
  var hdr = window.location.search.match(/[?&]tenant=([^&]+)/);
  tenantEl.value = hdr ? decodeURIComponent(hdr[1]) : (localStorage.getItem("crm.portal.tenant") || "");
  emailEl.value = localStorage.getItem("crm.portal.email") || "";
  function authHeaders(extra) {
    var headers = extra || {};
    var t = localStorage.getItem("crm.customer.token");
    if (t) headers.Authorization = "Bearer " + t;
    return headers;
  }
  function pqParams() {
    return "?tenant=" + encodeURIComponent(tenantEl.value.trim()) + "&email=" + encodeURIComponent(emailEl.value.trim().toLowerCase());
  }
  function money(v) { return v === null || v === undefined ? "—" : "$" + Number(v).toLocaleString("en-US"); }
  async function respond(id, action, btn) {
    btn.disabled = true;
    try {
      var res = await fetch("/api/v1/portal/quotes/" + encodeURIComponent(id) + "/respond" + pqParams().replace("?", "?"), {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ email: emailEl.value.trim().toLowerCase(), action: action }),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.message || "Could not respond");
      loadQuotes();
    } catch (err) {
      btn.disabled = false;
      document.getElementById("pq-status").textContent = err.message;
    }
  }
  async function loadQuotes() {
    localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
    localStorage.setItem("crm.portal.email", emailEl.value.trim().toLowerCase());
    var status = document.getElementById("pq-status");
    var list = document.getElementById("pq-list");
    list.innerHTML = "";
    status.textContent = "Loading…";
    try {
      var res = await fetch("/api/v1/portal/quotes" + pqParams(), { headers: authHeaders() });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.message || "Could not load quotes");
      var quotes = data.quotes || [];
      status.textContent = quotes.length ? "" : "No quotes addressed to this email yet.";
      quotes.forEach(function (q) {
        var card = document.createElement("div");
        card.className = "card";
        var h = document.createElement("h3");
        h.textContent = q.name || "Quote";
        card.appendChild(h);
        var meta = document.createElement("p");
        meta.textContent = "Status: " + q.status + " · Total: " + money(q.totalUsd) + (q.validUntil ? " · Valid until " + q.validUntil : "") + (q.expired ? " · Expired" : "");
        card.appendChild(meta);
        if (q.status === "sent" && !q.expired) {
          var row = document.createElement("div");
          row.className = "row";
          var accept = document.createElement("button");
          accept.type = "button";
          accept.textContent = "Accept quote";
          accept.addEventListener("click", function () { respond(q.id, "accept", accept); });
          var decline = document.createElement("button");
          decline.type = "button";
          decline.className = "outline";
          decline.textContent = "Decline";
          decline.addEventListener("click", function () { respond(q.id, "decline", decline); });
          row.appendChild(accept);
          row.appendChild(decline);
          card.appendChild(row);
          var signRow = document.createElement("div");
          signRow.className = "row";
          var signInput = document.createElement("input");
          signInput.type = "text";
          signInput.placeholder = "Type your name to sign";
          signInput.setAttribute("aria-label", "Typed signature for " + (q.name || "quote"));
          var signBtn = document.createElement("button");
          signBtn.type = "button";
          signBtn.className = "outline";
          signBtn.textContent = "Sign";
          signBtn.addEventListener("click", async function () {
            var typedName = signInput.value.trim();
            if (!typedName) return;
            signBtn.disabled = true;
            try {
              var sres = await fetch("/api/v1/portal/quotes/" + encodeURIComponent(q.id) + "/sign?tenant=" + encodeURIComponent(tenantEl.value.trim()), {
                method: "POST",
                headers: authHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify({ email: emailEl.value.trim().toLowerCase(), typedName: typedName }),
              });
              var sdata = await sres.json().catch(function () { return {}; });
              if (!sres.ok) throw new Error(sdata.message || "Could not sign");
              signBtn.textContent = "Signed";
              signInput.disabled = true;
            } catch (err) {
              signBtn.disabled = false;
              document.getElementById("pq-status").textContent = err.message;
            }
          });
          signRow.appendChild(signInput);
          signRow.appendChild(signBtn);
          card.appendChild(signRow);
          var counterRow = document.createElement("div");
          counterRow.className = "row";
          var counterMsg = document.createElement("input");
          counterMsg.type = "text";
          counterMsg.placeholder = "Counter-offer message";
          counterMsg.setAttribute("aria-label", "Counter-offer message for " + (q.name || "quote"));
          var counterTotal = document.createElement("input");
          counterTotal.type = "number";
          counterTotal.min = "0";
          counterTotal.step = "0.01";
          counterTotal.placeholder = "Proposed total (USD)";
          counterTotal.setAttribute("aria-label", "Proposed total for " + (q.name || "quote"));
          var counterBtn = document.createElement("button");
          counterBtn.type = "button";
          counterBtn.className = "outline";
          counterBtn.textContent = "Send counter-offer";
          counterBtn.addEventListener("click", async function () {
            var msg = counterMsg.value.trim();
            if (!msg) return;
            counterBtn.disabled = true;
            try {
              var cres = await fetch("/api/v1/portal/quotes/" + encodeURIComponent(q.id) + "/counter?tenant=" + encodeURIComponent(tenantEl.value.trim()), {
                method: "POST",
                headers: authHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify({
                  email: emailEl.value.trim().toLowerCase(),
                  message: msg,
                  proposedTotalUsd: counterTotal.value ? Number(counterTotal.value) : undefined,
                }),
              });
              var cdata = await cres.json().catch(function () { return {}; });
              if (!cres.ok) throw new Error(cdata.message || "Could not send counter-offer");
              counterBtn.textContent = "Counter sent";
              counterMsg.disabled = true;
              counterTotal.disabled = true;
            } catch (err) {
              counterBtn.disabled = false;
              document.getElementById("pq-status").textContent = err.message;
            }
          });
          counterRow.appendChild(counterMsg);
          counterRow.appendChild(counterTotal);
          counterRow.appendChild(counterBtn);
          card.appendChild(counterRow);
        }
        list.appendChild(card);
      });
    } catch (err) {
      status.textContent = err.message;
    }
  }
  document.getElementById("pq-load").addEventListener("click", loadQuotes);
</script>
</body>
</html>`;

export const PORTAL_DOCUMENTS_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Your Documents · Portal</title>
<style>
${STYLE}
  .wrap { max-width: 640px; margin: 6vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  p { color: var(--muted); margin: 0 0 16px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 4px; }
  input { width: 100%; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); color: var(--ink); }
  button { padding: 10px 16px; font-size: 14px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; margin-top: 14px; }
  .card { border: 1px solid var(--line); border-radius: 8px; padding: 16px; margin-bottom: 14px; }
  .card h3 { margin: 0 0 6px; font-size: 16px; }
  .status { color: var(--muted); margin: 14px 0; }
</style>
</head>
<body>
<main class="wrap">
  <h1>Your documents</h1>
  <p>Documents shared with your email — invoices, contracts, and proposals.</p>
  <label for="pd-tenant">Workspace name</label>
  <input id="pd-tenant" type="text" placeholder="Acme Sdn Bhd" />
  <label for="pd-email">Your email</label>
  <input id="pd-email" type="email" placeholder="you@example.com" />
  <button type="button" id="pd-load">Load my documents</button>
  <p class="status" id="pd-status" role="status"></p>
  <div id="pd-list"></div>
</main>
<script>
  var tenantEl = document.getElementById("pd-tenant");
  var emailEl = document.getElementById("pd-email");
  var hdr = window.location.search.match(/[?&]tenant=([^&]+)/);
  tenantEl.value = hdr ? decodeURIComponent(hdr[1]) : (localStorage.getItem("crm.portal.tenant") || "");
  emailEl.value = localStorage.getItem("crm.portal.email") || "";
  function authHeaders(extra) {
    var headers = extra || {};
    var t = localStorage.getItem("crm.customer.token");
    if (t) headers.Authorization = "Bearer " + t;
    return headers;
  }
  async function loadDocs() {
    localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
    localStorage.setItem("crm.portal.email", emailEl.value.trim().toLowerCase());
    var status = document.getElementById("pd-status");
    var list = document.getElementById("pd-list");
    list.innerHTML = "";
    status.textContent = "Loading…";
    try {
      var res = await fetch("/api/v1/portal/documents?tenant=" + encodeURIComponent(tenantEl.value.trim()) + "&email=" + encodeURIComponent(emailEl.value.trim().toLowerCase()), { headers: authHeaders() });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.message || "Could not load documents");
      var docs = data.documents || [];
      status.textContent = docs.length ? "" : "No documents shared with this email yet.";
      docs.forEach(function (d) {
        var card = document.createElement("div");
        card.className = "card";
        var h = document.createElement("h3");
        h.textContent = d.title;
        card.appendChild(h);
        var meta = document.createElement("p");
        meta.textContent = d.kind + " · " + d.status + (d.url ? "" : " · no link on file");
        card.appendChild(meta);
        if (d.url) {
          var a = document.createElement("a");
          a.href = d.url;
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = "Open document";
          card.appendChild(a);
        }
        list.appendChild(card);
      });
    } catch (err) {
      status.textContent = err.message;
    }
  }
  document.getElementById("pd-load").addEventListener("click", loadDocs);
</script>
</body>
</html>`;

export const PORTAL_KNOWLEDGE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Help Center · Portal</title>
<style>
${STYLE}
  .wrap { max-width: 680px; margin: 6vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  p { color: var(--muted); margin: 0 0 16px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 4px; }
  input { width: 100%; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); color: var(--ink); }
  button { padding: 10px 16px; font-size: 14px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; margin-top: 14px; }
  button.outline { background: transparent; color: var(--ink); border: 1px solid var(--line); }
  .card { border: 1px solid var(--line); border-radius: 8px; padding: 16px; margin-bottom: 14px; }
  .card h3 { margin: 0 0 6px; font-size: 16px; }
  .card pre { white-space: pre-wrap; font-family: inherit; margin: 8px 0 0; color: var(--ink); }
  .status { color: var(--muted); margin: 14px 0; }
</style>
</head>
<body>
<main class="wrap">
  <h1>Help center</h1>
  <p>Guides and answers published by your account team.</p>
  <label for="pk-tenant">Workspace name</label>
  <input id="pk-tenant" type="text" placeholder="Acme Sdn Bhd" />
  <label for="pk-q">Search</label>
  <input id="pk-q" type="text" placeholder="Search articles…" />
  <button type="button" id="pk-load">Search</button>
  <p class="status" id="pk-status" role="status"></p>
  <div id="pk-list"></div>
</main>
<script>
  var tenantEl = document.getElementById("pk-tenant");
  var hdr = window.location.search.match(/[?&]tenant=([^&]+)/);
  tenantEl.value = hdr ? decodeURIComponent(hdr[1]) : (localStorage.getItem("crm.portal.tenant") || "");
  async function openArticle(id, card) {
    try {
      var res = await fetch("/api/v1/portal/knowledge/" + encodeURIComponent(id) + "?tenant=" + encodeURIComponent(tenantEl.value.trim()));
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.message || "Could not load article");
      var pre = document.createElement("pre");
      pre.textContent = data.article.content;
      card.appendChild(pre);
      if (data.rating) {
        var ratingLine = document.createElement("p");
        ratingLine.textContent = "Helpful: " + data.rating.helpful + " · Not helpful: " + data.rating.notHelpful;
        card.appendChild(ratingLine);
      }
      var rateRow = document.createElement("div");
      rateRow.className = "row";
      var upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "outline";
      upBtn.textContent = "Helpful";
      var downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.className = "outline";
      downBtn.textContent = "Not helpful";
      async function rate(helpful, btn) {
        btn.disabled = true;
        try {
          var storedEmail = localStorage.getItem("crm.portal.email") || "";
          var email = storedEmail || window.prompt("Your email (to record your rating):") || "";
          if (!email) { btn.disabled = false; return; }
          localStorage.setItem("crm.portal.email", email);
          var authT = localStorage.getItem("crm.customer.token");
          var rres = await fetch("/api/v1/portal/knowledge/" + encodeURIComponent(id) + "/ratings?tenant=" + encodeURIComponent(tenantEl.value.trim()), {
            method: "POST",
            headers: Object.assign({ "Content-Type": "application/json" }, authT ? { Authorization: "Bearer " + authT } : {}),
            body: JSON.stringify({ helpful: helpful, email: email }),
          });
          var rdata = await rres.json().catch(function () { return {}; });
          if (!rres.ok) throw new Error(rdata.message || "Could not record rating");
          btn.textContent = "Thanks!";
        } catch (err) {
          btn.disabled = false;
          document.getElementById("pk-status").textContent = err.message;
        }
      }
      upBtn.addEventListener("click", function () { rate(true, upBtn); });
      downBtn.addEventListener("click", function () { rate(false, downBtn); });
      rateRow.appendChild(upBtn);
      rateRow.appendChild(downBtn);
      card.appendChild(rateRow);
    } catch (err) {
      document.getElementById("pk-status").textContent = err.message;
    }
  }
  async function loadArticles() {
    localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
    var status = document.getElementById("pk-status");
    var list = document.getElementById("pk-list");
    list.innerHTML = "";
    status.textContent = "Loading…";
    var q = document.getElementById("pk-q").value.trim();
    try {
      var res = await fetch("/api/v1/portal/knowledge?tenant=" + encodeURIComponent(tenantEl.value.trim()) + (q ? "&q=" + encodeURIComponent(q) : ""));
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.message || "Could not load articles");
      var articles = data.articles || [];
      status.textContent = articles.length ? "" : "No published articles match.";
      articles.forEach(function (a) {
        var card = document.createElement("div");
        card.className = "card";
        var h = document.createElement("h3");
        h.textContent = a.title;
        card.appendChild(h);
        var meta = document.createElement("p");
        meta.textContent = (a.category || "General") + (a.tags && a.tags.length ? " · " + a.tags.join(", ") : "");
        card.appendChild(meta);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "outline";
        btn.textContent = "Read";
        btn.addEventListener("click", function () { btn.remove(); openArticle(a.id, card); });
        card.appendChild(btn);
        list.appendChild(card);
      });
    } catch (err) {
      status.textContent = err.message;
    }
  }
  document.getElementById("pk-load").addEventListener("click", loadArticles);
</script>
</body>
</html>`;

export const PORTAL_PROFILE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Your Profile · Portal</title>
<style>
${STYLE}
  .wrap { max-width: 640px; margin: 6vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  p { color: var(--muted); margin: 0 0 16px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 4px; }
  input, select { width: 100%; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); color: var(--ink); }
  button { padding: 10px 16px; font-size: 14px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; margin-top: 14px; }
  .card { border: 1px solid var(--line); border-radius: 8px; padding: 16px; margin-bottom: 14px; }
  .status { color: var(--muted); margin: 14px 0; }
  .status.error { color: #b3261e; }
  .status.ok { color: #137333; }
</style>
</head>
<body>
<main class="wrap">
  <h1>Your profile</h1>
  <p>View your details and request updates — changes are reviewed by your account team before they apply. Email changes need verification and are not available here.</p>
  <label for="pp-tenant">Workspace name</label>
  <input id="pp-tenant" type="text" placeholder="Acme Sdn Bhd" />
  <label for="pp-email">Your email</label>
  <input id="pp-email" type="email" placeholder="you@example.com" />
  <button type="button" id="pp-load">Load my profile</button>
  <p class="status" id="pp-status" role="status"></p>
  <div id="pp-card" class="card" hidden>
    <div id="pp-fields"></div>
    <label for="pp-field">Request update to</label>
    <select id="pp-field">
      <option value="phone">Phone</option>
      <option value="title">Title</option>
      <option value="company">Company</option>
      <option value="address">Address</option>
    </select>
    <label for="pp-value">New value</label>
    <input id="pp-value" type="text" placeholder="New value" />
    <button type="button" id="pp-submit">Request update</button>
  </div>
</main>
<script>
  var tenantEl = document.getElementById("pp-tenant");
  var emailEl = document.getElementById("pp-email");
  var hdr = window.location.search.match(/[?&]tenant=([^&]+)/);
  tenantEl.value = hdr ? decodeURIComponent(hdr[1]) : (localStorage.getItem("crm.portal.tenant") || "");
  emailEl.value = localStorage.getItem("crm.portal.email") || "";
  function portalQuery() {
    return "?tenant=" + encodeURIComponent(tenantEl.value.trim());
  }
  function authHeaders(extra) {
    var headers = extra || {};
    var t = localStorage.getItem("crm.customer.token");
    if (t) headers.Authorization = "Bearer " + t;
    return headers;
  }
  async function loadProfile() {
    localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
    localStorage.setItem("crm.portal.email", emailEl.value.trim().toLowerCase());
    var status = document.getElementById("pp-status");
    var card = document.getElementById("pp-card");
    status.className = "status";
    status.textContent = "Loading…";
    try {
      var res = await fetch("/api/v1/portal/profile" + portalQuery() + "&email=" + encodeURIComponent(emailEl.value.trim().toLowerCase()), { headers: authHeaders() });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.message || "Could not load profile");
      var fieldsEl = document.getElementById("pp-fields");
      fieldsEl.innerHTML = "";
      var p = document.createElement("p");
      p.textContent = (data.person.name || "") + " · " + data.person.email;
      fieldsEl.appendChild(p);
      ["phone", "title", "company", "address"].forEach(function (k) {
        var row = document.createElement("p");
        var v = data.person.fields ? data.person.fields[k] : null;
        row.textContent = k.charAt(0).toUpperCase() + k.slice(1) + ": " + (v === undefined || v === null ? "—" : String(v));
        fieldsEl.appendChild(row);
      });
      card.hidden = false;
      status.textContent = "";
    } catch (err) {
      card.hidden = true;
      status.className = "status error";
      status.textContent = err.message;
    }
  }
  document.getElementById("pp-load").addEventListener("click", loadProfile);
  document.getElementById("pp-submit").addEventListener("click", async function () {
    var status = document.getElementById("pp-status");
    try {
      var res = await fetch("/api/v1/portal/profile" + portalQuery(), {
        method: "PUT",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          email: emailEl.value.trim().toLowerCase(),
          field: document.getElementById("pp-field").value,
          value: document.getElementById("pp-value").value.trim(),
        }),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.message || "Could not submit request");
      status.className = "status ok";
      status.textContent = "Update requested — your account team will review it before it applies.";
      document.getElementById("pp-value").value = "";
    } catch (err) {
      status.className = "status error";
      status.textContent = err.message;
    }
  });
</script>
</body>
</html>`;

export const VENDOR_PORTAL_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Vendor Portal · Action CRM</title>
<style>
${STYLE}
  .wrap { max-width: 760px; margin: 6vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  h2 { font-size: 18px; margin: 26px 0 8px; }
  p { color: var(--muted); margin: 0 0 16px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 4px; }
  input, select { width: 100%; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); color: var(--ink); }
  button { padding: 10px 16px; font-size: 14px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; margin-top: 12px; }
  button.outline { background: transparent; color: var(--ink); border: 1px solid var(--line); }
  button:disabled { opacity: .5; cursor: wait; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  th, td { text-align: left; padding: 9px 8px; border-bottom: 1px solid var(--line); font-size: 14px; vertical-align: middle; }
  td input { width: 90px; padding: 6px; margin-top: 0; }
  .status { color: var(--muted); margin: 14px 0; }
  .status.error { color: #b3261e; }
  .status.ok { color: #137333; }
</style>
</head>
<body>
<main class="wrap">
  <h1>Vendor portal</h1>
  <p>Manage your catalog, submit invoices, and track purchase orders for your customer workspace.</p>
  <label for="vp-tenant">Workspace name</label>
  <input id="vp-tenant" type="text" placeholder="Acme Sdn Bhd" />
  <div id="vp-auth">
    <h2>Sign in</h2>
    <label for="vp-login-email">Email</label>
    <input id="vp-login-email" type="email" autocomplete="username" />
    <label for="vp-login-password">Password</label>
    <input id="vp-login-password" type="password" autocomplete="current-password" />
    <button type="button" id="vp-login-btn">Sign in</button>
    <div id="vp-mfa-box" hidden>
      <label for="vp-mfa-code">Authenticator code</label>
      <input id="vp-mfa-code" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="6-digit code" />
      <button type="button" id="vp-mfa-verify-btn">Verify code</button>
    </div>
    <p><button type="button" class="outline" id="vp-reset-btn">Forgot password? Email me a reset link</button></p>
    <h2>Register as a vendor</h2>
    <label for="vp-reg-email">Email</label>
    <input id="vp-reg-email" type="email" autocomplete="username" />
    <label for="vp-reg-password">Password (min 8 characters)</label>
    <input id="vp-reg-password" type="password" autocomplete="new-password" />
    <label for="vp-reg-company">Company name</label>
    <input id="vp-reg-company" type="text" />
    <label for="vp-reg-contact">Contact name</label>
    <input id="vp-reg-contact" type="text" />
    <button type="button" class="outline" id="vp-register-btn">Create vendor account</button>
  </div>
  <p class="status" id="vp-status" role="status"></p>
  <div id="vp-app" hidden>
    <p id="vp-who"></p>
    <button type="button" class="outline" id="vp-logout-btn">Sign out</button>
    <h2>Two-factor authentication</h2>
    <p id="vp-mfa-secret" class="status"></p>
    <button type="button" class="outline" id="vp-mfa-enroll-btn">Enroll authenticator</button>
    <label for="vp-mfa-confirm-code">Confirm with a code from your app</label>
    <input id="vp-mfa-confirm-code" type="text" inputmode="numeric" placeholder="6-digit code" />
    <button type="button" id="vp-mfa-confirm-btn">Turn on MFA</button>
    <button type="button" class="outline" id="vp-mfa-disable-btn">Turn off MFA</button>
    <h2>My catalog</h2>
    <p>Your products as listed by your customer. Edit price, stock, or active status and save.</p>
    <table>
      <thead><tr><th>SKU</th><th>Name</th><th>Price (USD)</th><th>Stock</th><th>Active</th><th></th></tr></thead>
      <tbody id="vp-catalog"></tbody>
    </table>
    <h2>Submit an invoice</h2>
    <label for="vp-inv-number">Invoice number</label>
    <input id="vp-inv-number" type="text" placeholder="INV-1001" />
    <label for="vp-inv-amount">Amount (USD)</label>
    <input id="vp-inv-amount" type="number" min="0" step="0.01" />
    <label for="vp-inv-due">Due date</label>
    <input id="vp-inv-due" type="date" />
    <button type="button" id="vp-inv-submit">Submit invoice</button>
    <h2>My invoices</h2>
    <div id="vp-invoices"></div>
    <h2>Purchase orders</h2>
    <div id="vp-pos"></div>
  </div>
</main>
<script>
  var tenantEl = document.getElementById("vp-tenant");
  var statusEl = document.getElementById("vp-status");
  var hdr = window.location.search.match(/[?&]tenant=([^&]+)/);
  tenantEl.value = hdr ? decodeURIComponent(hdr[1]) : (localStorage.getItem("crm.portal.tenant") || "");
  function setStatus(text, kind) {
    statusEl.textContent = text || "";
    statusEl.className = "status" + (kind ? " " + kind : "");
  }
  function money(v) { return v === null || v === undefined ? "—" : "$" + Number(v).toLocaleString("en-US"); }
  async function vpApi(path, options) {
    var opts = options || {};
    var token = localStorage.getItem("crm.vendor.token") || "";
    var sep = path.indexOf("?") === -1 ? "?" : "&";
    var res = await fetch(path + sep + "tenant=" + encodeURIComponent(tenantEl.value.trim()), {
      method: opts.method || "GET",
      headers: Object.assign({ "Content-Type": "application/json" }, token ? { Authorization: "Bearer " + token } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) throw new Error(data.message || "Request failed (" + res.status + ")");
    return data;
  }
  function showApp(vendor) {
    document.getElementById("vp-auth").hidden = true;
    document.getElementById("vp-app").hidden = false;
    document.getElementById("vp-who").textContent = vendor ? (vendor.companyName || vendor.email) : "";
    loadCatalog();
    loadInvoices();
    loadPos();
  }
  function showAuth() {
    document.getElementById("vp-auth").hidden = false;
    document.getElementById("vp-app").hidden = true;
  }
  async function loadCatalog() {
    var tbody = document.getElementById("vp-catalog");
    tbody.innerHTML = "";
    try {
      var data = await vpApi("/api/v1/vendor/catalog");
      var rows = data.products || [];
      if (!rows.length) {
        var tr = document.createElement("tr");
        var td = document.createElement("td");
        td.colSpan = 6;
        td.textContent = "No catalog products yet — your customer assigns products to you.";
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
      }
      rows.forEach(function (p) {
        var tr = document.createElement("tr");
        var skuTd = document.createElement("td"); skuTd.textContent = p.sku; tr.appendChild(skuTd);
        var nameTd = document.createElement("td"); nameTd.textContent = p.name; tr.appendChild(nameTd);
        var priceTd = document.createElement("td");
        var priceIn = document.createElement("input"); priceIn.type = "number"; priceIn.step = "0.01"; priceIn.value = p.priceUsd; priceIn.setAttribute("aria-label", "Price for " + p.sku);
        priceTd.appendChild(priceIn); tr.appendChild(priceTd);
        var stockTd = document.createElement("td");
        var stockIn = document.createElement("input"); stockIn.type = "number"; stockIn.value = p.inventoryCount; stockIn.setAttribute("aria-label", "Stock for " + p.sku);
        stockTd.appendChild(stockIn); tr.appendChild(stockTd);
        var activeTd = document.createElement("td");
        var activeIn = document.createElement("input"); activeIn.type = "checkbox"; activeIn.checked = p.active; activeIn.setAttribute("aria-label", "Active for " + p.sku);
        activeTd.appendChild(activeIn); tr.appendChild(activeTd);
        var saveTd = document.createElement("td");
        var save = document.createElement("button"); save.type = "button"; save.textContent = "Save";
        save.addEventListener("click", async function () {
          save.disabled = true;
          try {
            await vpApi("/api/v1/vendor/catalog/" + encodeURIComponent(p.id), {
              method: "PATCH",
              body: { priceUsd: Number(priceIn.value), inventoryCount: Number(stockIn.value), active: activeIn.checked },
            });
            setStatus("Catalog updated.", "ok");
            loadCatalog();
          } catch (err) {
            save.disabled = false;
            setStatus(err.message, "error");
          }
        });
        saveTd.appendChild(save); tr.appendChild(saveTd);
        tbody.appendChild(tr);
      });
    } catch (err) {
      setStatus(err.message, "error");
    }
  }
  async function loadInvoices() {
    var el = document.getElementById("vp-invoices");
    el.innerHTML = "";
    try {
      var data = await vpApi("/api/v1/vendor/invoices");
      var rows = data.invoices || [];
      if (!rows.length) { el.textContent = "No invoices submitted yet."; return; }
      rows.forEach(function (i) {
        var p = document.createElement("p");
        p.textContent = i.invoiceNumber + " · " + money(i.amountUsd) + " · " + i.status + (i.dueDate ? " · due " + i.dueDate : "");
        el.appendChild(p);
      });
    } catch (err) {
      el.textContent = err.message;
    }
  }
  async function loadPos() {
    var el = document.getElementById("vp-pos");
    el.innerHTML = "";
    try {
      var data = await vpApi("/api/v1/vendor/purchase-orders");
      var rows = data.purchaseOrders || [];
      if (!rows.length) { el.textContent = "No purchase orders yet."; return; }
      rows.forEach(function (po) {
        var p = document.createElement("p");
        p.textContent = po.poNumber + " · " + money(po.totalUsd) + " · " + po.status + (po.trackingNumber ? " · tracking " + po.trackingNumber : "");
        el.appendChild(p);
        var next = po.status === "sent" ? "acknowledge" : po.status === "acknowledged" ? "shipped" : po.status === "shipped" ? "invoiced" : null;
        if (next) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "outline";
          btn.textContent = next === "acknowledged" ? "Acknowledge receipt" : next === "shipped" ? "Mark shipped" : "Mark invoiced";
          btn.addEventListener("click", async function () {
            btn.disabled = true;
            try {
              await vpApi("/api/v1/vendor/purchase-orders/" + po.id, { method: "PATCH", body: { status: next } });
              loadPos();
            } catch (err) {
              btn.disabled = false;
              setStatus(err.message, "error");
            }
          });
          el.appendChild(btn);
        }
      });
    } catch (err) {
      el.textContent = err.message;
    }
  }
  async function afterLogin() {
    localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
    try {
      var data = await vpApi("/api/v1/vendor/auth/me");
      setStatus("");
      showApp(data.vendor);
    } catch (err) {
      localStorage.removeItem("crm.vendor.token");
      showAuth();
      setStatus(err.message, "error");
    }
  }
  var vpChallenge = "";
  document.getElementById("vp-login-btn").addEventListener("click", async function () {
    try {
      localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
      var data = await vpApi("/api/v1/vendor/auth/login", {
        method: "POST",
        body: { email: document.getElementById("vp-login-email").value.trim(), password: document.getElementById("vp-login-password").value },
      });
      if (data.mfaRequired) {
        vpChallenge = data.challengeToken;
        document.getElementById("vp-mfa-box").hidden = false;
        setStatus("Enter your authenticator code to finish signing in.");
        return;
      }
      localStorage.setItem("crm.vendor.token", data.token);
      setStatus("Signed in.", "ok");
      showApp(data.vendor);
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  document.getElementById("vp-mfa-verify-btn").addEventListener("click", async function () {
    try {
      var data = await vpApi("/api/v1/vendor/auth/mfa", {
        method: "POST",
        body: { challengeToken: vpChallenge, code: document.getElementById("vp-mfa-code").value.trim() },
      });
      localStorage.setItem("crm.vendor.token", data.token);
      setStatus("Signed in.", "ok");
      showApp(data.vendor);
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  document.getElementById("vp-reset-btn").addEventListener("click", async function () {
    try {
      localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
      await vpApi("/api/v1/vendor/auth/request-reset", {
        method: "POST",
        body: { email: document.getElementById("vp-login-email").value.trim() },
      });
      setStatus("If an account exists for that email, a reset link is on its way.", "ok");
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  document.getElementById("vp-mfa-enroll-btn").addEventListener("click", async function () {
    try {
      var data = await vpApi("/api/v1/vendor/auth/mfa/enroll", { method: "POST" });
      document.getElementById("vp-mfa-secret").textContent = "Secret: " + data.secret + " · " + data.otpauthUrl;
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  document.getElementById("vp-mfa-confirm-btn").addEventListener("click", async function () {
    try {
      await vpApi("/api/v1/vendor/auth/mfa/confirm", { method: "POST", body: { code: document.getElementById("vp-mfa-confirm-code").value.trim() } });
      setStatus("MFA is on.", "ok");
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  document.getElementById("vp-mfa-disable-btn").addEventListener("click", async function () {
    var pw = prompt("Enter your password to turn off MFA:");
    if (!pw) return;
    try {
      await vpApi("/api/v1/vendor/auth/mfa/disable", { method: "POST", body: { password: pw } });
      setStatus("MFA is off.", "ok");
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  async function handleVendorHashActions() {
    var hash =window.location.hash.replace(/^#/, "");
    var params = new URLSearchParams(hash);
    var verify = params.get("verify");
    var reset = params.get("reset");
    if (verify) {
      try {
        await vpApi("/api/v1/vendor/auth/verify-email", { method: "POST", body: { token: verify } });
        setStatus("Email verified — you can sign in.", "ok");
      } catch (err) {
        setStatus(err.message, "error");
      }
      history.replaceState(null, "", window.location.pathname + window.location.search);
      return;
    }
    if (reset) {
      var pw = prompt("Enter a new password (min 8 characters):");
      if (pw) {
        try {
          await vpApi("/api/v1/vendor/auth/reset", { method: "POST", body: { token: reset, password: pw } });
          setStatus("Password updated — sign in with it.", "ok");
        } catch (err) {
          setStatus(err.message, "error");
        }
      }
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }
  handleVendorHashActions();
  document.getElementById("vp-register-btn").addEventListener("click", async function () {
    try {
      localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
      await vpApi("/api/v1/vendor/auth/register", {
        method: "POST",
        body: {
          email: document.getElementById("vp-reg-email").value.trim(),
          password: document.getElementById("vp-reg-password").value,
          companyName: document.getElementById("vp-reg-company").value.trim(),
          contactName: document.getElementById("vp-reg-contact").value.trim() || undefined,
        },
      });
      setStatus("Vendor account created — sign in above.", "ok");
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  document.getElementById("vp-logout-btn").addEventListener("click", async function () {
    try { await vpApi("/api/v1/vendor/auth/logout", { method: "POST" }); } catch (e) { /* session may already be gone */ }
    localStorage.removeItem("crm.vendor.token");
    showAuth();
  });
  document.getElementById("vp-inv-submit").addEventListener("click", async function () {
    try {
      await vpApi("/api/v1/vendor/invoices", {
        method: "POST",
        body: {
          invoiceNumber: document.getElementById("vp-inv-number").value.trim(),
          amountUsd: Number(document.getElementById("vp-inv-amount").value || 0),
          dueDate: document.getElementById("vp-inv-due").value || undefined,
        },
      });
      setStatus("Invoice submitted.", "ok");
      loadInvoices();
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  if (localStorage.getItem("crm.vendor.token")) afterLogin();
</script>
</body>
</html>`;

export const PARTNER_PORTAL_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Partner Portal · Action CRM</title>
<style>
${STYLE}
  .wrap { max-width: 760px; margin: 6vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  h2 { font-size: 18px; margin: 26px 0 8px; }
  p { color: var(--muted); margin: 0 0 16px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 4px; }
  input, select { width: 100%; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); color: var(--ink); }
  button { padding: 10px 16px; font-size: 14px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; margin-top: 12px; }
  button.outline { background: transparent; color: var(--ink); border: 1px solid var(--line); }
  .status { color: var(--muted); margin: 14px 0; }
  .status.error { color: #b3261e; }
  .status.ok { color: #137333; }
</style>
</head>
<body>
<main class="wrap">
  <h1>Partner portal</h1>
  <p>Register deals you sourced and request market development funds (MDF).</p>
  <label for="pp2-tenant">Workspace name</label>
  <input id="pp2-tenant" type="text" placeholder="Acme Sdn Bhd" />
  <div id="pp2-auth">
    <h2>Sign in</h2>
    <label for="pp2-login-email">Email</label>
    <input id="pp2-login-email" type="email" autocomplete="username" />
    <label for="pp2-login-password">Password</label>
    <input id="pp2-login-password" type="password" autocomplete="current-password" />
    <button type="button" id="pp2-login-btn">Sign in</button>
    <p><button type="button" class="outline" id="pp2-reset-btn">Forgot password? Email me a reset link</button></p>
    <h2>Register as a partner</h2>
    <label for="pp2-reg-company">Company name</label>
    <input id="pp2-reg-company" type="text" />
    <label for="pp2-reg-contact">Contact name</label>
    <input id="pp2-reg-contact" type="text" />
    <label for="pp2-reg-email">Email</label>
    <input id="pp2-reg-email" type="email" autocomplete="username" />
    <label for="pp2-reg-password">Password (min 8 characters)</label>
    <input id="pp2-reg-password" type="password" autocomplete="new-password" />
    <label for="pp2-reg-tier">Tier</label>
    <select id="pp2-reg-tier"><option value="bronze">Bronze</option><option value="silver">Silver</option><option value="gold">Gold</option></select>
    <button type="button" class="outline" id="pp2-register-btn">Create partner account</button>
  </div>
  <p class="status" id="pp2-status" role="status"></p>
  <div id="pp2-app" hidden>
    <p id="pp2-who"></p>
    <button type="button" class="outline" id="pp2-logout-btn">Sign out</button>
    <h2>Register a deal</h2>
    <label for="pp2-deal-name">Deal name</label>
    <input id="pp2-deal-name" type="text" placeholder="Acme expansion" />
    <label for="pp2-deal-account">Account name</label>
    <input id="pp2-deal-account" type="text" />
    <label for="pp2-deal-amount">Expected amount (USD)</label>
    <input id="pp2-deal-amount" type="number" min="0" step="0.01" />
    <button type="button" id="pp2-deal-submit">Register deal</button>
    <h2>My deal registrations</h2>
    <div id="pp2-deals"></div>
    <h2>Request MDF</h2>
    <label for="pp2-mdf-amount">Amount (USD)</label>
    <input id="pp2-mdf-amount" type="number" min="0" step="0.01" />
    <label for="pp2-mdf-purpose">Purpose</label>
    <input id="pp2-mdf-purpose" type="text" placeholder="Joint webinar" />
    <button type="button" id="pp2-mdf-submit">Request funds</button>
    <h2>My MDF requests</h2>
    <div id="pp2-mdf-list"></div>
  </div>
</main>
<script>
  var tenantEl = document.getElementById("pp2-tenant");
  var statusEl = document.getElementById("pp2-status");
  var hdr = window.location.search.match(/[?&]tenant=([^&]+)/);
  tenantEl.value = hdr ? decodeURIComponent(hdr[1]) : (localStorage.getItem("crm.portal.tenant") || "");
  function setStatus(text, kind) {
    statusEl.textContent = text || "";
    statusEl.className = "status" + (kind ? " " + kind : "");
  }
  function money(v) { return v === null || v === undefined ? "—" : "$" + Number(v).toLocaleString("en-US"); }
  async function ppApi(path, options) {
    var opts = options || {};
    var token = localStorage.getItem("crm.partner.token") || "";
    var sep = path.indexOf("?") === -1 ? "?" : "&";
    var res = await fetch(path + sep + "tenant=" + encodeURIComponent(tenantEl.value.trim()), {
      method: opts.method || "GET",
      headers: Object.assign({ "Content-Type": "application/json" }, token ? { Authorization: "Bearer " + token } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) throw new Error(data.message || "Request failed (" + res.status + ")");
    return data;
  }
  function showApp(partner) {
    document.getElementById("pp2-auth").hidden = true;
    document.getElementById("pp2-app").hidden = false;
    document.getElementById("pp2-who").textContent = partner ? (partner.companyName + " (" + partner.tier + ")") : "";
    loadPartnerDeals();
    loadPartnerMdf();
  }
  function showAuth() {
    document.getElementById("pp2-auth").hidden = false;
    document.getElementById("pp2-app").hidden = true;
  }
  async function loadPartnerDeals() {
    var el = document.getElementById("pp2-deals");
    el.innerHTML = "";
    try {
      var data = await ppApi("/api/v1/partner/deals");
      var rows = data.deals || [];
      if (!rows.length) { el.textContent = "No deal registrations yet."; return; }
      rows.forEach(function (d) {
        var p = document.createElement("p");
        p.textContent = d.dealName + " · " + money(d.expectedAmountUsd) + " · " + d.status + (d.crmDealId ? " · linked" : "");
        el.appendChild(p);
      });
    } catch (err) { el.textContent = err.message; }
  }
  async function loadPartnerMdf() {
    var el = document.getElementById("pp2-mdf-list");
    el.innerHTML = "";
    try {
      var data = await ppApi("/api/v1/partner/mdf");
      var rows = data.mdf || [];
      if (!rows.length) { el.textContent = "No MDF requests yet."; return; }
      rows.forEach(function (m) {
        var p = document.createElement("p");
        p.textContent = m.purpose + " · " + money(m.amountUsd) + " · " + m.status;
        el.appendChild(p);
      });
    } catch (err) { el.textContent = err.message; }
  }
  async function afterLogin() {
    localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
    try {
      var data = await ppApi("/api/v1/partner/auth/me");
      setStatus("");
      showApp(data.partner);
    } catch (err) {
      localStorage.removeItem("crm.partner.token");
      showAuth();
      setStatus(err.message, "error");
    }
  }
  document.getElementById("pp2-login-btn").addEventListener("click", async function () {
    try {
      localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
      var data = await ppApi("/api/v1/partner/auth/login", {
        method: "POST",
        body: { email: document.getElementById("pp2-login-email").value.trim(), password: document.getElementById("pp2-login-password").value },
      });
      if (data.mfaRequired) {
        var code = prompt("Enter your authenticator code:");
        if (!code) return;
        var mfaData = await ppApi("/api/v1/partner/auth/mfa", { method: "POST", body: { challengeToken: data.challengeToken, code: code.trim() } });
        localStorage.setItem("crm.partner.token", mfaData.token);
        setStatus("Signed in.", "ok");
        showApp(mfaData.partner);
        return;
      }
      localStorage.setItem("crm.partner.token", data.token);
      setStatus("Signed in.", "ok");
      showApp(data.partner);
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  document.getElementById("pp2-reset-btn").addEventListener("click", async function () {
    try {
      localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
      await ppApi("/api/v1/partner/auth/request-reset", {
        method: "POST",
        body: { email: document.getElementById("pp2-login-email").value.trim() },
      });
      setStatus("If an account exists for that email, a reset link is on its way.", "ok");
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  async function handlePartnerHashActions() {
    var params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    var verify = params.get("verify");
    var reset = params.get("reset");
    if (verify) {
      try {
        await ppApi("/api/v1/partner/auth/verify-email", { method: "POST", body: { token: verify } });
        setStatus("Email verified — you can sign in.", "ok");
      } catch (err) {
        setStatus(err.message, "error");
      }
      history.replaceState(null, "", window.location.pathname + window.location.search);
      return;
    }
    if (reset) {
      var pw = prompt("Enter a new password (min 8 characters):");
      if (pw) {
        try {
          await ppApi("/api/v1/partner/auth/reset", { method: "POST", body: { token: reset, password: pw } });
          setStatus("Password updated — sign in with it.", "ok");
        } catch (err) {
          setStatus(err.message, "error");
        }
      }
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }
  handlePartnerHashActions();
  document.getElementById("pp2-register-btn").addEventListener("click", async function () {
    try {
      localStorage.setItem("crm.portal.tenant", tenantEl.value.trim());
      await ppApi("/api/v1/partner/auth/register", {
        method: "POST",
        body: {
          companyName: document.getElementById("pp2-reg-company").value.trim(),
          contactName: document.getElementById("pp2-reg-contact").value.trim() || undefined,
          email: document.getElementById("pp2-reg-email").value.trim(),
          password: document.getElementById("pp2-reg-password").value,
          tier: document.getElementById("pp2-reg-tier").value,
        },
      });
      setStatus("Partner account created — sign in above.", "ok");
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  document.getElementById("pp2-logout-btn").addEventListener("click", async function () {
    try { await ppApi("/api/v1/partner/auth/logout", { method: "POST" }); } catch (e) { /* session may already be gone */ }
    localStorage.removeItem("crm.partner.token");
    showAuth();
  });
  document.getElementById("pp2-deal-submit").addEventListener("click", async function () {
    try {
      await ppApi("/api/v1/partner/deals", {
        method: "POST",
        body: {
          dealName: document.getElementById("pp2-deal-name").value.trim(),
          accountName: document.getElementById("pp2-deal-account").value.trim() || undefined,
          expectedAmountUsd: Number(document.getElementById("pp2-deal-amount").value || 0),
        },
      });
      setStatus("Deal registered.", "ok");
      loadPartnerDeals();
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  document.getElementById("pp2-mdf-submit").addEventListener("click", async function () {
    try {
      await ppApi("/api/v1/partner/mdf", {
        method: "POST",
        body: {
          amountUsd: Number(document.getElementById("pp2-mdf-amount").value || 0),
          purpose: document.getElementById("pp2-mdf-purpose").value.trim(),
        },
      });
      setStatus("MDF requested.", "ok");
      loadPartnerMdf();
    } catch (err) {
      setStatus(err.message, "error");
    }
  });
  if (localStorage.getItem("crm.partner.token")) afterLogin();
</script>
</body>
</html>`;

export const PWA_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#1d4ed8"/><text x="50%" y="68%" font-family="Arial, sans-serif" font-size="300" font-weight="700" fill="#ffffff" text-anchor="middle">A</text></svg>`;

export const PWA_MANIFEST_JSON = `{
  "name": "Action CRM",
  "short_name": "Action CRM",
  "description": "Approval-first CRM — action inbox, pipeline, and capture review, available offline.",
  "start_url": "/app",
  "scope": "/",
  "display": "standalone",
  "background_color": "#f6f7f9",
  "theme_color": "#1d4ed8",
  "icons": [
    { "src": "/icon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any" }
  ]
}`;

export const PWA_SW_JS = `
var CACHE = "actioncrm-v1";
var SHELL = ["/app", "/login", "/manifest.webmanifest", "/icon.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function openQueueDb() {
  return new Promise(function (resolve, reject) {
    var req = indexedDB.open("actioncrm-queue", 1);
    req.onupgradeneeded = function () { req.result.createObjectStore("writes", { autoIncrement: true }); };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
}
function enqueueWrite(item) {
  return openQueueDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction("writes", "readwrite");
      tx.objectStore("writes").add(item);
      tx.oncomplete = function () { resolve(true); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}
function drainQueue() {
  return openQueueDb().then(function (db) {
    return new Promise(function (resolve) {
      var tx = db.transaction("writes", "readwrite");
      var req = tx.objectStore("writes").openCursor();
      req.onsuccess = function () {
        var cursor = req.result;
        if (!cursor) { resolve(true); return; }
        var item = cursor.value;
        fetch(item.url, { method: item.method, headers: item.headers, body: item.body }).then(function (res) {
          if (res.ok) cursor.delete();
          cursor.continue();
        }).catch(function () { resolve(false); });
      };
      req.onerror = function () { resolve(false); };
    });
  });
}
self.addEventListener("sync", function (e) {
  if (e.tag !== "crm-writes") return;
  e.waitUntil(drainQueue().then(function () {
    return self.clients.matchAll();
  }).then(function (clients) {
    clients.forEach(function (c) { c.postMessage({ type: "crm-synced" }); });
  }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  var isWrite = e.request.method === "POST" && url.pathname.indexOf("/api/v1/") === 0 &&
    (url.pathname.indexOf("/activities") > -1 || url.pathname.indexOf("/actions") > -1 || url.pathname.indexOf("/chatter/") > -1);
  if (isWrite) {
    e.respondWith(fetch(e.request.clone()).catch(function () {
      return e.request.text().then(function (body) {
        var headers = {};
        e.request.headers.forEach(function (v, k) { headers[k] = v; });
        return enqueueWrite({ url: e.request.url, method: "POST", headers: headers, body: body }).then(function () {
          if (self.registration.sync) {
            return self.registration.sync.register("crm-writes").catch(function () { return undefined; });
          }
          return undefined;
        }).then(function () {
          return new Response(JSON.stringify({ queued: true }), { status: 202, headers: { "Content-Type": "application/json" } });
        });
      });
    }));
    return;
  }
  if (e.request.method !== "GET") return;
  if (url.pathname.indexOf("/api/v1/") === 0) {
    e.respondWith(caches.open(CACHE).then(function (cache) {
      return fetch(e.request).then(function (res) {
        if (res.ok) cache.put(e.request, res.clone());
        return res;
      }).catch(function () { return cache.match(e.request); });
    }));
    return;
  }
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).catch(function () { return caches.match("/app"); }));
  }
});
`;

export const APP_PAGE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Afacad+Flux:wght@400..700&family=Instrument+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
<meta name="theme-color" content="#1d4ed8" />
<link rel="manifest" href="/manifest.webmanifest" />
<title>Action CRM</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%230f1b2d'/><text x='50' y='70' font-size='60' text-anchor='middle' fill='%23e8a33d' font-family='Georgia'>A</text></svg>" />
<style>
${STYLE}
  .layout { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }
  .sidebar {
    background: var(--ink); color: #aebfd6; padding: 20px 14px;
    display: flex; flex-direction: column; gap: 4px;
    position: sticky; top: 0; height: 100vh; overflow: hidden;
  }
  .side-brand { font-weight: 700; color: #fff; font-size: 17px; padding: 4px 10px 20px; }
  #main-nav { display: flex; flex-direction: column; gap: 4px; flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(186, 207, 255, 0.25) transparent; }
  #main-nav::-webkit-scrollbar { width: 4px; }
  #main-nav::-webkit-scrollbar-thumb { background: rgba(186, 207, 255, 0.25); border-radius: 4px; }
  .nav-btn { flex: none; }
  .side-brand, .side-foot { flex: none; }
  .nav-btn {
    display: flex; justify-content: space-between; align-items: center; width: 100%;
    padding: 10px 12px; font-size: 14px; font-weight: 600; margin-top: 0; text-align: left;
    background: transparent; color: #aebfd6; border: 0; border-radius: 8px; cursor: pointer;
  }
  .nav-btn:hover { background: var(--ink-soft); color: #fff; }
  .nav-btn.active { background: var(--primary); color: #fff; }
  .nav-badge {
    background: var(--accent); color: var(--ink); font-size: 11px; font-weight: 700;
    border-radius: 999px; padding: 1px 8px;
  }
  .nav-badge[hidden] { display: none; }
  .nav-btn[hidden] { display: none; }
  .side-foot { margin-top: auto; font-size: 13px; color: #aebfd6; padding: 10px; overflow-wrap: anywhere; }
  .content { min-width: 0; display: flex; flex-direction: column; }
  .topbar {
    display: flex; align-items: center; justify-content: space-between; gap: 14px;
    padding: 12px 24px; border-bottom: 1px solid var(--line); background: var(--card);
    position: sticky; top: 0; z-index: 5;
  }
  .topbar-left { display: flex; align-items: center; gap: 12px; }
  .topbar-title { font-weight: 700; font-size: 16px; }
  .menu-toggle {
    display: none; padding: 8px 12px; font-size: 13px; font-weight: 600; width: auto; margin-top: 0;
    background: transparent; color: var(--ink); border: 1px solid var(--line); border-radius: 8px; cursor: pointer;
  }
  .who { display: flex; align-items: center; gap: 16px; color: var(--muted); font-size: 14px; }
  .signout {
    padding: 8px 14px; font-size: 14px; font-weight: 600; width: auto; margin-top: 0;
    background: transparent; color: var(--primary); border: 1px solid var(--line); border-radius: 8px; cursor: pointer;
  }
  .signout:hover { background: var(--paper); }
  @media (max-width: 860px) {
    .layout { grid-template-columns: 1fr; }
    .sidebar {
      position: fixed; left: 0; top: 0; bottom: 0; width: 240px; height: auto; z-index: 20;
      transform: translateX(-100%); transition: transform .15s ease;
    }
    .sidebar.open { transform: none; box-shadow: 0 0 40px rgba(15,27,45,.4); }
    .menu-toggle { display: inline-block; }
    .top-search { display: none; }
  }
  main { max-width: 1760px; margin: 0 auto; padding: 32px 24px 64px; width: 100%; }
  .view[hidden] { display: none; }
  h1 { font-size: 28px; margin: 0 0 6px; }
  h1:focus { outline: none; }
  h2 { font-size: 20px; margin: 28px 0 14px; }
  .hint { color: var(--muted); margin: 0 0 24px; max-width: 44em; }
  .status { color: var(--muted); margin: 0 0 18px; min-height: 1.4em; }
  .status:empty { min-height: 0; margin: 0; }
  .status.error { color: var(--error); }
  .status.ok { color: var(--ok); }
  .accounts { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .account {
    background: var(--card); border: 1px solid var(--line); border-radius: 8px;
    padding: 16px 18px; display: flex; justify-content: space-between; align-items: baseline; gap: 16px;
    cursor: pointer; width: 100%; text-align: left; font: inherit; color: inherit;
  }
  .account:hover { border-color: var(--primary); }
  .account .name { font-weight: 600; }
  .account .id { color: var(--muted); font-size: 13px; }
  .toolbar-card { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; margin-bottom: 16px; }
  .toolbar-search { flex: 1 1 260px; max-width: 420px; padding: 9px 12px; font-size: 14px; font-family: inherit; border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink); min-height: 40px; }
  .filter-pills { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .pill {
    padding: 6px 14px; font-size: 13px; font-weight: 600; font-family: inherit;
    border: 1px solid var(--line); border-radius: 999px; background: var(--card);
    color: var(--ink-soft); cursor: pointer; min-height: 34px;
  }
  .pill:hover { background: var(--paper); }
  .pill[aria-pressed="true"] { background: var(--primary); border-color: var(--primary); color: #fff; }
  .accounts-table td, .accounts-table th { vertical-align: middle; }
  .accounts-table .num { text-align: right; font-variant-numeric: tabular-nums; }
  .accounts-table .right { text-align: right; }
  .acct-name { font-weight: 600; }
  .acct-meta { color: var(--muted); font-size: 13px; margin-top: 2px; }
  .acct-stage { text-transform: capitalize; font-weight: 600; font-size: 14px; }
  .acct-value { font-weight: 600; }
  .owner-cell { display: flex; align-items: center; gap: 8px; }
  .avatar {
    display: inline-flex; align-items: center; justify-content: center;
    width: 26px; height: 26px; border-radius: 999px; flex: 0 0 auto;
    background: #d8e2ff; color: #001a41; font-size: 11px; font-weight: 700;
    text-transform: uppercase;
  }
  .owner-name { font-size: 14px; }
  .health-chip {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 3px 10px; border-radius: 999px; border: 1px solid var(--line);
    font-size: 13px; font-weight: 600; background: var(--card);
  }
  .health-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--ok); }
  .health-chip.at-risk .health-dot { background: #e8a33d; }
  .activity-cell { font-size: 14px; }
  .activity-when { font-weight: 600; }
  .activity-none { color: var(--muted); }
  .empty { color: var(--muted); border: 1px dashed var(--line); border-radius: 8px; padding: 28px; text-align: center; }
  .error-text { color: var(--error); }
  table.fields { width: 100%; border-collapse: collapse; background: var(--card); border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
  table.fields th, table.fields td { text-align: left; padding: 10px 14px; border-bottom: 1px solid var(--line); font-size: 14px; vertical-align: top; }
  table.fields th { background: var(--paper); font-size: 13px; color: var(--muted); }
  table.fields tr:last-child td { border-bottom: 0; }
  .back-btn {
    padding: 8px 14px; font-size: 14px; font-weight: 600; width: auto; margin: 0 0 18px;
    background: transparent; color: var(--primary); border: 1px solid var(--line); border-radius: 8px; cursor: pointer;
  }
  .back-btn:hover { background: var(--paper); }
  .cards { display: grid; gap: 12px; }
  .card {
    background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 18px;
    display: flex; justify-content: space-between; align-items: flex-start; gap: 18px; flex-wrap: wrap;
  }
  .card.highlight { outline: 3px solid var(--accent); outline-offset: 2px; }
  .card .deal { font-weight: 700; font-size: 16px; }
  .card .reason { color: var(--muted); margin-top: 4px; max-width: 34em; }
  .card .meta { color: var(--muted); font-size: 13px; margin-top: 6px; }
  .chip {
    display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700;
    background: #e8eef7; color: var(--primary-dark);
  }
  .chip.warn { background: #fbeecd; color: #7a5510; }
  .chip.ok { background: #e2f2e9; color: var(--ok); }
  .chip.bad { background: #fbe7e5; color: var(--error); }
  .scorebar { height: 6px; border-radius: 999px; background: var(--line); width: 160px; margin-top: 8px; overflow: hidden; }
  .scorebar > div { height: 100%; background: var(--primary); }
  .btn {
    padding: 9px 16px; font-size: 14px; font-weight: 600; width: auto; margin-top: 0;
    border-radius: 8px; cursor: pointer; border: 1px solid var(--line); background: var(--card); color: var(--ink);
  }
  .btn:hover { background: var(--paper); }
  .btn.primary { background: var(--primary); border-color: var(--primary); color: #fff; }
  .btn.primary:hover { background: var(--primary-dark); }
  .btn.danger { color: var(--error); }
  .btn:disabled { opacity: .55; cursor: wait; }
  .composer {
    margin-top: 22px; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 20px;
  }
  .composer[hidden] { display: none; }
  .inbox-split { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 24px; align-items: start; }
  @media (max-width: 980px) { .inbox-split { grid-template-columns: 1fr; } }
  .inbox-items { display: grid; gap: 10px; }
  .inbox-item {
    display: block; width: 100%; text-align: left; background: var(--card);
    border: 1px solid var(--line); border-radius: 12px; padding: 14px 16px;
    font: inherit; color: inherit; cursor: pointer; margin: 0;
  }
  .inbox-item:hover { border-color: var(--primary); }
  .inbox-item[aria-pressed="true"] { border: 2px solid var(--primary); padding: 13px 15px; }
  .inbox-item:disabled { opacity: .6; cursor: default; }
  .inbox-item .item-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
  .inbox-item .item-time { color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; }
  .inbox-item .item-title { font-weight: 700; font-size: 15px; }
  .inbox-item .item-sub { color: var(--muted); font-size: 13px; margin-top: 2px; }
  .inbox-item .item-foot {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    border-top: 1px solid var(--line); margin-top: 10px; padding-top: 8px;
    color: var(--muted); font-size: 13px;
  }
  .inbox-item .item-reason { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .inbox-item .item-cta { color: var(--primary); font-weight: 600; white-space: nowrap; }
  .inbox-detail { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 22px; min-height: 340px; min-width: 0; }
  .detail-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding-bottom: 16px; border-bottom: 1px solid var(--line); }
  .detail-head-main { min-width: 0; }
  .detail-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .detail-account { color: var(--muted); font-size: 13px; }
  .detail-head h2 { margin: 8px 0 0; font-size: 20px; }
  .detail-head-right { text-align: right; flex: 0 0 auto; }
  .detail-value { font-weight: 700; font-size: 20px; font-variant-numeric: tabular-nums; }
  .detail-sub { color: var(--muted); font-size: 13px; text-transform: capitalize; }
  .why-box { background: var(--paper); border: 1px solid var(--line); border-radius: 8px; padding: 12px 14px; margin: 16px 0; }
  .why-title { color: var(--primary); font-size: 13px; font-weight: 700; margin-bottom: 4px; }
  .why-box p { margin: 0; font-size: 14px; }
  .inbox-composer { margin: 0; padding: 0; border: 0; background: none; }
  .btn.linkish { border: 0; background: none; color: var(--primary); }
  .btn.linkish:hover { background: var(--paper); }
  .detail-activity h3 { font-size: 14px; color: var(--muted); margin: 18px 0 10px; }
  .detail-activity .row { display: flex; align-items: center; gap: 10px; }
  .detail-activity .activity-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .detail-activity .summary { flex: 0 0 auto; color: var(--muted); font-size: 12px; }
  .detail-activity .activity-dot { margin-top: 0; }
  .deal-link {
    border: 0; background: none; padding: 0; margin: 0; font: inherit;
    font-weight: 600; font-size: 14px; color: var(--ink); cursor: pointer; text-align: left;
  }
  .deal-link:hover { color: var(--primary); text-decoration: underline; }
  .stage-bar { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; margin-top: 16px; }
  .stage-pill {
    display: flex; align-items: center; justify-content: center; gap: 6px;
    padding: 8px 12px; border-radius: 8px; border: 1px solid var(--line);
    background: var(--card); color: var(--muted); font: inherit; font-size: 13px; font-weight: 600;
    cursor: pointer; min-height: 38px;
  }
  .stage-pill:hover:not(:disabled) { border-color: var(--primary); color: var(--ink); }
  .stage-pill.done { color: var(--ok); }
  .stage-pill.current { background: var(--primary); border-color: var(--primary); color: #fff; }
  .stage-pill:disabled { cursor: default; }
  .deal-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); gap: 24px; align-items: start; }
  @media (max-width: 980px) { .deal-grid { grid-template-columns: 1fr; } }
  .deal-main, .deal-side { display: grid; gap: 24px; min-width: 0; }
  .deal-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; padding: 18px 20px; }
  .metric-label { color: var(--muted); font-size: 13px; }
  .metric-value { font-weight: 700; font-size: 20px; margin-top: 2px; font-variant-numeric: tabular-nums; }
  .nba-card { border-color: var(--primary); }
  .nba-body { padding: 16px 20px; display: grid; gap: 10px; justify-items: start; }
  .nba-title { margin: 0; font-weight: 600; font-size: 15px; }
  .nba-body .btn { width: 100%; }
  .snapshot-body { padding: 16px 20px; display: grid; gap: 8px; justify-items: start; }
  .snap-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; }
  .rep-charts { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 24px; align-items: stretch; }
  @media (max-width: 980px) { .rep-charts { grid-template-columns: 1fr; } }
  .month-bars { display: flex; align-items: flex-end; justify-content: space-around; gap: 24px; padding: 24px 20px; min-height: 210px; }
  .month-col { display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .month-value { font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .month-bar { width: 46px; background: var(--primary); border-radius: 8px 8px 0 0; }
  .month-label { color: var(--muted); font-size: 13px; }
  .funnel { padding: 16px 20px; display: grid; gap: 14px; }
  .funnel-item { display: grid; gap: 6px; }
  .funnel-label { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 13px; }
  .funnel-stage { font-weight: 600; text-transform: capitalize; }
  .funnel-meta { color: var(--muted); font-variant-numeric: tabular-nums; }
  .funnel-track { height: 10px; border-radius: 999px; background: var(--line); overflow: hidden; }
  .funnel-fill { height: 100%; border-radius: 999px; background: var(--primary); }
  .funnel-fill.ok { background: var(--ok); }
  .rate-wrap { display: flex; align-items: center; gap: 10px; }
  .rate-track { width: 96px; height: 8px; border-radius: 999px; background: var(--line); overflow: hidden; }
  .rate-fill { height: 100%; border-radius: 999px; background: var(--primary); }
  .rate-fill.ok { background: var(--ok); }
  .rate-num { font-size: 13px; font-variant-numeric: tabular-nums; }
  .band-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; padding: 16px 20px; }
  .band-card { padding: 14px; border: 1px solid var(--line); border-radius: 8px; background: var(--paper); display: grid; gap: 4px; }
  .ledger-id { color: var(--primary); font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .ful-grid { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 24px; align-items: start; }
  @media (max-width: 980px) { .ful-grid { grid-template-columns: 1fr; } }
  .ful-main { display: grid; gap: 14px; min-width: 0; }
  .ful-card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 18px 20px; }
  .ful-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
  .ful-title { margin: 6px 0 2px; font-size: 17px; }
  .ful-amount { font-weight: 700; font-size: 18px; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .check-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; border-top: 1px solid var(--line); margin-top: 14px; padding-top: 12px; }
  .check-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); }
  .check-item .check-mark { width: 18px; text-align: center; flex: 0 0 auto; font-weight: 700; }
  .check-item.done { color: var(--ok); }
  .check-item.active { color: var(--primary); font-weight: 600; }
  .brief-body { padding: 16px 20px; display: grid; gap: 10px; }
  .brief-h3 { margin: 8px 0 0; font-size: 13px; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
  .brief-summary { margin: 0; font-size: 14px; }
  .brief-transcript { white-space: pre-wrap; font-size: 13px; background: var(--paper); border: 1px solid var(--line); border-radius: 8px; padding: 12px; margin: 0; }
  .signal-list { margin: 0; padding: 14px 20px; display: grid; gap: 10px; }
  .signal-list div { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; }
  .signal-list dt { color: var(--muted); }
  .signal-list dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; }
  .call-select-row { cursor: pointer; }
  .call-select-row:hover { background: var(--paper); }
  .call-select-row.selected { background: var(--paper); outline: 2px solid var(--primary); outline-offset: -2px; }
  .war-row { cursor: pointer; }
  .war-row:hover { background: var(--paper); }
  .war-row.selected { background: var(--paper); outline: 2px solid var(--primary); outline-offset: -2px; }
  .help-topics { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin-bottom: 20px; }
  .topic-card {
    display: grid; gap: 4px; text-align: left; background: var(--card);
    border: 1px solid var(--line); border-radius: 12px; padding: 16px 18px;
    font: inherit; color: inherit; cursor: pointer; margin: 0;
  }
  .topic-card:hover { border-color: var(--primary); }
  .topic-card[aria-pressed="true"] { border: 2px solid var(--primary); padding: 15px 17px; }
  .topic-title { font-weight: 700; font-size: 15px; }
  .topic-count { color: var(--primary); font-size: 13px; font-weight: 600; margin-top: 4px; }
  .guide-item { border-bottom: 1px solid var(--line); padding: 14px 20px; }
  .guide-item:last-child { border-bottom: 0; }
  .guide-item summary { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; cursor: pointer; list-style: none; }
  .guide-item summary::-webkit-details-marker { display: none; }
  .guide-title { font-weight: 600; font-size: 14px; }
  .guide-body { margin: 10px 0 0; color: var(--muted); font-size: 14px; }
  kbd { padding: 1px 7px; border: 1px solid var(--line); border-bottom-width: 2px; border-radius: 6px; background: var(--paper); font-family: inherit; font-size: 12px; font-weight: 600; }
  #sim-discount { width: 100%; accent-color: var(--primary); }
  .exec-hero { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 24px; padding: 24px; align-items: center; }
  @media (max-width: 980px) { .exec-hero { grid-template-columns: 1fr; } }
  .exec-hero-left { display: grid; gap: 10px; justify-items: start; }
  @media (min-width: 981px) { .exec-hero-left { border-right: 1px solid var(--line); padding-right: 24px; } }
  .exec-big { font-size: 40px; font-weight: 700; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
  .exec-progress { width: 100%; }
  .exec-takeaways { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 10px; }
  .exec-takeaways li { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; }
  .takeaway-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--ok); margin-top: 7px; flex: 0 0 auto; }
  .takeaway-dot.warn { background: var(--accent); }
  .month-bar-group { display: flex; align-items: flex-end; gap: 6px; }
  .month-bar.forecast { background: var(--line); }
  .chart-legend { display: inline-flex; gap: 12px; align-items: center; font-size: 13px; color: var(--muted); }
  .chart-legend span { display: inline-flex; align-items: center; gap: 6px; }
  .chart-legend i { width: 12px; height: 12px; border-radius: 3px; background: var(--primary); }
  .chart-legend i.forecast { background: var(--line); }
  .record-approvals li.watch-row { cursor: pointer; }
  .record-approvals li.watch-row:hover { border-color: var(--primary); }
  .composer label { display: block; font-size: 14px; font-weight: 600; margin: 14px 0 6px; }
  .composer input, .composer textarea, .stage-move {
    width: 100%; padding: 10px 12px; font-size: 15px; font-family: inherit;
    border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink);
  }
  .composer textarea { min-height: 140px; resize: vertical; }
  .composer .actions { display: flex; gap: 10px; margin-top: 18px; flex-wrap: wrap; }
  .rows { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .row {
    background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px 18px;
    display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
  }
  .row .summary { color: var(--muted); font-size: 14px; margin-top: 4px; }
  .row .row-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .pipeline { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; align-items: start; }
  #pipeline-board[hidden], #pipeline-list[hidden] { display: none; }
  .stage-col { background: var(--paper); border: 1px solid var(--line); border-radius: 12px; padding: 12px; min-height: 120px; }
  .stage-col h3 { margin: 2px 4px 12px; font-size: 14px; text-transform: capitalize; }
  .stage-col h3 .count { color: var(--muted); font-weight: 500; }
  .deal-card { background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 12px; margin-bottom: 10px; }
  .deal-card .dname { font-weight: 600; font-size: 14px; }
  .deal-card .damt { color: var(--muted); font-size: 13px; margin: 4px 0 10px; }
  .stage-move { font-size: 13px; padding: 7px 8px; }
  .seg-toggle { display: inline-flex; padding: 3px; gap: 2px; border: 1px solid var(--line); border-radius: 8px; background: var(--card); }
  .seg-btn {
    padding: 6px 14px; border: 0; border-radius: 8px; background: transparent;
    font: inherit; font-size: 13px; font-weight: 600; color: var(--muted); cursor: pointer; min-height: 34px;
  }
  .seg-btn:hover { color: var(--ink); }
  .seg-btn[aria-pressed="true"] { background: var(--primary); color: #fff; }
  .stage-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 2px 4px 10px; }
  .stage-head h3 { margin: 0 0 2px; }
  .stage-sub { color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; }
  .stage-odds {
    padding: 2px 8px; border-radius: 999px; border: 1px solid var(--line);
    background: var(--card); font-size: 12px; font-weight: 600; color: var(--muted); white-space: nowrap;
  }
  .deal-card .dtop { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
  .deal-card .dacct { color: var(--muted); font-size: 13px; margin-top: 2px; }
  .deal-badge {
    padding: 2px 8px; border-radius: 999px; border: 1px solid var(--line);
    background: var(--paper); color: var(--ink-soft); font-size: 11px; font-weight: 700; white-space: nowrap;
  }
  .deal-badge.warn { background: #ffdcc7; border-color: #ffb787; color: #6a3100; }
  .deal-badge.risk { background: #ffdad6; border-color: #ffb4ab; color: #93000a; }
  .deal-badge.ok { background: #e2f4ea; border-color: #b7e0c9; color: var(--ok); }
  .deal-card .drow { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 6px 0 8px; }
  .deal-card .drow .damt { margin: 0; font-weight: 600; color: var(--ink); }
  .deal-card .dclose { color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }
  .deal-card .dfoot {
    border-top: 1px solid var(--line); padding-top: 8px;
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }
  .deal-card .downer { display: flex; align-items: center; gap: 6px; min-width: 0; color: var(--muted); font-size: 12px; }
  .deal-card .dnext { color: var(--muted); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 55%; }
  .deal-card .stage-move { width: 100%; margin-top: 8px; }
  .crumbs { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--muted); margin-bottom: 10px; }
  .crumb-link { border: 0; background: none; padding: 0; font: inherit; font-weight: 600; color: var(--muted); cursor: pointer; text-decoration: underline; }
  .crumb-link:hover { color: var(--ink); }
  #account-crumb-current { color: var(--ink); }
  .health-inline { display: inline-flex; align-items: center; gap: 6px; color: var(--ok); font-weight: 600; font-size: 14px; }
  .health-inline.at-risk { color: #8a5a00; }
  .health-inline .health-dot { background: currentColor; }
  .record-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); gap: 24px; align-items: start; margin-top: 6px; }
  @media (max-width: 980px) { .record-grid { grid-template-columns: 1fr; } }
  .record-main, .record-side { display: grid; gap: 24px; min-width: 0; }
  .record-card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
  .record-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 20px; border-bottom: 1px solid var(--line); }
  .record-head h2 { margin: 0; font-size: 17px; }
  .record-deal-list, .record-approvals { list-style: none; margin: 0; padding: 0; }
  .record-deal { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 14px 20px; }
  .record-deal + .record-deal, .record-approval + .record-approval { border-top: 1px solid var(--line); }
  .record-deal-name { font-weight: 600; font-size: 14px; margin-bottom: 4px; overflow-wrap: anywhere; }
  .record-deal-right { display: flex; align-items: center; gap: 12px; flex: 0 0 auto; }
  .record-deal-amount { font-weight: 700; font-variant-numeric: tabular-nums; }
  .record-approval { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 20px; background: var(--paper); border: 1px solid var(--line); border-radius: 8px; margin: 12px 16px; }
  .record-approvals .empty { margin: 12px 16px; }
  .record-fields { margin: 0; border: 0; border-radius: 0; }
  .record-fields .field-name { color: var(--muted); font-weight: 600; font-size: 13px; white-space: nowrap; }
  .record-fields .field-value { font-weight: 600; overflow-wrap: anywhere; }
  .prov-line { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); }
  .prov-dot { width: 7px; height: 7px; border-radius: 999px; background: var(--primary); flex: 0 0 auto; }
  .prov-dot.ok { background: var(--ok); }
  .prov-meta { font-size: 12px; color: var(--muted); margin-top: 2px; }
  #record-activity .row { display: flex; align-items: flex-start; gap: 10px; }
  .activity-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--primary); margin-top: 6px; flex: 0 0 auto; }
  .modal { position: fixed; inset: 0; z-index: 55; background: rgba(15, 27, 45, .45); display: flex; align-items: center; justify-content: center; padding: 16px; }
  .modal[hidden] { display: none; }
  .modal-box { background: var(--card); border: 1px solid var(--line); border-radius: 12px; width: 100%; max-width: 680px; overflow: hidden; box-shadow: 0 24px 60px rgba(15,27,45,.3); }
  .modal-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 20px; border-bottom: 1px solid var(--line); }
  .modal-head h2 { margin: 0; font-size: 18px; }
  .modal-body { padding: 20px; max-height: 70vh; overflow-y: auto; }
  .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }
  .modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px; border-top: 1px solid var(--line); background: var(--paper); }
  #admin-settings h2 { margin-top: 0; }
  .setting-row { display: flex; justify-content: space-between; align-items: center; gap: 24px; background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 16px 18px; }
  .setting-title { font-weight: 600; margin: 0; }
  .setting-desc { color: var(--muted); margin: 4px 0 0; font-size: 14px; max-width: 32em; }
  .setting-status { color: var(--muted); font-size: 14px; margin: 10px 0 0; min-height: 1.4em; }
  .switch { position: relative; display: inline-block; flex: none; }
  .switch input { position: absolute; opacity: 0; width: 52px; height: 30px; margin: 0; cursor: pointer; }
  .switch .track { display: block; width: 52px; height: 30px; border-radius: 999px; background: #c3ccd9; transition: background .15s; pointer-events: none; }
  .switch .track::after { content: ""; display: block; width: 24px; height: 24px; border-radius: 50%; background: #fff; margin: 3px; transition: transform .15s; box-shadow: 0 1px 3px rgba(15,27,45,.35); }
  .switch input:checked + .track { background: var(--primary); }
  .switch input:checked + .track::after { transform: translateX(22px); }
  .switch input:focus-visible + .track { outline: 3px solid var(--accent); outline-offset: 2px; }
  .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin: 22px 0 8px; }
  .stat-card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 18px; }
  .stat-num { font-size: 28px; font-weight: 700; margin: 0; }
  .stat-label { color: var(--muted); margin: 4px 0 0; font-size: 14px; }
  .quick-actions { display: flex; gap: 10px; flex-wrap: wrap; }
  .page-head { display: flex; flex-direction: column; gap: 2px; padding-bottom: 20px; border-bottom: 1px solid var(--line); margin-bottom: 24px; }
  .page-head h1 { font-family: "Afacad Flux", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: clamp(30px, 3.4vw, 42px); font-weight: 600; line-height: 1.15; letter-spacing: -.01em; margin: 0; }
  .page-sub { color: var(--muted); margin: 0; font-size: 15px; }
  .summary-strip { display: flex; align-items: baseline; gap: 28px; flex-wrap: wrap; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 12px 18px; margin-bottom: 18px; }
  .summary-strip[hidden] { display: none; }
  .summary-item { color: var(--muted); font-size: 14px; }
  .summary-num { font-weight: 700; font-size: 17px; color: var(--ink); margin-right: 4px; font-variant-numeric: tabular-nums; }
  .approvals-head-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  .audit-note { color: var(--muted); font-size: 14px; }
  .filter-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-top: 16px; }
  .tabs { display: inline-flex; align-items: center; gap: 4px; background: var(--paper); padding: 4px; border: 1px solid var(--line); border-radius: 8px; }
  .tab { border: 0; background: transparent; padding: 6px 12px; border-radius: 8px; font: inherit; font-size: 14px; font-weight: 600; color: var(--muted); cursor: pointer; min-height: 36px; }
  .tab:hover { color: var(--ink); }
  .tab[aria-selected="true"] { background: rgba(36,86,166,.1); border: 1px solid var(--primary); color: var(--primary); }
  .filter-left { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .approval-search { max-width: 280px; background: var(--card); }
  .sort-select { padding: 8px 12px; font-size: 14px; font-family: inherit; border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink); min-height: 38px; }
  .detail-note { font-size: 14px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; }
  .detail-note.ok { color: var(--ok); }
  .detail-note.warn { color: #7a5510; }
  .detail-note.err { color: var(--error); }
  .sorted { color: var(--ink); font-weight: 600; }
  .approvals-workspace { display: grid; grid-template-columns: 340px minmax(0, 1fr); gap: 20px; align-items: start; }
  @media (max-width: 900px) { .approvals-workspace { grid-template-columns: 1fr; } }
  .approval-queue { min-width: 0; }
  .queue-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .approval-item { width: 100%; text-align: left; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 14px 16px; cursor: pointer; font: inherit; color: inherit; display: block; }
  .approval-item:hover { border-color: #9aa5b5; }
  .approval-item.selected { border-color: var(--primary); outline: 1px solid var(--primary); outline-offset: -1px; }
  .approval-item-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .approval-check { width: 16px; height: 16px; accent-color: var(--primary); cursor: pointer; margin: 0; }
  .bulk-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 10px 12px; margin-bottom: 10px; background: var(--card); border: 1px solid var(--line); border-radius: 8px; }
  .bulk-bar[hidden] { display: none; }
  .approval-item-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
  .approval-item-title { font-weight: 700; font-size: 15px; margin: 0; overflow-wrap: anywhere; }
  .approval-meta { color: var(--muted); font-size: 13px; }
  .approval-item-context { color: var(--muted); font-size: 13px; margin: 4px 0 0; }
  .approval-item-foot { display: flex; justify-content: space-between; gap: 10px; border-top: 1px solid var(--line); margin-top: 10px; padding-top: 8px; color: var(--muted); font-size: 12px; }
  .approval-detail { min-width: 0; }
  .detail-card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
  .detail-head { padding: 18px 20px; border-bottom: 1px solid var(--line); display: grid; gap: 12px; }
  .detail-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .detail-head h2 { margin: 0; font-size: 20px; overflow-wrap: anywhere; }
  .detail-facts { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; background: var(--paper); border: 1px solid var(--line); border-radius: 8px; padding: 10px 14px; }
  .fact { display: grid; gap: 2px; }
  .fact-label { color: var(--muted); font-size: 12px; }
  .fact-value { font-weight: 600; font-size: 14px; }
  .detail-body { padding: 18px 20px; display: grid; gap: 16px; }
  .detail-body h3 { margin: 0; font-size: 15px; }
  .timeline { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; color: var(--muted); font-size: 14px; }
  .detail-foot { padding: 16px 20px; border-top: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
  .confirm-check { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; cursor: pointer; user-select: none; }
  .confirm-check input { width: 16px; height: 16px; accent-color: var(--primary); }
  .detail-btns { display: flex; gap: 8px; flex-wrap: wrap; }
  .home-grid { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 24px; align-items: start; }
  @media (max-width: 1080px) { .home-grid { grid-template-columns: 1fr; } }
  .home-section-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 6px; }
  .home-title-wrap { display: flex; align-items: center; gap: 10px; }
  .home-title-wrap h2 { margin: 0; }
  .home-caption { color: var(--muted); font-size: 13px; }
  .home-stage-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .home-stage-row:last-child { border-bottom: 0; }
  .tick { width: 8px; height: 8px; background: var(--accent); border-radius: 2px; flex: none; }
  .rail-card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px 18px; margin-bottom: 16px; }
  .rail-card:last-child { margin-bottom: 0; }
  .rail-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding-bottom: 10px; border-bottom: 1px solid var(--line); margin-bottom: 6px; }
  .rail-head h2 { margin: 0; font-size: 15px; }
  .rail-card .bar-row { grid-template-columns: 84px 1fr auto; font-size: 13px; }
  .rail-card .bar-track { height: 8px; }
  .glance { list-style: none; margin: 0; padding: 0; }
  .glance-row { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .glance-row:last-child { border-bottom: 0; padding-bottom: 2px; }
  .glance-label { color: var(--muted); font-size: 14px; }
  .glance-num { font-weight: 700; font-size: 19px; font-variant-numeric: tabular-nums; }
  .rail-card .quick-actions { display: grid; gap: 8px; margin-top: 8px; }
  .rail-card .quick-actions .btn { width: 100%; text-align: left; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .queue-card { flex-wrap: wrap; }
  .queue-left { display: flex; gap: 12px; align-items: flex-start; min-width: 0; flex: 1 1 340px; }
  .queue-body { min-width: 0; }
  .queue-rank { width: 26px; height: 26px; flex: none; display: inline-flex; align-items: center; justify-content: center; background: var(--paper); border: 1px solid var(--line); border-radius: 8px; font-size: 12px; font-weight: 700; color: var(--muted); margin-top: 2px; }
  .queue-title { font-weight: 700; font-size: 16px; margin: 6px 0 0; }
  .queue-context { color: var(--ink-soft); font-size: 14px; margin-top: 4px; }
  .queue-provenance { color: var(--muted); font-size: 13px; margin-top: 4px; }
  .queue-actions { display: flex; gap: 8px; align-items: flex-start; flex-wrap: wrap; }
  .dash-toolbar { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
  .dash-toolbar .status { margin: 0; }
  .page-head .dash-toolbar { margin-bottom: 0; }
  .kpi-row { margin: 0 0 8px; }
  .kpi-row .stat-card { display: flex; flex-direction: column; }
  .kpi-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .kpi-row .stat-num { margin-top: 10px; }
  .kpi-foot { margin-top: auto; padding-top: 10px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; display: flex; justify-content: space-between; gap: 8px; }
  .catalog-menu { display: grid; gap: 8px; margin-bottom: 18px; }
  .catalog-menu[hidden] { display: none; }
  .catalog-item { display: flex; justify-content: space-between; align-items: center; gap: 14px; background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 12px 16px; }
  .catalog-item .cat-desc { color: var(--muted); font-size: 13px; margin-top: 2px; }
  .applet-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; grid-auto-flow: dense; }
  .applet { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px; min-height: 96px; }
  .applet.span2 { grid-column: span 2; }
  @media (max-width: 640px) { .applet.span2 { grid-column: span 1; } }
  .applet-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
  .applet-title { font-weight: 700; min-width: 0; overflow-wrap: anywhere; }
  .applet-btns { display: flex; gap: 6px; flex: none; margin-left: auto; }
  .icon-btn { padding: 4px 10px; font-size: 12px; font-weight: 600; width: auto; margin-top: 0; border: 1px solid var(--line); background: var(--card); border-radius: 8px; cursor: pointer; color: var(--ink); }
  .icon-btn:hover { background: var(--paper); }
  .icon-btn:disabled { opacity: .45; cursor: default; }
  .applet-body { color: var(--ink-soft); font-size: 14px; }
  .applet-lines { list-style: none; margin: 0; padding: 0; display: grid; gap: 7px; }
  .applet-lines li { display: flex; justify-content: space-between; gap: 12px; }
  .applet-empty { color: var(--muted); }
  .bar-row { display: grid; grid-template-columns: 110px 1fr auto; align-items: center; gap: 12px; padding: 5px 0; font-size: 14px; }
  .bar-label { color: var(--ink-soft); text-transform: capitalize; overflow-wrap: anywhere; }
  .bar-track { height: 10px; background: var(--line); border-radius: 999px; overflow: hidden; }
  .bar-fill { height: 100%; background: var(--primary); border-radius: 999px; }
  .bar-fill.amber { background: var(--accent); }
  .bar-fill.ok { background: var(--ok); }
  .bar-fill.bad { background: var(--error); }
  .bar-fill.muted { background: #9aa5b5; }
  .bar-value { color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .top-search {
    flex: 1; max-width: 340px; padding: 8px 12px; font-size: 14px; font-family: inherit;
    border: 1px solid var(--line); border-radius: 8px; background: var(--paper); color: var(--ink);
  }
  .banner {
    background: #e2f2e9; border: 1px solid #a8d5bc; color: #0d5330; border-radius: 8px;
    padding: 12px 16px; margin: 0 0 18px; font-size: 14px;
  }
  .banner[hidden] { display: none; }
  .pager { display: flex; gap: 12px; align-items: center; margin-top: 14px; }
  .pager .status { margin: 0; }
  .card.highlight { outline: 3px solid var(--accent); outline-offset: 2px; }
  .composer-context { color: var(--muted); margin: 0 0 6px; font-size: 14px; }
  .review-panel { border-top: 1px solid var(--line); margin-top: 18px; padding-top: 16px; }
  .review-panel[hidden] { display: none; }
  .review-panel h3 { margin: 0 0 8px; font-size: 16px; }
  .review-panel p { margin: 0 0 10px; white-space: pre-wrap; }
  .review-note { color: var(--error); font-weight: 600; font-size: 14px; }
  .review-panel .actions { margin-top: 12px; }
  table.fields caption { text-align: left; padding: 0 0 8px; font-size: 13px; color: var(--muted); }
  .call-pop {
    position: fixed; right: 20px; bottom: 20px; z-index: 40; width: 330px; max-width: calc(100vw - 40px);
    background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px;
    box-shadow: 0 12px 32px rgba(15,27,45,.22);
  }
  .call-pop[hidden] { display: none; }
  .call-pop-title { font-weight: 700; margin: 0 0 4px; }
  .call-pop-sub { color: var(--muted); margin: 0 0 12px; font-size: 14px; }
  .ship-box { flex-basis: 100%; border-top: 1px solid var(--line); padding-top: 12px; margin-top: 4px; }
  .ship-line { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 6px 0; }
  .ship-form { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  .ship-form input { flex: 1; min-width: 140px; padding: 9px 10px; border: 1px solid var(--line); border-radius: 8px; font: inherit; min-height: 44px; }
  .bell-btn { position: relative; }
  .notif-panel {
    position: absolute; top: calc(100% + 8px); right: 24px; width: 350px; max-width: calc(100vw - 48px);
    background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 12px; z-index: 30;
    box-shadow: 0 12px 32px rgba(15,27,45,.22);
  }
  .notif-panel[hidden] { display: none; }
  .notif-item {
    display: block; width: 100%; text-align: left; padding: 10px 12px; margin-bottom: 8px;
    border: 1px solid var(--line); border-radius: 8px; background: var(--card);
    font: inherit; color: inherit; cursor: pointer;
  }
  .notif-item:hover { border-color: var(--primary); }
  .notif-kind { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--primary-dark); }
  .cmdk {
    position: fixed; inset: 0; z-index: 60;
    background: rgba(15, 27, 45, .45);
    display: flex; align-items: flex-start; justify-content: center;
    padding: 10vh 16px 16px;
  }
  .cmdk[hidden] { display: none; }
  .cmdk-box {
    width: 100%; max-width: 620px;
    background: var(--card); border: 1px solid var(--line); border-radius: 12px;
    box-shadow: 0 24px 60px rgba(15,27,45,.3);
    overflow: hidden;
  }
  .cmdk-input {
    width: 100%; border: 0; border-bottom: 1px solid var(--line);
    padding: 16px 18px; font: inherit; font-size: 17px;
    background: var(--card); color: var(--ink);
  }
  .cmdk-input:focus, .cmdk-input:focus-visible { outline: none; }
  .cmdk-results { list-style: none; margin: 0; padding: 6px; max-height: 46vh; overflow-y: auto; }
  .cmdk-group {
    padding: 10px 12px 4px; font-size: 11px; font-weight: 700;
    text-transform: uppercase; letter-spacing: .05em; color: var(--muted);
  }
  .cmdk-item {
    display: flex; align-items: baseline; justify-content: space-between; gap: 12px;
    padding: 10px 12px; border-radius: 8px; cursor: pointer; font-size: 14px;
  }
  .cmdk-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .cmdk-meta { color: var(--muted); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 45%; }
  .cmdk-item[aria-selected="true"] { background: var(--paper); outline: 2px solid var(--primary); outline-offset: -2px; }
  .cmdk-status {
    margin: 0; padding: 8px 18px; min-height: 1.4em;
    color: var(--muted); font-size: 13px; border-top: 1px solid var(--line);
  }
  .cmdk-status.error { color: var(--error); }
  .cmdk-foot {
    display: flex; gap: 16px; padding: 8px 18px; border-top: 1px solid var(--line);
    color: var(--muted); font-size: 12px;
  }
  /* ui-ux-pro-max audit fixes */
  .btn, .icon-btn, .nav-btn, .signout, .back-btn, .menu-toggle { min-height: 44px; }
  #main-nav { gap: 8px; }
  @media (max-height: 780px) {
    .sidebar { padding: 12px 10px; }
    .side-brand { padding: 2px 10px 10px; font-size: 15px; }
    #main-nav { gap: 2px; }
    .nav-btn { padding: 5px 10px; font-size: 13px; min-height: 34px; }
  }
  body { touch-action: manipulation; }
  h1, h2, h3 { scroll-margin-top: 84px; }
  .composer input, .composer textarea { font-size: 16px; }
  .accounts, #inbox-list, #approvals-list, #pipeline-board, #people-list, #activity-list { min-height: 180px; }
  .stat-num, table.fields td, .card .meta { font-variant-numeric: tabular-nums; }
  .applet-title { margin: 0; font-size: 15px; }
  .skip-link {
    position: absolute; left: -9999px; top: 0; z-index: 50;
    background: var(--ink); color: #fff; padding: 10px 16px; border-radius: 0 0 8px 0;
    font-size: 14px; font-weight: 600; text-decoration: none;
  }
  .skip-link:focus { left: 0; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition: none !important; animation: none !important; }
  }
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to content</a>
<div class="cmdk" id="cmdk" hidden role="dialog" aria-modal="true" aria-label="Search and jump">
  <div class="cmdk-box">
    <input id="cmdk-input" class="cmdk-input" type="text" placeholder="Search accounts, people, deals, or jump to a page…" aria-label="Search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmdk-results" aria-autocomplete="list" />
    <ul class="cmdk-results" id="cmdk-results" role="listbox" aria-label="Results"></ul>
    <p class="cmdk-status" id="cmdk-status" role="status"></p>
    <div class="cmdk-foot"><span>Up/Down navigate</span><span>Enter open</span><span>Esc close</span></div>
  </div>
</div>
<div class="layout">
  <aside class="sidebar" id="sidebar">
    <div class="side-brand">Action CRM</div>
    <nav id="main-nav" aria-label="Primary">
      <button type="button" class="nav-btn" data-view="home">Home</button>
      <button type="button" class="nav-btn" data-view="dashboard">Dashboard</button>
      <button type="button" class="nav-btn" data-view="accounts">Accounts</button>
      <button type="button" class="nav-btn" data-view="leads">Leads</button>
      <button type="button" class="nav-btn" data-view="inbox">Action inbox <span class="nav-badge" id="badge-inbox" hidden>0</span></button>
      <button type="button" class="nav-btn" data-view="approvals">Approvals <span class="nav-badge" id="badge-approvals" hidden>0</span></button>
      <button type="button" class="nav-btn" data-view="pipeline">Pipeline</button>
      <button type="button" class="nav-btn" data-view="orders">Orders</button>
      <button type="button" class="nav-btn" data-view="quotes">Quotes</button>
<button type="button" class="nav-btn" data-view="quote-builder">Quote builder</button>
      <button type="button" class="nav-btn" data-view="calls">Calls</button>
      <button type="button" class="nav-btn" data-view="cases">Cases</button>
      <button type="button" class="nav-btn" data-view="contracts">Contracts</button>
      <button type="button" class="nav-btn" data-view="documents">Documents</button>
      <button type="button" class="nav-btn" data-view="targets">Targets</button>
      <button type="button" class="nav-btn" data-view="campaigns">Campaigns</button>
      <button type="button" class="nav-btn" data-view="people">People</button>
      <button type="button" class="nav-btn" data-view="activity">Activity</button>
      <button type="button" class="nav-btn" data-view="audit">Audit log</button>
<button type="button" class="nav-btn" data-view="reports">Reports</button>
<button type="button" class="nav-btn" data-view="capture">Capture review <span class="nav-badge" id="badge-capture" hidden>0</span></button>
<button type="button" class="nav-btn" data-view="forecast">Forecast &amp; risk</button>
<button type="button" class="nav-btn" data-view="gamification" id="nav-gamification" hidden>Gamification</button>
<button type="button" class="nav-btn" data-view="subscriptions">Subscriptions</button>
<button type="button" class="nav-btn" data-view="knowledge">Knowledge</button>
<button type="button" class="nav-btn" data-view="chatter">Chatter</button>
<button type="button" class="nav-btn" data-view="projects">Projects</button>
<button type="button" class="nav-btn" data-view="workorders">Work orders</button>
<button type="button" class="nav-btn" data-view="calendar">Calendar</button>
<button type="button" class="nav-btn" data-view="help">Help</button>
      <button type="button" class="nav-btn" data-view="settings" id="nav-settings" hidden>Settings</button>
    </nav>
    <div class="side-foot"></div>
  </aside>
  <div class="content">
    <header class="topbar">
      <span class="topbar-left">
        <button type="button" class="menu-toggle" id="menu-toggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="sidebar">Menu</button>
        <span class="topbar-title" id="topbar-title">Home</span>
      </span>
      <input id="top-search" class="top-search" type="search" placeholder="Search accounts…  ( / )" aria-label="Search accounts" />
      <span class="who">
        <button type="button" class="icon-btn bell-btn" id="bell-btn" aria-label="Notifications" aria-expanded="false">Alerts <span class="nav-badge" id="bell-badge" hidden>0</span></button>
        <span id="who"></span><button class="signout" id="signout" type="button">Sign out</button>
      </span>
      <div class="notif-panel" id="notif-panel" hidden></div>
    </header>
    <main id="main-content" tabindex="-1">
  <section class="view" id="view-home">
    <header class="page-head">
      <h1 id="home-greeting" tabindex="-1">Welcome</h1>
      <p class="page-sub" id="home-date"></p>
    </header>
    <div class="home-grid">
      <div class="home-main">
        <div class="home-section-head">
          <div class="home-title-wrap"><span class="tick" aria-hidden="true"></span><h2>Focus now</h2></div>
          <span class="home-caption">Ranked by urgency &amp; deal value</span>
        </div>
        <p class="status" id="home-status" role="status">Loading your day…</p>
        <div class="cards" id="home-focus"></div>
      </div>
      <aside class="home-rail" aria-label="At a glance">
        <section class="rail-card" aria-labelledby="rail-glance-title">
          <div class="rail-head"><h2 id="rail-glance-title">At a glance</h2></div>
          <ul class="glance">
            <li class="glance-row"><span class="glance-label">Suggested actions</span><span class="glance-num" id="home-stat-inbox">–</span></li>
            <li class="glance-row"><span class="glance-label">Pending approvals</span><span class="glance-num" id="home-stat-approvals">–</span></li>
            <li class="glance-row"><span class="glance-label">Open pipeline</span><span class="glance-num" id="home-stat-pipeline">–</span></li>
          </ul>
        </section>
        <section class="rail-card" aria-labelledby="rail-pipeline-title">
          <div class="rail-head"><h2 id="rail-pipeline-title">Pipeline by stage</h2></div>
          <div id="home-chart"></div>
        </section>
        <section class="rail-card" aria-labelledby="rail-quick-title">
          <div class="rail-head"><h2 id="rail-quick-title">Quick actions</h2></div>
          <div class="quick-actions">
            <button type="button" class="btn" data-goto="calls">Log a call</button>
            <button type="button" class="btn" data-goto="accounts">New account</button>
            <button type="button" class="btn" data-goto="simulator">Generate quote</button>
          </div>
        </section>
      </aside>
    </div>
  </section>

  <section class="view" id="view-dashboard" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Dashboard</h1>
          <p class="page-sub">Revenue health, approval queue, and pipeline at a glance.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="dash-warroom-btn" data-goto="warroom">Renewal war room</button>
          <button type="button" class="btn" id="dash-refresh-btn">Refresh data</button>
          <button type="button" class="btn primary" id="dash-add-btn">Add applet</button>
        </div>
      </div>
    </header>
    <p class="status" id="dash-status" role="status"></p>
    <div class="catalog-menu" id="applet-menu" hidden></div>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Pipeline Value</span></div>
        <p class="stat-num" id="kpi-open">–</p>
        <div class="kpi-foot"><span>Source: Deal pipeline</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Approval Velocity</span></div>
        <p class="stat-num" id="kpi-approval">–</p>
        <div class="kpi-foot"><span>Source: Deal Desk ledger</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Awaiting Sign-off</span></div>
        <p class="stat-num" id="kpi-pending">–</p>
        <div class="kpi-foot"><span id="kpi-pending-sub">Source: Approvals</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Weighted Forecast</span></div>
        <p class="stat-num" id="kpi-weighted">–</p>
        <div class="kpi-foot"><span>Source: Stage weights</span></div>
      </div>
    </div>
    <div class="rep-charts">
      <section class="record-card" aria-labelledby="dash-trend-title">
        <div class="record-head"><h2 id="dash-trend-title">Pipeline &amp; Forecast Trend</h2><span class="chart-legend"><span><i></i>Closed-Won</span><span><i class="forecast"></i>Weighted forecast</span></span></div>
        <div class="month-bars" id="dash-trend"></div>
      </section>
      <section class="record-card" aria-labelledby="dash-sla-title">
        <div class="record-head"><h2 id="dash-sla-title">Approval SLA &amp; Bottlenecks</h2></div>
        <dl class="signal-list" id="dash-sla"></dl>
      </section>
    </div>
    <section class="record-card" aria-labelledby="dash-stage-title">
      <div class="record-head"><h2 id="dash-stage-title">Stage Conversion &amp; Provenance</h2><span class="home-caption">Source: deal pipeline</span></div>
      <table class="fields accounts-table">
        <caption>Stage metrics</caption>
        <thead><tr><th scope="col">Stage</th><th scope="col" class="num">Deals</th><th scope="col" class="num">Value</th><th scope="col">Conversion</th></tr></thead>
        <tbody id="dash-stage-rows"></tbody>
      </table>
    </section>
    <section class="record-card" aria-labelledby="dash-top-accounts-title">
      <div class="record-head"><h2 id="dash-top-accounts-title">Top Active Accounts</h2><button type="button" class="crumb-link" id="dash-all-accounts">View all accounts</button></div>
      <ul class="record-approvals" id="dash-top-accounts"></ul>
    </section>
    <h2>Your applets</h2>
    <div class="applet-grid" id="applet-grid"></div>
  </section>

  <section class="view" id="view-people" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">People</h1>
          <p class="page-sub">Contacts, buying committee roles, and engagement history across your active accounts.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="people-import-btn">Import CSV</button>
          <button type="button" class="btn primary" id="person-new-btn">Add contact</button>
        </div>
      </div>
    </header>
    <section class="composer" id="person-create-form" hidden aria-label="Create person">
      <h2 style="margin-top:0">New person</h2>
      <label for="new-person-name">Full name</label>
      <input id="new-person-name" type="text" />
      <label for="new-person-email">Email</label>
      <input id="new-person-email" type="email" />
      <label for="new-person-account">Account (optional)</label>
      <select id="new-person-account" class="stage-move"></select>
      <div class="actions">
        <button type="button" class="btn primary" id="person-create-btn">Create person</button>
        <button type="button" class="btn" id="person-create-cancel">Cancel</button>
      </div>
      <p class="status" id="person-create-status" role="status"></p>
    </section>
    <section class="composer" id="people-import-form" hidden aria-label="Import contacts from CSV">
      <h2 style="margin-top:0">Import contacts</h2>
      <p class="hint" style="margin-bottom:8px">CSV columns: name, email, title, account - with or without a header row. Contacts whose account is not found still import, unlinked.</p>
      <label for="people-import-file">CSV file</label>
      <input id="people-import-file" type="file" accept=".csv,text/csv" />
      <label for="people-import-csv">Or paste CSV</label>
      <textarea id="people-import-csv" placeholder="name,email,title,account"></textarea>
      <div class="actions">
        <button type="button" class="btn primary" id="people-import-run">Import</button>
        <button type="button" class="btn" id="people-import-cancel">Cancel</button>
      </div>
      <p class="status" id="people-import-status" role="status"></p>
    </section>
    <div class="filter-row">
      <div class="filter-left">
        <div class="tabs" role="tablist" aria-label="Buying role filter" id="people-tabs">
          <button type="button" role="tab" class="tab" data-people-role="" aria-selected="true">All <span id="people-tab-all"></span></button>
          <button type="button" role="tab" class="tab" data-people-role="buyer" aria-selected="false">Buyers <span id="people-tab-buyer"></span></button>
          <button type="button" role="tab" class="tab" data-people-role="champion" aria-selected="false">Champions <span id="people-tab-champion"></span></button>
          <button type="button" role="tab" class="tab" data-people-role="legal" aria-selected="false">Legal &amp; Sec <span id="people-tab-legal"></span></button>
        </div>
        <input id="people-search" class="toolbar-search" type="search" placeholder="Search name, role, or account…" aria-label="Search name, role, or account" />
      </div>
    </div>
    <div class="summary-strip" aria-label="Contacts summary">
      <span class="summary-item"><span class="summary-num" id="people-sum-total">–</span><span id="people-sum-total-label">Total contacts</span></span>
      <span class="summary-item"><span class="summary-num" id="people-sum-buyers">–</span>Decision makers</span>
      <span class="summary-item"><span class="summary-num" id="people-sum-engaged">–</span>Engaged this week</span>
      <span class="summary-item"><span class="summary-num" id="people-sum-stale">–</span>Stale threads</span>
    </div>
    <p class="status" id="people-status" role="status">Loading people…</p>
    <table class="fields accounts-table">
      <caption>People directory</caption>
      <thead><tr><th scope="col">Contact</th><th scope="col">Role &amp; buying group</th><th scope="col">Account</th><th scope="col">Active deal</th><th scope="col">Last touch</th><th scope="col">Status</th></tr></thead>
      <tbody id="people-list"></tbody>
    </table>
    <div class="pager">
      <button type="button" class="btn" id="people-prev">Previous</button>
      <span class="status" id="people-count" role="status"></span>
      <button type="button" class="btn" id="people-next">Next</button>
    </div>
  </section>

  <section class="view" id="view-activity" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Activity</h1>
          <p class="page-sub">Live chronological stream of customer touchpoints, deal stage moves, approvals, and order events.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="activity-export-btn">Export feed</button>
          <button type="button" class="btn primary" id="activity-note-btn">Log note</button>
        </div>
      </div>
    </header>
    <section class="composer" id="activity-note-form" hidden aria-label="Log a note">
      <h2 style="margin-top:0">Log a note</h2>
      <label for="activity-note-account">Account (optional)</label>
      <select id="activity-note-account" class="stage-move"></select>
      <label for="activity-note-text">Note</label>
      <textarea id="activity-note-text"></textarea>
      <div class="actions">
        <button type="button" class="btn primary" id="activity-note-save">Save note</button>
        <button type="button" class="btn" id="activity-note-cancel">Cancel</button>
      </div>
      <p class="status" id="activity-note-status" role="status"></p>
    </section>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Events Today</span></div>
        <p class="stat-num" id="activity-kpi-today">–</p>
        <div class="kpi-foot"><span>Stream entries since midnight</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Customer Touchpoints</span></div>
        <p class="stat-num" id="activity-kpi-touch">–</p>
        <div class="kpi-foot"><span>Captured emails &amp; meetings</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Stage &amp; Deal Updates</span></div>
        <p class="stat-num" id="activity-kpi-pipeline">–</p>
        <div class="kpi-foot"><span>Recorded stage moves</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Approvals &amp; Orders</span></div>
        <p class="stat-num" id="activity-kpi-approvals">–</p>
        <div class="kpi-foot"><span>Ledger action events</span></div>
      </div>
    </div>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Activity category filter" id="activity-tabs">
        <button type="button" role="tab" class="tab" data-activity-cat="" aria-selected="true">All <span id="activity-tab-all"></span></button>
        <button type="button" role="tab" class="tab" data-activity-cat="Touchpoints" aria-selected="false">Touchpoints <span id="activity-tab-touch"></span></button>
        <button type="button" role="tab" class="tab" data-activity-cat="Pipeline" aria-selected="false">Pipeline <span id="activity-tab-pipeline"></span></button>
        <button type="button" role="tab" class="tab" data-activity-cat="Approvals" aria-selected="false">Approvals <span id="activity-tab-approvals"></span></button>
      </div>
      <input id="activity-search" class="toolbar-search" type="search" placeholder="Search activity, accounts, or reps…" aria-label="Search activity, accounts, or reps" />
      <label class="home-caption" for="activity-rep">Rep:
        <select id="activity-rep" class="sort-select" aria-label="Filter by rep"><option value="">All reps</option></select>
      </label>
    </div>
    <div class="record-grid">
      <section class="record-card" aria-labelledby="activity-stream-title">
        <div class="record-head"><h2 id="activity-stream-title">Chronological stream</h2><span class="home-caption">Live</span></div>
        <p class="status" id="activity-status" role="status">Loading activity…</p>
        <ul class="rows" id="activity-list"></ul>
        <button type="button" class="btn" id="activity-more" hidden>Show more</button>
      </section>
      <aside class="record-side">
        <section class="record-card" aria-labelledby="activity-reps-title">
          <div class="record-head"><h2 id="activity-reps-title">Active reps today</h2><span class="home-caption" id="activity-reps-total"></span></div>
          <dl class="signal-list" id="activity-reps"></dl>
        </section>
        <section class="record-card" aria-labelledby="activity-signals-title">
          <div class="record-head"><h2 id="activity-signals-title">Priority signals</h2></div>
          <ul class="record-approvals" id="activity-signals"></ul>
        </section>
      </aside>
    </div>
  </section>

  <section class="view" id="view-help" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Help &amp; Documentation</h1>
          <p class="page-sub">Guides for the action inbox, approvals, pipeline, orders, campaigns, security compliance, and workspace shortcuts.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="help-status-btn">System status</button>
          <button type="button" class="btn primary" id="help-support-btn">Contact support</button>
        </div>
      </div>
    </header>
    <p class="status" id="help-status" role="status" hidden></p>
    <section aria-label="Knowledge base topics">
      <div class="toolbar-card">
        <input id="help-search" class="toolbar-search" type="search" placeholder="Search guides, shortcuts, or policies…" aria-label="Search guides, shortcuts, or policies" />
      </div>
      <div class="help-topics" id="help-topics">
        <button type="button" class="topic-card" data-topic="Pipeline &amp; Deal Desk">
          <span class="topic-title">Pipeline &amp; Deal Desk</span>
          <span class="acct-meta">Stages, forecast, deal records, sign-off routing</span>
          <span class="topic-count" id="help-topic-pipeline"></span>
        </button>
        <button type="button" class="topic-card" data-topic="Orders &amp; Billing">
          <span class="topic-title">Orders &amp; Billing</span>
          <span class="acct-meta">Provisioning, invoices, payments, collections</span>
          <span class="topic-count" id="help-topic-orders"></span>
        </button>
        <button type="button" class="topic-card" data-topic="Campaigns &amp; Calls">
          <span class="topic-title">Campaigns &amp; Calls</span>
          <span class="acct-meta">Sequences, approval, call logging, inbox drafts</span>
          <span class="topic-count" id="help-topic-comms"></span>
        </button>
        <button type="button" class="topic-card" data-topic="Security &amp; Audit">
          <span class="topic-title">Security &amp; Audit</span>
          <span class="acct-meta">Roles, quotas, audit ledger, data provenance</span>
          <span class="topic-count" id="help-topic-security"></span>
        </button>
      </div>
    </section>
    <div class="record-grid">
      <section class="record-card" aria-labelledby="guides-title">
        <div class="record-head"><h2 id="guides-title">Popular guides &amp; playbooks</h2><button type="button" class="crumb-link" id="help-reset-topic" hidden>Show all topics</button></div>
        <div id="guides-list"></div>
        <p class="empty" id="help-empty" hidden>No guides match your search.</p>
      </section>
      <aside class="record-side">
        <section class="record-card" aria-labelledby="shortcuts-title">
          <div class="record-head"><h2 id="shortcuts-title">Keyboard shortcuts</h2></div>
          <dl class="signal-list">
            <div><dt>Global search palette</dt><dd><kbd>Ctrl/Cmd+K</kbd></dd></div>
            <div><dt>Search accounts</dt><dd><kbd>/</kbd></dd></div>
            <div><dt>Go to Pipeline</dt><dd><kbd>G</kbd> then <kbd>P</kbd></dd></div>
            <div><dt>Go to Action inbox</dt><dd><kbd>G</kbd> then <kbd>I</kbd></dd></div>
            <div><dt>Log a call</dt><dd><kbd>C</kbd></dd></div>
            <div><dt>Close composer, palette, or modal</dt><dd><kbd>Esc</kbd></dd></div>
          </dl>
        </section>
        <section class="record-card" aria-labelledby="workspace-title">
          <div class="record-head"><h2 id="workspace-title">Workspace &amp; support</h2></div>
          <dl class="signal-list" id="help-workspace"></dl>
        </section>
      </aside>
    </div>
  </section>

  <section class="view" id="view-notfound" hidden>
    <h1 tabindex="-1">Not found</h1>
    <p class="hint">That page or record does not exist (or belongs to another workspace).</p>
    <button type="button" class="btn primary" id="notfound-home">Go to Home</button>
    <button type="button" class="btn" id="notfound-accounts">View accounts</button>
  </section>

  <section class="view" id="view-audit" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Audit Log</h1>
          <p class="page-sub">Immutable compliance record of permissions, pricing overrides, exports, and system configuration changes.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="audit-verify-btn">Verify integrity</button>
          <button type="button" class="btn primary" id="audit-export-btn">Export CSV</button>
        </div>
      </div>
    </header>
    <p class="status" id="audit-status" role="status">Loading audit log…</p>
    <p class="status ok" id="audit-verify-status" role="status" hidden></p>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Recorded Events (30d)</span></div>
        <p class="stat-num" id="audit-kpi-events">–</p>
        <div class="kpi-foot"><span>Append-only ledger</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Pricing &amp; Deal Events</span></div>
        <p class="stat-num" id="audit-kpi-pricing">–</p>
        <div class="kpi-foot"><span>Actions and approvals</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Security &amp; Access</span></div>
        <p class="stat-num" id="audit-kpi-security">–</p>
        <div class="kpi-foot"><span>Auth, users, admin policy</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Retention</span></div>
        <p class="stat-num">Append-only</p>
        <div class="kpi-foot"><span>Entries cannot be edited or deleted</span></div>
      </div>
    </div>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Audit category filter" id="audit-tabs">
        <button type="button" role="tab" class="tab" data-audit-cat="" aria-selected="true">All</button>
        <button type="button" role="tab" class="tab" data-audit-cat="Security &amp; Access" aria-selected="false">Security &amp; Access</button>
        <button type="button" role="tab" class="tab" data-audit-cat="Pricing &amp; Deals" aria-selected="false">Pricing &amp; Deals</button>
        <button type="button" role="tab" class="tab" data-audit-cat="Data &amp; Exports" aria-selected="false">Data &amp; Exports</button>
        <button type="button" role="tab" class="tab" data-audit-cat="System" aria-selected="false">System</button>
      </div>
      <input id="audit-search" class="toolbar-search" type="search" placeholder="Search actor, event, or resource…" aria-label="Search actor, event, or resource" />
      <label class="home-caption" for="audit-severity">Severity:
        <select id="audit-severity" class="sort-select" aria-label="Filter by severity">
          <option value="">All</option>
          <option value="Info">Info</option>
          <option value="Elevated">Elevated</option>
          <option value="Critical">Critical</option>
        </select>
      </label>
    </div>
    <table class="fields accounts-table">
      <caption>Audit ledger</caption>
      <thead><tr><th scope="col">Timestamp (UTC)</th><th scope="col">Actor</th><th scope="col">Event &amp; resource</th><th scope="col">Category</th><th scope="col" class="num">Seq</th><th scope="col">Severity</th></tr></thead>
      <tbody id="audit-tbody"></tbody>
    </table>
    <div class="pager">
      <button type="button" class="btn" id="audit-prev">Previous</button>
      <span class="status" id="audit-count" role="status"></span>
      <button type="button" class="btn" id="audit-next">Next</button>
    </div>
    <div class="rep-charts">
      <section class="record-card" aria-labelledby="audit-inspector-title">
        <div class="record-head"><h2 id="audit-inspector-title">Event inspector</h2><span class="home-caption">Immutable ledger</span></div>
        <div class="brief-body" id="audit-inspector">
          <p class="empty">Select an event to inspect its payload.</p>
        </div>
      </section>
      <section class="record-card" aria-labelledby="audit-retention-title">
        <div class="record-head"><h2 id="audit-retention-title">Retention &amp; integrity</h2></div>
        <dl class="signal-list">
          <div><dt>Storage</dt><dd>Append-only ledger</dd></div>
          <div><dt>Editing</dt><dd>Not permitted</dd></div>
          <div><dt>Entries</dt><dd id="audit-retention-entries">–</dd></div>
          <div><dt>Last verified</dt><dd id="audit-retention-verified">Not yet</dd></div>
        </dl>
      </section>
    </div>
  </section>

  <section class="view" id="view-reports" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Reports</h1>
          <p class="page-sub">Revenue attribution, quota attainment, and stage conversion across your sales team.</p>
        </div>
        <div class="dash-toolbar">
          <div class="seg-toggle" role="group" aria-label="Reports view mode">
            <button type="button" class="seg-btn" id="rep-detail-btn" aria-pressed="true">Detail</button>
            <button type="button" class="seg-btn" id="rep-exec-btn" aria-pressed="false">Executive brief</button>
            <button type="button" class="seg-btn" id="rep-dealdesk-btn" aria-pressed="false">Deal desk</button>
          </div>
          <button type="button" class="btn" id="rep-digest-btn">Schedule digest</button>
          <button type="button" class="btn" id="rep-export-btn">Export CSV</button>
        </div>
      </div>
      <div class="filter-row">
        <div class="filter-left">
          <div class="tabs" role="tablist" aria-label="Report period" id="report-period-tabs">
            <button type="button" role="tab" class="tab" data-period="quarter" aria-selected="true">This quarter</button>
            <button type="button" role="tab" class="tab" data-period="last_quarter" aria-selected="false">Last quarter</button>
            <button type="button" role="tab" class="tab" data-period="ytd" aria-selected="false">YTD</button>
          </div>
          <label class="home-caption" for="rep-owner">Team:
            <select id="rep-owner" class="sort-select" aria-label="Filter by team owner">
              <option value="">All reps</option>
            </select>
          </label>
        </div>
      </div>
    </header>
    <section class="composer" id="digest-form" hidden aria-label="Schedule digest">
      <h2 style="margin-top:0">Schedule digest</h2>
      <p class="hint" style="margin-bottom:8px">A summary of bookings, pipeline, and approvals is delivered to your notifications on your chosen cadence.</p>
      <label for="digest-frequency">Frequency</label>
      <select id="digest-frequency" class="stage-move">
        <option value="daily">Daily</option>
        <option value="weekly">Weekly</option>
      </select>
      <div class="actions">
        <button type="button" class="btn primary" id="digest-save">Schedule</button>
        <button type="button" class="btn" id="digest-cancel">Cancel</button>
      </div>
      <p class="status" id="digest-status" role="status"></p>
      <div id="digest-current"></div>
    </section>
    <div id="reports-detail">
    <p class="status" id="reports-status" role="status">Loading reports…</p>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Closed-Won Revenue</span></div>
        <p class="stat-num" id="rep-kpi-won">–</p>
        <div class="kpi-foot"><span id="rep-kpi-won-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Win Rate</span></div>
        <p class="stat-num" id="rep-kpi-winrate">–</p>
        <div class="kpi-foot"><span>From outcome attribution</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Avg. Approval Time</span></div>
        <p class="stat-num" id="rep-kpi-approval">–</p>
        <div class="kpi-foot"><span>Proposed → executed</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Open Pipeline</span></div>
        <p class="stat-num" id="rep-kpi-open">–</p>
        <div class="kpi-foot"><span id="rep-kpi-open-sub">–</span></div>
      </div>
    </div>
    <div class="rep-charts">
      <section class="record-card" aria-labelledby="rep-bookings-title">
        <div class="record-head"><h2 id="rep-bookings-title">Closed-Won Bookings</h2><span class="chart-legend"><span><i></i>Closed-Won</span><span><i class="forecast"></i>Weighted forecast</span></span></div>
        <div class="month-bars" id="rep-bookings"></div>
      </section>
      <section class="record-card" aria-labelledby="rep-funnel-title">
        <div class="record-head"><h2 id="rep-funnel-title">Stage Conversion Funnel</h2><span class="home-caption">Current progression</span></div>
        <div class="funnel" id="rep-funnel"></div>
      </section>
    </div>
    <section class="record-card" aria-labelledby="rep-reps-title">
      <div class="record-head"><h2 id="rep-reps-title">Rep attainment &amp; velocity</h2><span class="home-caption" id="rep-count"></span></div>
      <table class="fields accounts-table">
        <caption>Rep performance</caption>
        <thead><tr><th scope="col">Account Executive</th><th scope="col" class="num">Closed-Won</th><th scope="col" class="num">Active Pipeline</th><th scope="col" class="num">Deals</th><th scope="col">Attainment</th><th scope="col">Close Rate</th><th scope="col" class="num">Avg. Cycle</th></tr></thead>
        <tbody id="rep-rows"></tbody>
      </table>
    </section>
    </div>
    <div id="reports-exec" hidden>
      <div class="dash-toolbar" style="justify-content:flex-end; margin-bottom:12px;">
        <button type="button" class="btn" id="exec-share-btn">Share brief</button>
        <button type="button" class="btn primary" id="exec-print-btn">Export PDF</button>
      </div>
      <section class="record-card exec-hero" aria-label="Executive forecast summary">
        <div class="exec-hero-left">
          <span class="chip" id="exec-period-chip">–</span>
          <div class="exec-big" id="exec-won">–</div>
          <p class="acct-meta" id="exec-won-sub">–</p>
          <div class="funnel-track exec-progress"><div class="funnel-fill" id="exec-progress-fill"></div></div>
        </div>
        <div class="exec-hero-right">
          <div class="why-title">Executive takeaways</div>
          <ul class="exec-takeaways" id="exec-takeaways"></ul>
        </div>
      </section>
      <div class="rep-charts">
        <section class="record-card" aria-labelledby="exec-seg-title">
          <div class="record-head"><h2 id="exec-seg-title">Revenue by Segment</h2><span class="home-caption">Closed-won attribution</span></div>
          <div class="funnel" id="exec-segments"></div>
        </section>
        <section class="record-card" aria-labelledby="exec-watch-title">
          <div class="record-head"><h2 id="exec-watch-title">Closing Watchlist</h2><span class="home-caption" id="exec-watchlist-total"></span></div>
          <ul class="record-approvals" id="exec-watchlist"></ul>
        </section>
      </div>
    </div>
    <div id="reports-dealdesk" hidden>
      <div class="stats-row kpi-row">
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Avg. Approved Discount</span></div>
          <p class="stat-num" id="dd-kpi-discount">–</p>
          <div class="kpi-foot"><span id="dd-kpi-discount-sub">–</span></div>
        </div>
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Approval Turnaround SLA</span></div>
          <p class="stat-num" id="dd-kpi-sla">–</p>
          <div class="kpi-foot"><span id="dd-kpi-sla-sub">–</span></div>
        </div>
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Stalled Deals</span></div>
          <p class="stat-num" id="dd-kpi-stalled">–</p>
          <div class="kpi-foot"><span id="dd-kpi-stalled-sub">–</span></div>
        </div>
      </div>
      <section class="record-card">
        <div class="record-head"><h2>Discount band vs win rate</h2><span class="home-caption" id="dd-bands-caption"></span></div>
        <div class="band-grid" id="dd-bands"></div>
      </section>
      <section class="record-card">
        <div class="record-head"><h2>Stage bottlenecks &amp; active exceptions</h2><span class="home-caption">Sorted by average age</span></div>
        <table class="fields accounts-table">
          <caption>Stage metrics</caption>
          <thead><tr><th scope="col">Stage</th><th scope="col" class="num">Avg. age (days)</th><th scope="col" class="num">Active deals</th><th scope="col" class="num">Exception rate</th></tr></thead>
          <tbody id="dd-stage-rows"></tbody>
        </table>
      </section>
    </div>
    <h2>Forecast</h2>
    <div id="forecast-chart" aria-label="Weighted forecast by expected close month"></div>
    <p id="forecast-line" class="muted" role="status"></p>
    <h2>Report builder</h2>
    <div class="composer">
      <div class="field"><label for="rpt-entity">Entities</label>
        <select id="rpt-entity"><option value="deal">Deals</option><option value="account">Accounts</option><option value="person">People</option><option value="activity">Activities</option></select></div>
      <div class="field"><label for="rpt-group">Group by</label><select id="rpt-group"></select></div>
      <div class="field"><label for="rpt-group2">Then group by (optional)</label><select id="rpt-group2"><option value="">None</option></select></div>
      <div class="field"><label for="rpt-filter-field">Filter field (optional)</label><select id="rpt-filter-field"><option value="">None</option></select></div>
      <div class="field"><label for="rpt-filter-op">Operator</label>
        <select id="rpt-filter-op"><option value="eq">Equals</option><option value="gte">At least</option><option value="lte">At most</option><option value="contains">Contains</option></select></div>
      <div class="field"><label for="rpt-filter-value">Filter value</label><input id="rpt-filter-value" type="text" placeholder="e.g. discovery"></div>
      <button type="button" id="rpt-build-btn" class="btn-primary">Build report</button>
      <div class="field"><label for="rpt-save-name">Save as</label><input id="rpt-save-name" type="text" placeholder="Report name"></div>
      <button type="button" id="rpt-save-btn" class="btn-secondary">Save report</button>
      <button type="button" id="rpt-export-btn" class="btn-secondary">Export CSV</button>
      <p class="status" id="rpt-status" role="status"></p>
    </div>
    <table class="fields">
      <caption>Builder results</caption>
      <thead><tr><th scope="col">Group</th><th scope="col">Count</th><th scope="col">Total amount (USD)</th></tr></thead>
      <tbody id="rpt-results-body"><tr><td colspan="3">Build a report to see results.</td></tr></tbody>
    </table>
    <div id="rpt-chart" aria-label="Report chart"></div>
    <h2>Saved reports</h2>
    <ul class="rows" id="saved-reports"></ul>
    <h2>Pipeline by stage</h2>
    <table class="fields">
      <caption>Deals and value by stage</caption>
      <thead><tr><th scope="col">Stage</th><th scope="col">Deals</th><th scope="col">Value</th></tr></thead>
      <tbody id="reports-stages"></tbody>
    </table>
    <h2>Actions by status</h2>
    <ul class="rows" id="reports-actions"></ul>
  </section>

  <section class="view" id="view-capture" hidden>
    <h1 tabindex="-1">Capture review</h1>
    <p class="page-sub">Field updates proposed from captured email, calls, and meetings. Nothing is written to the record until you apply it here — applied values carry their source and confidence as provenance.</p>
    <p class="status" id="capture-status" role="status"></p>
    <table class="fields accounts-table">
      <caption>Pending captured updates</caption>
      <thead><tr><th scope="col">Field</th><th scope="col">Proposed value</th><th scope="col">Source</th><th scope="col">Confidence</th><th scope="col">Evidence</th><th scope="col" class="right">Review</th></tr></thead>
      <tbody id="capture-rows"></tbody>
    </table>
  </section>
  <section class="view" id="view-forecast" hidden>
    <h1 tabindex="-1">Forecast &amp; risk</h1>
    <p class="page-sub">Weighted pipeline uses stage probabilities (discovery 10%, evaluation 25%, proposal 50%, negotiation 75%). Deal health is explainable — every score lists the factors behind it.</p>
    <div class="filter-row">
      <div class="filter-left">
        <label class="home-caption" for="forecast-period">Period:
          <select id="forecast-period" class="sort-select" aria-label="Forecast period">
            <option value="month" selected>This month</option>
            <option value="quarter">This quarter</option>
          </select>
        </label>
        <button type="button" class="btn" id="forecast-refresh-btn">Refresh</button>
      </div>
    </div>
    <p class="status" id="forecast-status" role="status"></p>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Weighted pipeline</span></div>
        <p class="stat-num" id="fk-weighted">–</p>
        <div class="kpi-foot"><span id="fk-weighted-foot">Amount × stage probability</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Open pipeline</span></div>
        <p class="stat-num" id="fk-pipeline">–</p>
        <div class="kpi-foot"><span id="fk-pipeline-foot">Closing in period</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Won in period</span></div>
        <p class="stat-num" id="fk-won">–</p>
        <div class="kpi-foot"><span id="fk-won-foot">Closed-won deals</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">At-risk pipeline</span></div>
        <p class="stat-num" id="fk-atrisk">–</p>
        <div class="kpi-foot"><span id="fk-atrisk-foot">High/critical health</span></div>
      </div>
    </div>
    <div id="fc-summary"></div>
    <section class="record-card" aria-labelledby="forecast-stages-title">
      <div class="record-head"><h2 id="forecast-stages-title">Weighted pipeline by stage</h2></div>
      <div class="brief-body" id="forecast-stages"></div>
    </section>
    <section class="record-card" aria-labelledby="attainment-title">
      <div class="record-head"><h2 id="attainment-title">Quota attainment</h2></div>
      <table class="fields accounts-table">
        <caption>Won vs quota per rep</caption>
        <thead><tr><th scope="col">Rep</th><th scope="col">Won</th><th scope="col">Quota</th><th scope="col">Remaining</th><th scope="col">Attainment</th></tr></thead>
        <tbody id="attainment-rows"></tbody>
      </table>
    </section>
    <section class="record-card" aria-labelledby="atrisk-title">
      <div class="record-head">
        <h2 id="atrisk-title">At-risk deals</h2>
        <button type="button" class="btn primary" id="revenue-recommend-btn">Recommend follow-ups</button>
      </div>
      <table class="fields accounts-table">
        <caption>Deals needing attention, worst health first</caption>
        <thead><tr><th scope="col">Deal</th><th scope="col">Stage</th><th scope="col">Amount</th><th scope="col">Health</th><th scope="col">Risk</th><th scope="col">Top factors</th></tr></thead>
        <tbody id="atrisk-rows"></tbody>
      </table>
    </section>
    <section class="record-card" aria-labelledby="ai-scores-title">
      <div class="record-head"><h2 id="ai-scores-title">AI scores (Einstein)</h2><button type="button" class="btn primary" id="ai-train-btn">Train ML models</button><span class="status" id="ai-train-status" role="status"></span></div>
      <table class="fields accounts-table">
        <caption>Most recent lead, win-probability, and next-best-action scores</caption>
        <thead><tr><th scope="col">Entity</th><th scope="col">Type</th><th scope="col">Score</th><th scope="col">Computed</th></tr></thead>
        <tbody id="ai-rows"></tbody>
      </table>
    </section>
  </section>
  <section class="view" id="view-gamification" hidden>
    <h1 tabindex="-1">Gamification</h1>
    <p class="page-sub">Points for closing deals and logging activity, quests with rewards, badges, leaderboards, and territory takeover contests. Enabled per workspace by an admin — turn it off in Settings and this page disappears for everyone.</p>
    <p class="status" id="gam-status" role="status"></p>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">My points</span></div>
        <p class="stat-num" id="gam-my-points">–</p>
        <div class="kpi-foot"><span id="gam-reset-foot">This period</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Lifetime points</span></div>
        <p class="stat-num" id="gam-my-lifetime">–</p>
        <div class="kpi-foot"><span>All time</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Badges earned</span></div>
        <p class="stat-num" id="gam-badge-count">–</p>
        <div class="kpi-foot"><span id="gam-badges">No badges yet</span></div>
      </div>
    </div>
    <section class="record-card" aria-labelledby="gam-quests-title">
      <div class="record-head"><h2 id="gam-quests-title">Quests</h2></div>
      <table class="fields accounts-table">
        <caption>Your quest progress</caption>
        <thead><tr><th scope="col">Quest</th><th scope="col">Progress</th><th scope="col">Reward</th><th scope="col">Badge</th><th scope="col" class="right">Action</th></tr></thead>
        <tbody id="gam-quest-rows"></tbody>
      </table>
    </section>
    <section class="record-card" aria-labelledby="gam-leader-title">
      <div class="record-head"><h2 id="gam-leader-title">Leaderboard</h2></div>
      <table class="fields accounts-table">
        <caption>Top reps by points</caption>
        <thead><tr><th scope="col">Rank</th><th scope="col">Rep</th><th scope="col">Points</th><th scope="col">Deals closed</th><th scope="col">Activities</th></tr></thead>
        <tbody id="gam-leader-rows"></tbody>
      </table>
    </section>
    <section class="record-card" aria-labelledby="gam-contests-title">
      <div class="record-head"><h2 id="gam-contests-title">Territory contests</h2></div>
      <div class="brief-body" id="gam-contests"></div>
    </section>
    <div id="gam-admin-tools" hidden>
      <section class="record-card" aria-labelledby="gam-admin-settings-title">
        <div class="record-head"><h2 id="gam-admin-settings-title">Gamification settings</h2></div>
        <div class="brief-body">
          <div class="setting-row">
            <span class="setting-title" id="gam-enabled-label">Gamification enabled for this workspace</span>
            <label class="switch">
              <input type="checkbox" id="gam-enabled-toggle" role="switch" aria-labelledby="gam-enabled-label" />
              <span class="track"></span>
            </label>
          </div>
          <div class="form-grid">
            <div><label for="gam-reset-select">Leaderboard resets</label><select id="gam-reset-select" class="stage-move"><option value="monthly">Monthly</option><option value="lifetime">Lifetime</option></select></div>
            <div><label for="gam-deal-points">Points per deal closed</label><input id="gam-deal-points" type="number" min="0" max="100000" /></div>
          </div>
          <div class="actions"><button type="button" class="btn primary" id="gam-settings-save">Save settings</button></div>
        </div>
      </section>
      <section class="record-card" aria-labelledby="gam-create-quest-title">
        <div class="record-head"><h2 id="gam-create-quest-title">New quest</h2></div>
        <div class="brief-body">
          <div class="form-grid">
            <div><label for="gq-name">Name</label><input id="gq-name" type="text" placeholder="Close 3 deals this week" /></div>
            <div><label for="gq-metric">Metric</label><select id="gq-metric" class="stage-move"><option value="deals_closed">Deals closed</option><option value="activities_logged">Activities logged</option><option value="points_earned">Points earned</option></select></div>
            <div><label for="gq-target">Target</label><input id="gq-target" type="number" min="1" placeholder="3" /></div>
            <div><label for="gq-reward">Reward points</label><input id="gq-reward" type="number" min="0" placeholder="50" /></div>
            <div><label for="gq-badge">Badge on completion (optional)</label><input id="gq-badge" type="text" placeholder="Closer" /></div>
            <div><label for="gq-period">Period</label><select id="gq-period" class="stage-move"><option value="week">7 days</option><option value="month">30 days</option><option value="all_time">All time</option></select></div>
          </div>
          <div class="actions"><button type="button" class="btn primary" id="gq-create-btn">Create quest</button></div>
        </div>
      </section>
      <section class="record-card" aria-labelledby="gam-create-contest-title">
        <div class="record-head"><h2 id="gam-create-contest-title">New territory contest</h2></div>
        <div class="brief-body">
          <div class="form-grid">
            <div><label for="gc-name">Name</label><input id="gc-name" type="text" placeholder="North Takeover" /></div>
            <div><label for="gc-territory">Territory (account region)</label><input id="gc-territory" type="text" placeholder="North" /></div>
            <div><label for="gc-prize">Prize (display only)</label><input id="gc-prize" type="text" placeholder="Team lunch" /></div>
            <div><label for="gc-ppd">Points per deal</label><input id="gc-ppd" type="number" min="0" value="10" /></div>
            <div><label for="gc-starts">Starts</label><input id="gc-starts" type="date" /></div>
            <div><label for="gc-ends">Ends</label><input id="gc-ends" type="date" /></div>
          </div>
          <div class="actions"><button type="button" class="btn primary" id="gc-create-btn">Create contest</button></div>
        </div>
      </section>
    </div>
  </section>
  <section class="view" id="view-subscriptions" hidden>
    <h1 tabindex="-1">Subscriptions</h1>
    <p class="page-sub">Customer recurring revenue linked to accounts and contracts. MRR counts active subscriptions only; renewals due soon are flagged.</p>
    <p class="status" id="sub-status" role="status"></p>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">MRR (active)</span></div>
        <p class="stat-num" id="sub-mrr">–</p>
        <div class="kpi-foot"><span>Monthly recurring revenue</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">ARR</span></div>
        <p class="stat-num" id="sub-arr">–</p>
        <div class="kpi-foot"><span>MRR × 12</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Active subscriptions</span></div>
        <p class="stat-num" id="sub-active-count">–</p>
        <div class="kpi-foot"><span id="sub-renewals-foot">Renewing soon: –</span></div>
      </div>
    </div>
    <section class="record-card" aria-labelledby="sub-renewals-title">
      <div class="record-head"><h2 id="sub-renewals-title">Renewals in the next 30 days</h2></div>
      <table class="fields accounts-table">
        <caption>Upcoming renewals</caption>
        <thead><tr><th scope="col">Plan</th><th scope="col">Account</th><th scope="col">Renewal</th><th scope="col">MRR</th><th scope="col">Status</th></tr></thead>
        <tbody id="sub-renewal-rows"></tbody>
      </table>
    </section>
    <section class="record-card" aria-labelledby="sub-create-title">
      <div class="record-head"><h2 id="sub-create-title">New subscription</h2></div>
      <div class="brief-body">
        <div class="form-grid">
          <div><label for="sub-account">Account</label><select id="sub-account" class="stage-move"></select></div>
          <div><label for="sub-contract">Contract (optional)</label><select id="sub-contract" class="stage-move"><option value="">None</option></select></div>
          <div><label for="sub-plan">Plan name</label><input id="sub-plan" type="text" placeholder="Pro Annual" /></div>
          <div><label for="sub-mrr-input">MRR (USD)</label><input id="sub-mrr-input" type="number" min="0" step="0.01" placeholder="1000" /></div>
          <div><label for="sub-cycle">Billing cycle</label><select id="sub-cycle" class="stage-move"><option value="monthly">Monthly</option><option value="annual">Annual</option></select></div>
          <div><label for="sub-status-select">Status</label><select id="sub-status-select" class="stage-move"><option value="trialing">Trialing</option><option value="active">Active</option><option value="past_due">Past due</option></select></div>
          <div><label for="sub-start">Start date</label><input id="sub-start" type="date" /></div>
          <div><label for="sub-renewal">Renewal date</label><input id="sub-renewal" type="date" /></div>
        </div>
        <div class="actions"><button type="button" class="btn primary" id="sub-create-btn">Create subscription</button></div>
      </div>
    </section>
    <section class="record-card" aria-labelledby="sub-all-title">
      <div class="record-head"><h2 id="sub-all-title">All subscriptions</h2></div>
      <table class="fields accounts-table">
        <caption>Subscriptions by renewal date</caption>
        <thead><tr><th scope="col">Plan</th><th scope="col">Account</th><th scope="col">Status</th><th scope="col">MRR</th><th scope="col">Renewal</th><th scope="col" class="right">Change status</th></tr></thead>
        <tbody id="sub-rows"></tbody>
      </table>
    </section>
  </section>
  <section class="view" id="view-knowledge" hidden>
    <h1 tabindex="-1">Knowledge base</h1>
    <p class="page-sub">Internal articles and guides. Publish an article to make it visible in the customer portal Help Center.</p>
    <p class="status" id="kb-status" role="status"></p>
    <p class="hint" id="kb-analytics"></p>
    <div class="filter-row">
      <div class="filter-left">
        <input id="kb-q" type="text" placeholder="Search title and content…" aria-label="Search articles" style="min-width:220px" />
        <select id="kb-status-filter" class="sort-select" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="pending_review">Pending review</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
        <button type="button" class="btn" id="kb-search-btn">Search</button>
      </div>
    </div>
    <section class="record-card" aria-labelledby="kb-create-title">
      <div class="record-head"><h2 id="kb-create-title">New article</h2></div>
      <div class="brief-body">
        <div class="form-grid">
          <div><label for="kb-title">Title</label><input id="kb-title" type="text" placeholder="How renewals work" /></div>
          <div><label for="kb-category">Category</label><input id="kb-category" type="text" placeholder="Billing" /></div>
          <div><label for="kb-tags">Tags (comma separated)</label><input id="kb-tags" type="text" placeholder="renewal, billing" /></div>
          <div><label for="kb-attachments-input">Attachment URLs (comma separated)</label><input id="kb-attachments-input" type="text" placeholder="https://example.com/guide.pdf" /></div>
        </div>
        <label for="kb-content">Content</label>
        <textarea id="kb-content" rows="5" placeholder="Write the article…"></textarea>
        <div class="actions"><button type="button" class="btn primary" id="kb-create-btn">Create draft</button></div>
      </div>
    </section>
    <table class="fields accounts-table">
      <caption>Articles</caption>
      <thead><tr><th scope="col">Title</th><th scope="col">Category</th><th scope="col">Status</th><th scope="col">Views</th><th scope="col">Updated</th><th scope="col" class="right">Action</th></tr></thead>
      <tbody id="kb-rows"></tbody>
    </table>
    <div id="kb-detail" class="record-card" hidden>
      <div class="record-head"><h2 id="kb-detail-title">Article</h2></div>
      <div class="brief-body">
        <pre id="kb-detail-content" style="white-space:pre-wrap;font-family:inherit;margin:0"></pre>
        <div id="kb-attachments"></div>
        <p class="acct-meta" id="kb-rating-summary"></p>
        <div class="actions">
          <button type="button" class="btn" id="kb-rate-up">Helpful</button>
          <button type="button" class="btn outline" id="kb-rate-down">Not helpful</button>
        </div>
        <div id="kb-versions"></div>
      </div>
    </div>
  </section>
  <section class="view" id="view-chatter" hidden>
    <h1 tabindex="-1">Chatter</h1>
    <p class="page-sub">Team discussion on records. Posts appear in the feed of everyone following that record; @mention a teammate by email or name prefix to loop them in.</p>
    <p class="status" id="ch-status" role="status"></p>
    <section class="record-card" aria-labelledby="ch-mentions-title">
      <div class="record-head"><h2 id="ch-mentions-title">Mentions of you</h2></div>
      <div class="brief-body" id="ch-mentions"></div>
    </section>
    <section class="record-card" aria-labelledby="ch-record-title">
      <div class="record-head"><h2 id="ch-record-title">Record thread</h2></div>
      <div class="brief-body">
        <div class="form-grid">
          <div><label for="ch-record-type">Record type</label><select id="ch-record-type" class="stage-move"><option value="deal">Deal</option><option value="account">Account</option><option value="case">Case</option><option value="person">Person</option><option value="lead">Lead</option><option value="group">Group</option></select></div>
          <div><label for="ch-record-id">Record ID</label><input id="ch-record-id" type="text" placeholder="Paste a record UUID" /></div>
          <div><label for="ch-group-select">Or pick a group</label><select id="ch-group-select" class="stage-move"><option value="">(my groups)</option></select></div>
          <div><label for="ch-group-name">New group name</label><input id="ch-group-name" type="text" placeholder="EU launch crew" /></div>
        </div>
        <div class="actions">
          <button type="button" class="btn" id="ch-load-btn">Load thread</button>
          <button type="button" class="btn" id="ch-create-group-btn">Create group</button>
        </div>
        <div id="ch-thread"></div>
        <label for="ch-content">Post to this record</label>
        <textarea id="ch-content" rows="3" placeholder="Update the team… (@jane to mention)"></textarea>
        <div class="actions"><button type="button" class="btn primary" id="ch-post-btn">Post</button></div>
      </div>
    </section>
    <section class="record-card" aria-labelledby="ch-feed-title">
      <div class="record-head"><h2 id="ch-feed-title">My feed</h2><button type="button" class="btn" id="ch-refresh-btn">Refresh</button></div>
      <div class="brief-body" id="ch-feed"></div>
    </section>
    <section class="record-card" aria-labelledby="ch-inbox-title">
      <div class="record-head"><h2 id="ch-inbox-title">All channels</h2></div>
      <div class="brief-body" id="ch-inbox"></div>
    </section>
  </section>
  <section class="view" id="view-projects" hidden>
    <h1 tabindex="-1">Projects &amp; tasks</h1>
    <p class="page-sub">Delivery work grouped into projects, with tasks you can own, prioritize, and close out.</p>
    <p class="status" id="proj-status" role="status"></p>
    <section class="record-card" aria-labelledby="proj-create-title">
      <div class="record-head"><h2 id="proj-create-title">New project</h2></div>
      <div class="brief-body">
        <div class="form-grid">
          <div><label for="proj-name">Name</label><input id="proj-name" type="text" placeholder="Website relaunch" /></div>
          <div><label for="proj-account">Account</label><select id="proj-account" class="stage-move"><option value="">None</option></select></div>
          <div><label for="proj-status-select">Status</label><select id="proj-status-select" class="stage-move"><option value="planning">Planning</option><option value="active">Active</option><option value="on_hold">On hold</option></select></div>
          <div><label for="proj-due">Due date</label><input id="proj-due" type="date" /></div>
        </div>
        <div class="actions"><button type="button" class="btn primary" id="proj-create-btn">Create project</button></div>
      </div>
    </section>
    <table class="fields accounts-table">
      <caption>Projects</caption>
      <thead><tr><th scope="col">Project</th><th scope="col">Status</th><th scope="col">Tasks done</th><th scope="col">Due</th><th scope="col" class="right">Open</th></tr></thead>
      <tbody id="proj-rows"></tbody>
    </table>
    <div id="proj-detail" class="record-card" hidden>
      <div class="record-head"><h2 id="proj-detail-title">Project tasks</h2></div>
      <div class="brief-body">
        <div class="form-grid">
          <div><label for="task-title">Task</label><input id="task-title" type="text" placeholder="Draft launch plan" /></div>
          <div><label for="task-priority">Priority</label><select id="task-priority" class="stage-move"><option value="low">Low</option><option value="medium" selected>Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></div>
          <div><label for="task-assignee">Assignee</label><select id="task-assignee" class="stage-move"><option value="">Me</option></select></div>
          <div><label for="task-due">Due</label><input id="task-due" type="date" /></div>
        </div>
        <div class="actions"><button type="button" class="btn primary" id="task-create-btn">Add task</button></div>
        <table class="fields accounts-table">
          <caption>Tasks</caption>
          <thead><tr><th scope="col">Task</th><th scope="col">Priority</th><th scope="col">Due</th><th scope="col">Status</th></tr></thead>
          <tbody id="task-rows"></tbody>
        </table>
      </div>
    </div>
  </section>
  <section class="view" id="view-calendar" hidden>
    <h1 tabindex="-1">Calendar</h1>
    <p class="page-sub">Activities, case due dates, tasks, and expected deal closes in one month view.</p>
    <div class="filter-row">
      <div class="filter-left">
        <button type="button" class="btn" id="cal-prev-btn">Previous month</button>
        <span class="home-caption" id="cal-label"></span>
        <button type="button" class="btn" id="cal-next-btn">Next month</button>
        <button type="button" class="btn" id="cal-today-btn">Today</button>
      </div>
    </div>
    <p class="status" id="cal-status" role="status"></p>
    <table class="fields accounts-table" aria-label="Calendar month">
      <thead><tr><th scope="col">Mon</th><th scope="col">Tue</th><th scope="col">Wed</th><th scope="col">Thu</th><th scope="col">Fri</th><th scope="col">Sat</th><th scope="col">Sun</th></tr></thead>
      <tbody id="cal-grid"></tbody>
    </table>
    <p class="hint">Activities · Cases · Tasks · Deals — click an item to open its record.</p>
  </section>
  <section class="view" id="view-workorders" hidden>
    <h1 tabindex="-1">Work orders</h1>
    <p class="page-sub">Field service jobs with technician scheduling. Overlapping bookings for the same technician are rejected.</p>
    <p class="status" id="wo-status" role="status"></p>
    <section class="record-card" aria-labelledby="wo-create-title">
      <div class="record-head"><h2 id="wo-create-title">New work order</h2></div>
      <div class="brief-body">
        <div class="form-grid">
          <div><label for="wo-title">Title</label><input id="wo-title" type="text" placeholder="Install at site" /></div>
          <div><label for="wo-account">Account</label><select id="wo-account" class="stage-move"><option value="">None</option></select></div>
          <div><label for="wo-tech">Technician</label><select id="wo-tech" class="stage-move"><option value="">Unassigned</option></select></div>
          <div><label for="wo-when">Scheduled at</label><input id="wo-when" type="datetime-local" /></div>
          <div><label for="wo-duration">Duration (hours)</label><input id="wo-duration" type="number" min="0.25" step="0.25" value="1" /></div>
          <div><label for="wo-priority">Priority</label><select id="wo-priority" class="stage-move"><option value="low">Low</option><option value="medium" selected>Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></div>
        </div>
        <div class="actions"><button type="button" class="btn primary" id="wo-create-btn">Create work order</button></div>
      </div>
    </section>
    <table class="fields accounts-table">
      <caption>Work orders</caption>
      <thead><tr><th scope="col">Title</th><th scope="col">Technician</th><th scope="col">Scheduled</th><th scope="col">Priority</th><th scope="col">Status</th></tr></thead>
      <tbody id="wo-rows"></tbody>
    </table>
    <section class="record-card" aria-labelledby="wo-parts-title">
      <div class="record-head"><h2 id="wo-parts-title">Parts inventory</h2></div>
      <div class="brief-body">
        <div class="form-grid">
          <div><label for="part-sku">SKU</label><input id="part-sku" type="text" placeholder="PUMP-1" /></div>
          <div><label for="part-name">Name</label><input id="part-name" type="text" placeholder="Pump seal kit" /></div>
          <div><label for="part-qty">Quantity on hand</label><input id="part-qty" type="number" min="0" value="0" /></div>
          <div><label for="part-price">Unit price (USD)</label><input id="part-price" type="number" min="0" step="0.01" value="0" /></div>
          <div><label for="wo-part-order">Work order ID</label><input id="wo-part-order" type="text" placeholder="Paste a work order UUID" /></div>
          <div><label for="wo-part-select">Part</label><select id="wo-part-select" class="stage-move"></select></div>
          <div><label for="wo-part-qty">Qty to attach</label><input id="wo-part-qty" type="number" min="1" value="1" /></div>
        </div>
        <div class="actions">
          <button type="button" class="btn primary" id="part-create-btn">Add part</button>
          <button type="button" class="btn" id="wo-part-attach-btn">Attach part to work order</button>
        </div>
        <table class="fields accounts-table">
          <caption>Parts stock (deducted when a work order completes)</caption>
          <thead><tr><th scope="col">SKU</th><th scope="col">Name</th><th scope="col">On hand</th><th scope="col">Unit price</th></tr></thead>
          <tbody id="part-rows"></tbody>
        </table>
      </div>
    </section>
  </section>
  <section class="view" id="view-quote-builder" hidden>
    <h1 tabindex="-1">Quote builder</h1>
    <p class="page-sub">Guided selling: pick the account and deal, add catalog lines, apply a discount, and create the draft quote. Discounts over 20% route for approval automatically.</p>
    <p class="status" id="qb-status" role="status"></p>
    <div class="form-grid">
      <div><label for="qb-account">Account</label><select id="qb-account" class="stage-move"></select></div>
      <div><label for="qb-deal">Deal (optional)</label><select id="qb-deal" class="stage-move"><option value="">None</option></select></div>
      <div><label for="qb-discount">Discount %</label><input id="qb-discount" type="number" min="0" max="100" step="0.1" value="0" /></div>
    </div>
    <div id="qb-lines"></div>
    <div class="actions">
      <button type="button" class="btn" id="qb-add-line-btn">Add product line</button>
      <button type="button" class="btn" id="qb-configure-btn">Configure (apply CPQ rules)</button>
      <button type="button" class="btn primary" id="qb-create-btn">Create quote</button>
    </div>
    <div id="qb-warnings"></div>
    <p class="hint" id="qb-total"></p>
  </section>
  <section class="view" id="view-orders" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Orders</h1>
          <p class="page-sub">Track signed contracts, billing schedules, provisioning status, and invoice fulfillment.</p>
        </div>
      </div>
      <div class="filter-row">
        <div class="filter-left">
          <div class="tabs" role="tablist" aria-label="Order views" id="orders-tabs">
            <button type="button" role="tab" class="tab" data-orders-view="all" aria-selected="true">All Orders</button>
            <button type="button" role="tab" class="tab" data-orders-view="fulfillment" aria-selected="false">Order Fulfillment</button>
            <button type="button" role="tab" class="tab" data-orders-view="billing" aria-selected="false">Billing &amp; Renewals</button>
          </div>
        </div>
      </div>
    </header>
    <p class="status" id="orders-status" role="status">Loading orders…</p>

    <div id="orders-view-all">
      <div class="stats-row kpi-row">
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Active Order Value</span></div>
          <p class="stat-num" id="ord-kpi-active">–</p>
          <div class="kpi-foot"><span id="ord-kpi-active-sub">–</span></div>
        </div>
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Pending Provisioning</span></div>
          <p class="stat-num" id="ord-kpi-pending">–</p>
          <div class="kpi-foot"><span id="ord-kpi-pending-sub">–</span></div>
        </div>
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Invoiced This Month</span></div>
          <p class="stat-num" id="ord-kpi-invoiced">–</p>
          <div class="kpi-foot"><span>Across all invoices issued</span></div>
        </div>
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Avg. Order-to-Live</span></div>
          <p class="stat-num" id="ord-kpi-live">–</p>
          <div class="kpi-foot"><span>Fulfilled orders, start to live</span></div>
        </div>
      </div>
      <div class="toolbar-card">
        <input id="orders-search" class="toolbar-search" type="search" placeholder="Search order or account…" aria-label="Search orders" />
        <div class="filter-pills" role="group" aria-label="Filter orders" id="orders-filter-pills">
          <button type="button" class="pill" data-order-filter="" aria-pressed="true">All</button>
          <button type="button" class="pill" data-order-filter="provisioning" aria-pressed="false">Provisioning</button>
          <button type="button" class="pill" data-order-filter="signature" aria-pressed="false">Pending Sign-off</button>
          <button type="button" class="pill" data-order-filter="live" aria-pressed="false">Live &amp; Billed</button>
        </div>
      </div>
      <table class="fields accounts-table">
        <caption>Orders ledger</caption>
        <thead><tr><th scope="col">Order</th><th scope="col">Account &amp; deal</th><th scope="col">Owner</th><th scope="col" class="num">Annual value</th><th scope="col">Provisioning</th><th scope="col">Billing status</th><th scope="col">Start date</th><th scope="col" class="right">Actions</th></tr></thead>
        <tbody id="orders-tbody"></tbody>
      </table>

      <h2>Products</h2>
      <ul class="rows" id="products-list"></ul>
      <section class="composer" aria-label="Add product">
        <h2 style="margin-top:0">Add product</h2>
        <label for="new-product-name">Name</label>
        <input id="new-product-name" type="text" placeholder="AeroSpan X4 Survey Drone" />
        <label for="new-product-sku">SKU</label>
        <input id="new-product-sku" type="text" placeholder="ADRONE-X4" />
        <label for="new-product-price">Unit price (USD)</label>
        <input id="new-product-price" type="number" min="0" step="any" />
        <div class="actions">
          <button type="button" class="btn primary" id="product-create-btn">Add product</button>
        </div>
        <p class="status" id="product-create-status" role="status"></p>
      </section>

      <h2>New order</h2>
      <section class="composer" aria-label="Create order">
        <label for="order-account">Account</label>
        <select id="order-account" class="stage-move"></select>
        <label for="order-product">Product</label>
        <select id="order-product" class="stage-move"></select>
        <label for="order-qty">Quantity</label>
        <input id="order-qty" type="number" min="1" step="1" value="1" />
        <div class="actions">
          <button type="button" class="btn" id="order-add-line">Add line</button>
        </div>
        <ul class="rows" id="order-lines"></ul>
        <p class="hint" id="order-total" style="margin-top:12px">Total: $0</p>
        <div class="actions">
          <button type="button" class="btn primary" id="order-create-btn">Create order</button>
        </div>
        <p class="status" id="order-status" role="status"></p>
      </section>
    </div>

    <div id="orders-view-fulfillment" hidden>
      <div class="stats-row kpi-row">
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Active Provisioning Queue</span></div>
          <p class="stat-num" id="ful-kpi-queue">–</p>
          <div class="kpi-foot"><span id="ful-kpi-queue-sub">–</span></div>
        </div>
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Avg. Provisioning Time</span></div>
          <p class="stat-num" id="ful-kpi-avg">–</p>
          <div class="kpi-foot"><span>Start to live hand-off</span></div>
        </div>
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Blocked on Customer</span></div>
          <p class="stat-num" id="ful-kpi-blocked">–</p>
          <div class="kpi-foot"><span>Awaiting invoice or payment</span></div>
        </div>
      </div>
      <div class="ful-grid">
        <section class="ful-main" id="fulfillment-cards" aria-label="Active provisioning checklists"></section>
        <section class="record-card" aria-labelledby="handoff-title">
          <div class="record-head"><h2 id="handoff-title">Recent hand-offs</h2><span class="home-caption" id="handoff-count"></span></div>
          <ul class="record-approvals" id="fulfillment-handoffs"></ul>
        </section>
      </div>
    </div>

    <div id="orders-view-billing" hidden>
      <div class="stats-row kpi-row">
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Collected Revenue</span></div>
          <p class="stat-num" id="bil-kpi-collected">–</p>
          <div class="kpi-foot"><span>Settled invoices</span></div>
        </div>
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Outstanding AR</span></div>
          <p class="stat-num" id="bil-kpi-outstanding">–</p>
          <div class="kpi-foot"><span id="bil-kpi-outstanding-sub">–</span></div>
        </div>
        <div class="stat-card">
          <div class="kpi-top"><span class="stat-label">Overdue AR</span></div>
          <p class="stat-num" id="bil-kpi-overdue">–</p>
          <div class="kpi-foot"><span id="bil-kpi-overdue-sub">–</span></div>
        </div>
      </div>
      <section class="record-card">
        <div class="record-head"><h2>Invoice &amp; collection ledger</h2><span class="home-caption">Newest first</span></div>
        <table class="fields accounts-table">
          <caption>Invoices</caption>
          <thead><tr><th scope="col">Invoice #</th><th scope="col">Order &amp; account</th><th scope="col" class="num">Amount</th><th scope="col">Due date</th><th scope="col">Collection status</th><th scope="col" class="right">Actions</th></tr></thead>
          <tbody id="invoices-tbody"></tbody>
        </table>
      </section>
    </div>
  </section>

  <section class="view" id="view-calls" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Calls</h1>
          <p class="page-sub">Track executive discovery calls, deal desk reviews, call summaries, and coaching signals.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="calls-export-btn">Export call log</button>
          <button type="button" class="btn primary" id="call-log-btn">Log call</button>
        </div>
      </div>
    </header>
    <section class="composer" id="call-place-form" hidden aria-label="Place a call">
      <h2 style="margin-top:0">Place a call</h2>
      <label for="call-entity">Account (optional)</label>
      <select id="call-entity" class="stage-move"></select>
      <label for="call-direction">Direction</label>
      <select id="call-direction" class="stage-move">
        <option value="outbound" selected>Outbound</option>
        <option value="inbound">Inbound</option>
      </select>
      <label for="call-to">Phone number</label>
      <input id="call-to" type="tel" placeholder="+1 555 010 2030" />
      <div class="actions">
        <button type="button" class="btn primary" id="call-place-btn">Place call</button>
      </div>
      <p class="status" id="call-place-status" role="status"></p>
    </section>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Calls This Week</span></div>
        <p class="stat-num" id="call-kpi-week">–</p>
        <div class="kpi-foot"><span id="call-kpi-week-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Connect Rate</span></div>
        <p class="stat-num" id="call-kpi-connect">–</p>
        <div class="kpi-foot"><span>Completed of all calls</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Avg. Call Duration</span></div>
        <p class="stat-num" id="call-kpi-duration">–</p>
        <div class="kpi-foot"><span>Completed calls</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Transcribed</span></div>
        <p class="stat-num" id="call-kpi-transcribed">–</p>
        <div class="kpi-foot"><span>Calls with a transcript</span></div>
      </div>
    </div>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Call status filter" id="calls-tabs">
        <button type="button" role="tab" class="tab" data-call-filter="" aria-selected="true">All <span id="calls-tab-all"></span></button>
        <button type="button" role="tab" class="tab" data-call-filter="completed" aria-selected="false">Completed <span id="calls-tab-completed"></span></button>
        <button type="button" role="tab" class="tab" data-call-filter="missed" aria-selected="false">Missed &amp; failed <span id="calls-tab-missed"></span></button>
      </div>
      <input id="calls-search" class="toolbar-search" type="search" placeholder="Search calls, contacts, or accounts…" aria-label="Search calls, contacts, or accounts" />
      <label class="home-caption" for="calls-outcome">Outcome:
        <select id="calls-outcome" class="sort-select" aria-label="Filter by outcome">
          <option value="">All outcomes</option>
          <option value="completed">Completed</option>
          <option value="missed">Missed</option>
          <option value="failed">Failed</option>
          <option value="ringing">Ringing</option>
          <option value="ongoing">Ongoing</option>
        </select>
      </label>
    </div>
    <p class="status" id="calls-status" role="status">Loading calls…</p>
    <table class="fields accounts-table">
      <caption>Calls ledger</caption>
      <thead><tr><th scope="col">Call &amp; contact</th><th scope="col">Account</th><th scope="col">Rep</th><th scope="col">Date &amp; time</th><th scope="col" class="num">Duration</th><th scope="col">Outcome</th></tr></thead>
      <tbody id="calls-tbody"></tbody>
    </table>
    <div class="rep-charts">
      <section class="record-card" aria-labelledby="brief-title">
        <div class="record-head"><h2 id="brief-title">Call brief</h2><span class="home-caption" id="brief-chip"></span></div>
        <div class="brief-body" id="brief-body">
          <p class="empty">Select a call from the ledger to see its brief.</p>
        </div>
      </section>
      <div class="deal-side">
        <section class="record-card" aria-labelledby="calls-live-title">
          <div class="record-head"><h2 id="calls-live-title">Live now</h2><span class="home-caption" id="live-count"></span></div>
          <ul class="record-approvals" id="calls-live"></ul>
        </section>
        <section class="record-card" aria-labelledby="call-signals-title">
          <div class="record-head"><h2 id="call-signals-title">Coaching signals</h2></div>
          <dl class="signal-list" id="call-signals"></dl>
        </section>
      </div>
    </div>
    <div id="call-context"></div>
  </section>

  <section class="view" id="view-campaigns" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Campaigns</h1>
          <p class="page-sub">Manage outbound sequences, ABM account plays, and pipeline attribution across active quarters.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="camp-export-btn">Export campaigns</button>
          <button type="button" class="btn primary" id="camp-new-btn">New campaign</button>
        </div>
      </div>
    </header>
    <section class="composer" id="campaign-create-form" hidden aria-label="Create campaign">
      <h2 style="margin-top:0">New campaign</h2>
      <label for="camp-template">Start from template</label>
      <select id="camp-template" class="stage-move"><option value="">(no template)</option></select>
      <label for="camp-name">Name</label>
      <input id="camp-name" type="text" placeholder="Q1 fleet upgrade offer" />
      <label for="camp-channel">Channel</label>
      <select id="camp-channel" class="stage-move">
        <option value="Email Sequence" selected>Email Sequence</option>
        <option value="ABM Multi-touch">ABM Multi-touch</option>
        <option value="Executive Event">Executive Event</option>
      </select>
      <label for="camp-subject">Subject</label>
      <input id="camp-subject" type="text" />
      <label for="camp-body">Message (use {{name}} for the recipient)</label>
      <textarea id="camp-body"></textarea>
      <label for="camp-emails">Recipients (one email per line)</label>
      <textarea id="camp-emails" style="min-height:90px"></textarea>
      <label for="camp-rate">Send throttle (emails per minute, blank = unlimited)</label>
      <input id="camp-rate" type="number" min="1" placeholder="e.g. 60" />
      <div class="actions">
        <button type="button" class="btn primary" id="camp-create-btn">Create campaign</button>
        <button type="button" class="btn" id="camp-save-template">Save as template</button>
      </div>
      <p class="status" id="camp-create-status" role="status"></p>
    </section>
    <p class="status" id="campaigns-status" role="status">Loading campaigns…</p>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Campaigns</span></div>
        <p class="stat-num" id="camp-kpi-total">–</p>
        <div class="kpi-foot"><span id="camp-kpi-total-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Pipeline Influenced</span></div>
        <p class="stat-num" id="camp-kpi-pipeline">–</p>
        <div class="kpi-foot"><span>Open deals on touched accounts</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Avg. Reply Rate</span></div>
        <p class="stat-num" id="camp-kpi-reply">–</p>
        <div class="kpi-foot"><span>From attributed outcomes</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Recipients Reached</span></div>
        <p class="stat-num" id="camp-kpi-recipients">–</p>
        <div class="kpi-foot"><span>Across all campaigns</span></div>
      </div>
    </div>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Campaign status filter" id="campaign-tabs">
        <button type="button" role="tab" class="tab" data-camp-status="" aria-selected="true">All <span id="camp-tab-all"></span></button>
        <button type="button" role="tab" class="tab" data-camp-status="proposed" aria-selected="false">Pending <span id="camp-tab-proposed"></span></button>
        <button type="button" role="tab" class="tab" data-camp-status="executed" aria-selected="false">Sent <span id="camp-tab-executed"></span></button>
        <button type="button" role="tab" class="tab" data-camp-status="cancelled" aria-selected="false">Cancelled <span id="camp-tab-cancelled"></span></button>
      </div>
      <input id="campaign-search" class="toolbar-search" type="search" placeholder="Search campaigns or owners…" aria-label="Search campaigns or owners" />
      <label class="home-caption" for="channel-filter">Channel:
        <select id="channel-filter" class="sort-select" aria-label="Filter by channel">
          <option value="">All channels</option>
          <option value="Email Sequence">Email Sequence</option>
          <option value="ABM Multi-touch">ABM Multi-touch</option>
          <option value="Executive Event">Executive Event</option>
          <option value="__none">No channel</option>
        </select>
      </label>
    </div>
    <table class="fields accounts-table">
      <caption>Campaigns ledger</caption>
      <thead><tr><th scope="col">Campaign</th><th scope="col">Channel</th><th scope="col">Owner</th><th scope="col" class="num">Audience</th><th scope="col" class="num">Reply rate</th><th scope="col" class="num">Pipeline influenced</th><th scope="col">Status</th><th scope="col" class="right">Actions</th></tr></thead>
      <tbody id="campaigns-tbody"></tbody>
    </table>
    <div class="rep-charts">
      <section class="record-card" aria-labelledby="camp-attr-title">
        <div class="record-head"><h2 id="camp-attr-title">Pipeline Attribution by Channel</h2><span class="home-caption" id="camp-attr-total"></span></div>
        <div class="funnel" id="camp-attribution"></div>
      </section>
      <section class="record-card" aria-labelledby="camp-signals-title">
        <div class="record-head"><h2 id="camp-signals-title">Recent Signals</h2><span class="home-caption">From the inbox engine</span></div>
        <ul class="record-approvals" id="camp-signals"></ul>
      </section>
    </div>
  </section>

  <section class="view" id="view-campaign" hidden>
    <nav class="crumbs" aria-label="Breadcrumb">
      <button type="button" class="crumb-link" id="campaign-back">Campaigns</button>
      <span aria-hidden="true">/</span>
      <span id="campaign-crumb">Campaign</span>
    </nav>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <div class="detail-badges">
            <h1 id="campaign-name" tabindex="-1">Campaign</h1>
            <span class="deal-badge" id="campaign-status-badge">–</span>
            <span class="deal-badge" id="campaign-channel-badge">–</span>
          </div>
          <p class="page-sub" id="campaign-meta"></p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn primary" id="campaign-action-btn" hidden>Approve &amp; send</button>
        </div>
      </div>
    </header>
    <p class="status" id="campaign-detail-status" role="status">Loading campaign…</p>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Enrolled Contacts</span></div>
        <p class="stat-num" id="campd-kpi-enrolled">–</p>
        <div class="kpi-foot"><span id="campd-kpi-enrolled-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Reply Rate</span></div>
        <p class="stat-num" id="campd-kpi-reply">–</p>
        <div class="kpi-foot"><span>Replied of enrolled</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Replied</span></div>
        <p class="stat-num" id="campd-kpi-replied">–</p>
        <div class="kpi-foot"><span>Positive engagement</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Pipeline Influenced</span></div>
        <p class="stat-num" id="campd-kpi-pipeline">–</p>
        <div class="kpi-foot"><span>Open deals on touched accounts</span></div>
      </div>
    </div>
    <div class="record-grid">
      <div class="record-main">
        <section class="record-card" aria-labelledby="campaign-seq-title">
          <div class="record-head"><h2 id="campaign-seq-title">Sequence &amp; outcome attribution</h2><span class="home-caption" id="campaign-seq-caption"></span></div>
          <div class="brief-body" id="campaign-steps"></div>
        </section>
        <section class="record-card" aria-labelledby="campaign-recipients-title">
          <div class="record-head"><h2 id="campaign-recipients-title">Contact engagement</h2></div>
          <table class="fields accounts-table">
            <caption>Campaign recipients</caption>
            <thead><tr><th scope="col">Contact</th><th scope="col">Account</th><th scope="col">Send status</th><th scope="col">Outcome</th><th scope="col">Engagement</th><th scope="col">Last activity</th></tr></thead>
            <tbody id="campaign-recipients"></tbody>
          </table>
        </section>
      </div>
      <aside class="record-side">
        <section class="record-card" aria-labelledby="campaign-opps-title">
          <div class="record-head"><h2 id="campaign-opps-title">Linked opportunities</h2><span class="home-caption" id="campaign-opps-count"></span></div>
          <ul class="record-approvals" id="campaign-opps"></ul>
        </section>
        <section class="record-card" aria-labelledby="campaign-guardrails-title">
          <div class="record-head"><h2 id="campaign-guardrails-title">Guardrails &amp; attribution</h2></div>
          <dl class="signal-list" id="campaign-guardrails"></dl>
        </section>
      </aside>
    </div>
  </section>

  <section class="view" id="view-warroom" hidden>
    <nav class="crumbs" aria-label="Breadcrumb">
      <button type="button" class="crumb-link" id="warroom-back">Dashboard</button>
      <span aria-hidden="true">/</span>
      <span>Renewal War Room</span>
    </nav>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <div class="detail-badges">
            <h1 tabindex="-1">Quarter-End Renewal War Room</h1>
            <span class="deal-badge warn" id="warroom-days">–</span>
          </div>
          <p class="page-sub">Monitor at-risk renewals, stakeholder alignment, open blockers, and one-click escalations.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="warroom-export">Export brief</button>
          <button type="button" class="btn primary" id="warroom-escalate">Trigger escalation play</button>
        </div>
      </div>
    </header>
    <p class="banner" id="warroom-banner" role="status" hidden></p>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Renewals in Window</span></div>
        <p class="stat-num" id="war-kpi-window">–</p>
        <div class="kpi-foot"><span id="war-kpi-window-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Committed · On Track</span></div>
        <p class="stat-num" id="war-kpi-ontrack">–</p>
        <div class="kpi-foot"><span id="war-kpi-ontrack-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">At Risk · Blocked</span></div>
        <p class="stat-num" id="war-kpi-atrisk">–</p>
        <div class="kpi-foot"><span id="war-kpi-atrisk-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Open Blockers</span></div>
        <p class="stat-num" id="war-kpi-blockers">–</p>
        <div class="kpi-foot"><span>Across the renewal window</span></div>
      </div>
    </div>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Renewal health filter" id="warroom-tabs">
        <button type="button" role="tab" class="tab" data-war-health="" aria-selected="true">All</button>
        <button type="button" role="tab" class="tab" data-war-health="At Risk" aria-selected="false">At Risk</button>
        <button type="button" role="tab" class="tab" data-war-health="On Track" aria-selected="false">On Track</button>
      </div>
      <input id="warroom-search" class="toolbar-search" type="search" placeholder="Search accounts, reps, or blockers…" aria-label="Search accounts, reps, or blockers" />
    </div>
    <p class="status" id="warroom-status" role="status">Loading renewals…</p>
    <table class="fields accounts-table">
      <caption>Renewals ledger</caption>
      <thead><tr><th scope="col">Account &amp; play</th><th scope="col">Owner</th><th scope="col">Renewal date</th><th scope="col">Active blocker</th><th scope="col" class="num">Renewal ARR</th><th scope="col">Status</th></tr></thead>
      <tbody id="warroom-tbody"></tbody>
    </table>
    <div class="record-grid">
      <section class="record-card" aria-labelledby="playbook-title">
        <div class="record-head"><h2 id="playbook-title">Stakeholder alignment</h2><span class="home-caption" id="playbook-badge"></span></div>
        <div class="brief-body" id="playbook-body">
          <p class="empty">Select a renewal to see its alignment playbook.</p>
        </div>
      </section>
      <aside class="record-side">
        <section class="record-card" aria-labelledby="war-cadence-title">
          <div class="record-head"><h2 id="war-cadence-title">Close cadence</h2></div>
          <dl class="signal-list" id="warroom-cadence"></dl>
        </section>
      </aside>
    </div>
  </section>

  <section class="view" id="view-cases" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Cases</h1>
          <p class="page-sub">Customer support cases linked to accounts, with status and priority tracked on the record.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn primary" id="case-new-btn">New case</button>
        </div>
      </div>
    </header>
    <section class="composer" id="case-create-form" hidden aria-label="Create case">
      <h2 style="margin-top:0">New case</h2>
      <label for="case-subject">Subject</label>
      <input id="case-subject" type="text" />
      <label for="case-description">Description</label>
      <textarea id="case-description"></textarea>
      <label for="case-account">Account (optional)</label>
      <select id="case-account" class="stage-move"></select>
      <label for="case-priority">Priority</label>
      <select id="case-priority" class="stage-move">
        <option value="low">Low</option><option value="medium" selected>Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
      </select>
      <div class="actions">
        <button type="button" class="btn primary" id="case-create-btn">Create case</button>
        <button type="button" class="btn" id="case-create-cancel">Cancel</button>
      </div>
      <p class="status" id="case-create-status" role="status"></p>
    </section>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Case status filter" id="case-status-tabs">
        <button type="button" role="tab" class="tab" data-case-status="" aria-selected="true">All</button>
        <button type="button" role="tab" class="tab" data-case-status="new" aria-selected="false">New</button>
        <button type="button" role="tab" class="tab" data-case-status="in_progress" aria-selected="false">In progress</button>
        <button type="button" role="tab" class="tab" data-case-status="resolved" aria-selected="false">Resolved</button>
        <button type="button" role="tab" class="tab" data-case-status="closed" aria-selected="false">Closed</button>
      </div>
      <input id="cases-search" class="toolbar-search" type="search" placeholder="Search subject or account…" aria-label="Search cases" />
    </div>
    <p class="status" id="cases-status" role="status">Loading cases…</p>
    <table class="fields accounts-table">
      <caption>Cases ledger</caption>
      <thead><tr><th scope="col">Subject</th><th scope="col">Account</th><th scope="col">Priority</th><th scope="col">Status</th><th scope="col">Updated</th></tr></thead>
      <tbody id="cases-tbody"></tbody>
    </table>
    <section class="record-card" id="case-detail" hidden aria-label="Case detail">
      <div class="record-head"><h2 id="case-detail-title">–</h2><span class="home-caption" id="case-detail-account"></span></div>
      <div class="brief-body">
        <div class="form-grid">
          <div><label for="case-detail-status-select">Status</label>
            <select id="case-detail-status-select" class="stage-move">
              <option value="new">New</option><option value="in_progress">In progress</option><option value="awaiting_customer">Awaiting customer</option><option value="resolved">Resolved</option><option value="closed">Closed</option>
            </select></div>
          <div><label for="case-detail-priority-select">Priority</label>
            <select id="case-detail-priority-select" class="stage-move">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
            </select></div>
        </div>
        <label for="case-resolution">Resolution</label>
        <textarea id="case-resolution"></textarea>
        <div class="actions">
          <button type="button" class="btn primary" id="case-save-btn">Save changes</button>
          <button type="button" class="btn" id="case-close-detail">Close</button>
        </div>
        <p class="status" id="case-save-status" role="status"></p>
        <h3>Field provenance</h3>
        <table class="fields record-fields">
          <caption>Case field values with provenance</caption>
          <thead><tr><th scope="col">Field</th><th scope="col">Value</th><th scope="col">Source &amp; confidence</th></tr></thead>
          <tbody id="case-detail-fields"></tbody>
        </table>
      </div>
    </section>
  </section>

  <section class="view" id="view-leads" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Leads</h1>
          <p class="page-sub">Unqualified contacts and companies captured from your channels. Converting a lead creates the account, contact, and optionally a deal.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn primary" id="lead-new-btn">New lead</button>
        </div>
      </div>
    </header>
    <section class="composer" id="lead-create-form" hidden aria-label="Create lead">
      <h2 style="margin-top:0">New lead</h2>
      <div class="form-grid">
        <div><label for="lead-first">First name</label><input id="lead-first" type="text" /></div>
        <div><label for="lead-last">Last name</label><input id="lead-last" type="text" /></div>
        <div><label for="lead-company">Company</label><input id="lead-company" type="text" /></div>
        <div><label for="lead-email">Email</label><input id="lead-email" type="email" /></div>
        <div><label for="lead-title">Title</label><input id="lead-title" type="text" /></div>
        <div><label for="lead-source">Source</label><input id="lead-source" type="text" placeholder="Website, referral, event…" /></div>
      </div>
      <label for="lead-description">Notes</label>
      <textarea id="lead-description"></textarea>
      <div class="actions">
        <button type="button" class="btn primary" id="lead-create-btn">Create lead</button>
        <button type="button" class="btn" id="lead-create-cancel">Cancel</button>
      </div>
      <p class="status" id="lead-create-status" role="status"></p>
    </section>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Lead status filter" id="lead-status-tabs">
        <button type="button" role="tab" class="tab" data-lead-status="" aria-selected="true">All</button>
        <button type="button" role="tab" class="tab" data-lead-status="new" aria-selected="false">New</button>
        <button type="button" role="tab" class="tab" data-lead-status="in_process" aria-selected="false">In process</button>
        <button type="button" role="tab" class="tab" data-lead-status="converted" aria-selected="false">Converted</button>
        <button type="button" role="tab" class="tab" data-lead-status="dead" aria-selected="false">Dead</button>
      </div>
      <input id="leads-search" class="toolbar-search" type="search" placeholder="Search name, company, or email…" aria-label="Search leads" />
    </div>
    <p class="status" id="leads-status" role="status">Loading leads…</p>
    <table class="fields accounts-table">
      <caption>Leads ledger</caption>
      <thead><tr><th scope="col">Lead</th><th scope="col">Company</th><th scope="col">Email</th><th scope="col">Source</th><th scope="col">Status</th><th scope="col">Created</th></tr></thead>
      <tbody id="leads-tbody"></tbody>
    </table>
    <section class="record-card" id="lead-detail" hidden aria-label="Lead detail">
      <div class="record-head"><h2 id="lead-detail-title">–</h2><span class="home-caption" id="lead-detail-converted"></span></div>
      <div class="brief-body">
        <div class="form-grid">
          <div><label for="lead-detail-status">Status</label>
            <select id="lead-detail-status" class="stage-move">
              <option value="new">New</option><option value="in_process">In process</option><option value="converted">Converted</option><option value="recycled">Recycled</option><option value="dead">Dead</option>
            </select></div>
          <div><label for="lead-detail-source">Source</label><input id="lead-detail-source" type="text" /></div>
        </div>
        <label for="lead-detail-description">Notes</label>
        <textarea id="lead-detail-description"></textarea>
        <div class="actions">
          <button type="button" class="btn primary" id="lead-save-btn">Save changes</button>
          <button type="button" class="btn" id="lead-convert-btn">Convert lead</button>
          <button type="button" class="btn" id="lead-close-detail">Close</button>
        </div>
        <p class="status" id="lead-save-status" role="status"></p>
        <h3>Field provenance</h3>
        <table class="fields record-fields">
          <caption>Lead field values with provenance</caption>
          <thead><tr><th scope="col">Field</th><th scope="col">Value</th><th scope="col">Source &amp; confidence</th></tr></thead>
          <tbody id="lead-detail-fields"></tbody>
        </table>
      </div>
    </section>
  </section>

  <section class="view" id="view-contracts" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Contracts</h1>
          <p class="page-sub">Customer contracts with value, term, and status tracked on the record.</p>
        </div>
        <div class="dash-toolbar"><button type="button" class="btn primary" id="contract-new-btn">New contract</button></div>
      </div>
    </header>
    <section class="composer" id="contract-create-form" hidden aria-label="Create contract">
      <h2 style="margin-top:0">New contract</h2>
      <label for="contract-name">Contract name</label><input id="contract-name" type="text" />
      <label for="contract-account">Account</label><select id="contract-account" class="stage-move"></select>
      <label for="contract-value">Value (USD)</label><input id="contract-value" type="number" min="0" step="any" />
      <div class="form-grid">
        <div><label for="contract-start">Start date</label><input id="contract-start" type="date" /></div>
        <div><label for="contract-end">End date</label><input id="contract-end" type="date" /></div>
      </div>
      <div class="actions">
        <button type="button" class="btn primary" id="contract-create-btn">Create contract</button>
        <button type="button" class="btn" id="contract-create-cancel">Cancel</button>
      </div>
      <p class="status" id="contract-create-status" role="status"></p>
    </section>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Contract status filter" id="contract-tabs">
        <button type="button" role="tab" class="tab" data-filter="" aria-selected="true">All</button>
        <button type="button" role="tab" class="tab" data-filter="draft" aria-selected="false">Draft</button>
        <button type="button" role="tab" class="tab" data-filter="active" aria-selected="false">Active</button>
        <button type="button" role="tab" class="tab" data-filter="expiring" aria-selected="false">Expiring</button>
        <button type="button" role="tab" class="tab" data-filter="expired" aria-selected="false">Expired</button>
        <button type="button" role="tab" class="tab" data-filter="terminated" aria-selected="false">Terminated</button>
      </div>
      <input id="contracts-search" class="toolbar-search" type="search" placeholder="Search contract or account…" aria-label="Search contracts" />
    </div>
    <p class="status" id="contracts-status" role="status">Loading contracts…</p>
    <table class="fields accounts-table">
      <caption>Contracts ledger</caption>
      <thead><tr><th scope="col">Contract</th><th scope="col">Account</th><th scope="col" class="num">Value</th><th scope="col">Term</th><th scope="col">Status</th></tr></thead>
      <tbody id="contracts-tbody"></tbody>
    </table>
  </section>

  <section class="view" id="view-documents" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Documents</h1>
          <p class="page-sub">Proposals, contracts, security packets, and SOWs linked to accounts and deals - metadata and links, with provenance.</p>
        </div>
        <div class="dash-toolbar"><button type="button" class="btn primary" id="document-new-btn">New document</button></div>
      </div>
    </header>
    <section class="composer" id="document-create-form" hidden aria-label="Create document">
      <h2 style="margin-top:0">New document</h2>
      <label for="document-title">Title</label><input id="document-title" type="text" />
      <label for="document-kind">Kind</label>
      <select id="document-kind" class="stage-move">
        <option value="proposal">Proposal</option><option value="contract">Contract</option><option value="security">Security packet</option><option value="sow">SOW</option><option value="invoice">Invoice</option><option value="other">Other</option>
      </select>
      <label for="document-account">Account (optional)</label><select id="document-account" class="stage-move"></select>
      <label for="document-url">Link (optional)</label><input id="document-url" type="url" placeholder="https://…" />
      <label for="document-notes">Notes</label><textarea id="document-notes"></textarea>
      <div class="actions">
        <button type="button" class="btn primary" id="document-create-btn">Create document</button>
        <button type="button" class="btn" id="document-create-cancel">Cancel</button>
      </div>
      <p class="status" id="document-create-status" role="status"></p>
    </section>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Document kind filter" id="document-tabs">
        <button type="button" role="tab" class="tab" data-filter="" aria-selected="true">All</button>
        <button type="button" role="tab" class="tab" data-filter="proposal" aria-selected="false">Proposals</button>
        <button type="button" role="tab" class="tab" data-filter="contract" aria-selected="false">Contracts</button>
        <button type="button" role="tab" class="tab" data-filter="security" aria-selected="false">Security</button>
        <button type="button" role="tab" class="tab" data-filter="sow" aria-selected="false">SOWs</button>
      </div>
      <input id="documents-search" class="toolbar-search" type="search" placeholder="Search title or account…" aria-label="Search documents" />
    </div>
    <p class="status" id="documents-status" role="status">Loading documents…</p>
    <div class="filter-row">
      <div class="filter-left">
        <label class="home-caption" for="doc-folder-filter">Folder:
          <select id="doc-folder-filter" class="sort-select" aria-label="Filter by folder"><option value="">All folders</option></select>
        </label>
        <input id="doc-folder-name" type="text" placeholder="New folder name" aria-label="New folder name" style="min-width:160px" />
        <button type="button" class="btn" id="doc-folder-create-btn">Create folder</button>
      </div>
    </div>
    <table class="fields accounts-table">
      <caption>Documents ledger</caption>
      <thead><tr><th scope="col">Document</th><th scope="col">Account</th><th scope="col">Kind</th><th scope="col">Link</th><th scope="col">Status</th><th scope="col">Folder</th><th scope="col">History</th></tr></thead>
      <tbody id="documents-tbody"></tbody>
    </table>
    <div id="doc-history" class="record-card" hidden>
      <div class="record-head"><h2 id="doc-history-title">Version history</h2></div>
      <div class="brief-body" id="doc-history-body"></div>
    </div>
  </section>

  <section class="view" id="view-targets" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Targets</h1>
          <p class="page-sub">Prospect companies and people to work before they become leads. Converting a target captures it as a lead.</p>
        </div>
        <div class="dash-toolbar"><button type="button" class="btn primary" id="target-new-btn">New target</button></div>
      </div>
    </header>
    <section class="composer" id="target-create-form" hidden aria-label="Create target">
      <h2 style="margin-top:0">New target</h2>
      <div class="form-grid">
        <div><label for="target-first">First name</label><input id="target-first" type="text" /></div>
        <div><label for="target-last">Last name</label><input id="target-last" type="text" /></div>
        <div><label for="target-company">Company</label><input id="target-company" type="text" /></div>
        <div><label for="target-email">Email</label><input id="target-email" type="email" /></div>
        <div><label for="target-title">Title</label><input id="target-title" type="text" /></div>
      </div>
      <div class="actions">
        <button type="button" class="btn primary" id="target-create-btn">Create target</button>
        <button type="button" class="btn" id="target-create-cancel">Cancel</button>
      </div>
      <p class="status" id="target-create-status" role="status"></p>
    </section>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Target status filter" id="target-tabs">
        <button type="button" role="tab" class="tab" data-filter="" aria-selected="true">All</button>
        <button type="button" role="tab" class="tab" data-filter="new" aria-selected="false">New</button>
        <button type="button" role="tab" class="tab" data-filter="contacted" aria-selected="false">Contacted</button>
        <button type="button" role="tab" class="tab" data-filter="converted" aria-selected="false">Converted</button>
        <button type="button" role="tab" class="tab" data-filter="dead" aria-selected="false">Dead</button>
      </div>
      <input id="targets-search" class="toolbar-search" type="search" placeholder="Search name, company, or email…" aria-label="Search targets" />
    </div>
    <p class="status" id="targets-status" role="status">Loading targets…</p>
    <table class="fields accounts-table">
      <caption>Targets ledger</caption>
      <thead><tr><th scope="col">Target</th><th scope="col">Company</th><th scope="col">Email</th><th scope="col">Status</th><th scope="col" class="right">Action</th></tr></thead>
      <tbody id="targets-tbody"></tbody>
    </table>
  </section>

  <section class="view" id="view-quotes" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Quotes</h1>
          <p class="page-sub">Priced quotes from the catalog with a review lifecycle and approval routing.</p>
        </div>
        <div class="dash-toolbar"><button type="button" class="btn primary" id="quote-new-btn">New quote</button></div>
      </div>
    </header>
    <section class="composer" id="quote-create-form" hidden aria-label="Create quote">
      <h2 style="margin-top:0">New quote</h2>
      <label for="quote-account">Account (optional)</label><select id="quote-account" class="stage-move"></select>
      <label for="quote-deal">Deal (optional)</label><select id="quote-deal" class="stage-move"></select>
      <label for="quote-product">Product</label><select id="quote-product" class="stage-move"></select>
      <label for="quote-qty">Quantity</label><input id="quote-qty" type="number" min="1" step="1" value="1" />
      <div class="actions"><button type="button" class="btn" id="quote-add-line">Add line</button></div>
      <ul class="rows" id="quote-lines"></ul>
      <div class="form-grid">
        <div><label for="quote-discount">Discount %</label><input id="quote-discount" type="number" min="0" max="100" step="any" value="0" /></div>
        <div><label for="quote-valid">Valid until</label><input id="quote-valid" type="date" /></div>
      </div>
      <p class="hint" id="quote-total">Total: $0</p>
      <div class="actions"><button type="button" class="btn primary" id="quote-create-btn">Create quote</button></div>
      <p class="status" id="quote-create-status" role="status"></p>
    </section>
    <div class="toolbar-card">
      <div class="tabs" role="tablist" aria-label="Quote status filter" id="quote-tabs">
        <button type="button" role="tab" class="tab" data-filter="" aria-selected="true">All</button>
        <button type="button" role="tab" class="tab" data-filter="draft" aria-selected="false">Draft</button>
        <button type="button" role="tab" class="tab" data-filter="in_review" aria-selected="false">In review</button>
        <button type="button" role="tab" class="tab" data-filter="approved" aria-selected="false">Approved</button>
        <button type="button" role="tab" class="tab" data-filter="sent" aria-selected="false">Sent</button>
        <button type="button" role="tab" class="tab" data-filter="accepted" aria-selected="false">Accepted</button>
      </div>
      <input id="quotes-search" class="toolbar-search" type="search" placeholder="Search quote, account, or deal…" aria-label="Search quotes" />
    </div>
    <p class="status" id="quotes-status" role="status">Loading quotes…</p>
    <table class="fields accounts-table">
      <caption>Quotes ledger</caption>
      <thead><tr><th scope="col">Quote</th><th scope="col">Account &amp; deal</th><th scope="col" class="num">Total</th><th scope="col" class="num">Discount</th><th scope="col">Valid until</th><th scope="col">Status</th></tr></thead>
      <tbody id="quotes-tbody"></tbody>
    </table>
    <section class="record-card" id="quote-detail" hidden aria-label="Quote detail">
      <div class="record-head"><h2 id="quote-detail-title">–</h2><span class="home-caption" id="quote-detail-status"></span></div>
      <div class="brief-body">
        <p class="acct-meta" id="quote-detail-meta"></p>
        <table class="fields accounts-table">
          <caption>Line items</caption>
          <thead><tr><th scope="col">Product</th><th scope="col" class="num">Qty</th><th scope="col" class="num">Unit price</th><th scope="col" class="num">Line total</th></tr></thead>
          <tbody id="quote-detail-lines"></tbody>
        </table>
        <dl class="signal-list" id="quote-detail-totals"></dl>
        <div class="form-grid">
          <div><label for="quote-detail-status-select">Move to status</label><select id="quote-detail-status-select" class="stage-move"></select></div>
          <div><label for="quote-detail-discount">Discount %</label><input id="quote-detail-discount" type="number" min="0" max="100" step="any" /></div>
        </div>
        <div class="actions">
          <button type="button" class="btn primary" id="quote-update-btn">Save changes</button>
          <button type="button" class="btn" id="quote-submit-btn">Submit for approval</button>
          <button type="button" class="btn" id="quote-close-detail">Close</button>
        </div>
        <p class="status" id="quote-detail-msg" role="status"></p>
      </div>
    </section>
  </section>

  <section class="view" id="view-accounts" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Accounts</h1>
          <p class="page-sub">Enterprise accounts, deal pipeline, and verified source provenance.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="accounts-export-btn">Export CSV</button>
          <button type="button" class="btn primary" id="account-new-btn">New account</button>
        </div>
      </div>
    </header>
    <section class="composer" id="account-create-form" hidden aria-label="Create account">
      <h2 style="margin-top:0">New account</h2>
      <label for="new-account-name">Account name</label>
      <input id="new-account-name" type="text" />
      <div class="actions">
        <button type="button" class="btn primary" id="account-create-btn">Create account</button>
        <button type="button" class="btn" id="account-create-cancel">Cancel</button>
      </div>
      <p class="status" id="account-create-status" role="status"></p>
    </section>
    <div class="toolbar-card">
      <input id="accounts-search" class="toolbar-search" type="search" placeholder="Search accounts…" aria-label="Search accounts" />
      <label class="home-caption" for="accounts-owner">Owner:
        <select id="accounts-owner" class="sort-select" aria-label="Filter by owner">
          <option value="">All owners</option>
        </select>
      </label>
      <label class="home-caption" for="accounts-sort">Sort:
        <select id="accounts-sort" class="sort-select" aria-label="Sort accounts">
          <option value="pipeline">Pipeline value</option>
          <option value="name">Account name (A–Z)</option>
          <option value="health">Health status</option>
        </select>
      </label>
      <div class="filter-pills" role="group" aria-label="Filter by segment" id="accounts-segment-pills">
        <button type="button" class="pill" data-segment="" aria-pressed="true">All</button>
        <button type="button" class="pill" data-segment="enterprise" aria-pressed="false">Enterprise</button>
        <button type="button" class="pill" data-segment="mid_market" aria-pressed="false">Mid-Market</button>
        <button type="button" class="pill" data-segment="smb" aria-pressed="false">SMB</button>
      </div>
      <div class="filter-pills" role="group" aria-label="Filter by health" id="accounts-health-pills">
        <button type="button" class="pill" data-health="" aria-pressed="true">All</button>
        <button type="button" class="pill" data-health="healthy" aria-pressed="false">Healthy</button>
        <button type="button" class="pill" data-health="at_risk" aria-pressed="false">At Risk</button>
      </div>
    </div>
    <div class="summary-strip" aria-label="Account totals">
      <span class="summary-item"><span class="summary-num" id="accounts-sum-total">–</span>Total accounts</span>
      <span class="summary-item"><span class="summary-num" id="accounts-sum-pipeline">–</span>Active pipeline</span>
      <span class="summary-item"><span class="summary-num" id="accounts-sum-healthy">–</span>Healthy</span>
      <span class="summary-item"><span class="summary-num" id="accounts-sum-at-risk">–</span>At Risk</span>
    </div>
    <p class="status" id="accounts-status" role="status">Loading accounts…</p>
    <table class="fields accounts-table">
      <caption>Accounts ledger</caption>
      <thead><tr><th scope="col">Account</th><th scope="col">Owner</th><th scope="col">Stage / Active deals</th><th scope="col" class="num">Pipeline value</th><th scope="col">Health</th><th scope="col">Last activity</th><th scope="col" class="right">Action</th></tr></thead>
      <tbody id="accounts"></tbody>
    </table>
    <div class="pager">
      <button type="button" class="btn" id="accounts-prev">Previous</button>
      <span class="status" id="accounts-count" role="status"></span>
      <button type="button" class="btn" id="accounts-next">Next</button>
    </div>
  </section>

  <section class="view" id="view-account" hidden>
    <nav class="crumbs" aria-label="Breadcrumb">
      <button type="button" class="crumb-link" id="account-back">Accounts</button>
      <span aria-hidden="true">/</span>
      <span id="account-crumb-current">Account</span>
    </nav>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 id="account-name" tabindex="-1">Account</h1>
          <p class="page-sub" id="account-meta"></p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="account-export-btn">Export</button>
          <button type="button" class="btn" id="account-edit-btn">Edit account</button>
          <button type="button" class="btn primary" id="account-new-deal-btn">New deal</button>
        </div>
      </div>
    </header>
    <p class="status" id="account-status" role="status"></p>
    <div class="summary-strip" aria-label="Account summary">
      <span class="summary-item"><span class="summary-num" id="acct-sum-pipeline">–</span>Active pipeline</span>
      <span class="summary-item"><span class="summary-num" id="acct-sum-deals">–</span>Active deals</span>
      <span class="summary-item"><span class="summary-num" id="acct-sum-owner">–</span>Account owner</span>
      <span class="summary-item"><span class="summary-num" id="acct-sum-verified">–</span><span id="acct-sum-verified-label">Last verified</span></span>
    </div>
    <div class="record-grid">
      <div class="record-main">
        <section class="record-card" aria-labelledby="record-deals-title">
          <div class="record-head"><h2 id="record-deals-title">Active deals</h2><span class="home-caption" id="record-deals-count"></span></div>
          <ul class="record-deal-list" id="record-deals"></ul>
        </section>
        <section class="record-card" aria-labelledby="record-fields-title">
          <div class="record-head"><h2 id="record-fields-title">Field provenance</h2><span class="home-caption">Verified ledger</span></div>
          <table class="fields record-fields">
            <caption>Field values with provenance</caption>
            <thead><tr><th scope="col">Field</th><th scope="col">Value</th><th scope="col">Source &amp; confidence</th></tr></thead>
            <tbody id="account-fields"></tbody>
          </table>
        </section>
      </div>
      <aside class="record-side" aria-label="Related information">
        <section class="record-card" aria-labelledby="record-approvals-title">
          <div class="record-head"><h2 id="record-approvals-title">Pending approvals</h2></div>
          <ul class="record-approvals" id="record-approvals"></ul>
        </section>
        <section class="record-card" aria-labelledby="record-people-title">
          <div class="record-head"><h2 id="record-people-title">Key contacts</h2></div>
          <ul class="accounts" id="record-people"></ul>
        </section>
        <section class="record-card" aria-labelledby="record-activity-title">
          <div class="record-head"><h2 id="record-activity-title">Recent activity</h2></div>
          <ul class="rows" id="record-activity"></ul>
        </section>
      </aside>
    </div>
    <div class="modal" id="account-edit-modal" hidden role="dialog" aria-modal="true" aria-labelledby="account-edit-title">
      <div class="modal-box">
        <div class="modal-head">
          <h2 id="account-edit-title">Edit account</h2>
          <button type="button" class="icon-btn" id="account-edit-close" aria-label="Close">Close</button>
        </div>
        <div class="modal-body">
          <label for="edit-account-name">Account name</label>
          <input id="edit-account-name" type="text" />
          <div class="form-grid">
            <div><label for="edit-account-domain">Domain</label><input id="edit-account-domain" type="text" /></div>
            <div><label for="edit-account-segment">Segment</label>
              <select id="edit-account-segment" class="stage-move">
                <option value="">No segment</option>
                <option value="enterprise">Enterprise</option>
                <option value="mid_market">Mid-Market</option>
                <option value="smb">SMB</option>
              </select>
            </div>
            <div><label for="edit-account-owner">Account owner</label><select id="edit-account-owner" class="stage-move"><option value="">Unassigned</option></select></div>
            <div><label for="edit-account-revenue">Annual revenue (USD)</label><input id="edit-account-revenue" type="number" min="0" /></div>
            <div><label for="edit-account-headcount">Headcount</label><input id="edit-account-headcount" type="number" min="0" /></div>
            <div><label for="edit-account-tier">Billing tier</label><input id="edit-account-tier" type="text" /></div>
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn" id="account-edit-cancel">Cancel</button>
          <button type="button" class="btn primary" id="account-edit-save">Save changes</button>
        </div>
      </div>
    </div>
  </section>

  <section class="view" id="view-deal" hidden>
    <nav class="crumbs" aria-label="Breadcrumb">
      <button type="button" class="crumb-link" id="deal-back">Pipeline</button>
      <span aria-hidden="true">/</span>
      <span id="deal-crumb-account">Deal</span>
    </nav>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <div class="detail-badges">
            <h1 id="deal-name" tabindex="-1">Deal</h1>
            <span class="deal-badge warn" id="deal-approval-badge" hidden>Approval due</span>
            <span class="deal-badge" id="deal-prob-badge">–</span>
          </div>
          <p class="page-sub" id="deal-meta"></p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="deal-edit-btn">Edit deal</button>
          <button type="button" class="btn" id="deal-simulate-btn">Simulate terms</button>
          <button type="button" class="btn" id="deal-approvals-btn">Open approvals</button>
        </div>
      </div>
      <div class="stage-bar" id="deal-stage-bar" role="group" aria-label="Deal stage progression"></div>
    </header>
    <p class="status" id="deal-status" role="status">Loading deal…</p>
    <div class="deal-grid">
      <div class="deal-main">
        <section class="record-card" aria-labelledby="deal-summary-title">
          <div class="record-head"><h2 id="deal-summary-title">Deal summary</h2><span class="home-caption" id="deal-quote-note"></span></div>
          <div class="deal-metrics">
            <div class="deal-metric"><div class="metric-label">Amount</div><div class="metric-value" id="deal-metric-amount">–</div></div>
            <div class="deal-metric"><div class="metric-label">Win probability</div><div class="metric-value" id="deal-metric-prob">–</div></div>
            <div class="deal-metric"><div class="metric-label">Risk</div><div class="metric-value" id="deal-metric-risk">–</div></div>
            <div class="deal-metric"><div class="metric-label">Days since reply</div><div class="metric-value" id="deal-metric-reply">–</div></div>
          </div>
        </section>
        <section class="record-card" aria-labelledby="deal-fields-title">
          <div class="record-head"><h2 id="deal-fields-title">Deal fields with provenance</h2><span class="home-caption">Verified ledger</span></div>
          <table class="fields record-fields">
            <caption>Deal field values with provenance</caption>
            <thead><tr><th scope="col">Field</th><th scope="col">Value</th><th scope="col">Source &amp; confidence</th></tr></thead>
            <tbody id="deal-fields"></tbody>
          </table>
        </section>
        <section class="record-card" aria-labelledby="deal-approvals-title">
          <div class="record-head"><h2 id="deal-approvals-title">Deal desk &amp; approval gates</h2><button type="button" class="crumb-link" id="deal-view-approvals">View in Approvals</button></div>
          <ul class="record-approvals" id="deal-approvals"></ul>
        </section>
        <section class="record-card" aria-labelledby="deal-activity-title">
          <div class="record-head"><h2 id="deal-activity-title">Activity ledger</h2></div>
          <ul class="rows" id="deal-activity"></ul>
        </section>
      </div>
      <aside class="deal-side" aria-label="Deal context">
        <section class="record-card nba-card" aria-labelledby="deal-nba-title">
          <div class="record-head"><h2 id="deal-nba-title">Next best action</h2></div>
          <div class="nba-body" id="deal-nba"></div>
        </section>
        <section class="record-card" aria-labelledby="deal-contacts-title">
          <div class="record-head"><h2 id="deal-contacts-title">Stakeholders</h2><span class="home-caption" id="deal-contacts-count"></span></div>
          <ul class="accounts" id="deal-contacts"></ul>
        </section>
        <section class="record-card" aria-labelledby="deal-account-title">
          <div class="record-head"><h2 id="deal-account-title">Account snapshot</h2></div>
          <div class="snapshot-body" id="deal-account"></div>
        </section>
      </aside>
    </div>
    <div class="modal" id="deal-edit-modal" hidden role="dialog" aria-modal="true" aria-labelledby="deal-edit-title">
      <div class="modal-box">
        <div class="modal-head">
          <h2 id="deal-edit-title">Edit deal</h2>
          <button type="button" class="icon-btn" id="deal-edit-close" aria-label="Close">Close</button>
        </div>
        <div class="modal-body">
          <label for="edit-deal-name">Deal name</label>
          <input id="edit-deal-name" type="text" />
          <div class="form-grid">
            <div><label for="edit-deal-amount">Amount (USD)</label><input id="edit-deal-amount" type="number" min="0" step="any" /></div>
            <div><label for="edit-deal-contact">Contact email</label><input id="edit-deal-contact" type="email" /></div>
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn" id="deal-edit-cancel">Cancel</button>
          <button type="button" class="btn primary" id="deal-edit-save">Save changes</button>
        </div>
      </div>
    </div>
  </section>

  <section class="view" id="view-simulator" hidden>
    <nav class="crumbs" aria-label="Breadcrumb">
      <button type="button" class="crumb-link" id="sim-back">Pipeline</button>
      <span aria-hidden="true">/</span>
      <span>Deal Desk Simulator</span>
    </nav>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <div class="detail-badges">
            <h1 tabindex="-1">Deal Desk Simulator</h1>
            <span class="deal-badge" id="sim-account-pill">–</span>
          </div>
          <p class="page-sub">Model discount, contract length, and billing cadence against the live approval policy before submitting for approval.</p>
        </div>
        <div class="dash-toolbar">
          <button type="button" class="btn" id="sim-reset-btn">Reset</button>
          <button type="button" class="btn primary" id="sim-submit-btn">Submit for approval</button>
        </div>
      </div>
    </header>
    <p class="banner" id="sim-banner" role="status" hidden></p>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Net Annual Value</span></div>
        <p class="stat-num" id="sim-kpi-arr">–</p>
        <div class="kpi-foot"><span id="sim-kpi-arr-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Total Contract Value</span></div>
        <p class="stat-num" id="sim-kpi-tcv">–</p>
        <div class="kpi-foot"><span id="sim-kpi-tcv-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Approval Routing</span></div>
        <p class="stat-num" id="sim-kpi-route">–</p>
        <div class="kpi-foot"><span id="sim-kpi-route-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Largest Driver</span></div>
        <p class="stat-num" id="sim-kpi-driver">–</p>
        <div class="kpi-foot"><span>Against real policy thresholds</span></div>
      </div>
    </div>
    <div class="record-grid">
      <section class="record-card" aria-labelledby="sim-levers-title">
        <div class="record-head">
          <h2 id="sim-levers-title">Deal structure levers</h2>
          <select id="sim-deal" class="sort-select" aria-label="Select deal preset"></select>
        </div>
        <div class="brief-body">
          <label for="sim-list">List amount (USD)</label>
          <input id="sim-list" type="number" min="0" step="any" />
          <label for="sim-discount">Discount percentage <span class="ledger-id" id="sim-discount-readout">0.0%</span></label>
          <input id="sim-discount" type="range" min="0" max="30" step="0.5" value="0" />
          <div class="filter-pills" id="sim-discount-presets" role="group" aria-label="Discount presets">
            <button type="button" class="pill" data-val="0">0%</button>
            <button type="button" class="pill" data-val="8">8%</button>
            <button type="button" class="pill" data-val="12">12%</button>
            <button type="button" class="pill" data-val="18">18%</button>
            <button type="button" class="pill" data-val="25">25%</button>
          </div>
          <span class="home-caption">Contract term</span>
          <div class="filter-pills" id="sim-term-btns" role="group" aria-label="Contract term">
            <button type="button" class="pill" data-months="12" aria-pressed="true">12 months</button>
            <button type="button" class="pill" data-months="24" aria-pressed="false">24 months</button>
            <button type="button" class="pill" data-months="36" aria-pressed="false">36 months</button>
            <button type="button" class="pill" data-months="48" aria-pressed="false">48 months</button>
          </div>
          <span class="home-caption">Billing &amp; payment terms</span>
          <div class="filter-pills" id="sim-billing-btns" role="group" aria-label="Billing terms">
            <button type="button" class="pill" data-billing="annual" aria-pressed="true">Annual upfront</button>
            <button type="button" class="pill" data-billing="quarterly" aria-pressed="false">Quarterly</button>
            <button type="button" class="pill" data-billing="net60" aria-pressed="false">Net-60 deferred</button>
          </div>
        </div>
      </section>
      <aside class="record-side">
        <section class="record-card" aria-labelledby="sim-guardrails-title">
          <div class="record-head"><h2 id="sim-guardrails-title">Policy guardrails</h2><span class="home-caption">Live policy engine</span></div>
          <dl class="signal-list" id="sim-guardrails"></dl>
        </section>
        <section class="record-card" aria-labelledby="sim-breakdown-title">
          <div class="record-head"><h2 id="sim-breakdown-title">Quote breakdown</h2><span class="home-caption">USD</span></div>
          <dl class="signal-list" id="sim-breakdown"></dl>
        </section>
      </aside>
    </div>
  </section>

  <section class="view" id="view-inbox" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Action inbox</h1>
          <p class="page-sub">Prioritized follow-ups, deal alerts, and AI-drafted next actions ready for your review.</p>
        </div>
        <span class="audit-note" id="inbox-auto-note">Auto-triage active</span>
      </div>
      <div class="filter-row">
        <div class="filter-left">
          <div class="tabs" role="tablist" aria-label="Action category filter" id="inbox-tabs">
            <button type="button" role="tab" class="tab" data-inbox-cat="" aria-selected="true">All <span id="inbox-tab-all"></span></button>
            <button type="button" role="tab" class="tab" data-inbox-cat="urgent" aria-selected="false">Urgent <span id="inbox-tab-urgent"></span></button>
            <button type="button" role="tab" class="tab" data-inbox-cat="followup" aria-selected="false">Follow-ups <span id="inbox-tab-followup"></span></button>
            <button type="button" role="tab" class="tab" data-inbox-cat="alert" aria-selected="false">Alerts <span id="inbox-tab-alert"></span></button>
          </div>
          <input id="inbox-search" class="toolbar-search" type="search" placeholder="Search actions or accounts…" aria-label="Search actions or accounts" />
        </div>
      </div>
    </header>
    <div class="inbox-split">
      <section class="inbox-queue" aria-label="Prioritized action queue">
        <p class="status" id="inbox-status" role="status">Loading suggested actions…</p>
        <p class="banner" id="inbox-banner" role="status" hidden></p>
        <div class="inbox-items" id="inbox-list"></div>
        <div class="pager">
          <button type="button" class="btn" id="inbox-prev">Previous</button>
          <span class="status" id="inbox-count" role="status"></span>
          <button type="button" class="btn" id="inbox-next">Next</button>
        </div>
      </section>
      <section class="inbox-detail" aria-label="Selected action details">
        <div class="empty" id="inbox-detail-empty">Select an action from the queue to see details and draft a reply.</div>
        <div id="inbox-detail-content" hidden>
          <div class="detail-head">
            <div class="detail-head-main">
              <div class="detail-badges">
                <span class="chip" id="detail-badge"></span>
                <span class="detail-account" id="detail-account"></span>
              </div>
              <h2 id="detail-title"></h2>
            </div>
            <div class="detail-head-right">
              <div class="detail-value" id="detail-value"></div>
              <div class="detail-sub" id="detail-sub"></div>
            </div>
          </div>
          <div class="why-box">
            <div class="why-title">Why this surfaced</div>
            <p id="detail-context"></p>
          </div>
          <section class="composer inbox-composer" id="composer" hidden aria-label="Draft email">
            <p class="composer-context" id="composer-context"></p>
            <label for="draft-to">To</label>
            <input id="draft-to" type="email" />
            <label for="draft-subject">Subject</label>
            <input id="draft-subject" type="text" />
            <label for="draft-body">Suggested reply</label>
            <textarea id="draft-body"></textarea>
            <div class="actions" id="composer-actions">
              <button type="button" class="btn primary" id="draft-send">Review email</button>
              <button type="button" class="btn" id="draft-cancel">Cancel</button>
              <button type="button" class="btn" id="inbox-snooze">Snooze 1d</button>
              <button type="button" class="btn linkish" id="inbox-open-account" hidden>Open account →</button>
            </div>
            <p class="status" id="composer-status" role="status"></p>
            <div class="review-panel" id="review-panel" hidden>
              <h3>Review before sending</h3>
              <p id="review-text"></p>
              <p class="review-note">This sends immediately and cannot be unsent.</p>
              <div class="actions">
                <button type="button" class="btn primary" id="draft-confirm">Confirm send</button>
                <button type="button" class="btn" id="draft-back">Back to edit</button>
              </div>
            </div>
          </section>
          <div class="detail-activity">
            <h3>Recent deal activity</h3>
            <ul class="rows" id="inbox-activity"></ul>
          </div>
        </div>
      </section>
    </div>
  </section>

  <section class="view" id="view-approvals" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Approvals</h1>
          <p class="page-sub" id="approvals-sub">Pending and decided actions. Quotes over $100k and discounts over 20% need an approver before they can execute.</p>
        </div>
        <span class="audit-note">Ledger audit trail active</span>
      </div>
      <div class="filter-row">
        <div class="filter-left">
          <div class="tabs" role="tablist" aria-label="Approval status filter">
            <button type="button" role="tab" class="tab" data-approval-status="" aria-selected="false">All</button>
            <button type="button" role="tab" class="tab" data-approval-status="proposed" aria-selected="true">Pending <span id="approvals-tab-pending"></span></button>
            <button type="button" role="tab" class="tab" data-approval-status="approved" aria-selected="false">Approved</button>
            <button type="button" role="tab" class="tab" data-approval-status="executed" aria-selected="false">Executed</button>
            <button type="button" role="tab" class="tab" data-approval-status="rejected" aria-selected="false">Rejected</button>
          </div>
          <input id="approvals-search" class="top-search approval-search" type="search" placeholder="Search approvals or accounts…" aria-label="Search approvals or accounts" />
        </div>
        <label class="home-caption" for="approvals-sort">Sorted by:
          <select id="approvals-sort" class="sort-select" aria-label="Sort approvals">
            <option value="urgency" selected>Urgency &amp; Deal value</option>
            <option value="newest">Newest first</option>
            <option value="value">Highest deal value</option>
          </select>
        </label>
      </div>
    </header>
    <div class="approvals-workspace">
      <section class="approval-queue" aria-label="Approvals queue">
        <div class="bulk-bar" id="approvals-bulk" hidden>
          <label class="confirm-check"><input type="checkbox" id="approvals-select-all" /> <span>Select all</span></label>
          <span class="approval-meta" id="approvals-bulk-count">0 selected</span>
          <div class="row-actions">
            <button type="button" class="btn primary" id="approvals-bulk-approve">Approve selected</button>
            <button type="button" class="btn" id="approvals-bulk-decline">Decline selected</button>
          </div>
        </div>
        <p class="status" id="approvals-status" role="status">Loading actions…</p>
        <ul class="queue-list" id="approvals-list"></ul>
        <div class="pager">
          <button type="button" class="btn" id="approvals-prev">Previous</button>
          <span class="status" id="approvals-count" role="status"></span>
          <button type="button" class="btn" id="approvals-next">Next</button>
        </div>
      </section>
      <section class="approval-detail" id="approval-detail" aria-label="Approval detail" hidden>
        <div class="detail-card">
          <header class="detail-head">
            <div class="detail-title-row">
              <span class="chip" id="approval-detail-chip">Approval</span>
              <span class="approval-meta" id="approval-detail-id"></span>
            </div>
            <h2 id="approval-detail-title">–</h2>
            <p class="approval-meta" id="approval-detail-sub"></p>
            <div class="detail-facts">
              <div class="fact"><span class="fact-label">Account</span><span class="fact-value" id="approval-detail-account">–</span></div>
              <div class="fact"><span class="fact-label">Deal value</span><span class="fact-value" id="approval-detail-value">–</span></div>
              <div class="fact"><span class="fact-label">Status</span><span class="fact-value" id="approval-detail-status">–</span></div>
            </div>
          </header>
          <div class="detail-body">
            <h3>Verified field provenance</h3>
            <table class="fields">
              <caption>Fields on the linked record</caption>
              <thead><tr><th scope="col">Field</th><th scope="col">Value</th><th scope="col">Source</th><th scope="col" class="num">Confidence</th></tr></thead>
              <tbody id="approval-detail-provenance"></tbody>
            </table>
            <h3>Action details</h3>
            <table class="fields">
              <caption>Recorded action payload</caption>
              <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
              <tbody id="approval-detail-fields"></tbody>
            </table>
            <h3>Timeline</h3>
            <ul class="timeline" id="approval-detail-timeline"></ul>
          </div>
          <footer class="detail-foot">
            <span class="detail-note" id="approval-detail-note" hidden></span>
            <label class="confirm-check" id="approval-confirm-wrap"><input type="checkbox" id="approval-confirm" /> <span>I have reviewed this action and its details</span></label>
            <div class="detail-btns" id="approval-detail-btns"></div>
          </footer>
        </div>
      </section>
    </div>
  </section>

  <section class="view" id="view-pipeline" hidden>
    <header class="page-head">
      <div class="approvals-head-row">
        <div>
          <h1 tabindex="-1">Pipeline</h1>
          <p class="page-sub">Active revenue stages, weighted forecast, and deal velocity across your team.</p>
        </div>
        <div class="dash-toolbar">
          <div class="seg-toggle" role="group" aria-label="Pipeline view mode">
            <button type="button" class="seg-btn" id="pipe-board-btn" aria-pressed="true">Board</button>
            <button type="button" class="seg-btn" id="pipe-list-btn" aria-pressed="false">List</button>
          </div>
          <button type="button" class="btn primary" id="deal-new-btn">New deal</button>
        </div>
      </div>
    </header>
    <section class="composer" id="deal-create-form" hidden aria-label="Create deal">
      <h2 style="margin-top:0">New deal</h2>
      <label for="new-deal-name">Deal name</label>
      <input id="new-deal-name" type="text" />
      <label for="new-deal-account">Account (optional)</label>
      <select id="new-deal-account" class="stage-move"></select>
      <label for="new-deal-amount">Amount (USD, optional)</label>
      <input id="new-deal-amount" type="number" min="0" step="any" />
      <label for="new-deal-contact">Contact email (optional)</label>
      <input id="new-deal-contact" type="email" />
      <label for="new-deal-stage">Stage</label>
      <select id="new-deal-stage" class="stage-move">
        <option value="discovery" selected>discovery</option>
        <option value="evaluation">evaluation</option>
        <option value="proposal">proposal</option>
        <option value="negotiation">negotiation</option>
        <option value="closed">closed</option>
      </select>
      <div class="actions">
        <button type="button" class="btn primary" id="deal-create-btn">Create deal</button>
        <button type="button" class="btn" id="deal-create-cancel">Cancel</button>
      </div>
      <p class="status" id="deal-create-status" role="status"></p>
    </section>
    <div class="toolbar-card">
      <input id="pipeline-search" class="toolbar-search" type="search" placeholder="Search deals or accounts…" aria-label="Search deals or accounts" />
      <label class="home-caption" for="pipeline-owner">Owner:
        <select id="pipeline-owner" class="sort-select" aria-label="Filter by owner">
          <option value="">All owners</option>
        </select>
      </label>
    </div>
    <div class="stats-row kpi-row">
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Total Pipeline</span></div>
        <p class="stat-num" id="pipe-kpi-value">–</p>
        <div class="kpi-foot"><span id="pipe-kpi-value-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Weighted Forecast</span></div>
        <p class="stat-num" id="pipe-kpi-weighted">–</p>
        <div class="kpi-foot"><span id="pipe-kpi-weighted-sub">–</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Stalled Deals</span></div>
        <p class="stat-num" id="pipe-kpi-stalled">–</p>
        <div class="kpi-foot"><span>No reply 7+ days</span></div>
      </div>
      <div class="stat-card">
        <div class="kpi-top"><span class="stat-label">Awaiting Approval</span></div>
        <p class="stat-num" id="pipe-kpi-awaiting">–</p>
        <div class="kpi-foot"><span>Pending sign-off</span></div>
      </div>
    </div>
    <p class="status" id="pipeline-status" role="status">Loading pipeline…</p>
    <div class="pipeline" id="pipeline-board"></div>
    <table class="fields accounts-table" id="pipeline-list" hidden>
      <caption>Pipeline deals</caption>
      <thead><tr><th scope="col">Deal &amp; account</th><th scope="col">Stage</th><th scope="col" class="num">Amount</th><th scope="col">Owner</th><th scope="col">Status</th></tr></thead>
      <tbody id="pipeline-list-body"></tbody>
    </table>
  </section>

  <section class="view" id="view-settings" hidden>
    <h1 tabindex="-1">Settings</h1>
    <p class="hint">Account security and workspace controls.</p>
    <section id="account-security">
      <h2>Your account</h2>
      <p class="setting-desc">Change the password you use to sign in. At least 8 characters.</p>
      <label for="pw-current">Current password</label>
      <input id="pw-current" type="password" autocomplete="current-password" />
      <label for="pw-new">New password</label>
      <input id="pw-new" type="password" autocomplete="new-password" />
      <button type="button" class="btn" id="pw-change-btn">Update password</button>
      <p class="setting-status" id="pw-change-status" role="status"></p>
      <h2>Two-factor authentication</h2>
      <p class="setting-desc" id="mfa-desc">Require a 6-digit code from an authenticator app at sign-in.</p>
      <div id="mfa-enroll" hidden>
        <p class="setting-desc">Add this secret to your authenticator app, then enter the 6-digit code:</p>
        <p><code id="mfa-secret"></code></p>
        <label for="mfa-activate-code">Authenticator code</label>
        <input id="mfa-activate-code" type="text" inputmode="numeric" autocomplete="one-time-code" />
        <button type="button" class="btn" id="mfa-activate-btn">Turn on 2FA</button>
      </div>
      <div id="mfa-disable" hidden>
        <label for="mfa-disable-password">Password (to turn off 2FA)</label>
        <input id="mfa-disable-password" type="password" autocomplete="current-password" />
        <button type="button" class="btn danger" id="mfa-disable-btn">Turn off 2FA</button>
      </div>
      <button type="button" class="btn primary" id="mfa-enroll-btn">Enable 2FA</button>
      <p class="setting-status" id="mfa-status" role="status"></p>
    </section>
    <section id="admin-settings">
      <h2>Sign-in security</h2>
      <div class="setting-row">
        <div>
          <p class="setting-title">Brute-force lockout</p>
          <p class="setting-desc" id="lockout-desc">After 5 failed sign-ins, an account locks for 15 minutes.</p>
        </div>
        <label class="switch">
          <input type="checkbox" id="lockout-toggle" role="switch" aria-label="Brute-force lockout" />
          <span class="track"></span>
        </label>
      </div>
      <p class="setting-status" id="lockout-status" role="status"></p>
      <h2>Rep quotas</h2>
      <p class="setting-desc">Quarterly quota per rep, used for attainment on the Reports page. Leave blank for no quota.</p>
      <div id="quota-rows"></div>
      <p class="setting-status" id="quota-status" role="status"></p>
      <h2>Onboarding</h2>
      <p class="setting-desc">Populate this workspace with a small sample book (accounts, contacts, deals) so new users can explore the product.</p>
      <button type="button" class="btn" id="sample-data-btn">Load sample data</button>
      <p class="setting-status" id="sample-data-status" role="status"></p>
    </section>
    <section id="migration-settings">
      <h2>Data migration</h2>
      <p class="hint" style="margin-bottom:8px">Bring records over from another CRM. Paste a CSV export - column names from Salesforce, HubSpot, Dynamics, Pipedrive, Zoho, and Freshsales are recognized automatically. Rows that already exist are skipped, so re-running is safe. Every imported field is stamped with import provenance.</p>
      <label for="migration-entity">Record type</label>
      <select id="migration-entity" class="stage-move">
        <option value="account" selected>Accounts</option>
        <option value="person">Contacts</option>
        <option value="deal">Deals</option>
      </select>
      <label for="migration-file">CSV file</label>
      <input id="migration-file" type="file" accept=".csv,text/csv" />
      <label for="migration-csv">Or paste CSV</label>
      <textarea id="migration-csv" placeholder="Account Name,Website,Industry&#10;Acme Sdn Bhd,acme.example,Manufacturing"></textarea>
      <div class="actions">
        <button type="button" class="btn" id="migration-preview-btn">Preview (dry run)</button>
        <button type="button" class="btn primary" id="migration-import-btn">Import</button>
      </div>
      <p class="setting-status" id="migration-status" role="status"></p>
      <div id="migration-result"></div>
    </section>
    <section id="localization-settings">
      <h2>Localization (LIoN)</h2>
      <p class="hint" style="margin-bottom:8px">Country profile for this workspace. Number, date, and time formatting follow the selected ASEAN locale; amounts stay in USD, the ledger's stored unit.</p>
      <label for="locale-country">Country</label>
      <select id="locale-country" class="stage-move"></select>
      <div class="actions">
        <button type="button" class="btn primary" id="locale-save-btn">Save locale</button>
      </div>
      <p class="setting-status" id="locale-status" role="status"></p>
    </section>
    <section id="workflow-settings">
      <h2>Workflow builder</h2>
      <p class="hint" style="margin-bottom:8px">Tenant rules evaluated by the inbox engine: when an entity field matches, the action is suggested with your reason text on the next refresh.</p>
      <div class="form-grid">
        <div><label for="wf-name">Rule name</label><input id="wf-name" type="text" placeholder="Renewal in 60 days" /></div>
        <div><label for="wf-entity">Entity type</label><select id="wf-entity" class="stage-move"><option value="deal">Deal</option><option value="account">Account</option><option value="person">Person</option><option value="activity">Activity</option></select></div>
        <div><label for="wf-field">Field</label><input id="wf-field" type="text" placeholder="renewalDate" /></div>
        <div><label for="wf-op">Condition</label>
          <select id="wf-op" class="stage-move">
            <option value="within_days">within days</option>
            <option value="equals">equals</option>
            <option value="not_equals">does not equal</option>
            <option value="contains">contains</option>
            <option value="gte">at least</option>
            <option value="lte">at most</option>
            <option value="missing">is missing</option>
          </select></div>
        <div><label for="wf-value">Value</label><input id="wf-value" type="text" placeholder="60 or high" /></div>
        <div><label for="wf-schedule">Schedule</label><select id="wf-schedule" class="stage-move"><option value="none">none (inbox only)</option><option value="daily">daily scheduled</option><option value="weekly">weekly scheduled</option></select></div>
        <div><label for="wf-action">Suggest action</label>
          <select id="wf-action" class="stage-move">
            <option value="follow_up">Follow up</option>
            <option value="escalate_risk">Escalate risk</option>
            <option value="renewal_quote">Renewal quote</option>
            <option value="churn_save">Churn save</option>
            <option value="share_pricing">Share pricing</option>
            <option value="book_meeting">Book meeting</option>
          </select></div>
        <div><label for="wf-reason">Reason shown to the rep</label><input id="wf-reason" type="text" placeholder="Renewal window is open" /></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="wf-create-btn">Add rule</button></div>
      <div class="form-grid">
        <div><label for="wf-template">Start from a template</label><select id="wf-template" class="stage-move"></select></div>
        <div><label for="wf-template-delay">Escalation delay (hours, optional)</label><input id="wf-template-delay" type="number" min="1" placeholder="24" /></div>
      </div>
      <div class="actions"><button type="button" class="btn" id="wf-template-apply-btn">Apply template</button></div>
      <p class="setting-status" id="wf-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Workflow rules</caption>
        <thead><tr><th scope="col">Rule</th><th scope="col">Entity</th><th scope="col">Condition</th><th scope="col">Schedule</th><th scope="col">Suggests</th><th scope="col">Enabled</th><th scope="col" class="right">Action</th></tr></thead>
        <tbody id="wf-rows"></tbody>
      </table>
    </section>
    <section id="deal-desk-settings">
      <h2>Deal Desk &amp; Approvals</h2>
      <p class="hint" style="margin-bottom:8px">Discount bands, approval routing, and renewal watch settings for this workspace. Bands follow the workspace policy engine; changes apply to new quote and discount actions.</p>
      <div class="record-grid">
        <div class="record-main">
          <section class="record-card" aria-labelledby="deal-desk-matrix-title">
            <div class="record-head"><h2 id="deal-desk-matrix-title">Discount approval matrix</h2><span class="home-caption" id="deal-desk-pack"></span></div>
            <table class="fields accounts-table">
              <caption>Discount bands and approvers</caption>
              <thead><tr><th scope="col">Discount band</th><th scope="col">Approver</th><th scope="col" class="right">Status</th></tr></thead>
              <tbody id="deal-desk-matrix"></tbody>
            </table>
            <p class="acct-meta" style="padding: 0 20px 14px">Bands follow the workspace policy engine; changes apply to new quote and discount actions.</p>
          </section>
          <section class="record-card" aria-labelledby="renewal-watch-title">
            <div class="record-head"><h2 id="renewal-watch-title">Renewal watch window</h2></div>
            <div class="brief-body">
              <div class="setting-row">
                <label class="setting-title" for="renewal-days">Renewal quote suggestions open</label>
                <div class="filter-pills">
                  <input id="renewal-days" type="number" min="1" max="365" value="60" class="sort-select" style="width:90px" aria-label="Days before renewal date" />
                  <span class="acct-meta">days before renewal date</span>
                </div>
              </div>
              <div class="setting-row">
                <span class="setting-title" id="churn-save-label">Churn-save suggestions for high risk</span>
                <label class="switch">
                  <input type="checkbox" id="churn-save-toggle" role="switch" aria-labelledby="churn-save-label" checked />
                  <span class="track"></span>
                </label>
              </div>
              <div class="actions">
                <button type="button" class="btn primary" id="save-policy-btn">Save policy</button>
                <span class="acct-meta" id="save-status"></span>
              </div>
            </div>
          </section>
        </div>
        <aside class="record-side">
          <section class="record-card" aria-labelledby="deal-desk-thresholds-title">
            <div class="record-head"><h2 id="deal-desk-thresholds-title">Live thresholds</h2></div>
            <dl class="signal-list" id="deal-desk-thresholds"></dl>
          </section>
          <section class="record-card" aria-labelledby="deal-desk-events-title">
            <div class="record-head"><h2 id="deal-desk-events-title">Recent policy events</h2></div>
            <ul class="record-approvals" id="deal-desk-events"></ul>
          </section>
        </aside>
      </div>
    </section>
    <section id="integration-settings">
      <h2>Integrations &amp; webhooks</h2>
      <p class="hint" style="margin-bottom:8px">Signed outbound webhooks for deal stage changes, approvals, quotes, and invoices. Payloads are HMAC-signed; failures retry then dead-letter. Slack or Teams incoming-webhook URLs can be subscribed as type “Slack incoming webhook”.</p>
      <div class="form-grid">
        <div><label for="wh-name">Name</label><input id="wh-name" type="text" placeholder="Sales ops hook" /></div>
        <div><label for="wh-url">URL</label><input id="wh-url" type="url" placeholder="https://example.com/hooks/crm" /></div>
        <div><label for="wh-type">Type</label><select id="wh-type" class="stage-move"><option value="webhook">Webhook</option><option value="slack_webhook">Slack incoming webhook</option></select></div>
        <div><label for="wh-events">Events (comma separated, blank = all)</label><input id="wh-events" type="text" placeholder="deal.stage_changed, quote.accepted" /></div>
        <div><label for="wh-secret">Signing secret (blank = auto-generate)</label><input id="wh-secret" type="text" placeholder="At least 8 characters" /></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="wh-create-btn">Add subscription</button></div>
      <p class="setting-status" id="wh-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Webhook subscriptions</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">URL</th><th scope="col">Type</th><th scope="col">Events</th><th scope="col">Active</th><th scope="col" class="right">Action</th></tr></thead>
        <tbody id="wh-rows"></tbody>
      </table>
      <p class="setting-title">Recent deliveries</p>
      <div class="actions"><button type="button" class="btn" id="deliveries-retry-btn">Retry pending deliveries</button></div>
      <table class="fields accounts-table">
        <caption>Outbound deliveries</caption>
        <thead><tr><th scope="col">Event</th><th scope="col">Status</th><th scope="col">Attempts</th><th scope="col">Last error</th><th scope="col">When</th></tr></thead>
        <tbody id="deliveries-rows"></tbody>
      </table>
      <h2>Slack identities</h2>
      <p class="hint" style="margin-bottom:8px">Link Slack users to CRM users so slash commands (<code>summary</code>, <code>followup</code>, <code>log</code>, <code>approve</code>) act with that user's permissions and approval rights.</p>
      <div class="form-grid">
        <div><label for="slack-external-id">Slack user ID</label><input id="slack-external-id" type="text" placeholder="U0123456789" /></div>
        <div><label for="slack-team-id">Slack team ID</label><input id="slack-team-id" type="text" placeholder="T0123456789" /></div>
        <div><label for="slack-email">Slack email (optional)</label><input id="slack-email" type="email" placeholder="rep@example.com" /></div>
        <div><label for="slack-crm-user">CRM user</label><select id="slack-crm-user" class="stage-move"></select></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="slack-link-btn">Link identity</button></div>
      <p class="setting-status" id="slack-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Linked identities</caption>
        <thead><tr><th scope="col">Slack user</th><th scope="col">Team</th><th scope="col">CRM user</th><th scope="col" class="right">Action</th></tr></thead>
        <tbody id="slack-rows"></tbody>
      </table>
    </section>
    <section id="plan-settings">
      <h2>Workspace plan</h2>
      <p class="hint" style="margin-bottom:8px">Commercial plan for this workspace. Trial allows 5 users and 1 active webhook; Pro allows 50 users and 10 webhooks; Enterprise is unlimited. Limits are enforced when adding users or subscriptions.</p>
      <div class="form-grid">
        <div><label for="plan-current">Plan</label><select id="plan-current" class="stage-move"><option value="trial">Trial</option><option value="pro">Pro</option><option value="enterprise">Enterprise</option></select></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="plan-save-btn">Save plan</button></div>
      <p class="setting-status" id="plan-status" role="status"></p>
      <p class="setting-desc" id="plan-usage"></p>
      <h2>Workspace users</h2>
      <p class="hint" style="margin-bottom:8px">Add team members with a role. New users sign in with the email and password you set here.</p>
      <table class="fields accounts-table">
        <caption>Users in this workspace</caption>
        <thead><tr><th scope="col">Email</th><th scope="col">Roles</th></tr></thead>
        <tbody id="plan-users-rows"></tbody>
      </table>
      <div class="form-grid">
        <div><label for="pu-email">Email</label><input id="pu-email" type="email" placeholder="rep@example.com" /></div>
        <div><label for="pu-password">Password</label><input id="pu-password" type="password" autocomplete="new-password" placeholder="At least 8 characters" /></div>
        <div><label for="pu-role">Role</label><select id="pu-role" class="stage-move"><option value="seller">Seller</option><option value="approver">Approver</option><option value="admin">Admin</option><option value="viewer">Viewer</option></select></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="pu-create-btn">Add user</button></div>
      <p class="setting-status" id="pu-status" role="status"></p>
    </section>
    <section id="collab-settings">
      <h2>Vertical pack</h2>
      <p class="hint" style="margin-bottom:8px">Industry pack for this workspace: schema fields, stage pipeline, discount bands, and inbox rules. Switching seeds the pack fields as custom fields; existing data is untouched.</p>
      <div class="form-grid">
        <div><label for="pack-select">Pack</label><select id="pack-select" class="stage-move"></select></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="pack-save-btn">Apply pack</button></div>
      <p class="setting-status" id="pack-status" role="status"></p>
      <h2>Capture auto-apply (earned autonomy)</h2>
      <p class="hint" style="margin-bottom:8px">Fields listed here auto-apply on ingest when confidence meets the threshold — everything else still needs human review. Empty list = review everything (the default).</p>
      <div class="form-grid">
        <div><label for="cap-fields">Auto-apply fields (comma separated)</label><input id="cap-fields" type="text" placeholder="daysSinceReply, competitorMentioned" /></div>
        <div><label for="cap-confidence">Minimum confidence (0–1)</label><input id="cap-confidence" type="number" min="0" max="1" step="0.05" value="0.9" /></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="cap-save-btn">Save capture policy</button></div>
      <p class="setting-status" id="cap-status" role="status"></p>
      <h2>CPQ rules</h2>
      <p class="hint" style="margin-bottom:8px">Configurator rules evaluated by the quote builder's Configure step: required products auto-added, bundle discounts applied, incompatible combinations warned.</p>
      <div class="form-grid">
        <div><label for="cpq-rule-name">Name</label><input id="cpq-rule-name" type="text" placeholder="Laptop needs dock" /></div>
        <div><label for="cpq-rule-kind">Kind</label><select id="cpq-rule-kind" class="stage-move"><option value="required_product">Required product</option><option value="bundle_discount">Bundle discount</option><option value="incompatible">Incompatible</option></select></div>
        <div><label for="cpq-rule-trigger">Trigger SKU</label><input id="cpq-rule-trigger" type="text" placeholder="LAPTOP-14" /></div>
        <div><label for="cpq-rule-target">Target SKU</label><input id="cpq-rule-target" type="text" placeholder="DOCK-USBC" /></div>
        <div><label for="cpq-rule-discount">Discount % (bundle)</label><input id="cpq-rule-discount" type="number" min="0" max="100" step="0.1" placeholder="10" /></div>
        <div><label for="cpq-rule-message">Message (optional)</label><input id="cpq-rule-message" type="text" placeholder="Docking station included" /></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="cpq-rule-create-btn">Add rule</button></div>
      <p class="setting-status" id="cpq-rule-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>CPQ rules</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">Kind</th><th scope="col">Trigger → Target</th><th scope="col" class="right">Action</th></tr></thead>
        <tbody id="cpq-rule-rows"></tbody>
      </table>
      <h2>Segments</h2>
      <p class="hint" style="margin-bottom:8px">Saved filters over leads, deals, people, accounts, and tickets. Conditions are JSON: [{"field":"status","op":"equals","value":"open"}]. Evaluate counts matches without leaving this page.</p>
      <div class="form-grid">
        <div><label for="seg-name">Name</label><input id="seg-name" type="text" placeholder="Hot leads" /></div>
        <div><label for="seg-type">Type</label><select id="seg-type" class="stage-move"><option value="lead">Lead</option><option value="deal">Deal</option><option value="person">Person</option><option value="account">Account</option><option value="ticket">Ticket</option></select></div>
        <div><label for="seg-cond">Conditions (JSON)</label><textarea id="seg-cond" rows="3" placeholder='[{"field":"status","op":"equals","value":"open"}]'></textarea></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="seg-create-btn">Create segment</button></div>
      <p class="setting-status" id="seg-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Segments</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Conditions</th><th scope="col" class="right">Actions</th></tr></thead>
        <tbody id="seg-rows"></tbody>
      </table>
      <h2>Cadences</h2>
      <p class="hint" style="margin-bottom:8px">Multi-touch sequences per record type. Steps are JSON with a per-step delay, channel, and optional subject/body (use {"{{name}}"} template tags in the body). Enrolling a whole segment starts every matching record at step one.</p>
      <div class="form-grid">
        <div><label for="cad-name">Name</label><input id="cad-name" type="text" placeholder="Welcome sequence" /></div>
        <div><label for="cad-type">Type</label><select id="cad-type" class="stage-move"><option value="lead">Lead</option><option value="deal">Deal</option><option value="person">Person</option><option value="account">Account</option><option value="ticket">Ticket</option></select></div>
        <div><label for="cad-steps">Steps (JSON)</label><textarea id="cad-steps" rows="3" placeholder='[{"delayDays":0,"channel":"email","subject":"Hi","body":"Hello {{name}}"}]'></textarea></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="cad-create-btn">Create cadence</button></div>
      <p class="setting-status" id="cad-status" role="status"></p>
      <div class="form-grid">
        <div><label for="cad-enroll-cad">Cadence</label><select id="cad-enroll-cad" class="stage-move"></select></div>
        <div><label for="cad-enroll-seg">Segment</label><select id="cad-enroll-seg" class="stage-move"><option value="">Select a segment</option></select></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="cad-enroll-btn">Enroll segment</button></div>
      <div class="form-grid">
        <div><label for="cad-view-sel">Cadence</label><select id="cad-view-sel" class="stage-move"></select></div>
      </div>
      <div class="actions"><button type="button" class="btn" id="cad-view-btn">View enrollments</button></div>
      <table class="fields accounts-table">
        <caption>Cadence enrollments</caption>
        <thead><tr><th scope="col">Entity</th><th scope="col">Step</th><th scope="col">Status</th><th scope="col">Next due</th></tr></thead>
        <tbody id="cad-enr-rows"></tbody>
      </table>
      <h2>Custom modules</h2>
      <p class="hint" style="margin-bottom:8px">Workspace-defined record types alongside the built-in modules. Create a module, then open its Records to add rows with JSON fields.</p>
      <div class="form-grid">
        <div><label for="mod-key">Key</label><input id="mod-key" type="text" placeholder="partners" /></div>
        <div><label for="mod-label">Label</label><input id="mod-label" type="text" placeholder="Partner" /></div>
        <div><label for="mod-plural">Plural label (optional)</label><input id="mod-plural" type="text" placeholder="Partners" /></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="mod-create-btn">Create module</button></div>
      <p class="setting-status" id="mod-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Custom modules</caption>
        <thead><tr><th scope="col">Module</th><th scope="col" class="right">Actions</th></tr></thead>
        <tbody id="mod-rows"></tbody>
      </table>
      <h3 id="mod-records-title">Records</h3>
      <div class="form-grid">
        <div><label for="mod-rec-name">Name</label><input id="mod-rec-name" type="text" placeholder="Acme Partner" /></div>
        <div><label for="mod-rec-fields">Fields (JSON)</label><textarea id="mod-rec-fields" rows="3" placeholder='{"industry":"Software"}'></textarea></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="mod-rec-create-btn">Add record</button></div>
      <p class="setting-status" id="mod-rec-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Module records</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">Fields</th><th scope="col">Updated</th><th scope="col" class="right">Actions</th></tr></thead>
        <tbody id="mod-rec-rows"></tbody>
      </table>
      <h2>Recycle bin</h2>
      <p class="hint" style="margin-bottom:8px">Deleted records across the workspace. Restore a record to put it back, or delete it permanently — permanent deletion cannot be undone.</p>
      <div class="actions"><button type="button" class="btn" id="trash-reload-btn">Reload recycle bin</button></div>
      <p class="setting-status" id="trash-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Recycle bin</caption>
        <thead><tr><th scope="col">Type</th><th scope="col">Name</th><th scope="col">Deleted</th><th scope="col" class="right">Actions</th></tr></thead>
        <tbody id="trash-rows"></tbody>
      </table>
      <h2>Duplicates</h2>
      <p class="hint" style="margin-bottom:8px">Scan a record type for likely duplicates. Merge keeps the first record and folds the rest into it; dismissing a pair stops it being flagged again.</p>
      <div class="form-grid">
        <div><label for="dup-type">Type</label><select id="dup-type" class="stage-move"><option value="person">Person</option><option value="account">Account</option><option value="lead">Lead</option><option value="deal">Deal</option></select></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="dup-scan-btn">Scan for duplicates</button></div>
      <p class="setting-status" id="dup-status" role="status"></p>
      <div id="dup-clusters"></div>
      <h2>Price books</h2>
      <p class="hint" style="margin-bottom:8px">Named price lists per currency. Open a book to set per-product prices that differ from catalog prices.</p>
      <div class="form-grid">
        <div><label for="pb-name">Name</label><input id="pb-name" type="text" placeholder="Enterprise USD" /></div>
        <div><label for="pb-currency">Currency</label><input id="pb-currency" type="text" value="USD" placeholder="USD" /></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="pb-create-btn">Create price book</button></div>
      <p class="setting-status" id="pb-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Price books</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">Currency</th><th scope="col" class="right">Actions</th></tr></thead>
        <tbody id="pb-rows"></tbody>
      </table>
      <h3 id="pb-detail-title">Price book detail</h3>
      <div class="form-grid">
        <div><label for="pb-product-sel">Product</label><select id="pb-product-sel" class="stage-move"></select></div>
        <div><label for="pb-entry-price">Book price (USD)</label><input id="pb-entry-price" type="number" min="0" step="0.01" placeholder="100" /></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="pb-add-entry-btn">Add entry</button></div>
      <table class="fields accounts-table">
        <caption>Price book entries</caption>
        <thead><tr><th scope="col">Product</th><th scope="col">SKU</th><th scope="col">Book price</th><th scope="col">Catalog price</th><th scope="col" class="right">Action</th></tr></thead>
        <tbody id="pb-entry-rows"></tbody>
      </table>
      <h2>Data tools</h2>
      <p class="hint" style="margin-bottom:8px">Mass update, delete, or transfer records. Paste one record UUID per line, or give a segment ID instead. Delete and transfer ask for confirmation.</p>
      <div class="form-grid">
        <div><label for="mass-type">Entity type / module key</label><input id="mass-type" type="text" placeholder="person" /></div>
        <div><label for="mass-action">Action</label><select id="mass-action" class="stage-move"><option value="update">Update</option><option value="delete">Delete</option><option value="transfer">Transfer</option></select></div>
        <div><label for="mass-ids">Record IDs (one per line)</label><textarea id="mass-ids" rows="3" placeholder="One record UUID per line"></textarea></div>
        <div><label for="mass-segment">Segment ID (alternative to IDs)</label><input id="mass-segment" type="text" placeholder="Segment UUID" /></div>
        <div><label for="mass-field">Field (update only)</label><input id="mass-field" type="text" placeholder="status" /></div>
        <div><label for="mass-value">Value (update only)</label><input id="mass-value" type="text" placeholder="New value" /></div>
        <div><label for="mass-user">User ID (transfer only)</label><input id="mass-user" type="text" placeholder="User UUID" /></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="mass-apply-btn">Apply</button></div>
      <p class="setting-status" id="mass-status" role="status"></p>
      <h2>Territories</h2>
      <p class="hint" style="margin-bottom:8px">Territories auto-assign matching accounts and leads to an owner (first matching territory wins). Criteria are JSON: [{"field":"region","op":"equals","value":"North"}]. Ops: equals, contains, gte, lte — all conditions must match.</p>
      <div class="form-grid">
        <div><label for="terr-name">Name</label><input id="terr-name" type="text" placeholder="North" /></div>
        <div><label for="terr-type">Type</label><select id="terr-type" class="stage-move"><option value="region">Region</option><option value="industry">Industry</option><option value="size">Size</option><option value="custom">Custom</option></select></div>
        <div><label for="terr-owner">Owner</label><select id="terr-owner" class="stage-move"><option value="">First rep instead</option></select></div>
        <div><label for="terr-criteria">Criteria (JSON)</label><input id="terr-criteria" type="text" placeholder='[{"field":"region","op":"equals","value":"North"}]' /></div>
        <div><label for="terr-parent">Parent territory</label><select id="terr-parent" class="stage-move"><option value="">None (root)</option></select></div>
        <div><label for="terr-quota">Monthly quota (USD, optional)</label><input id="terr-quota" type="number" min="0" step="0.01" placeholder="100000" /></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="terr-create-btn">Create territory</button></div>
      <p class="setting-status" id="terr-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Territories</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Criteria</th><th scope="col">Owner</th><th scope="col">Reps</th><th scope="col" class="right">Action</th></tr></thead>
        <tbody id="terr-rows"></tbody>
      </table>
      <div class="form-grid">
        <div><label for="terr-rep-territory">Territory</label><select id="terr-rep-territory" class="stage-move"></select></div>
        <div><label for="terr-rep-user">Rep (user)</label><select id="terr-rep-user" class="stage-move"></select></div>
        <div><label for="terr-assign-account">Account to assign</label><select id="terr-assign-account" class="stage-move"></select></div>
      </div>
      <div class="actions">
        <button type="button" class="btn" id="terr-add-rep-btn">Add rep</button>
        <button type="button" class="btn" id="terr-assign-btn">Assign account to territory</button>
      </div>
      <div class="form-grid">
        <div><label for="terr-transfer-to">Transfer selected account to territory</label><select id="terr-transfer-to" class="stage-move"></select></div>
      </div>
      <div class="actions"><button type="button" class="btn" id="terr-transfer-btn">Transfer account</button></div>
      <h2>Case queues, routing &amp; SLA</h2>
      <p class="hint" style="margin-bottom:8px">Queues own first-response and resolution targets. Assignment rules are evaluated on case creation (lowest priority number first): user, queue-only, or round-robin across listed users. SLA clocks start at case creation.</p>
      <div class="form-grid">
        <div><label for="queue-name">Queue name</label><input id="queue-name" type="text" placeholder="Support" /></div>
        <div><label for="queue-type">Type</label><select id="queue-type" class="stage-move"><option value="support">Support</option><option value="sales">Sales</option><option value="billing">Billing</option></select></div>
        <div><label for="queue-first-hours">First response (hours)</label><input id="queue-first-hours" type="number" min="1" value="4" /></div>
        <div><label for="queue-res-hours">Resolution (hours)</label><input id="queue-res-hours" type="number" min="1" value="24" /></div>
      </div>
      <label class="switch"><input type="checkbox" id="queue-is-default" role="switch" aria-label="Default queue" /> <span class="track"></span> Default queue</label>
      <div class="actions"><button type="button" class="btn primary" id="queue-create-btn">Create queue</button></div>
      <p class="setting-status" id="queue-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Case queues</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">First response</th><th scope="col">Resolution</th></tr></thead>
        <tbody id="queue-rows"></tbody>
      </table>
      <div class="form-grid">
        <div><label for="rule-queue">Queue</label><select id="rule-queue" class="stage-move"></select></div>
        <div><label for="rule-field">Condition field</label><input id="rule-field" type="text" placeholder="priority" /></div>
        <div><label for="rule-op">Operator</label><select id="rule-op" class="stage-move"><option value="equals">equals</option><option value="contains">contains</option><option value="gte">at least</option><option value="lte">at most</option></select></div>
        <div><label for="rule-value">Value</label><input id="rule-value" type="text" placeholder="urgent" /></div>
        <div><label for="rule-assignee-type">Assignee</label><select id="rule-assignee-type" class="stage-move"><option value="user">Specific user</option><option value="queue">Queue only</option><option value="round_robin">Round robin</option></select></div>
        <div><label for="rule-assignee-user">Assignee user</label><select id="rule-assignee-user" class="stage-move"><option value="">None</option></select></div>
        <div><label for="rule-rr-emails">Round-robin emails (comma separated)</label><input id="rule-rr-emails" type="text" placeholder="a@x.com, b@x.com" /></div>
        <div><label for="rule-priority">Priority (lower first)</label><input id="rule-priority" type="number" value="100" /></div>
      </div>
      <div class="actions"><button type="button" class="btn primary" id="rule-create-btn">Create rule</button></div>
      <p class="setting-status" id="rule-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Assignment rules</caption>
        <thead><tr><th scope="col">Queue</th><th scope="col">Condition</th><th scope="col">Assignee</th><th scope="col">Priority</th></tr></thead>
        <tbody id="rule-rows"></tbody>
      </table>
      <p class="setting-title">SLA records</p>
      <table class="fields accounts-table">
        <caption>Case SLA</caption>
        <thead><tr><th scope="col">Case</th><th scope="col">Status</th><th scope="col">First response due</th><th scope="col">Resolution due</th><th scope="col">Breach</th></tr></thead>
        <tbody id="sla-rows"></tbody>
      </table>
      <p class="setting-title">Supervisor queue view</p>
      <div class="form-grid">
        <div><label for="sup-queue">Queue</label><select id="sup-queue" class="stage-move"></select></div>
      </div>
      <div class="actions"><button type="button" class="btn" id="sup-load-btn">Load queue cases</button></div>
      <table class="fields accounts-table">
        <caption>Open queue cases</caption>
        <thead><tr><th scope="col">Case</th><th scope="col">Status</th><th scope="col">Priority</th><th scope="col">Owner</th></tr></thead>
        <tbody id="sup-rows"></tbody>
      </table>
      <h2>Portal profile changes</h2>
      <p class="hint" style="margin-bottom:8px">Update requests submitted from the customer portal. Approving applies the field to the contact record with provenance.</p>
      <table class="fields accounts-table">
        <caption>Pending profile changes</caption>
        <thead><tr><th scope="col">Requester</th><th scope="col">Field</th><th scope="col">Current</th><th scope="col">Requested</th><th scope="col" class="right">Review</th></tr></thead>
        <tbody id="ppc-rows"></tbody>
      </table>
      <h2>Studio — custom fields</h2>
      <p class="hint" style="margin-bottom:8px">Define custom fields per record type. Values are stored as <code>custom.&lt;key&gt;</code> with provenance and set via record fields (PATCH /records/:id/fields). Pack fields seeded on pack apply also appear here.</p>
      <div class="form-grid">
        <div><label for="studio-entity">Record type</label><select id="studio-entity" class="stage-move"><option value="account">Account</option><option value="deal">Deal</option><option value="person">Person</option><option value="case">Case</option><option value="lead">Lead</option><option value="project">Project</option><option value="task">Task</option><option value="activity">Activity</option><option value="contract">Contract</option><option value="quote">Quote</option></select></div>
        <div><label for="studio-key">Key (a-z, digits, underscore)</label><input id="studio-key" type="text" placeholder="contract_value" /></div>
        <div><label for="studio-type">Type</label><select id="studio-type" class="stage-move"><option value="text">Text</option><option value="number">Number</option><option value="date">Date</option><option value="bool">Boolean</option><option value="enum">Enum</option><option value="currency">Currency</option><option value="reference">Reference</option></select></div>
        <div><label for="studio-options">Enum options (comma separated)</label><input id="studio-options" type="text" placeholder="low, high" /></div>
      </div>
      <label class="switch"><input type="checkbox" id="studio-required" role="switch" aria-label="Required field" /> <span class="track"></span> Required</label>
      <div class="actions"><button type="button" class="btn primary" id="studio-create-btn">Add field</button></div>
      <p class="setting-status" id="studio-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Custom fields for selected type</caption>
        <thead><tr><th scope="col">Key</th><th scope="col">Type</th><th scope="col">Required</th><th scope="col" class="right">Action</th></tr></thead>
        <tbody id="studio-rows"></tbody>
      </table>
      <h2>Security groups</h2>
      <p class="hint" style="margin-bottom:8px">Restrict a record so only group members, its owner, and admins can read its detail. Records without a group stay open to the workspace. Additive shares (Record shares API) are separate.</p>
      <div class="form-grid">
        <div><label for="sg-name">Group name</label><input id="sg-name" type="text" placeholder="Finance deals" /></div>
        <div><label for="sg-member-group">Group</label><select id="sg-member-group" class="stage-move"></select></div>
        <div><label for="sg-member-user">Member (user)</label><select id="sg-member-user" class="stage-move"></select></div>
        <div><label for="sg-record-id">Record ID to restrict</label><input id="sg-record-id" type="text" placeholder="Paste a record UUID" /></div>
        <div><label for="sg-record-group">Restrict to group</label><select id="sg-record-group" class="stage-move"><option value="">None (open)</option></select></div>
      </div>
      <div class="actions">
        <button type="button" class="btn primary" id="sg-create-btn">Create group</button>
        <button type="button" class="btn" id="sg-add-member-btn">Add member</button>
        <button type="button" class="btn" id="sg-set-record-btn">Apply restriction</button>
      </div>
      <p class="setting-status" id="sg-status" role="status"></p>
      <table class="fields accounts-table">
        <caption>Security groups</caption>
        <thead><tr><th scope="col">Group</th><th scope="col">Members</th><th scope="col" class="right">Action</th></tr></thead>
        <tbody id="sg-rows"></tbody>
      </table>
    </section>
  </section>
    </main>
  </div>
</div>
<div class="call-pop" id="call-pop" hidden role="status">
  <p class="call-pop-title" id="call-pop-title">Call in progress</p>
  <p class="call-pop-sub" id="call-pop-sub"></p>
  <div class="row-actions">
    <button type="button" class="btn" id="call-pop-open">Open record</button>
    <button type="button" class="btn danger" id="call-pop-end">End call</button>
  </div>
</div>
<script>
  try {
    var hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    var hashToken = hashParams.get("token");
    if (hashToken) {
      localStorage.setItem("actioncrm.token", hashToken);
      if (hashParams.get("refreshToken")) {
        localStorage.setItem("actioncrm.refresh", hashParams.get("refreshToken"));
      }
      if (hashParams.get("roles")) {
        localStorage.setItem("actioncrm.roles", JSON.stringify(hashParams.get("roles").split(",")));
      }
      if (hashParams.get("email")) {
        localStorage.setItem("actioncrm.email", decodeURIComponent(hashParams.get("email")));
      }
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  } catch (e) { /* SSO fragment handling is best-effort */ }
  var token = localStorage.getItem("actioncrm.token");
  if (!token) { window.location.href = "/login"; }
  var roles = [];
  try { roles = JSON.parse(localStorage.getItem("actioncrm.roles") || "[]"); } catch (e) { roles = []; }
  var isAdmin = roles.indexOf("admin") !== -1;
  var canApprove = isAdmin || roles.indexOf("approver") !== -1;
  var canWrite = isAdmin || canApprove || roles.indexOf("seller") !== -1;
  document.getElementById("who").textContent = localStorage.getItem("actioncrm.email") || "";
  document.getElementById("nav-settings").hidden = false;

  function clearSession() {
    localStorage.removeItem("actioncrm.token");
    localStorage.removeItem("actioncrm.refresh");
    localStorage.removeItem("actioncrm.email");
    localStorage.removeItem("actioncrm.roles");
  }
  document.getElementById("signout").addEventListener("click", async function () {
    var rt = localStorage.getItem("actioncrm.refresh");
    if (rt) {
      try {
        await fetch("/api/v1/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken: rt }) });
      } catch (e) { /* logout is best-effort */ }
    }
    clearSession();
    window.location.href = "/login";
  });

  var refreshInFlight = null;
  function tryRefreshToken() {
    var rt = localStorage.getItem("actioncrm.refresh");
    if (!rt) return Promise.resolve(false);
    if (!refreshInFlight) {
      refreshInFlight = fetch("/api/v1/auth/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: rt }),
      })
        .then(async function (res) {
          if (!res.ok) return false;
          var d = await res.json().catch(function () { return {}; });
          if (!d.token) return false;
          localStorage.setItem("actioncrm.token", d.token);
          token = d.token;
          if (d.refreshToken) localStorage.setItem("actioncrm.refresh", d.refreshToken);
          return true;
        })
        .catch(function () { return false; })
        .then(function (v) { refreshInFlight = null; return v; });
    }
    return refreshInFlight;
  }

  async function api(path, options) {
    var opts = options || {};
    async function doFetch() {
      var currentToken = localStorage.getItem("actioncrm.token") || token;
      var headers = Object.assign(
        { Authorization: "Bearer " + currentToken, "Content-Type": "application/json" },
        opts.headers || {},
      );
      return fetch(path, Object.assign({}, opts, { headers: headers }));
    }
    var res = await doFetch();
    if (res.status === 401) {
      var refreshed = await tryRefreshToken();
      if (refreshed) res = await doFetch();
      if (res.status === 401) { clearSession(); window.location.href = "/login"; throw new Error("unauthorized"); }
    }
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) { throw new Error(data.message || "The request failed (" + res.status + "). Try again."); }
    return data;
  }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  var LOCALE_PROFILE = null;
  try { LOCALE_PROFILE = JSON.parse(localStorage.getItem("actioncrm.locale") || "null"); } catch (e) { LOCALE_PROFILE = null; }
  function localeTag() { return LOCALE_PROFILE && LOCALE_PROFILE.language ? LOCALE_PROFILE.language : undefined; }
  function localeTimeZone() { return LOCALE_PROFILE && LOCALE_PROFILE.timeZone ? LOCALE_PROFILE.timeZone : undefined; }
  function fmtValue(v) {
    if (v === null || v === undefined) return "—";
    if (typeof v === "object") return JSON.stringify(v);
    return String(v);
  }
  function fmtMoney(v) {
    if (v === null || v === undefined) return "amount not set";
    try {
      return new Intl.NumberFormat(localeTag(), { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Number(v));
    } catch (e) {
      return "$" + Number(v).toLocaleString("en-US");
    }
  }
  var ACTION_LABELS = {
    follow_up: "Follow up",
    send_proposal: "Send proposal",
    multi_thread: "Multi-thread this account",
    book_meeting: "Book a meeting",
    share_pricing: "Share pricing",
    escalate_risk: "Escalate risk",
    renewal_quote: "Renewal quote",
    churn_save: "Churn save",
    send_email: "Send email",
    generate_quote: "Generate quote",
    apply_discount: "Apply discount",
    update_stage: "Update stage",
    delete_entity: "Delete",
    rollback: "Rollback",
  };
  function actionLabel(type) { return ACTION_LABELS[type] || type; }
  function fmtScore(score) {
    var n = Math.round(Number(score || 0) * 100);
    var band = n >= 65 ? "High" : n >= 40 ? "Medium" : "Low";
    return n + " · " + band;
  }
  function sourceLabel(sourceId) {
    if (!sourceId) return "—";
    if (sourceId.startsWith("seed:")) return "Seed import";
    if (sourceId.startsWith("ui:")) return "Created in app";
    if (sourceId.startsWith("event:")) return "Captured email/calendar";
    if (sourceId.startsWith("action:")) return "Action execution";
    if (sourceId.startsWith("rollback:")) return "Rollback";
    return sourceId;
  }
  function fmtWhen(iso) {
    if (!iso) return "-";
    var d = new Date(iso);
    if (isNaN(d)) return iso;
    var opts = { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" };
    try {
      return d.toLocaleString(localeTag() || "en-US", Object.assign({ timeZone: localeTimeZone() }, opts));
    } catch (e) {
      return d.toLocaleString("en-US", opts);
    }
  }
  function barRows(rows) {
    var max = 1;
    rows.forEach(function (r) { if (r.value > max) max = r.value; });
    var wrap = el("div", null);
    rows.forEach(function (r) {
      var row = el("div", "bar-row");
      row.appendChild(el("span", "bar-label", r.label));
      var track = el("div", "bar-track");
      track.setAttribute("aria-hidden", "true");
      var fill = el("div", "bar-fill" + (r.fillClass ? " " + r.fillClass : ""));
      fill.style.width = Math.max(0, Math.min(100, Math.round((r.value / max) * 100))) + "%";
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el("span", "bar-value", r.text));
      wrap.appendChild(row);
    });
    return wrap;
  }

  var VIEWS = ["home", "dashboard", "accounts", "account", "deal", "simulator", "warroom", "inbox", "cases", "leads", "contracts", "documents", "targets", "quotes", "approvals", "pipeline", "orders", "calls", "campaigns", "campaign", "people", "activity", "audit", "reports", "capture", "forecast", "gamification", "subscriptions", "knowledge", "chatter", "projects", "workorders", "calendar", "quote-builder", "help", "settings", "notfound"];
  var VIEW_TITLES = { home: "Home", dashboard: "Dashboard", accounts: "Accounts", account: "Account record", deal: "Deal detail", simulator: "Deal Desk Simulator", warroom: "Renewal War Room", cases: "Cases", leads: "Leads", contracts: "Contracts", documents: "Documents", targets: "Targets", quotes: "Quotes", inbox: "Action inbox", approvals: "Approvals", pipeline: "Pipeline", people: "People", activity: "Activity", help: "Help", settings: "Settings", orders: "Orders", calls: "Calls", campaigns: "Campaigns", campaign: "Campaign detail", audit: "Audit log", reports: "Reports", capture: "Capture review", forecast: "Forecast & risk", gamification: "Gamification", subscriptions: "Subscriptions", knowledge: "Knowledge base", chatter: "Chatter", projects: "Projects & tasks", workorders: "Work orders", calendar: "Calendar", "quote-builder": "Quote builder", notfound: "Not found" };
  function showView(name) {
    VIEWS.forEach(function (v) {
      document.getElementById("view-" + v).hidden = v !== name;
    });
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      var active = btn.getAttribute("data-view") === name || (name === "account" && btn.getAttribute("data-view") === "accounts");
      btn.classList.toggle("active", active);
      if (active) btn.setAttribute("aria-current", "page"); else btn.removeAttribute("aria-current");
    });
    var title = VIEW_TITLES[name] || "Home";
    document.getElementById("topbar-title").textContent = title;
    document.title = title + " · Action CRM";
    if (name !== "account") {
      var heading = document.querySelector("#view-" + name + " h1");
      if (heading) heading.focus({ preventScroll: true });
    }
    var sidebar = document.getElementById("sidebar");
    sidebar.classList.remove("open");
    document.getElementById("menu-toggle").setAttribute("aria-expanded", "false");
  }
  function setBadge(id, count) {
    var b = document.getElementById(id);
    if (!b) return;
    b.hidden = !(count > 0);
    b.textContent = count > 999 ? "999+" : String(count);
  }
  async function updateBadges() {
    try {
      var inbox = await api("/api/v1/inbox?limit=1&offset=0");
      setBadge("badge-inbox", inbox.total || 0);
    } catch (e) { /* badges are best-effort */ }
    try {
      var appr = await api("/api/v1/approvals?status=proposed&limit=1&offset=0");
      setBadge("badge-approvals", appr.total || 0);
      try {
        var captureData = await api("/api/v1/capture/suggestions?status=pending&limit=100");
        setBadge("badge-capture", (captureData.suggestions || []).length);
      } catch (e) { /* capture badge is best-effort */ }
      var pendingTab = document.getElementById("approvals-tab-pending");
      if (pendingTab) pendingTab.textContent = "(" + (appr.total || 0) + ")";
      var approvalsSub = document.getElementById("approvals-sub");
      if (approvalsSub) approvalsSub.textContent = (appr.total || 0) + ((appr.total || 0) === 1 ? " item waiting" : " items waiting") + " for your sign-off";
    } catch (e) { /* badges are best-effort */ }
  }

  // ---- Home -------------------------------------------------------------------
  function snoozedDealIds() {
    try { return JSON.parse(sessionStorage.getItem("actioncrm.snoozed") || "[]"); } catch (e) { return []; }
  }
  function snoozeDeal(dealId) {
    var ids = snoozedDealIds();
    if (ids.indexOf(dealId) === -1) ids.push(dealId);
    sessionStorage.setItem("actioncrm.snoozed", JSON.stringify(ids));
  }
  async function loadHome() {
    var status = document.getElementById("home-status");
    var focus = document.getElementById("home-focus");
    focus.innerHTML = "";
    var hour = new Date().getHours();
    var greetWord = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    var email = localStorage.getItem("actioncrm.email") || "";
    var firstName = email ? email.split("@")[0].split(/[._-]/)[0] : "";
    document.getElementById("home-greeting").textContent = greetWord + (firstName ? ", " + firstName : "") + ".";
    var dateText = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    document.getElementById("home-date").textContent = dateText;
    status.className = "status";
    status.textContent = "Loading your day…";
    var results = await Promise.allSettled([api("/api/v1/inbox?limit=3&offset=0"), api("/api/v1/approvals?status=proposed&limit=1&offset=0"), api("/api/v1/pipeline")]);
    var inboxData = results[0].status === "fulfilled" ? results[0].value : { items: [] };
    var approvalsData = results[1].status === "fulfilled" ? results[1].value : { actions: [] };
    var pipelineData = results[2].status === "fulfilled" ? results[2].value : { columns: [] };
    var items = inboxData.items || [];
      var proposed = approvalsData.total || 0;
    var pipelineValue = 0;
    (pipelineData.columns || []).forEach(function (c) {
      if (c.stage === "closed") return;
      c.deals.forEach(function (d) { if (d.amountUsd) pipelineValue += Number(d.amountUsd); });
    });
      document.getElementById("home-stat-inbox").textContent = String(inboxData.total || items.length);
    document.getElementById("home-stat-approvals").textContent = String(proposed);
      document.getElementById("home-stat-pipeline").textContent = "$" + pipelineValue.toLocaleString("en-US");
    var waiting = inboxData.total || items.length;
    document.getElementById("home-date").textContent = dateText + " · " +
      waiting + (waiting === 1 ? " action waiting" : " actions waiting") +
      (proposed > 0 ? ", " + proposed + (proposed === 1 ? " needs approval" : " need approval") : "") + ".";
      var homeChart = document.getElementById("home-chart");
      homeChart.innerHTML = "";
      (pipelineData.columns || []).forEach(function (c) {
        var sum = 0;
        c.deals.forEach(function (d) { if (d.amountUsd) sum += Number(d.amountUsd); });
        var row = el("div", "home-stage-row");
        var info = document.createElement("div");
        info.appendChild(el("div", "acct-name", stageLabel(c.stage)));
        info.appendChild(el("div", "acct-meta", c.deals.length + (c.deals.length === 1 ? " deal" : " deals")));
        row.appendChild(info);
        row.appendChild(el("div", "acct-value", "$" + sum.toLocaleString("en-US")));
        homeChart.appendChild(row);
      });
    var snoozed = snoozedDealIds();
    var visible = items.filter(function (item) { return snoozed.indexOf(item.dealId) === -1; }).slice(0, 3);
    if (visible.length === 0) {
      status.textContent = items.length === 0 ? "Inbox clear. Nothing needs you right now." : "All caught up here. Snoozed actions return on reload.";
      return;
    }
    status.textContent = "";
    visible.forEach(function (item, idx) {
      var card = el("div", "card queue-card");
      var left = el("div", "queue-left");
      left.appendChild(el("span", "queue-rank", String(idx + 1)));
      var body = el("div", "queue-body");
      body.appendChild(el("span", "chip", actionLabel(item.actionType)));
      body.appendChild(el("h3", "queue-title", item.dealName || item.dealId));
      body.appendChild(el("div", "queue-context", stageLabel(item.stage) + " · " + fmtMoney(item.amountUsd)));
      body.appendChild(el("div", "queue-provenance", item.reason + " · score " + fmtScore(item.score)));
      left.appendChild(body);
      card.appendChild(left);
      var actions = el("div", "queue-actions");
      var btn = el("button", "btn primary", "Review in inbox");
      btn.type = "button";
      btn.addEventListener("click", function () { window.location.hash = "inbox/" + encodeURIComponent(item.dealId); });
      var snooze = el("button", "btn", "Snooze");
      snooze.type = "button";
      snooze.title = "Hide this action until you reload";
      snooze.addEventListener("click", function () {
        snoozeDeal(item.dealId);
        card.remove();
        status.textContent = "Snoozed for this session. It returns on reload.";
      });
      actions.appendChild(btn);
      actions.appendChild(snooze);
      card.appendChild(actions);
      focus.appendChild(card);
    });
  }
  document.querySelectorAll("[data-goto]").forEach(function (b) {
    b.addEventListener("click", function () { window.location.hash = b.getAttribute("data-goto"); });
  });

  // ---- Dashboard applets --------------------------------------------------------
  var dashCatalog = [];
  var dashLayout = { applets: [] };
  function dashStatus(text, kind) {
    var s = document.getElementById("dash-status");
    s.className = "status" + (kind === "error" ? " error" : kind === "ok" ? " ok" : "");
    s.textContent = text;
  }
  function appletDef(id) {
    for (var i = 0; i < dashCatalog.length; i++) if (dashCatalog[i].id === id) return dashCatalog[i];
    return null;
  }
  function lineRow(left, right) {
    var li = document.createElement("li");
    li.appendChild(el("span", null, left));
    li.appendChild(el("span", null, right));
    return li;
  }
  var RENDERERS = {
    "inbox-preview": async function (body) {
      var data = await api("/api/v1/inbox?limit=3&offset=0");
      var items = (data.items || []).slice(0, 3);
      if (!items.length) { body.appendChild(el("p", "applet-empty", "Inbox clear.")); return; }
      var ul = el("ul", "applet-lines");
      items.forEach(function (it) { ul.appendChild(lineRow(it.dealName || it.dealId, actionLabel(it.actionType) + " · " + fmtScore(it.score))); });
      body.appendChild(ul);
    },
    "approvals-pending": async function (body) {
      var data = await api("/api/v1/approvals?status=proposed&limit=3&offset=0");
      var proposed = data.actions || [];
      if (!proposed.length) { body.appendChild(el("p", "applet-empty", "Nothing waiting for a decision.")); return; }
      var ul = el("ul", "applet-lines");
      proposed.slice(0, 3).forEach(function (a) { ul.appendChild(lineRow(actionLabel(a.type), capitalize(statusLabel(a.status)))); });
      body.appendChild(ul);
    },
    "pipeline-snapshot": async function (body) {
      var data = await api("/api/v1/pipeline");
      var ul = el("ul", "applet-lines");
      var total = 0;
      (data.columns || []).forEach(function (c) {
        var sum = 0;
        c.deals.forEach(function (d) { if (d.amountUsd) sum += Number(d.amountUsd); });
        if (c.stage !== "closed") total += sum;
        if (c.deals.length > 0) ul.appendChild(lineRow(c.stage, c.deals.length + " · $" + sum.toLocaleString("en-US")));
      });
      body.appendChild(ul);
      body.appendChild(el("p", "applet-empty", "Total open pipeline: $" + total.toLocaleString("en-US")));
    },
    "top-deals": async function (body) {
      var data = await api("/api/v1/pipeline");
      var deals = [];
      (data.columns || []).forEach(function (c) { c.deals.forEach(function (d) { deals.push(d); }); });
      deals.sort(function (a, b) { return (b.amountUsd || 0) - (a.amountUsd || 0); });
      if (!deals.length) { body.appendChild(el("p", "applet-empty", "No deals yet.")); return; }
      var ul = el("ul", "applet-lines");
      deals.slice(0, 3).forEach(function (d) { ul.appendChild(lineRow(d.name || d.id, fmtMoney(d.amountUsd))); });
      body.appendChild(ul);
    },
    "recent-actions": async function (body) {
      var data = await api("/api/v1/approvals");
      var actions = data.actions || [];
      if (!actions.length) { body.appendChild(el("p", "applet-empty", "No actions yet.")); return; }
      var ul = el("ul", "applet-lines");
      actions.slice(0, 5).forEach(function (a) { ul.appendChild(lineRow(actionLabel(a.type), capitalize(statusLabel(a.status)))); });
      body.appendChild(ul);
    },
    "model-usage": async function (body) {
      var data = await api("/api/v1/reports");
      var usage = data.modelUsage7d || { calls: 0, costUsd: 0 };
      body.appendChild(el("p", null, usage.calls + " calls in the last 7 days"));
      body.appendChild(el("p", "applet-empty", "Estimated cost: $" + Number(usage.costUsd).toFixed(4)));
      var daily = data.modelUsageDaily || [];
      if (daily.length) {
        body.appendChild(barRows(daily.map(function (d) {
          return { label: d.day.slice(5), value: d.calls, text: String(d.calls) };
        })));
      }
    },
    "lockout-status": async function (body) {
      var data = await api("/api/v1/admin/settings/login-lockout");
      body.appendChild(el("p", null, data.enabled ? "Lockout is on." : "Lockout is off."));
      var btn = el("button", "btn", "Open settings");
      btn.type = "button";
      btn.addEventListener("click", function () { window.location.hash = "settings"; });
      body.appendChild(btn);
    },
    "pipeline-chart": async function (body) {
      var data = await api("/api/v1/pipeline");
      var rows = (data.columns || []).map(function (c) {
        var sum = 0;
        c.deals.forEach(function (d) { if (d.amountUsd) sum += Number(d.amountUsd); });
        return { label: c.stage, value: sum, text: c.deals.length + " · $" + sum.toLocaleString("en-US"), fillClass: c.stage === "closed" ? "muted" : "" };
      });
      body.appendChild(barRows(rows));
    },
    "actions-chart": async function (body) {
      var data = await api("/api/v1/approvals");
      var counts = {};
      (data.actions || []).forEach(function (a) { counts[a.status] = (counts[a.status] || 0) + 1; });
      var order = ["proposed", "approved", "executed", "rejected", "failed"];
      var rows = order.filter(function (s) { return counts[s]; }).map(function (s) {
        return { label: s, value: counts[s], text: String(counts[s]), fillClass: s === "executed" ? "ok" : s === "proposed" ? "amber" : s === "rejected" || s === "failed" ? "bad" : "" };
      });
      if (!rows.length) { body.appendChild(el("p", "applet-empty", "No actions yet.")); return; }
      body.appendChild(barRows(rows));
    },
  };
  async function renderDashboard(refocus) {
    var grid = document.getElementById("applet-grid");
    grid.innerHTML = "";
    dashLayout.applets.forEach(function (entry, idx) {
      var def = appletDef(entry.id);
      var card = el("div", "applet" + (entry.span === 2 ? " span2" : ""));
      card.setAttribute("data-idx", String(idx));
      var head = el("div", "applet-head");
      head.appendChild(el("h3", "applet-title", def ? def.title : entry.id));
      var btns = el("span", "applet-btns");
      var up = el("button", "icon-btn", "Up");
      up.type = "button";
      up.setAttribute("data-act", "up");
      up.disabled = idx === 0;
      up.addEventListener("click", function () { moveApplet(idx, -1); });
      var down = el("button", "icon-btn", "Down");
      down.type = "button";
      down.setAttribute("data-act", "down");
      down.disabled = idx === dashLayout.applets.length - 1;
      down.addEventListener("click", function () { moveApplet(idx, 1); });
      var remove = el("button", "icon-btn", "Remove");
      remove.type = "button";
      remove.setAttribute("data-act", "remove");
      remove.addEventListener("click", function () { removeApplet(idx); });
      btns.appendChild(up); btns.appendChild(down); btns.appendChild(remove);
      head.appendChild(btns);
      card.appendChild(head);
      var body = el("div", "applet-body");
      var loadingNode = el("p", "applet-empty", "Loading…");
      body.appendChild(loadingNode);
      card.appendChild(body);
      grid.appendChild(card);
      var renderer = RENDERERS[entry.id];
      if (!renderer) { body.innerHTML = ""; body.appendChild(el("p", "applet-empty", "Unknown applet.")); return; }
      renderer(body).then(function () {
        if (loadingNode.parentNode === body) loadingNode.remove();
      }).catch(function (err) { body.innerHTML = ""; body.appendChild(el("p", "error-text", "Could not load: " + err.message)); });
    });
    if (!dashLayout.applets.length) {
      grid.appendChild(el("div", "empty", "No applets yet. Choose Add applet above to build your dashboard."));
    }
    if (refocus) {
      var target = grid.querySelector('.applet[data-idx="' + refocus.idx + '"] [data-act="' + refocus.act + '"]');
      if (target) target.focus();
    }
  }
  async function persistDashboard(message, refocus) {
    try {
      var saved = await api("/api/v1/me/dashboard", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ layout: dashLayout }),
      });
      dashLayout = saved.layout;
      dashStatus(message || "Saved.", "ok");
      renderDashboard(refocus);
      renderCatalogMenu();
    } catch (err) {
      dashStatus("Could not save: " + err.message, "error");
    }
  }
  function moveApplet(idx, dir) {
    var target = idx + dir;
    var arr = dashLayout.applets;
    if (target < 0 || target >= arr.length) return;
    var tmp = arr[idx]; arr[idx] = arr[target]; arr[target] = tmp;
    persistDashboard("Reordered.", { idx: target, act: dir < 0 ? "up" : "down" });
  }
  function removeApplet(idx) {
    dashLayout.applets.splice(idx, 1);
    persistDashboard("Applet removed.", { idx: Math.min(idx, dashLayout.applets.length - 1), act: "remove" });
  }
  function renderCatalogMenu() {
    var menu = document.getElementById("applet-menu");
    menu.innerHTML = "";
    var present = dashLayout.applets.map(function (a) { return a.id; });
    var available = dashCatalog.filter(function (c) { return present.indexOf(c.id) === -1; });
    if (!available.length) {
      menu.appendChild(el("div", "empty", "All available applets are on your dashboard."));
      return;
    }
    available.forEach(function (def) {
      var row = el("div", "catalog-item");
      var left = document.createElement("div");
      left.appendChild(el("div", "applet-title", def.title));
      left.appendChild(el("div", "cat-desc", def.description));
      var add = el("button", "btn primary", "Add");
      add.type = "button";
      add.addEventListener("click", function () {
        dashLayout.applets.push({ id: def.id, span: def.span });
        persistDashboard("Added " + def.title + ".");
      });
      row.appendChild(left);
      row.appendChild(add);
      menu.appendChild(row);
    });
  }
  document.getElementById("dash-add-btn").addEventListener("click", function () {
    var menu = document.getElementById("applet-menu");
    menu.hidden = !menu.hidden;
    if (!menu.hidden) renderCatalogMenu();
  });
  document.getElementById("dash-refresh-btn").addEventListener("click", function () { loadDashboard(); });
  async function loadDashboardKpis() {
    try {
      var results = await Promise.all([
        api("/api/v1/reports/overview?period=quarter"),
        api("/api/v1/approvals?status=proposed&limit=1&offset=0"),
        api("/api/v1/accounts?limit=200&offset=0"),
      ]);
      var ov = results[0];
      var k = ov.kpis || {};
      document.getElementById("kpi-open").textContent = fmtMoney(k.openValueUsd || 0);
      document.getElementById("kpi-approval").textContent = k.avgApprovalHours === null || k.avgApprovalHours === undefined ? "–" : Number(k.avgApprovalHours).toFixed(1) + " hrs";
      document.getElementById("kpi-pending").textContent = String(results[1].total || 0);
      document.getElementById("kpi-pending-sub").textContent = "Source: Approvals queue";
      document.getElementById("kpi-weighted").textContent = fmtMoney(k.weightedValueUsd || 0);
      renderMonthBarsInto("dash-trend", ov.bookings || []);
      var sla = document.getElementById("dash-sla");
      sla.innerHTML = "";
      function slaRow(label, value) {
        var row = document.createElement("div");
        row.appendChild(el("dt", null, label));
        row.appendChild(el("dd", null, value));
        sla.appendChild(row);
      }
      slaRow("Avg. approval time", k.avgApprovalHours === null || k.avgApprovalHours === undefined ? "–" : Number(k.avgApprovalHours).toFixed(1) + " hrs");
      slaRow("Proposed actions", String(results[1].total || 0));
      slaRow("Approval SLA target", "Under 4 hrs");
      var stageBody = document.getElementById("dash-stage-rows");
      stageBody.innerHTML = "";
      var base = ov.funnel && ov.funnel.length ? Math.max(1, ov.funnel[0].deals) : 1;
      (ov.funnel || []).forEach(function (row) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, stageLabel(row.stage)));
        tr.appendChild(el("td", "num", String(row.deals)));
        tr.appendChild(el("td", "num", fmtMoney(row.valueUsd)));
        tr.appendChild(el("td", null, Math.round((row.deals / base) * 100) + "% of pipeline"));
        stageBody.appendChild(tr);
      });
      var topAccounts = (results[2].accounts || []).slice()
        .sort(function (a, b) { return (b.pipelineValueUsd || 0) - (a.pipelineValueUsd || 0); })
        .slice(0, 5);
      var topList = document.getElementById("dash-top-accounts");
      topList.innerHTML = "";
      if (!topAccounts.length) topList.appendChild(el("li", "empty", "No accounts yet."));
      topAccounts.forEach(function (a) {
        var li = el("li", "record-approval watch-row");
        li.tabIndex = 0;
        li.setAttribute("role", "button");
        var info = document.createElement("div");
        info.appendChild(el("div", "applet-title", a.name || a.id));
        info.appendChild(el("div", "summary", fmtMoney(a.pipelineValueUsd || 0) + " open pipeline"));
        li.appendChild(info);
        li.appendChild(el("span", "deal-badge", stageLabel(a.topStage || "no stage")));
        li.addEventListener("click", function () { window.location.hash = "account/" + a.id; });
        li.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); window.location.hash = "account/" + a.id; }
        });
        topList.appendChild(li);
      });
      document.getElementById("dash-all-accounts").onclick = function () { window.location.hash = "accounts"; };
    } catch (e) { /* KPI strip is best-effort */ }
  }
  async function loadDashboard() {
    loadDashboardKpis();
    dashStatus("Loading your dashboard…", "");
    try {
      dashCatalog = (await api("/api/v1/applets")).applets || [];
      var data = await api("/api/v1/me/dashboard");
      dashLayout = data.layout || { applets: [] };
      renderDashboard();
      dashStatus(dashLayout.applets.length ? "" : "Add your first applet to get started.", "");
    } catch (err) {
      dashStatus("Could not load your dashboard: " + err.message, "error");
    }
  }

  // ---- Accounts -------------------------------------------------------------
  var accountsPage = { offset: 0, limit: 50, total: 0, q: "", segment: "", owner: "", health: "" };
  var SEGMENT_LABELS = { enterprise: "Enterprise", mid_market: "Mid-Market", smb: "SMB" };
  function segmentLabel(segment) {
    if (!segment) return "";
    return SEGMENT_LABELS[segment] || String(segment).replace(/_/g, " ");
  }
  function ownerLabel(owner) {
    if (!owner || !owner.email) return "Unassigned";
    return owner.email.split("@")[0];
  }
  function initials(text) {
    var parts = String(text || "").replace(/@.*$/, "").split(/[._\\s-]+/).filter(Boolean);
    if (parts.length < 2) return "";
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }
  function fmtAgo(iso) {
    if (!iso) return "";
    var ms = Date.now() - new Date(iso).getTime();
    if (isNaN(ms) || ms < 0) return fmtWhen(iso);
    var mins = Math.floor(ms / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return mins + "m ago";
    var hours = Math.floor(mins / 60);
    if (hours < 24) return hours + "h ago";
    var days = Math.floor(hours / 24);
    if (days < 30) return days + "d ago";
    var months = Math.floor(days / 30);
    if (months < 12) return months + "mo ago";
    return Math.floor(months / 12) + "y ago";
  }
  function accountsQuery(limit, offset) {
    return "/api/v1/accounts?limit=" + limit + "&offset=" + offset
      + (accountsPage.q ? "&q=" + encodeURIComponent(accountsPage.q) : "")
      + (accountsPage.segment ? "&segment=" + encodeURIComponent(accountsPage.segment) : "")
      + (accountsPage.owner ? "&owner=" + encodeURIComponent(accountsPage.owner) : "")
      + (accountsPage.health ? "&health=" + encodeURIComponent(accountsPage.health) : "");
  }
  async function loadAccountsSummary(data) {
    document.getElementById("accounts-sum-total").textContent = String(data.total || 0);
    var summary = data.healthSummary || {};
    document.getElementById("accounts-sum-healthy").textContent = String(summary.healthy || 0);
    document.getElementById("accounts-sum-at-risk").textContent = String(summary.atRisk || 0);
    try {
      var rpt = await api("/api/v1/reports");
      document.getElementById("accounts-sum-pipeline").textContent = "$" + Number(rpt.totals.openValueUsd).toLocaleString("en-US");
    } catch (e) { /* summary is best-effort */ }
  }
  function renderOwnerOptions(owners) {
    var select = document.getElementById("accounts-owner");
    select.innerHTML = "";
    var all = document.createElement("option");
    all.value = "";
    all.textContent = "All owners";
    select.appendChild(all);
    (owners || []).forEach(function (o) {
      var opt = document.createElement("option");
      opt.value = o.id;
      opt.textContent = (o.email ? o.email.split("@")[0] : o.id.slice(0, 8)) + " (" + o.count + ")";
      select.appendChild(opt);
    });
    select.value = accountsPage.owner;
  }
  async function loadAccounts(reset) {
    if (reset) accountsPage.offset = 0;
    var status = document.getElementById("accounts-status");
    var list = document.getElementById("accounts");
    list.innerHTML = "";
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading accounts…";
    try {
      var data = await api(accountsQuery(accountsPage.limit, accountsPage.offset));
      var accounts = data.accounts || [];
      accountsPage.total = data.total || 0;
      loadAccountsSummary(data);
      renderOwnerOptions(data.owners);
      var sortBy = document.getElementById("accounts-sort").value;
      if (sortBy === "name") {
        accounts.sort(function (a, b) { return String(a.name || "").localeCompare(String(b.name || "")); });
      } else if (sortBy === "health") {
        accounts.sort(function (a, b) {
          var rank = function (x) { return x.health === "at_risk" ? 0 : 1; };
          return (rank(a) - rank(b)) || ((b.pipelineValueUsd || 0) - (a.pipelineValueUsd || 0));
        });
      } else {
        accounts.sort(function (a, b) { return (b.pipelineValueUsd || 0) - (a.pipelineValueUsd || 0); });
      }
      if (accounts.length === 0) {
        status.textContent = "";
        var emptyTr = document.createElement("tr");
        var emptyTd = document.createElement("td");
        emptyTd.colSpan = 7;
        emptyTd.appendChild(el("div", "empty", accountsPage.q || accountsPage.segment || accountsPage.owner || accountsPage.health ? "No accounts match these filters." : "No accounts yet. New accounts will appear here as email is captured."));
        emptyTr.appendChild(emptyTd);
        list.appendChild(emptyTr);
      } else {
        status.textContent = "";
        accounts.forEach(function (account) {
          var tr = document.createElement("tr");
          var nameTd = document.createElement("td");
          nameTd.appendChild(el("div", "acct-name", account.name || "(unnamed account)"));
          var meta = [account.region, segmentLabel(account.segment)].filter(Boolean).join(" · ");
          nameTd.appendChild(el("div", "acct-meta", meta || "No segment recorded"));
          tr.appendChild(nameTd);
          var ownerTd = document.createElement("td");
          var ownerWrap = el("div", "owner-cell");
          var ownerAvatar = initials(account.owner ? account.owner.email : ""); if (ownerAvatar) ownerWrap.appendChild(el("span", "avatar", ownerAvatar));
          var ownerName = el("span", "owner-name", ownerLabel(account.owner));
          if (account.owner && account.owner.email) ownerName.title = account.owner.email;
          ownerWrap.appendChild(ownerName);
          ownerTd.appendChild(ownerWrap);
          tr.appendChild(ownerTd);
          var stageTd = document.createElement("td");
          stageTd.appendChild(el("div", "acct-stage", account.topStage || "No open deals"));
          stageTd.appendChild(el("div", "acct-meta", (account.dealCount || 0) + ((account.dealCount || 0) === 1 ? " deal" : " deals")));
          tr.appendChild(stageTd);
          tr.appendChild(el("td", "num acct-value", fmtMoney(account.pipelineValueUsd || 0)));
          var healthTd = document.createElement("td");
          var chip = el("span", "health-chip" + (account.health === "at_risk" ? " at-risk" : ""));
          var dot = el("span", "health-dot");
          dot.setAttribute("aria-hidden", "true");
          chip.appendChild(dot);
          chip.appendChild(el("span", null, account.health === "at_risk" ? "At Risk" : "Healthy"));
          healthTd.appendChild(chip);
          tr.appendChild(healthTd);
          var actTd = document.createElement("td");
          var actWrap = el("div", "activity-cell");
          if (account.lastActivityAt) {
            actWrap.appendChild(el("div", "activity-when", fmtAgo(account.lastActivityAt)));
            actWrap.appendChild(el("div", "acct-meta", fmtDate(account.lastActivityAt)));
          } else {
            actWrap.appendChild(el("div", "activity-none", "No activity yet"));
          }
          actTd.appendChild(actWrap);
          tr.appendChild(actTd);
          var actionTd = document.createElement("td");
          actionTd.className = "right";
          var viewBtn = el("button", "btn", "View");
          viewBtn.type = "button";
          viewBtn.addEventListener("click", function () { window.location.hash = "account/" + account.id; });
          actionTd.appendChild(viewBtn);
          tr.appendChild(actionTd);
          list.appendChild(tr);
        });
      }
      var from = accountsPage.total === 0 ? 0 : accountsPage.offset + 1;
      var to = Math.min(accountsPage.offset + accounts.length, accountsPage.total);
      document.getElementById("accounts-count").textContent = accountsPage.total === 0 ? "" : "Showing " + from + "–" + to + " of " + accountsPage.total.toLocaleString("en-US");
      document.getElementById("accounts-prev").disabled = accountsPage.offset === 0;
      document.getElementById("accounts-next").disabled = to >= accountsPage.total;
    } catch (err) {
      status.textContent = "Could not load accounts. " + err.message;
      status.className = "status error";
    }
  }
  document.getElementById("accounts-prev").addEventListener("click", function () {
    if (accountsPage.offset >= accountsPage.limit) { accountsPage.offset -= accountsPage.limit; loadAccounts(); }
  });
  document.getElementById("accounts-next").addEventListener("click", function () {
    if (accountsPage.offset + accountsPage.limit < accountsPage.total) { accountsPage.offset += accountsPage.limit; loadAccounts(); }
  });
  document.querySelectorAll("#accounts-segment-pills .pill").forEach(function (pill) {
    pill.addEventListener("click", function () {
      accountsPage.segment = pill.getAttribute("data-segment") || "";
      document.querySelectorAll("#accounts-segment-pills .pill").forEach(function (p) {
        p.setAttribute("aria-pressed", p === pill ? "true" : "false");
      });
      loadAccounts(true);
    });
  });
  document.querySelectorAll("#accounts-health-pills .pill").forEach(function (pill) {
    pill.addEventListener("click", function () {
      accountsPage.health = pill.getAttribute("data-health") || "";
      document.querySelectorAll("#accounts-health-pills .pill").forEach(function (p) {
        p.setAttribute("aria-pressed", p === pill ? "true" : "false");
      });
      loadAccounts(true);
    });
  });
  document.getElementById("accounts-owner").addEventListener("change", function () {
    accountsPage.owner = document.getElementById("accounts-owner").value;
    loadAccounts(true);
  });
  function csvCell(value) {
    var s = value === null || value === undefined ? "" : String(value);
    if (/[",\\r\\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function downloadCsv(filename, lines) {
    var blob = new Blob([lines.join("\\r\\n")], { type: "text/csv" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  document.getElementById("accounts-export-btn").addEventListener("click", async function () {
    var btn = document.getElementById("accounts-export-btn");
    var status = document.getElementById("accounts-status");
    btn.disabled = true;
    try {
      var rows = [];
      var offset = 0;
      var total = Infinity;
      var limit = 200;
      var cap = 10000;
      while (offset < total && offset < cap) {
        var data = await api(accountsQuery(limit, offset));
        total = data.total || 0;
        var accounts = data.accounts || [];
        if (!accounts.length) break;
        accounts.forEach(function (a) { rows.push(a); });
        offset += accounts.length;
      }
      var lines = ["Account,Region,Segment,Owner,Health,Top stage,Active deals,Pipeline value (USD),Last activity"];
      rows.forEach(function (a) {
        lines.push([
          csvCell(a.name),
          csvCell(a.region),
          csvCell(segmentLabel(a.segment)),
          csvCell(ownerLabel(a.owner)),
          csvCell(a.health === "at_risk" ? "At Risk" : "Healthy"),
          csvCell(a.topStage),
          csvCell(a.dealCount || 0),
          csvCell(a.pipelineValueUsd || 0),
          csvCell(a.lastActivityAt || "")
        ].join(","));
      });
      downloadCsv("accounts.csv", lines);
      status.className = "status ok";
      status.textContent = "Exported " + rows.length + " account" + (rows.length === 1 ? "" : "s") + (total > cap ? " (first " + cap.toLocaleString("en-US") + ")" : "") + ".";
    } catch (err) {
      status.className = "status error";
      status.textContent = "Export failed. " + err.message;
    } finally {
      btn.disabled = false;
    }
  });
  var searchTimer = null;
  function applyAccountSearch(value, source) {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      accountsPage.q = value.trim();
      ["top-search", "accounts-search"].forEach(function (id) {
        if (id !== source) document.getElementById(id).value = accountsPage.q;
      });
      if (!document.getElementById("view-accounts").hidden) loadAccounts(true);
    }, 250);
  }
  document.getElementById("top-search").addEventListener("input", function () {
    applyAccountSearch(document.getElementById("top-search").value, "top-search");
  });
  document.getElementById("accounts-search").addEventListener("input", function () {
    applyAccountSearch(document.getElementById("accounts-search").value, "accounts-search");
  });
  document.getElementById("accounts-sort").addEventListener("change", function () { loadAccounts(); });
  var pendingKeySequence = null;
  var keySequenceTimer = null;
  document.addEventListener("keydown", function (event) {
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if ((event.metaKey || event.ctrlKey) && (event.key === "k" || event.key === "K")) {
      event.preventDefault();
      toggleCmdk();
      return;
    }
    if (!typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
      if (pendingKeySequence === "g") {
        pendingKeySequence = null;
        clearTimeout(keySequenceTimer);
        if (event.key === "p") { window.location.hash = "pipeline"; return; }
        if (event.key === "i") { window.location.hash = "inbox"; return; }
      }
      if (event.key === "g") {
        pendingKeySequence = "g";
        clearTimeout(keySequenceTimer);
        keySequenceTimer = setTimeout(function () { pendingKeySequence = null; }, 1200);
        return;
      }
      if (event.key === "c") {
        window.location.hash = "calls";
        var callForm = document.getElementById("call-place-form");
        if (callForm && callForm.hidden) document.getElementById("call-log-btn").click();
        return;
      }
    }
    if (event.key === "/" && !typing) {
      event.preventDefault();
      document.getElementById("top-search").focus();
    }
    if (event.key === "Escape") {
      if (cmdkOpen) { closeCmdk(); return; }
      var editModal = document.getElementById("account-edit-modal");
      if (editModal && !editModal.hidden) { closeAccountEdit(); return; }
      var dealModal = document.getElementById("deal-edit-modal");
      if (dealModal && !dealModal.hidden) { closeDealEdit(); return; }
      var panel = document.getElementById("notif-panel");
      if (panel && !panel.hidden) {
        panel.hidden = true;
        document.getElementById("bell-btn").setAttribute("aria-expanded", "false");
        return;
      }
      var composer = document.getElementById("composer");
      if (composer && !composer.hidden) { closeComposer(); return; }
      var sidebar = document.getElementById("sidebar");
      if (sidebar.classList.contains("open")) {
        sidebar.classList.remove("open");
        document.getElementById("menu-toggle").setAttribute("aria-expanded", "false");
      }
    }
  });

  // ---- Command palette (Ctrl/Cmd+K) -----------------------------------------------
  var cmdkOpen = false;
  var cmdkItems = [];
  var cmdkActive = -1;
  var cmdkSeq = 0;
  var cmdkTimer = null;
  var cmdkDeals = null;
  var cmdkDealsPromise = null;
  var cmdkLastFocus = null;

  function cmdkViewEntries() {
    var entries = [];
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      if (btn.hidden) return;
      var view = btn.getAttribute("data-view");
      var label = btn.childNodes[0] && btn.childNodes[0].nodeValue ? btn.childNodes[0].nodeValue.trim() : btn.textContent.trim();
      entries.push({ group: "Go to", label: label, meta: "Page", run: function () { window.location.hash = view; } });
    });
    return entries;
  }

  function cmdkLoadDeals() {
    if (cmdkDeals) return Promise.resolve(cmdkDeals);
    if (!cmdkDealsPromise) {
      cmdkDealsPromise = api("/api/v1/pipeline").then(function (data) {
        var deals = [];
        (data.columns || []).forEach(function (c) {
          (c.deals || []).forEach(function (d) {
            deals.push({ id: d.id, name: d.name || d.id, stage: c.stage, amountUsd: d.amountUsd });
          });
        });
        cmdkDeals = deals;
        return deals;
      }).catch(function () {
        cmdkDealsPromise = null;
        return [];
      });
    }
    return cmdkDealsPromise;
  }

  function cmdkSyncActive() {
    var opts = document.querySelectorAll("#cmdk-results .cmdk-item");
    opts.forEach(function (opt, i) {
      opt.setAttribute("aria-selected", i === cmdkActive ? "true" : "false");
    });
    var input = document.getElementById("cmdk-input");
    if (cmdkActive >= 0) {
      input.setAttribute("aria-activedescendant", "cmdk-opt-" + cmdkActive);
      var active = document.getElementById("cmdk-opt-" + cmdkActive);
      if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  }

  function cmdkSetActive(i) {
    if (i === cmdkActive) return;
    cmdkActive = i;
    cmdkSyncActive();
  }

  function cmdkRender(items, statusText, isError) {
    cmdkItems = items;
    cmdkActive = items.length ? 0 : -1;
    var list = document.getElementById("cmdk-results");
    list.innerHTML = "";
    var lastGroup = null;
    items.forEach(function (item, i) {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        var header = document.createElement("li");
        header.className = "cmdk-group";
        header.setAttribute("role", "presentation");
        header.textContent = item.group;
        list.appendChild(header);
      }
      var li = document.createElement("li");
      li.className = "cmdk-item";
      li.id = "cmdk-opt-" + i;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");
      li.appendChild(el("span", "cmdk-label", item.label));
      if (item.meta) li.appendChild(el("span", "cmdk-meta", item.meta));
      li.addEventListener("click", function () { cmdkChoose(i); });
      li.addEventListener("mousemove", function () { cmdkSetActive(i); });
      list.appendChild(li);
    });
    var status = document.getElementById("cmdk-status");
    status.className = "cmdk-status" + (isError ? " error" : "");
    status.textContent = statusText || "";
    cmdkSyncActive();
  }

  function cmdkChoose(i) {
    var item = cmdkItems[i];
    if (!item) return;
    closeCmdk();
    item.run();
  }

  function cmdkSearch(raw) {
    cmdkSeq += 1;
    var seq = cmdkSeq;
    var query = (raw || "").trim();
    var lower = query.toLowerCase();
    var views = cmdkViewEntries().filter(function (e) { return !lower || e.label.toLowerCase().indexOf(lower) !== -1; });
    if (!query) {
      cmdkRender(views.slice(0, 8), "Type to search accounts, people, and deals.");
      return;
    }
    var pending = document.getElementById("cmdk-status");
    pending.className = "cmdk-status";
    pending.textContent = "Searching…";
    Promise.allSettled([
      api("/api/v1/accounts?limit=6&offset=0&q=" + encodeURIComponent(query)),
      api("/api/v1/people?limit=6&offset=0&q=" + encodeURIComponent(query)),
      cmdkLoadDeals()
    ]).then(function (results) {
      if (seq !== cmdkSeq || !cmdkOpen) return;
      var items = views.slice(0, 5);
      var hadError = false;
      if (results[0].status === "fulfilled") {
        (results[0].value.accounts || []).forEach(function (a) {
          items.push({
            group: "Accounts",
            label: a.name || a.id,
            meta: a.dealCount ? a.dealCount + (a.dealCount === 1 ? " deal" : " deals") : "Account",
            run: function () { window.location.hash = "account/" + a.id; }
          });
        });
      } else hadError = true;
      if (results[1].status === "fulfilled") {
        (results[1].value.people || []).forEach(function (p) {
          items.push({
            group: "People",
            label: p.name || "(unnamed person)",
            meta: p.email || "Person",
            run: function () { window.location.hash = "account/" + p.id; }
          });
        });
      } else hadError = true;
      var deals = results[2].status === "fulfilled" ? results[2].value : [];
      deals.filter(function (d) { return (d.name || "").toLowerCase().indexOf(lower) !== -1; }).slice(0, 6).forEach(function (d) {
        items.push({
          group: "Deals",
          label: d.name,
          meta: fmtMoney(d.amountUsd) + " · " + d.stage,
          run: function () { window.location.hash = "deal/" + encodeURIComponent(d.id); }
        });
      });
      var entityCount = items.length - views.slice(0, 5).length;
      var statusText;
      if (items.length === 0) statusText = 'No matches for "' + query + '".';
      else if (hadError && entityCount === 0) statusText = "Some results could not load. Try again.";
      else statusText = items.length + (items.length === 1 ? " result" : " results");
      cmdkRender(items, statusText, hadError && entityCount === 0);
    });
  }

  function openCmdk() {
    if (cmdkOpen) return;
    cmdkOpen = true;
    cmdkLastFocus = document.activeElement;
    document.getElementById("cmdk").hidden = false;
    document.body.style.overflow = "hidden";
    var input = document.getElementById("cmdk-input");
    input.value = "";
    input.focus();
    cmdkLoadDeals();
    cmdkSearch("");
  }

  function closeCmdk() {
    if (!cmdkOpen) return;
    cmdkOpen = false;
    cmdkSeq += 1;
    document.getElementById("cmdk").hidden = true;
    document.body.style.overflow = "";
    if (cmdkLastFocus && cmdkLastFocus.focus) cmdkLastFocus.focus();
    cmdkLastFocus = null;
  }

  function toggleCmdk() {
    if (cmdkOpen) closeCmdk(); else openCmdk();
  }

  document.getElementById("cmdk-input").addEventListener("input", function () {
    clearTimeout(cmdkTimer);
    var value = document.getElementById("cmdk-input").value;
    cmdkTimer = setTimeout(function () { cmdkSearch(value); }, 180);
  });
  document.getElementById("cmdk-input").addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (cmdkItems.length) cmdkSetActive((cmdkActive + 1) % cmdkItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (cmdkItems.length) cmdkSetActive((cmdkActive - 1 + cmdkItems.length) % cmdkItems.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      cmdkChoose(cmdkActive);
    } else if (event.key === "Tab") {
      event.preventDefault();
    }
  });
  document.getElementById("cmdk").addEventListener("mousedown", function (event) {
    if (event.target === document.getElementById("cmdk")) closeCmdk();
  });

  function recordFieldValue(fields, name) {
    for (var i = 0; i < fields.length; i++) if (fields[i].field === name) return fields[i].value;
    return null;
  }
  function renderAccountMeta(data) {
    var fields = data.fields || [];
    var meta = document.getElementById("account-meta");
    meta.textContent = "";
    var bits = [];
    var domain = recordFieldValue(fields, "domain");
    if (domain) bits.push(String(domain));
    var segment = recordFieldValue(fields, "segment");
    if (segment) bits.push(segmentLabel(String(segment)));
    var region = recordFieldValue(fields, "region");
    if (region) bits.push(String(region));
    if (!bits.length) {
      var email = recordFieldValue(fields, "email");
      if (email) bits.push(String(email));
    }
    if (bits.length) meta.appendChild(document.createTextNode(bits.join(" · ")));
    if (data.health) {
      if (bits.length) meta.appendChild(document.createTextNode(" · "));
      var chip = el("span", "health-inline" + (data.health === "at_risk" ? " at-risk" : ""));
      var dot = el("span", "health-dot");
      dot.setAttribute("aria-hidden", "true");
      chip.appendChild(dot);
      chip.appendChild(el("span", null, data.health === "at_risk" ? "At Risk" : "Healthy"));
      meta.appendChild(chip);
    }
  }
  function renderAccountSummary(data) {
    var deals = (data.linked && data.linked.deals) || [];
    var open = deals.filter(function (d) { return d.stage !== "closed"; });
    var value = open.reduce(function (sum, d) { return sum + (d.amountUsd || 0); }, 0);
    document.getElementById("acct-sum-pipeline").textContent = fmtMoney(value);
    document.getElementById("acct-sum-deals").textContent = String(open.length);
    var owner = recordFieldValue(data.fields || [], "ownerId");
    document.getElementById("acct-sum-owner").textContent = owner ? String(owner) : "Unassigned";
    var lastAt = null;
    var conf = [];
    (data.fields || []).forEach(function (f) {
      if (f.observedAt && (!lastAt || f.observedAt > lastAt)) lastAt = f.observedAt;
      if (f.confidence !== null && f.confidence !== undefined) conf.push(Number(f.confidence));
    });
    document.getElementById("acct-sum-verified").textContent = lastAt ? fmtAgo(lastAt) : "–";
    var avg = conf.length ? Math.round((conf.reduce(function (a, b) { return a + b; }, 0) / conf.length) * 100) : null;
    document.getElementById("acct-sum-verified-label").textContent = "Last verified" + (avg === null ? "" : " · " + avg + "% avg");
  }
  function renderAccountApprovals(data) {
    var list = document.getElementById("record-approvals");
    list.innerHTML = "";
    var items = data.pendingApprovals || [];
    if (!items.length) { list.appendChild(el("li", "empty", "Nothing waiting for approval.")); return; }
    items.forEach(function (a) {
      var li = el("li", "record-approval");
      var info = el("div");
      info.appendChild(el("div", "applet-title", actionLabel(a.type)));
      if (a.amountUsd !== null && a.amountUsd !== undefined) info.appendChild(el("div", "record-deal-amount", fmtMoney(a.amountUsd)));
      li.appendChild(info);
      var btn = el("button", "btn primary", "Review");
      btn.type = "button";
      btn.addEventListener("click", function () { window.location.hash = "approvals"; });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }
  function renderLinked(data) {
    var peopleList = document.getElementById("record-people");
    var dealsList = document.getElementById("record-deals");
    var activityList = document.getElementById("record-activity");
    peopleList.innerHTML = "";
    dealsList.innerHTML = "";
    activityList.innerHTML = "";
    var linked = data.linked || { people: [], deals: [] };
    var deals = linked.deals || [];
    var openCount = deals.filter(function (d) { return d.stage !== "closed"; }).length;
    document.getElementById("record-deals-count").textContent = deals.length ? openCount + " open" : "";
    if (!deals.length) {
      dealsList.appendChild(el("li", "empty", "No linked deals yet. Create one from Pipeline and link this account."));
    } else {
      deals.forEach(function (d) {
        var li = el("li", "record-deal");
        var info = el("div");
        info.appendChild(el("div", "record-deal-name", d.name || d.id));
        info.appendChild(el("span", "deal-badge", stageLabel(d.stage || "no stage")));
        li.appendChild(info);
        var right = el("div", "record-deal-right");
        right.appendChild(el("span", "record-deal-amount", fmtMoney(d.amountUsd)));
        var view = el("button", "btn", "View");
        view.type = "button";
        view.addEventListener("click", function () { window.location.hash = "deal/" + d.id; });
        right.appendChild(view);
        li.appendChild(right);
        dealsList.appendChild(li);
      });
    }
    var people = linked.people || [];
    if (!people.length) {
      peopleList.appendChild(el("li", "empty", "No linked people yet. Create one from People and link this account."));
    } else {
      people.forEach(function (p) {
        var li = document.createElement("li");
        var btn = el("button", "account");
        btn.type = "button";
        btn.appendChild(el("span", "name", p.name || p.id));
        btn.appendChild(el("span", "id", p.email || ""));
        btn.addEventListener("click", function () { window.location.hash = "account/" + p.id; });
        li.appendChild(btn);
        peopleList.appendChild(li);
      });
    }
    var acts = data.activities || [];
    if (!acts.length) {
      activityList.appendChild(el("li", "empty", "No activity recorded for this account yet."));
    } else {
      acts.slice(0, 8).forEach(function (a) {
        var li = el("li", "row");
        var dot = el("span", "activity-dot");
        dot.setAttribute("aria-hidden", "true");
        li.appendChild(dot);
        var left = document.createElement("div");
        left.appendChild(el("div", "applet-title", a.title || "Activity"));
        left.appendChild(el("div", "summary", (a.at ? fmtAgo(a.at) + " · " : "") + fmtWhen(a.at)));
        li.appendChild(left);
        activityList.appendChild(li);
      });
    }
  }
  function renderFieldRow(f, tbody) {
    var tr = document.createElement("tr");
    tr.appendChild(el("td", "field-name", f.field));
    tr.appendChild(el("td", "field-value", fmtValue(f.value)));
    var srcTd = document.createElement("td");
    var line = el("div", "prov-line");
    var dot = el("span", "prov-dot" + (f.confidence !== null && f.confidence !== undefined && Number(f.confidence) >= 0.9 ? " ok" : ""));
    dot.setAttribute("aria-hidden", "true");
    line.appendChild(dot);
    var confText = f.confidence !== null && f.confidence !== undefined ? " · " + Math.round(Number(f.confidence) * 100) + "% confidence" : "";
    line.appendChild(el("span", null, sourceLabel(f.sourceId) + confText));
    srcTd.appendChild(line);
    var metaBits = [];
    if (f.model) metaBits.push(f.model + (f.promptVersion ? " (" + f.promptVersion + ")" : ""));
    if (f.observedAt) metaBits.push(fmtWhen(f.observedAt));
    metaBits.push((f.lineage || []).length + " version" + ((f.lineage || []).length === 1 ? "" : "s"));
    srcTd.appendChild(el("div", "prov-meta", metaBits.join(" · ")));
    tr.appendChild(srcTd);
    tbody.appendChild(tr);
  }
  var accountRecord = null;
  var accountUsers = null;
  var accountBackHash = "accounts";
  async function loadAccount(id) {
    var status = document.getElementById("account-status");
    var tbody = document.getElementById("account-fields");
    tbody.innerHTML = "";
    status.className = "status";
    status.textContent = "Loading record…";
    try {
      var data = await api("/api/v1/accounts/" + encodeURIComponent(id) + "/record");
      accountRecord = data;
      var name = data.entity.name || "Account";
      var isAccountEntity = data.entity.entityType === "account";
      accountBackHash = isAccountEntity ? "accounts" : "people";
      document.getElementById("account-back").textContent = isAccountEntity ? "Accounts" : "People";
      document.getElementById("account-edit-btn").hidden = !isAccountEntity;
      document.getElementById("account-new-deal-btn").hidden = !isAccountEntity;
      document.getElementById("account-name").textContent = name;
      document.getElementById("account-crumb-current").textContent = name;
      document.title = name + " · Action CRM";
      document.getElementById("account-name").focus({ preventScroll: true });
      status.textContent = "";
      renderAccountMeta(data);
      renderAccountSummary(data);
      renderLinked(data);
      renderAccountApprovals(data);
      if (!data.fields || data.fields.length === 0) {
        var tr0 = document.createElement("tr");
        var td0 = el("td", null, "No fields recorded yet.");
        td0.colSpan = 3;
        tr0.appendChild(td0);
        tbody.appendChild(tr0);
        return;
      }
      data.fields.forEach(function (f) { renderFieldRow(f, tbody); });
    } catch (err) {
      status.textContent = "Could not load this record. It may belong to another workspace.";
      status.className = "status error";
    }
  }
  document.getElementById("account-back").addEventListener("click", function () {
    window.location.hash = accountBackHash;
  });
  document.getElementById("account-export-btn").addEventListener("click", function () {
    if (!accountRecord) return;
    var lines = ["Field,Value,Source,Confidence,Model,Prompt version,Observed at,Versions"];
    (accountRecord.fields || []).forEach(function (f) {
      lines.push([
        csvCell(f.field),
        csvCell(fmtValue(f.value)),
        csvCell(sourceLabel(f.sourceId)),
        csvCell(f.confidence),
        csvCell(f.model),
        csvCell(f.promptVersion),
        csvCell(f.observedAt),
        csvCell((f.lineage || []).length)
      ].join(","));
    });
    downloadCsv("account-" + accountRecord.entity.id.slice(0, 8) + ".csv", lines);
  });
  async function ensureAccountUsers() {
    if (accountUsers) return accountUsers;
    var data = await api("/api/v1/users");
    accountUsers = data.users || [];
    return accountUsers;
  }
  function closeAccountEdit() {
    document.getElementById("account-edit-modal").hidden = true;
  }
  document.getElementById("account-edit-btn").addEventListener("click", async function () {
    if (!accountRecord) return;
    var fields = accountRecord.fields || [];
    document.getElementById("edit-account-name").value = accountRecord.entity.name || "";
    document.getElementById("edit-account-domain").value = recordFieldValue(fields, "domain") || "";
    document.getElementById("edit-account-segment").value = recordFieldValue(fields, "segment") || "";
    var revenue = recordFieldValue(fields, "annualRevenueUsd");
    document.getElementById("edit-account-revenue").value = revenue === null || revenue === undefined ? "" : String(revenue);
    var headcount = recordFieldValue(fields, "headcount");
    document.getElementById("edit-account-headcount").value = headcount === null || headcount === undefined ? "" : String(headcount);
    document.getElementById("edit-account-tier").value = recordFieldValue(fields, "billingTier") || "";
    var ownerSelect = document.getElementById("edit-account-owner");
    ownerSelect.innerHTML = "";
    var none = document.createElement("option");
    none.value = "";
    none.textContent = "Unassigned";
    ownerSelect.appendChild(none);
    var ownerEmail = recordFieldValue(fields, "ownerId");
    try {
      var users = await ensureAccountUsers();
      users.forEach(function (u) {
        var opt = document.createElement("option");
        opt.value = u.id;
        opt.textContent = u.email;
        if (ownerEmail && u.email === ownerEmail) opt.selected = true;
        ownerSelect.appendChild(opt);
      });
    } catch (e) { /* owner list is best-effort */ }
    document.getElementById("account-edit-modal").hidden = false;
    document.getElementById("edit-account-name").focus();
  });
  document.getElementById("account-edit-close").addEventListener("click", closeAccountEdit);
  document.getElementById("account-edit-cancel").addEventListener("click", closeAccountEdit);
  document.getElementById("account-edit-modal").addEventListener("mousedown", function (event) {
    if (event.target === document.getElementById("account-edit-modal")) closeAccountEdit();
  });
  document.getElementById("account-edit-save").addEventListener("click", async function () {
    if (!accountRecord) return;
    var id = accountRecord.entity.id;
    var status = document.getElementById("account-status");
    var saveBtn = document.getElementById("account-edit-save");
    var fields = {};
    var domain = document.getElementById("edit-account-domain").value.trim();
    if (domain) fields.domain = domain;
    var segment = document.getElementById("edit-account-segment").value;
    if (segment) fields.segment = segment;
    var owner = document.getElementById("edit-account-owner").value;
    if (owner) fields.ownerId = owner;
    var revenue = document.getElementById("edit-account-revenue").value;
    if (revenue !== "") fields.annualRevenueUsd = Number(revenue);
    var headcount = document.getElementById("edit-account-headcount").value;
    if (headcount !== "") fields.headcount = Number(headcount);
    var tier = document.getElementById("edit-account-tier").value.trim();
    if (tier) fields.billingTier = tier;
    var payload = { fields: fields };
    var newName = document.getElementById("edit-account-name").value.trim();
    if (newName) payload.name = newName;
    saveBtn.disabled = true;
    try {
      await api("/api/v1/accounts/" + encodeURIComponent(id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      closeAccountEdit();
      await loadAccount(id);
      status.className = "status ok";
      status.textContent = "Account updated.";
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not save. " + err.message;
    } finally {
      saveBtn.disabled = false;
    }
  });

  // ---- People -------------------------------------------------------------------
  var peoplePage = { offset: 0, limit: 50, total: 0, q: "", role: "", items: [] };
  var peopleSearchTimer = null;
  function peopleRoleLabel(role) {
    return role === "buyer" ? "Buyer" : role === "champion" ? "Champion" : role === "legal" ? "Legal & Sec" : "Contact";
  }
  function renderPeopleList() {
    var tbody = document.getElementById("people-list");
    tbody.innerHTML = "";
    if (peoplePage.items.length === 0) {
      var emptyTr = document.createElement("tr");
      var emptyTd = document.createElement("td");
      emptyTd.colSpan = 6;
      emptyTd.appendChild(el("div", "empty", peoplePage.q || peoplePage.role ? "No people match these filters." : "No people yet. Contacts appear here as email is captured."));
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
      return;
    }
    peoplePage.items.forEach(function (person) {
      var tr = document.createElement("tr");
      var contactTd = document.createElement("td");
      var contactWrap = el("div", "owner-cell");
      var contactAvatar = initials(person.name || person.email || ""); if (contactAvatar) contactWrap.appendChild(el("span", "avatar", contactAvatar));
      var contactInfo = el("div");
      var nameBtn = el("button", "deal-link", person.name || "(unnamed person)");
      nameBtn.type = "button";
      nameBtn.addEventListener("click", function () { window.location.hash = "account/" + person.id; });
      contactInfo.appendChild(nameBtn);
      contactInfo.appendChild(el("div", "acct-meta", person.email || ""));
      contactWrap.appendChild(contactInfo);
      contactTd.appendChild(contactWrap);
      tr.appendChild(contactTd);
      var roleTd = document.createElement("td");
      roleTd.appendChild(el("div", null, person.title || "No title recorded"));
      roleTd.appendChild(el("span", "deal-badge", peopleRoleLabel(person.role)));
      tr.appendChild(roleTd);
      var accountTd = document.createElement("td");
      if (person.accountId) {
        var accountBtn = el("button", "deal-link", person.accountName || "Account");
        accountBtn.type = "button";
        accountBtn.addEventListener("click", function () { window.location.hash = "account/" + person.accountId; });
        accountTd.appendChild(accountBtn);
      } else {
        accountTd.appendChild(el("span", "acct-meta", "No account"));
      }
      tr.appendChild(accountTd);
      var dealTd = document.createElement("td");
      if (person.activeDeal) {
        var dealBtn = el("button", "deal-link", person.activeDeal.name || person.activeDeal.id);
        dealBtn.type = "button";
        dealBtn.addEventListener("click", function () { window.location.hash = "deal/" + person.activeDeal.id; });
        dealTd.appendChild(dealBtn);
        dealTd.appendChild(el("div", "acct-meta", fmtMoney(person.activeDeal.amountUsd) + " · " + stageLabel(person.activeDeal.stage)));
      } else {
        dealTd.appendChild(el("span", "acct-meta", "No open deal"));
      }
      tr.appendChild(dealTd);
      tr.appendChild(el("td", null, person.lastTouchAt ? fmtAgo(person.lastTouchAt) : "No touch yet"));
      var statusTd = document.createElement("td");
      var statusCls = person.status === "Action due" ? " warn" : person.status.indexOf("Stalled") === 0 ? " risk" : person.status === "Engaged" ? " ok" : "";
      statusTd.appendChild(el("span", "deal-badge" + statusCls, person.status));
      tr.appendChild(statusTd);
      tbody.appendChild(tr);
    });
  }
  async function loadPeople(reset) {
    if (reset) peoplePage.offset = 0;
    var status = document.getElementById("people-status");
    var list = document.getElementById("people-list");
    list.innerHTML = "";
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading people…";
    try {
      var path = "/api/v1/people?limit=" + peoplePage.limit + "&offset=" + peoplePage.offset
        + (peoplePage.q ? "&q=" + encodeURIComponent(peoplePage.q) : "")
        + (peoplePage.role ? "&role=" + encodeURIComponent(peoplePage.role) : "");
      var data = await api(path);
      peoplePage.items = data.people || [];
      peoplePage.total = data.total || 0;
      var summary = data.summary || {};
      var roles = summary.roles || {};
      document.getElementById("people-sum-total").textContent = String(summary.total || 0);
      document.getElementById("people-sum-total-label").textContent = "Total contacts · " + (summary.accounts || 0) + " accounts";
      document.getElementById("people-sum-buyers").textContent = String(summary.decisionMakers || 0);
      document.getElementById("people-sum-engaged").textContent = String(summary.engagedThisWeek || 0);
      document.getElementById("people-sum-stale").textContent = String(summary.staleThreads || 0);
      document.getElementById("people-tab-all").textContent = "(" + (summary.total || 0) + ")";
      document.getElementById("people-tab-buyer").textContent = "(" + (roles.buyer || 0) + ")";
      document.getElementById("people-tab-champion").textContent = "(" + (roles.champion || 0) + ")";
      document.getElementById("people-tab-legal").textContent = "(" + (roles.legal || 0) + ")";
      status.textContent = "";
      status.hidden = peoplePage.items.length > 0;
      renderPeopleList();
      var from = peoplePage.total === 0 ? 0 : peoplePage.offset + 1;
      var to = Math.min(peoplePage.offset + peoplePage.items.length, peoplePage.total);
      document.getElementById("people-count").textContent = peoplePage.total === 0 ? "" : "Showing " + from + "–" + to + " of " + peoplePage.total.toLocaleString("en-US");
      document.getElementById("people-prev").disabled = peoplePage.offset === 0;
      document.getElementById("people-next").disabled = to >= peoplePage.total;
    } catch (err) {
      status.textContent = "Could not load people. " + err.message;
      status.className = "status error";
    }
  }
  document.getElementById("people-prev").addEventListener("click", function () {
    if (peoplePage.offset >= peoplePage.limit) { peoplePage.offset -= peoplePage.limit; loadPeople(); }
  });
  document.getElementById("people-next").addEventListener("click", function () {
    if (peoplePage.offset + peoplePage.limit < peoplePage.total) { peoplePage.offset += peoplePage.limit; loadPeople(); }
  });
  document.getElementById("people-search").addEventListener("input", function () {
    clearTimeout(peopleSearchTimer);
    var value = document.getElementById("people-search").value;
    peopleSearchTimer = setTimeout(function () {
      peoplePage.q = value.trim();
      loadPeople(true);
    }, 250);
  });
  document.querySelectorAll("#people-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      peoplePage.role = tab.getAttribute("data-people-role") || "";
      document.querySelectorAll("#people-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      loadPeople(true);
    });
  });
  document.getElementById("people-import-btn").addEventListener("click", function () {
    var f = document.getElementById("people-import-form");
    f.hidden = !f.hidden;
    if (!f.hidden) document.getElementById("people-import-csv").focus();
  });
  document.getElementById("people-import-cancel").addEventListener("click", function () {
    document.getElementById("people-import-form").hidden = true;
  });
  document.getElementById("people-import-file").addEventListener("change", function () {
    var file = document.getElementById("people-import-file").files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      document.getElementById("people-import-csv").value = String(reader.result || "");
    };
    reader.readAsText(file);
  });
  document.getElementById("people-import-run").addEventListener("click", async function () {
    var status = document.getElementById("people-import-status");
    var csv = document.getElementById("people-import-csv").value;
    if (!csv.trim()) {
      status.className = "status error";
      status.textContent = "Choose a CSV file or paste CSV first.";
      return;
    }
    var btn = document.getElementById("people-import-run");
    btn.disabled = true;
    status.className = "status";
    status.textContent = "Importing…";
    try {
      var result = await api("/api/v1/people/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: csv }),
      });
      var parts = ["Imported " + result.created + (result.created === 1 ? " contact" : " contacts")];
      if (result.skipped) parts.push(result.skipped + " skipped (already exist)");
      if ((result.failed || []).length) parts.push(result.failed.length + " failed");
      if ((result.warnings || []).length) parts.push(result.warnings.length + (result.warnings.length === 1 ? " warning" : " warnings"));
      var text = parts.join(" · ") + ".";
      if ((result.failed || []).length) text += " First error (line " + result.failed[0].line + "): " + result.failed[0].error;
      else if ((result.warnings || []).length) text += " First warning (line " + result.warnings[0].line + "): " + result.warnings[0].warning;
      status.className = "status ok";
      status.textContent = text;
      document.getElementById("people-import-csv").value = "";
      loadPeople(true);
    } catch (err) {
      status.className = "status error";
      status.textContent = "Import failed. " + err.message;
    } finally {
      btn.disabled = false;
    }
  });

  // ---- Activity -----------------------------------------------------------------
  var activityPage = { offset: 0, limit: 50, total: 0 };
  var activityStream = [];
  var activityFilter = { cat: "", q: "", rep: "" };
  function activityCategoryForAudit(entry) {
    var details = entry.details && typeof entry.details === "object" ? entry.details : {};
    if (details.actionType === "update_stage") return "Pipeline";
    if (String(entry.action || "").indexOf("action.") === 0) return "Approvals";
    return "System";
  }
  function activityMatches(item) {
    if (activityFilter.cat && item.category !== activityFilter.cat) return false;
    if (activityFilter.rep && item.rep !== activityFilter.rep) return false;
    if (!activityFilter.q) return true;
    return (item.text + " " + (item.sub || "") + " " + (item.rep || "")).toLowerCase().indexOf(activityFilter.q) !== -1;
  }
  function renderActivityStream() {
    var list = document.getElementById("activity-list");
    list.innerHTML = "";
    var counts = { all: activityStream.length, Touchpoints: 0, Pipeline: 0, Approvals: 0 };
    activityStream.forEach(function (i) { if (counts[i.category] !== undefined) counts[i.category] += 1; });
    document.getElementById("activity-tab-all").textContent = "(" + counts.all + ")";
    document.getElementById("activity-tab-touch").textContent = "(" + counts.Touchpoints + ")";
    document.getElementById("activity-tab-pipeline").textContent = "(" + counts.Pipeline + ")";
    document.getElementById("activity-tab-approvals").textContent = "(" + counts.Approvals + ")";
    var todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    var today = activityStream.filter(function (i) { return new Date(i.at).getTime() >= todayStart.getTime(); });
    document.getElementById("activity-kpi-today").textContent = String(today.length);
    document.getElementById("activity-kpi-touch").textContent = String(counts.Touchpoints);
    document.getElementById("activity-kpi-pipeline").textContent = String(counts.Pipeline);
    document.getElementById("activity-kpi-approvals").textContent = String(counts.Approvals);
    var reps = new Map();
    today.forEach(function (i) { if (i.rep) reps.set(i.rep, (reps.get(i.rep) ?? 0) + 1); });
    var repsDl = document.getElementById("activity-reps");
    repsDl.innerHTML = "";
    document.getElementById("activity-reps-total").textContent = today.length + " events";
    if (!reps.size) { var emptyRow = document.createElement("div"); emptyRow.appendChild(el("dt", null, "No rep events today.")); repsDl.appendChild(emptyRow); }
    [...reps.entries()].sort(function (a, b) { return b[1] - a[1]; }).forEach(function (pair) {
      var row = document.createElement("div");
      row.appendChild(el("dt", null, pair[0]));
      row.appendChild(el("dd", null, pair[1] + " events"));
      repsDl.appendChild(row);
    });
    var visible = activityStream.filter(activityMatches);
    if (!visible.length) { list.appendChild(el("li", "empty", "No activity events match these filters.")); return; }
    visible.forEach(function (item) {
      var li = el("li", "row");
      var dot = el("span", "activity-dot");
      dot.setAttribute("aria-hidden", "true");
      li.appendChild(dot);
      var left = document.createElement("div");
      var title = el("div", "applet-title", item.text);
      left.appendChild(title);
      left.appendChild(el("div", "summary", [item.sub, item.rep ? "by " + item.rep : null].filter(Boolean).join(" · ")));
      li.appendChild(left);
      li.appendChild(el("span", "meta", fmtAgo(item.at)));
      list.appendChild(li);
    });
  }
  async function loadActivity(reset) {
    var status = document.getElementById("activity-status");
    var moreBtn = document.getElementById("activity-more");
    if (reset) activityPage.offset = 0;
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading activity…";
    try {
      var results = await Promise.all([
        api("/api/v1/activities?limit=" + activityPage.limit + "&offset=" + activityPage.offset),
        api("/api/v1/audit?limit=100&offset=0"),
        api("/api/v1/approvals?status=proposed&limit=1&offset=0"),
        api("/api/v1/inbox?limit=1&offset=0"),
      ]);
      var activities = results[0].activities || [];
      activityPage.total = results[0].total || 0;
      var stream = [];
      if (reset) {
        (results[1].entries || []).forEach(function (entry) {
          stream.push({
            id: "audit-" + entry.id,
            at: entry.createdAt,
            category: activityCategoryForAudit(entry),
            rep: entry.actorEmail ? entry.actorEmail.split("@")[0] : null,
            text: capitalize(statusLabel(entry.action)) + (entry.dealName ? " · " + entry.dealName : ""),
            sub: entry.details && entry.details.actionType ? actionLabel(String(entry.details.actionType)) : "Ledger event",
          });
        });
      } else {
        activityStream.forEach(function (i) { if (i.id.indexOf("audit-") === 0) stream.push(i); });
      }
      activities.forEach(function (a) {
        stream.push({ id: "act-" + a.id, at: a.at, category: "Touchpoints", rep: null, text: a.title, sub: "Captured touchpoint" });
      });
      stream.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
      activityStream = stream;
      activityPage.offset += activities.length;
      moreBtn.hidden = !(activityPage.offset < activityPage.total);
      var repSelect = document.getElementById("activity-rep");
      var currentRep = repSelect.value;
      var repSet = new Set();
      activityStream.forEach(function (i) { if (i.rep) repSet.add(i.rep); });
      repSelect.innerHTML = "";
      var allOpt = document.createElement("option");
      allOpt.value = "";
      allOpt.textContent = "All reps";
      repSelect.appendChild(allOpt);
      [...repSet].sort().forEach(function (rep) {
        var opt = document.createElement("option");
        opt.value = rep;
        opt.textContent = rep;
        repSelect.appendChild(opt);
      });
      repSelect.value = currentRep;
      var signals = document.getElementById("activity-signals");
      signals.innerHTML = "";
      function signalItem(label, count, link) {
        var li = el("li", "record-approval");
        var info = document.createElement("div");
        var btn = el("button", "crumb-link", label);
        btn.type = "button";
        info.appendChild(btn);
        info.appendChild(el("div", "summary", count + (count === 1 ? " item" : " items")));
        li.appendChild(info);
        btn.addEventListener("click", function () { window.location.hash = link; });
        signals.appendChild(li);
      }
      signalItem("Approvals awaiting sign-off", results[2].total || 0, "approvals");
      signalItem("Suggested actions in the inbox", results[3].total || 0, "inbox");
      status.textContent = "";
      status.hidden = true;
      renderActivityStream();
    } catch (err) {
      status.textContent = "Could not load activity. " + err.message;
      status.className = "status error";
    }
  }
  document.getElementById("activity-more").addEventListener("click", function () { loadActivity(false); });
  document.getElementById("activity-search").addEventListener("input", function () {
    activityFilter.q = document.getElementById("activity-search").value.trim().toLowerCase();
    renderActivityStream();
  });
  document.getElementById("activity-rep").addEventListener("change", function () {
    activityFilter.rep = document.getElementById("activity-rep").value;
    renderActivityStream();
  });
  document.querySelectorAll("#activity-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      activityFilter.cat = tab.getAttribute("data-activity-cat") || "";
      document.querySelectorAll("#activity-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderActivityStream();
    });
  });
  document.getElementById("activity-export-btn").addEventListener("click", function () {
    var lines = ["At,Category,Rep,Event,Detail"];
    activityStream.forEach(function (i) {
      lines.push([csvCell(i.at), csvCell(i.category), csvCell(i.rep), csvCell(i.text), csvCell(i.sub)].join(","));
    });
    downloadCsv("activity-feed.csv", lines);
  });
  document.getElementById("activity-note-btn").addEventListener("click", async function () {
    var form = document.getElementById("activity-note-form");
    form.hidden = !form.hidden;
    if (form.hidden) return;
    document.getElementById("activity-note-text").focus();
    var select = document.getElementById("activity-note-account");
    if (select.options.length <= 1) {
      try {
        var accountsData = await api("/api/v1/accounts?limit=200&offset=0");
        select.innerHTML = "";
        var none = document.createElement("option");
        none.value = "";
        none.textContent = "(no linked account)";
        select.appendChild(none);
        (accountsData.accounts || []).forEach(function (a) {
          var opt = document.createElement("option");
          opt.value = a.id;
          opt.textContent = a.name || a.id;
          select.appendChild(opt);
        });
      } catch (e) { /* account list is optional */ }
    }
  });
  document.getElementById("activity-note-cancel").addEventListener("click", function () {
    document.getElementById("activity-note-form").hidden = true;
  });
  document.getElementById("activity-note-save").addEventListener("click", async function () {
    var status = document.getElementById("activity-note-status");
    var note = document.getElementById("activity-note-text").value.trim();
    if (!note) { status.className = "status error"; status.textContent = "Write the note first."; return; }
    try {
      await api("/api/v1/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: note, accountId: document.getElementById("activity-note-account").value || undefined }),
      });
      status.className = "status ok";
      status.textContent = "Note logged.";
      document.getElementById("activity-note-text").value = "";
      document.getElementById("activity-note-form").hidden = true;
      loadActivity(true);
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not log note: " + err.message;
    }
  });

  // ---- Inbox ----------------------------------------------------------------
  var inboxItems = [];
  var composerItem = null;
  var composerTrigger = null;
  var inboxFilter = { cat: "", q: "" };
  var inboxSelectedDealId = null;
  var INBOX_CATEGORIES = { escalate_risk: "alert", follow_up: "followup", multi_thread: "followup" };
  var INBOX_CTA = {
    follow_up: "Draft check-in",
    multi_thread: "Draft intro",
    send_proposal: "Review & send",
    share_pricing: "Share pricing",
    book_meeting: "Draft invite",
    escalate_risk: "Escalate",
    send_email: "Review draft",
    generate_quote: "Generate quote",
    apply_discount: "Review discount",
    update_stage: "Update stage",
  };
  function inboxCategory(item) { return INBOX_CATEGORIES[item.actionType] || "urgent"; }
  function inboxCategoryLabel(cat) {
    return cat === "alert" ? "Signal · Alert" : cat === "followup" ? "Follow-up" : "Urgent";
  }
  function draftKey(dealId) { return "actioncrm.draft." + dealId; }
  function loadSavedDraft(dealId) {
    try {
      var raw = localStorage.getItem(draftKey(dealId));
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function saveDraftState() {
    if (!composerItem) return;
    localStorage.setItem(draftKey(composerItem.dealId), JSON.stringify({
      to: document.getElementById("draft-to").value,
      subject: document.getElementById("draft-subject").value,
      body: document.getElementById("draft-body").value,
      clientRequestId: composerState.clientRequestId,
    }));
  }
  var composerState = { clientRequestId: null };
  function draftIsDirty() {
    return ["draft-to", "draft-subject", "draft-body"].some(function (id) {
      return document.getElementById(id).value.trim().length > 0;
    });
  }
  function closeComposer(restoreFocus) {
    document.getElementById("composer").hidden = true;
    document.getElementById("review-panel").hidden = true;
    document.getElementById("composer-actions").hidden = false;
    if (restoreFocus && composerTrigger) composerTrigger.focus();
  }
  var inboxPage = { offset: 0, limit: 25, total: 0, dealId: null };
  async function loadInbox(reset) {
    if (reset) inboxPage.offset = 0;
    var status = document.getElementById("inbox-status");
    var wrap = document.getElementById("inbox-list");
    wrap.innerHTML = "";
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading suggested actions…";
    try {
      var path = "/api/v1/inbox?limit=" + inboxPage.limit + "&offset=" + inboxPage.offset + (inboxPage.dealId ? "&dealId=" + encodeURIComponent(inboxPage.dealId) : "");
      var data = await api(path);
      var snoozed = snoozedDealIds();
      inboxItems = (data.items || []).filter(function (i) { return snoozed.indexOf(i.dealId) === -1; });
      inboxPage.total = data.total || 0;
      if (!inboxPage.dealId) setBadge("badge-inbox", inboxPage.total);
      status.hidden = inboxItems.length > 0;
      if (inboxItems.length === 0) {
        status.textContent = "";
        wrap.appendChild(el("div", "empty", inboxPage.dealId ? "No suggestions for this deal right now." : "Inbox clear. Suggested actions will appear here as deals need attention."));
        updateInboxPager();
        return;
      }
      status.textContent = "";
      renderInboxList();
      updateInboxPager();
    } catch (err) {
      status.textContent = "Could not load the inbox. " + err.message;
      status.className = "status error";
    }
  }
  function renderInboxList() {
    var wrap = document.getElementById("inbox-list");
    wrap.innerHTML = "";
    var counts = { all: inboxItems.length, urgent: 0, followup: 0, alert: 0 };
    inboxItems.forEach(function (i) { counts[inboxCategory(i)] += 1; });
    document.getElementById("inbox-tab-all").textContent = "(" + counts.all + ")";
    document.getElementById("inbox-tab-urgent").textContent = "(" + counts.urgent + ")";
    document.getElementById("inbox-tab-followup").textContent = "(" + counts.followup + ")";
    document.getElementById("inbox-tab-alert").textContent = "(" + counts.alert + ")";
    var visible = 0;
    inboxItems.forEach(function (item, idx) {
      var cat = inboxCategory(item);
      if (inboxFilter.cat && cat !== inboxFilter.cat) return;
      var hay = [item.dealName, item.accountName, item.contactEmail, actionLabel(item.actionType), item.reason].join(" ").toLowerCase();
      if (inboxFilter.q && hay.indexOf(inboxFilter.q) === -1) return;
      visible += 1;
      var btn = el("button", "inbox-item");
      btn.type = "button";
      btn.setAttribute("data-deal-id", item.dealId);
      btn.setAttribute("data-idx", String(idx));
      btn.setAttribute("aria-pressed", item.dealId === inboxSelectedDealId ? "true" : "false");
      var top = el("div", "item-top");
      top.appendChild(el("span", "chip" + (cat === "urgent" ? " warn" : ""), inboxCategoryLabel(cat) + " · " + fmtScore(item.score)));
      top.appendChild(el("span", "item-time", item.computedAt ? fmtAgo(item.computedAt) : ""));
      btn.appendChild(top);
      btn.appendChild(el("div", "item-title", actionLabel(item.actionType)));
      btn.appendChild(el("div", "item-sub", [item.accountName, item.dealName, fmtMoney(item.amountUsd)].filter(Boolean).join(" · ")));
      var foot = el("div", "item-foot");
      foot.appendChild(el("span", "item-reason", item.reason || ""));
      foot.appendChild(el("span", "item-cta", (INBOX_CTA[item.actionType] || "Review draft") + " →"));
      btn.appendChild(foot);
      if (canWrite) {
        btn.addEventListener("click", function () { openComposer(idx, btn); });
      } else {
        btn.disabled = true;
        btn.title = "Viewers cannot send actions.";
      }
      wrap.appendChild(btn);
    });
    if (visible === 0) wrap.appendChild(el("div", "empty", "No actions match these filters."));
  }
  function updateInboxPager() {
    var from = inboxPage.total === 0 ? 0 : inboxPage.offset + 1;
    var to = Math.min(inboxPage.offset + inboxItems.length, inboxPage.total);
    document.getElementById("inbox-count").textContent = inboxPage.total === 0 ? "" : "Showing " + from + "–" + to + " of " + inboxPage.total.toLocaleString("en-US");
    document.getElementById("inbox-prev").disabled = inboxPage.offset === 0;
    document.getElementById("inbox-next").disabled = to >= inboxPage.total;
  }
  document.getElementById("inbox-prev").addEventListener("click", function () {
    if (inboxPage.offset >= inboxPage.limit) { inboxPage.offset -= inboxPage.limit; loadInbox(); }
  });
  document.getElementById("inbox-next").addEventListener("click", function () {
    if (inboxPage.offset + inboxPage.limit < inboxPage.total) { inboxPage.offset += inboxPage.limit; loadInbox(); }
  });
  function resetInboxDetail() {
    inboxSelectedDealId = null;
    document.getElementById("inbox-detail-content").hidden = true;
    document.getElementById("inbox-detail-empty").hidden = false;
  }
  async function loadInboxActivity(accountId) {
    var list = document.getElementById("inbox-activity");
    list.innerHTML = "";
    if (!accountId) { list.appendChild(el("li", "empty", "No linked account for this deal.")); return; }
    try {
      var data = await api("/api/v1/accounts/" + encodeURIComponent(accountId) + "/record");
      var acts = (data.activities || []).slice(0, 3);
      if (!acts.length) { list.appendChild(el("li", "empty", "No activity recorded yet.")); return; }
      acts.forEach(function (a) {
        var li = el("li", "row");
        var dot = el("span", "activity-dot");
        dot.setAttribute("aria-hidden", "true");
        li.appendChild(dot);
        li.appendChild(el("span", "activity-title", a.title || "Activity"));
        li.appendChild(el("span", "summary", fmtWhen(a.at)));
        list.appendChild(li);
      });
    } catch (e) {
      list.appendChild(el("li", "empty", "Could not load activity."));
    }
  }
  async function openComposer(idx, trigger) {
    composerItem = inboxItems[idx] || null;
    if (!composerItem) return;
    composerTrigger = trigger || null;
    inboxSelectedDealId = composerItem.dealId;
    document.querySelectorAll("#inbox-list .inbox-item").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-deal-id") === inboxSelectedDealId ? "true" : "false");
    });
    var cat = inboxCategory(composerItem);
    var badge = document.getElementById("detail-badge");
    badge.textContent = inboxCategoryLabel(cat) + " · " + fmtScore(composerItem.score);
    badge.className = "chip" + (cat === "urgent" ? " warn" : "");
    document.getElementById("detail-account").textContent = [composerItem.accountName, composerItem.dealName].filter(Boolean).join(" · ");
    document.getElementById("detail-title").textContent = actionLabel(composerItem.actionType);
    document.getElementById("detail-value").textContent = fmtMoney(composerItem.amountUsd);
    document.getElementById("detail-sub").textContent = stageLabel(composerItem.stage || "");
    document.getElementById("detail-context").textContent = composerItem.reason || "";
    document.getElementById("inbox-open-account").hidden = !composerItem.accountId;
    document.getElementById("inbox-detail-empty").hidden = true;
    document.getElementById("inbox-detail-content").hidden = false;
    loadInboxActivity(composerItem.accountId);
    var composer = document.getElementById("composer");
    var review = document.getElementById("review-panel");
    var cStatus = document.getElementById("composer-status");
    var toInput = document.getElementById("draft-to");
    var subjectInput = document.getElementById("draft-subject");
    var bodyInput = document.getElementById("draft-body");
    var sendBtn = document.getElementById("draft-send");
    composer.hidden = false;
    review.hidden = true;
    document.getElementById("composer-context").textContent =
      "Suggested reply" + (composerItem.contactEmail ? " to " + composerItem.contactEmail : "") + " · drafted from deal facts, nothing sends without your review.";
    cStatus.className = "status";
    cStatus.textContent = "";
    var saved = loadSavedDraft(composerItem.dealId);
    composerState.clientRequestId = (saved && saved.clientRequestId) || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : "req-" + Date.now());
    if (saved) {
      toInput.value = saved.to || composerItem.contactEmail || "";
      subjectInput.value = saved.subject || "";
      bodyInput.value = saved.body || "";
      sendBtn.disabled = false;
      toInput.focus();
      return;
    }
    toInput.value = composerItem.contactEmail || "";
    subjectInput.value = "";
    bodyInput.value = "";
    sendBtn.disabled = true;
    toInput.disabled = true;
    subjectInput.disabled = true;
    bodyInput.disabled = true;
    cStatus.textContent = "Drafting from deal facts…";
    composer.scrollIntoView({ block: "nearest" });
    try {
      var draft = await api("/api/v1/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context: {
            company: composerItem.dealName || undefined,
            contactEmail: composerItem.contactEmail || undefined,
            stage: composerItem.stage,
            amountUsd: composerItem.amountUsd,
            goal: composerItem.actionType === "multi_thread" ? "multi-thread this account"
              : composerItem.actionType === "send_proposal" ? "share the proposal" : "follow up",
          },
        }),
      });
      subjectInput.value = draft.subject || "";
      bodyInput.value = draft.bodyText || "";
      saveDraftState();
    } catch (err) {
      cStatus.textContent = "Could not draft this email. " + err.message;
      cStatus.className = "status error";
    } finally {
      sendBtn.disabled = false;
      toInput.disabled = false;
      subjectInput.disabled = false;
      bodyInput.disabled = false;
      toInput.focus();
    }
  }
  ["draft-to", "draft-subject", "draft-body"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", saveDraftState);
  });
  document.getElementById("draft-cancel").addEventListener("click", function () {
    if (draftIsDirty() && !window.confirm("Discard this draft?")) return;
    if (composerItem) localStorage.removeItem(draftKey(composerItem.dealId));
    closeComposer(true);
  });
  document.getElementById("draft-send").addEventListener("click", function () {
    var cStatus = document.getElementById("composer-status");
    var to = document.getElementById("draft-to").value.trim();
    var subject = document.getElementById("draft-subject").value.trim();
    var bodyText = document.getElementById("draft-body").value;
    var valid = true;
    if (!to || to.indexOf("@") === -1) { document.getElementById("draft-to").setAttribute("aria-invalid", "true"); valid = false; } else document.getElementById("draft-to").removeAttribute("aria-invalid");
    if (!subject) { document.getElementById("draft-subject").setAttribute("aria-invalid", "true"); valid = false; } else document.getElementById("draft-subject").removeAttribute("aria-invalid");
    if (!bodyText.trim()) { document.getElementById("draft-body").setAttribute("aria-invalid", "true"); valid = false; } else document.getElementById("draft-body").removeAttribute("aria-invalid");
    if (!valid) {
      var firstBad = document.querySelector('.composer [aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      cStatus.textContent = "Add a valid recipient, subject, and message before reviewing.";
      cStatus.className = "status error";
      return;
    }
    document.getElementById("review-text").textContent =
      "To: " + to + "\\nSubject: " + subject + "\\n\\n" + bodyText;
    document.getElementById("review-panel").hidden = false;
    document.getElementById("composer-actions").hidden = true;
    document.getElementById("draft-confirm").focus();
  });
  document.getElementById("draft-back").addEventListener("click", function () {
    document.getElementById("review-panel").hidden = true;
    document.getElementById("composer-actions").hidden = false;
    document.getElementById("draft-send").focus();
  });
  document.getElementById("draft-confirm").addEventListener("click", async function () {
    var confirmBtn = document.getElementById("draft-confirm");
    var cStatus = document.getElementById("composer-status");
    var to = document.getElementById("draft-to").value.trim();
    var subject = document.getElementById("draft-subject").value.trim();
    var bodyText = document.getElementById("draft-body").value;
    confirmBtn.disabled = true;
    cStatus.className = "status";
    cStatus.textContent = "Sending…";
    try {
      var result = await api("/api/v1/actions/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientRequestId: composerState.clientRequestId,
          to: to,
          subject: subject,
          bodyText: bodyText,
          targetEntityId: composerItem ? composerItem.dealId : null,
        }),
      });
      var banner = document.getElementById("inbox-banner");
      banner.hidden = false;
      banner.textContent = result.alreadyExecuted
        ? "Already sent earlier — nothing was sent twice."
        : "Sent to " + to + ".";
      var dealtId = composerItem ? composerItem.dealId : null;
      if (dealtId) localStorage.removeItem(draftKey(dealtId));
      closeComposer(false);
      if (dealtId) {
        inboxItems = inboxItems.filter(function (i) { return i.dealId !== dealtId; });
        setBadge("badge-inbox", inboxItems.length);
        resetInboxDetail();
        renderInboxList();
      }
    } catch (err) {
      cStatus.textContent = "Could not send: " + err.message + " — you can retry safely; this draft will not send twice.";
      cStatus.className = "status error";
    } finally {
      confirmBtn.disabled = false;
    }
  });

  document.getElementById("inbox-snooze").addEventListener("click", function () {
    if (!composerItem) return;
    var item = composerItem;
    snoozeDeal(item.dealId);
    inboxItems = inboxItems.filter(function (i) { return i.dealId !== item.dealId; });
    closeComposer(false);
    resetInboxDetail();
    renderInboxList();
    var banner = document.getElementById("inbox-banner");
    banner.hidden = false;
    banner.textContent = "Snoozed for this session. It returns on reload.";
  });
  document.getElementById("inbox-open-account").addEventListener("click", function () {
    if (composerItem && composerItem.accountId) window.location.hash = "account/" + composerItem.accountId;
  });
  document.getElementById("inbox-search").addEventListener("input", function () {
    inboxFilter.q = document.getElementById("inbox-search").value.trim().toLowerCase();
    renderInboxList();
  });
  document.querySelectorAll("#inbox-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      inboxFilter.cat = tab.getAttribute("data-inbox-cat") || "";
      document.querySelectorAll("#inbox-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderInboxList();
    });
  });

  // ---- Deal detail ------------------------------------------------------------
  var dealDetail = null;
  function renderDealStageBar(stage) {
    var wrap = document.getElementById("deal-stage-bar");
    wrap.innerHTML = "";
    var currentIdx = STAGES.indexOf(stage);
    STAGES.forEach(function (s, i) {
      var pill = el("button", "stage-pill" + (i === currentIdx ? " current" : i < currentIdx ? " done" : ""));
      pill.type = "button";
      pill.textContent = (i < currentIdx ? "✓ " : "") + stageLabel(s);
      if (i === currentIdx) pill.setAttribute("aria-current", "step");
      if (!canWrite) pill.disabled = true;
      else if (i !== currentIdx) {
        pill.addEventListener("click", function () { moveDealFromDetail(dealDetail.deal.id, s); });
      }
      wrap.appendChild(pill);
    });
  }
  async function moveDealFromDetail(dealId, stage) {
    var status = document.getElementById("deal-status");
    if (stage === "closed" && !window.confirm("Mark this deal closed? This records a stage change.")) return;
    status.className = "status";
    status.textContent = "Moving deal…";
    try {
      await api("/api/v1/deals/" + encodeURIComponent(dealId) + "/stage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: stage }),
      });
      await loadDealDetail(dealId);
      status.className = "status ok";
      status.textContent = "Deal moved to " + stageLabel(stage) + ".";
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not move deal: " + err.message;
    }
  }
  function renderDealApprovals(data) {
    var list = document.getElementById("deal-approvals");
    list.innerHTML = "";
    var items = data.pendingApprovals || [];
    if (!items.length) { list.appendChild(el("li", "empty", "No approval gates pending for this deal.")); return; }
    items.forEach(function (a) {
      var li = el("li", "record-approval");
      var info = el("div");
      info.appendChild(el("div", "applet-title", actionLabel(a.type)));
      info.appendChild(el("div", "summary", "Requested " + fmtAgo(a.createdAt) + (a.amountUsd !== null && a.amountUsd !== undefined ? " · " + fmtMoney(a.amountUsd) : "")));
      li.appendChild(info);
      li.appendChild(el("span", "deal-badge warn", "Pending review"));
      list.appendChild(li);
    });
  }
  function renderDealActivity(activities) {
    var list = document.getElementById("deal-activity");
    list.innerHTML = "";
    if (!activities.length) { list.appendChild(el("li", "empty", "No activity recorded for this account yet.")); return; }
    activities.forEach(function (a) {
      var li = el("li", "row");
      var dot = el("span", "activity-dot");
      dot.setAttribute("aria-hidden", "true");
      li.appendChild(dot);
      li.appendChild(el("span", "activity-title", a.title || "Activity"));
      li.appendChild(el("span", "summary", fmtWhen(a.at)));
      list.appendChild(li);
    });
  }
  function renderDealContacts(contacts) {
    var list = document.getElementById("deal-contacts");
    list.innerHTML = "";
    document.getElementById("deal-contacts-count").textContent = contacts.length + (contacts.length === 1 ? " contact" : " contacts");
    if (!contacts.length) { list.appendChild(el("li", "empty", "No contacts linked to this account yet.")); return; }
    contacts.forEach(function (p) {
      var li = document.createElement("li");
      var btn = el("button", "account");
      btn.type = "button";
      btn.appendChild(el("span", "name", p.name || "(unnamed)"));
      btn.appendChild(el("span", "id", p.email || ""));
      btn.addEventListener("click", function () { window.location.hash = "account/" + p.id; });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }
  function renderDealNba(suggestion, dealId) {
    var wrap = document.getElementById("deal-nba");
    wrap.innerHTML = "";
    if (!suggestion) {
      wrap.appendChild(el("p", "empty", "No suggested next action for this deal right now."));
      return;
    }
    wrap.appendChild(el("span", "chip warn", actionLabel(suggestion.actionType)));
    wrap.appendChild(el("p", "nba-title", suggestion.reason));
    var btn = el("button", "btn primary", "Open draft in Action inbox");
    btn.type = "button";
    btn.addEventListener("click", function () { window.location.hash = "inbox/" + encodeURIComponent(dealId); });
    wrap.appendChild(btn);
  }
  function renderDealAccount(account) {
    var snap = document.getElementById("deal-account");
    snap.innerHTML = "";
    if (!account) { snap.appendChild(el("p", "empty", "No account linked to this deal.")); return; }
    var head = el("div", "snap-head");
    head.appendChild(el("div", "acct-name", account.name || account.id));
    var chip = el("span", "health-inline" + (account.health === "at_risk" ? " at-risk" : ""));
    var dot = el("span", "health-dot");
    dot.setAttribute("aria-hidden", "true");
    chip.appendChild(dot);
    chip.appendChild(el("span", null, account.health === "at_risk" ? "At Risk" : "Healthy"));
    head.appendChild(chip);
    snap.appendChild(head);
    snap.appendChild(el("div", "acct-meta", [segmentLabel(account.segment), account.region].filter(Boolean).join(" · ") || "No segment recorded"));
    if (account.ownerEmail) snap.appendChild(el("div", "acct-meta", "Owner: " + account.ownerEmail));
    var link = el("button", "btn", "Open account detail →");
    link.type = "button";
    link.addEventListener("click", function () { window.location.hash = "account/" + account.id; });
    snap.appendChild(link);
  }
  async function loadDealDetail(id) {
    var status = document.getElementById("deal-status");
    status.className = "status";
    status.textContent = "Loading deal…";
    try {
      var data = await api("/api/v1/deals/" + encodeURIComponent(id) + "/detail");
      dealDetail = data;
      var deal = data.deal;
      var name = deal.name || "Deal";
      document.getElementById("deal-name").textContent = name;
      document.getElementById("deal-crumb-account").textContent = data.account ? (data.account.name || "Account") : "Deal";
      document.title = name + " · Action CRM";
      document.getElementById("deal-meta").textContent = [
        data.account ? data.account.name : null,
        stageLabel(deal.stage),
        data.account && data.account.ownerEmail ? "Owner: " + data.account.ownerEmail.split("@")[0] : null
      ].filter(Boolean).join(" · ");
      document.getElementById("deal-approval-badge").hidden = !(data.pendingApprovals || []).length;
      document.getElementById("deal-prob-badge").textContent = Math.round((data.score.winProbability || 0) * 100) + "% probability";
      document.getElementById("deal-metric-amount").textContent = fmtMoney(deal.amountUsd);
      document.getElementById("deal-metric-prob").textContent = Math.round((data.score.winProbability || 0) * 100) + "%";
      document.getElementById("deal-metric-risk").textContent = Math.round((data.score.risk || 0) * 100) + "%";
      document.getElementById("deal-metric-reply").textContent = deal.daysSinceReply === null || deal.daysSinceReply === undefined ? "–" : deal.daysSinceReply + "d";
      document.getElementById("deal-quote-note").textContent = deal.quoteSent ? "Quote sent" : "";
      renderDealStageBar(deal.stage);
      var tbody = document.getElementById("deal-fields");
      tbody.innerHTML = "";
      (data.fields || []).forEach(function (f) { renderFieldRow(f, tbody); });
      renderDealApprovals(data);
      renderDealActivity(data.activities || []);
      renderDealContacts(data.contacts || []);
      renderDealNba(data.suggestion, deal.id);
      renderDealAccount(data.account);
      document.getElementById("deal-name").focus({ preventScroll: true });
      status.textContent = "";
    } catch (err) {
      status.textContent = "Could not load this deal. It may belong to another workspace.";
      status.className = "status error";
    }
  }
  document.getElementById("deal-back").addEventListener("click", function () {
    window.location.hash = "pipeline";
  });
  document.getElementById("deal-approvals-btn").addEventListener("click", function () {
    window.location.hash = "approvals";
  });
  document.getElementById("deal-simulate-btn").addEventListener("click", function () {
    if (!dealDetail) return;
    window.location.hash = "simulator/" + dealDetail.deal.id;
  });
  document.getElementById("deal-view-approvals").addEventListener("click", function () {
    window.location.hash = "approvals";
  });
  function closeDealEdit() {
    document.getElementById("deal-edit-modal").hidden = true;
  }
  document.getElementById("deal-edit-btn").addEventListener("click", function () {
    if (!dealDetail) return;
    document.getElementById("edit-deal-name").value = dealDetail.deal.name || "";
    document.getElementById("edit-deal-amount").value = dealDetail.deal.amountUsd === null || dealDetail.deal.amountUsd === undefined ? "" : String(dealDetail.deal.amountUsd);
    document.getElementById("edit-deal-contact").value = dealDetail.deal.contactEmail || "";
    document.getElementById("deal-edit-modal").hidden = false;
    document.getElementById("edit-deal-name").focus();
  });
  document.getElementById("deal-edit-close").addEventListener("click", closeDealEdit);
  document.getElementById("deal-edit-cancel").addEventListener("click", closeDealEdit);
  document.getElementById("deal-edit-modal").addEventListener("mousedown", function (event) {
    if (event.target === document.getElementById("deal-edit-modal")) closeDealEdit();
  });
  document.getElementById("deal-edit-save").addEventListener("click", async function () {
    if (!dealDetail) return;
    var id = dealDetail.deal.id;
    var status = document.getElementById("deal-status");
    var saveBtn = document.getElementById("deal-edit-save");
    var fields = {};
    var amount = document.getElementById("edit-deal-amount").value;
    if (amount !== "") fields.amountUsd = Number(amount);
    var contact = document.getElementById("edit-deal-contact").value.trim();
    if (contact) fields.contactEmail = contact;
    var payload = { fields: fields };
    var newName = document.getElementById("edit-deal-name").value.trim();
    if (newName) payload.name = newName;
    saveBtn.disabled = true;
    try {
      await api("/api/v1/deals/" + encodeURIComponent(id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      closeDealEdit();
      await loadDealDetail(id);
      status.className = "status ok";
      status.textContent = "Deal updated.";
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not save. " + err.message;
    } finally {
      saveBtn.disabled = false;
    }
  });

  // ---- Deal Desk Simulator ------------------------------------------------------
  var simState = { listUsd: 0, discountPct: 0, termMonths: 12, billing: "annual", dealId: null, deals: [], last: null };
  var simTimer = null;
  function simBillingLabel(billing) {
    return billing === "annual" ? "Annual upfront" : billing === "quarterly" ? "Quarterly" : "Net-60 deferred";
  }
  function simRow(dl, label, value, chipText, chipCls) {
    var row = document.createElement("div");
    row.appendChild(el("dt", null, label));
    var dd = document.createElement("dd");
    if (chipText) dd.appendChild(el("span", chipCls || "deal-badge", chipText));
    else dd.textContent = value;
    row.appendChild(dd);
    dl.appendChild(row);
  }
  function renderSimulation(result) {
    document.getElementById("sim-discount-readout").textContent = simState.discountPct.toFixed(1) + "%";
    document.getElementById("sim-kpi-arr").textContent = fmtMoney(result.netArrUsd);
    document.getElementById("sim-kpi-arr-sub").textContent = "List: " + fmtMoney(simState.listUsd) + " · −" + simState.discountPct.toFixed(1) + "%";
    document.getElementById("sim-kpi-tcv").textContent = fmtMoney(result.tcvUsd);
    document.getElementById("sim-kpi-tcv-sub").textContent = simState.termMonths + "-month commitment · " + simBillingLabel(simState.billing);
    var needsApproval = result.quoteDecision.requiresApproval || result.discountDecision.requiresApproval;
    var blocked =
      (!result.quoteDecision.allowed && !result.quoteDecision.requiresApproval) ||
      (!result.discountDecision.allowed && !result.discountDecision.requiresApproval);
    var reasons = [];
    if (result.quoteDecision.requiresApproval) reasons.push(result.quoteDecision.reason);
    if (result.discountDecision.requiresApproval) reasons.push(result.discountDecision.reason);
    if (blocked) reasons.push(!result.quoteDecision.allowed && !result.quoteDecision.requiresApproval ? result.quoteDecision.reason : result.discountDecision.reason);
    document.getElementById("sim-kpi-route").textContent = blocked ? "Blocked" : needsApproval ? "Approval required" : "Auto-approved";
    document.getElementById("sim-kpi-route-sub").textContent = reasons.length ? reasons[0] : "Executes immediately under policy";
    document.getElementById("sim-kpi-driver").textContent =
      simState.discountPct > result.thresholds.discountPct ? "Discount" :
      result.netArrUsd > result.thresholds.quoteUsd ? "Quote value" : "None";
    var guard = document.getElementById("sim-guardrails");
    guard.innerHTML = "";
    simRow(guard, "Discount ≤ " + result.thresholds.discountPct + "%", null, simState.discountPct <= result.thresholds.discountPct ? "Pass" : "Deal Desk", simState.discountPct <= result.thresholds.discountPct ? "chip ok" : "chip warn");
    simRow(guard, "Quote ≤ " + fmtMoney(result.thresholds.quoteUsd), null, result.netArrUsd <= result.thresholds.quoteUsd ? "Pass" : "Approval", result.netArrUsd <= result.thresholds.quoteUsd ? "chip ok" : "chip warn");
    simRow(guard, "Your role can submit", null, result.quoteDecision.allowed || result.quoteDecision.requiresApproval ? "Pass" : "Blocked", result.quoteDecision.allowed || result.quoteDecision.requiresApproval ? "chip ok" : "chip bad");
    simRow(guard, "Contract term", simState.termMonths + " months", null, null);
    var bd = document.getElementById("sim-breakdown");
    bd.innerHTML = "";
    simRow(bd, "Base list ARR", fmtMoney(simState.listUsd), null, null);
    simRow(bd, "Discount applied", "−" + fmtMoney(simState.listUsd - result.netArrUsd), null, null);
    simRow(bd, "Net annual value", fmtMoney(result.netArrUsd), null, null);
    simRow(bd, "Term TCV", fmtMoney(result.tcvUsd), null, null);
    simRow(bd, "Payment terms", simBillingLabel(simState.billing), null, null);
  }
  async function runSimulation() {
    clearTimeout(simTimer);
    simTimer = setTimeout(async function () {
      try {
        var result = await api("/api/v1/deal-desk/simulate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ listUsd: simState.listUsd, discountPct: simState.discountPct, termMonths: simState.termMonths }),
        });
        simState.last = result;
        renderSimulation(result);
      } catch (err) {
        var banner = document.getElementById("sim-banner");
        banner.hidden = false;
        banner.textContent = "Could not run the simulation. " + err.message;
      }
    }, 150);
  }
  async function loadSimulator(dealId) {
    var select = document.getElementById("sim-deal");
    select.innerHTML = "";
    try {
      var data = await api("/api/v1/pipeline");
      simState.deals = [];
      (data.columns || []).forEach(function (col) {
        col.deals.forEach(function (d) {
          if (d.stage !== "closed") simState.deals.push({ id: d.id, name: d.name || d.id, accountName: d.accountName, amountUsd: d.amountUsd || 0, stage: d.stage });
        });
      });
      simState.deals.sort(function (a, b) { return b.amountUsd - a.amountUsd; });
      simState.deals.slice(0, 50).forEach(function (d) {
        var opt = document.createElement("option");
        opt.value = d.id;
        opt.textContent = (d.accountName ? d.accountName + " · " : "") + d.name + " (" + fmtMoney(d.amountUsd) + ")";
        select.appendChild(opt);
      });
    } catch (err) {
      var banner = document.getElementById("sim-banner");
      banner.hidden = false;
      banner.textContent = "Could not load deals for the simulator. " + err.message;
    }
    var preset = dealId ? simState.deals.filter(function (d) { return d.id === dealId; })[0] : simState.deals[0];
    if (preset) {
      select.value = preset.id;
      simState.dealId = preset.id;
      simState.listUsd = preset.amountUsd;
      document.getElementById("sim-account-pill").textContent = preset.accountName || "Deal";
    }
    document.getElementById("sim-list").value = simState.listUsd ? String(simState.listUsd) : "";
    runSimulation();
  }
  document.getElementById("sim-deal").addEventListener("change", function () {
    var dealId = document.getElementById("sim-deal").value;
    var preset = simState.deals.filter(function (d) { return d.id === dealId; })[0];
    if (!preset) return;
    simState.dealId = preset.id;
    simState.listUsd = preset.amountUsd;
    document.getElementById("sim-account-pill").textContent = preset.accountName || "Deal";
    document.getElementById("sim-list").value = String(simState.listUsd);
    runSimulation();
  });
  document.getElementById("sim-list").addEventListener("input", function () {
    simState.listUsd = Math.max(0, Number(document.getElementById("sim-list").value) || 0);
    runSimulation();
  });
  document.getElementById("sim-discount").addEventListener("input", function () {
    simState.discountPct = Number(document.getElementById("sim-discount").value) || 0;
    runSimulation();
  });
  document.querySelectorAll("#sim-discount-presets .pill").forEach(function (btn) {
    btn.addEventListener("click", function () {
      simState.discountPct = Number(btn.getAttribute("data-val")) || 0;
      document.getElementById("sim-discount").value = String(simState.discountPct);
      runSimulation();
    });
  });
  document.querySelectorAll("#sim-term-btns .pill").forEach(function (btn) {
    btn.addEventListener("click", function () {
      simState.termMonths = Number(btn.getAttribute("data-months")) || 12;
      document.querySelectorAll("#sim-term-btns .pill").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      runSimulation();
    });
  });
  document.querySelectorAll("#sim-billing-btns .pill").forEach(function (btn) {
    btn.addEventListener("click", function () {
      simState.billing = btn.getAttribute("data-billing") || "annual";
      document.querySelectorAll("#sim-billing-btns .pill").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      runSimulation();
    });
  });
  document.getElementById("sim-reset-btn").addEventListener("click", function () {
    simState.discountPct = 0;
    simState.termMonths = 12;
    simState.billing = "annual";
    document.getElementById("sim-discount").value = "0";
    document.querySelectorAll("#sim-term-btns .pill").forEach(function (b, i) { b.setAttribute("aria-pressed", i === 0 ? "true" : "false"); });
    document.querySelectorAll("#sim-billing-btns .pill").forEach(function (b, i) { b.setAttribute("aria-pressed", i === 0 ? "true" : "false"); });
    document.getElementById("sim-banner").hidden = true;
    runSimulation();
  });
  document.getElementById("sim-submit-btn").addEventListener("click", async function () {
    if (!simState.dealId || !simState.last) return;
    var banner = document.getElementById("sim-banner");
    var btn = document.getElementById("sim-submit-btn");
    btn.disabled = true;
    try {
      await api("/api/v1/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "generate_quote",
          targetEntityId: simState.dealId,
          payload: {
            dealId: simState.dealId,
            amountUsd: simState.last.netArrUsd,
            discountPct: simState.discountPct,
            termMonths: simState.termMonths,
            paymentTerms: simState.billing,
            simulated: true,
          },
        }),
      });
      banner.hidden = false;
      banner.textContent = "Quote scenario queued for approval. ";
      var link = el("button", "crumb-link", "View in Approvals");
      link.type = "button";
      link.addEventListener("click", function () { window.location.hash = "approvals"; });
      banner.appendChild(link);
      updateBadges();
    } catch (err) {
      banner.hidden = false;
      banner.textContent = "Could not submit: " + err.message;
    } finally {
      btn.disabled = false;
    }
  });
  document.getElementById("sim-back").addEventListener("click", function () {
    window.location.hash = "pipeline";
  });

  // ---- Approvals --------------------------------------------------------------
  function actionSummary(a) {
    var p = a.payload || {};
    if (a.type === "generate_quote") {
      var who = (a.accountName && a.dealName && a.dealName.startsWith(a.accountName + " "))
        ? a.dealName
        : ([a.accountName, a.dealName].filter(Boolean).join(" · ") || "deal");
      return who + (p.totalUsd !== undefined ? " · $" + Number(p.totalUsd).toLocaleString("en-US") : "");
    }
    if (a.type === "apply_discount") {
      var pct = p.discountPct !== undefined ? p.discountPct + "%" : "—";
      return "quote discount · " + pct;
    }
    if (a.type === "send_email") return "to " + (p.to || "—");
    if (a.type === "update_stage") return "stage → " + stageLabel(fmtValue(p.value));
    return "by " + (a.id ? "action" : "system") + " · " + a.createdAt;
  }
  var approvalsPage = { offset: 0, limit: 25, total: 0, status: "proposed", selected: null, items: [] };
  async function loadApprovals(reset) {
    if (reset) approvalsPage.offset = 0;
    var status = document.getElementById("approvals-status");
    var list = document.getElementById("approvals-list");
    list.innerHTML = "";
    document.getElementById("approval-detail").hidden = true;
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading actions…";
    try {
      var path = "/api/v1/approvals?limit=" + approvalsPage.limit + "&offset=" + approvalsPage.offset +
        (approvalsPage.status ? "&status=" + approvalsPage.status : "");
      var data = await api(path);
      var actions = data.actions || [];
      approvalsPage.items = actions;
      approvalsPage.total = data.total || 0;
      status.hidden = actions.length > 0;
      updateApprovalsPager(actions.length);
      if (actions.length === 0) {
        status.textContent = "";
        var emptyText = approvalsPage.status === "proposed"
          ? "No actions waiting. Proposed quotes, discounts, and sends will appear here."
          : approvalsPage.status ? "No " + capitalize(statusLabel(approvalsPage.status)) + " actions." : "No actions yet.";
        list.appendChild(el("li", "empty", emptyText));
        return;
      }
      status.textContent = "";
      renderApprovalQueue();
    } catch (err) {
      status.textContent = "Could not load actions. " + err.message;
      status.className = "status error";
    }
  }
  function filteredApprovalItems() {
    var q = (document.getElementById("approvals-search").value || "").trim().toLowerCase();
    var items = approvalsPage.items.slice();
    if (q) {
      items = items.filter(function (a) {
        return [a.dealName, a.accountName, a.type, a.status, actionSummary(a)].join(" ").toLowerCase().indexOf(q) !== -1;
      });
    }
    var sort = document.getElementById("approvals-sort").value;
    if (sort === "newest") {
      items.sort(function (a, b) { return String(b.createdAt || "").localeCompare(String(a.createdAt || "")); });
    } else if (sort === "value") {
      items.sort(function (a, b) { return Number((b.payload || {}).totalUsd || 0) - Number((a.payload || {}).totalUsd || 0); });
    }
    return items;
  }
  var selectedApprovalIds = {};
  function updateBulkBar() {
    var ids = Object.keys(selectedApprovalIds);
    var bar = document.getElementById("approvals-bulk");
    bar.hidden = !canApprove || approvalsPage.status === "executed";
    document.getElementById("approvals-bulk-count").textContent = ids.length + " selected";
    document.getElementById("approvals-bulk-approve").disabled = ids.length === 0;
    document.getElementById("approvals-bulk-decline").disabled = ids.length === 0;
    var all = document.getElementById("approvals-select-all");
    if (all) all.checked = ids.length > 0 && ids.length === document.querySelectorAll("#approvals-list .approval-check").length;
  }
  document.getElementById("approvals-select-all").addEventListener("change", function () {
    var checked = document.getElementById("approvals-select-all").checked;
    selectedApprovalIds = {};
    document.querySelectorAll("#approvals-list .approval-check").forEach(function (cb) {
      cb.checked = checked;
      if (checked) selectedApprovalIds[cb.getAttribute("data-action-id")] = true;
    });
    updateBulkBar();
  });
  document.getElementById("approvals-bulk-approve").addEventListener("click", function () {
    bulkDecide("approve");
  });
  document.getElementById("approvals-bulk-decline").addEventListener("click", function () {
    bulkDecide("reject");
  });
  async function bulkDecide(verb) {
    var ids = Object.keys(selectedApprovalIds);
    if (!ids.length) return;
    var verbWord = verb === "approve" ? "Approve" : "Reject";
    if (!window.confirm(verbWord + " " + ids.length + (ids.length === 1 ? " action?" : " actions?") + (verb === "approve" ? " Each runs once after approval." : " This cannot be undone."))) return;
    var status = document.getElementById("approvals-status");
    var failed = 0;
    for (const id of ids) {
      try {
        await api("/api/v1/actions/" + id + "/" + verb, { method: "POST" });
      } catch (err) {
        failed += 1;
      }
    }
    selectedApprovalIds = {};
    await loadApprovals();
    updateBadges();
    status.className = failed ? "status error" : "status ok";
    status.textContent = (failed ? (ids.length - failed) + " of " + ids.length + " " + verbWord.toLowerCase() + "d, " + failed + " failed." : ids.length + (ids.length === 1 ? " action " : " actions ") + verbWord.toLowerCase() + "d.");
  }
  function renderApprovalQueue() {
    var list = document.getElementById("approvals-list");
    var items = filteredApprovalItems();
    list.innerHTML = "";
    if (!items.length) {
      list.appendChild(el("li", "empty", "No matching actions on this page."));
      document.getElementById("approval-detail").hidden = true;
      return;
    }
    items.forEach(function (a) {
      var li = document.createElement("li");
      var card = el("div", "approval-item");
      card.setAttribute("data-action-id", a.id);
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      var top = el("div", "approval-item-top");
      if (canApprove && a.status === "proposed") {
        var cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "approval-check";
        cb.setAttribute("data-action-id", a.id);
        cb.checked = !!selectedApprovalIds[a.id];
        cb.setAttribute("aria-label", "Select " + (a.dealName || actionLabel(a.type)));
        cb.addEventListener("click", function (event) { event.stopPropagation(); });
        cb.addEventListener("change", function () {
          if (cb.checked) selectedApprovalIds[a.id] = true;
          else delete selectedApprovalIds[a.id];
          updateBulkBar();
        });
        top.appendChild(cb);
      }
      top.appendChild(el("span", approvalStatusChip(a.status), a.status === "proposed" ? "Approval" : capitalize(statusLabel(a.status))));
      top.appendChild(el("span", "approval-meta", actionLabel(a.type)));
      card.appendChild(top);
      card.appendChild(el("div", "approval-item-title", a.dealName || a.accountName || actionLabel(a.type)));
      card.appendChild(el("p", "approval-item-context", actionSummary(a)));
      var foot = el("div", "approval-item-foot");
      foot.appendChild(el("span", null, fmtWhen(a.createdAt)));
      foot.appendChild(el("span", null, a.status === "proposed" ? "Awaiting decision" : capitalize(statusLabel(a.status))));
      card.appendChild(foot);
      card.addEventListener("click", function () { selectApproval(a.id); });
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectApproval(a.id); }
      });
      li.appendChild(card);
      list.appendChild(li);
    });
    updateBulkBar();
    var keep = null;
    items.forEach(function (a) { if (a.id === approvalsPage.selected) keep = a.id; });
    selectApproval(keep || items[0].id);
  }
  function approvalStatusChip(s) {
    if (s === "executed" || s === "approved") return "chip ok";
    if (s === "rejected" || s === "failed") return "chip bad";
    if (s === "rolled_back") return "chip warn";
    return "chip";
  }
  function statusLabel(s) { return String(s || "").replace(/_/g, " "); }
  function capitalize(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
  function selectApproval(id) {
    approvalsPage.selected = id;
    var item = null;
    approvalsPage.items.forEach(function (a) { if (a.id === id) item = a; });
    document.querySelectorAll("#approvals-list .approval-item").forEach(function (node) {
      node.classList.toggle("selected", node.getAttribute("data-action-id") === id);
    });
    if (item) renderApprovalDetail(item);
  }
  function renderApprovalDetail(a) {
    var detail = document.getElementById("approval-detail");
    detail.hidden = false;
    var chip = document.getElementById("approval-detail-chip");
    chip.className = approvalStatusChip(a.status);
    chip.textContent = actionLabel(a.type) + " · " + capitalize(statusLabel(a.status));
    document.getElementById("approval-detail-id").textContent = "ID: " + String(a.id).slice(0, 8) + "…";
    document.getElementById("approval-detail-title").textContent = a.dealName || a.accountName || actionLabel(a.type);
    var sub = capitalize(statusLabel(a.status)) + (a.status === "proposed" ? " · awaiting decision" : "");
    if (a.approval && a.approval.at) sub += " · decided " + fmtWhen(a.approval.at);
    document.getElementById("approval-detail-sub").textContent = sub + " · created " + fmtWhen(a.createdAt);
    document.getElementById("approval-detail-account").textContent = a.accountName || "–";
    document.getElementById("approval-detail-value").textContent =
      a.payload && a.payload.totalUsd !== undefined ? fmtMoney(a.payload.totalUsd) : "–";
    document.getElementById("approval-detail-status").textContent = capitalize(statusLabel(a.status));
    var tbody = document.getElementById("approval-detail-fields");
    tbody.innerHTML = "";
    var payload = a.payload || {};
    var keys = Object.keys(payload);
    if (!keys.length) {
      var emptyTr = document.createElement("tr");
      var emptyTd = el("td", null, "No payload recorded for this action.");
      emptyTd.colSpan = 2;
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
    } else {
      keys.forEach(function (k) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, k));
        tr.appendChild(el("td", null, fmtValue(payload[k])));
        tbody.appendChild(tr);
      });
    }
    var provTbody = document.getElementById("approval-detail-provenance");
    provTbody.innerHTML = "";
    var targetId = a.targetEntityId || payload.dealId || payload.entityId || null;
    function provenanceEmpty(text) {
      var tr = document.createElement("tr");
      var td = el("td", null, text);
      td.colSpan = 4;
      tr.appendChild(td);
      provTbody.appendChild(tr);
    }
    if (!targetId) {
      provenanceEmpty("No linked record for this action.");
    } else {
      var detailActionId = a.id;
      api("/api/v1/accounts/" + encodeURIComponent(targetId) + "/record").then(function (rec) {
        if (approvalsPage.selected !== detailActionId) return;
        var fields = rec.fields || [];
        if (!fields.length) { provenanceEmpty("No fields recorded on the linked record."); return; }
        fields.slice(0, 10).forEach(function (f) {
          var tr = document.createElement("tr");
          tr.appendChild(el("td", "field-name", f.field));
          tr.appendChild(el("td", "field-value", fmtValue(f.value)));
          tr.appendChild(el("td", "acct-meta", sourceLabel(f.sourceId)));
          tr.appendChild(el("td", "num", f.confidence === null || f.confidence === undefined ? "–" : Math.round(Number(f.confidence) * 100) + "%"));
          provTbody.appendChild(tr);
        });
      }).catch(function () {
        if (approvalsPage.selected !== detailActionId) return;
        provenanceEmpty("Could not load the linked record.");
      });
    }
    var timeline = document.getElementById("approval-detail-timeline");
    timeline.innerHTML = "";
    timeline.appendChild(el("li", null, "Created " + fmtWhen(a.createdAt)));
    timeline.appendChild(el("li", null, "Status " + capitalize(statusLabel(a.status))));
    if (a.approval && a.approval.at) timeline.appendChild(el("li", null, "Decided " + fmtWhen(a.approval.at)));
    if (a.executedAt) timeline.appendChild(el("li", null, "Executed " + fmtWhen(a.executedAt)));
    var btns = document.getElementById("approval-detail-btns");
    btns.innerHTML = "";
    var confirm = document.getElementById("approval-confirm");
    confirm.checked = false;
    var approveBtn = null;
    if (canApprove && a.status === "proposed") {
      approveBtn = el("button", "btn primary", "Confirm approval");
      approveBtn.type = "button";
      approveBtn.disabled = true;
      approveBtn.addEventListener("click", function () { decide(a.id, "approve"); });
      var rejectBtn = el("button", "btn danger", "Reject");
      rejectBtn.type = "button";
      rejectBtn.addEventListener("click", function () { decide(a.id, "reject"); });
      btns.appendChild(rejectBtn);
    }
    if (canWrite && (a.status === "proposed" || a.status === "approved")) {
      var needsApproval = a.status === "proposed" && (
        (a.type === "generate_quote" && Number(payload.totalUsd || 0) > 100000) ||
        (a.type === "apply_discount" && Number(payload.discountPct || 0) > 20)
      );
      if (needsApproval) {
        var disBtn = el("button", "btn", "Needs approval");
        disBtn.type = "button";
        disBtn.disabled = true;
        disBtn.title = "An approver must approve this first";
        btns.appendChild(disBtn);
      } else {
        var execBtn = el("button", a.status === "approved" ? "btn primary" : "btn", "Execute");
        execBtn.type = "button";
        execBtn.addEventListener("click", function () { executeApproval(a.id); });
        btns.appendChild(execBtn);
      }
    }
    if (approveBtn) btns.appendChild(approveBtn);
    document.getElementById("approval-confirm-wrap").hidden = !approveBtn;
    var note = document.getElementById("approval-detail-note");
    if (a.status === "approved") {
      note.hidden = false; note.className = "detail-note ok"; note.textContent = "Approved · ready to execute";
    } else if (a.status === "executed") {
      note.hidden = false; note.className = "detail-note ok"; note.textContent = "Executed · complete";
    } else if (a.status === "rejected" || a.status === "failed") {
      note.hidden = false; note.className = "detail-note err"; note.textContent = capitalize(statusLabel(a.status)) + " · closed";
    } else if (a.status === "rolled_back") {
      note.hidden = false; note.className = "detail-note warn"; note.textContent = "Rolled back · no further action";
    } else {
      note.hidden = true; note.textContent = "";
    }
    if (!btns.children.length && (a.status === "proposed" || a.status === "approved")) btns.appendChild(el("span", "approval-meta", "No actions available for your role on this item."));
    confirm.onchange = function () {
      if (approveBtn) approveBtn.disabled = !confirm.checked;
    };
  }
  document.querySelectorAll("[data-approval-status]").forEach(function (tab) {
    tab.addEventListener("click", function () {
      approvalsPage.status = tab.getAttribute("data-approval-status") || "";
      document.querySelectorAll("[data-approval-status]").forEach(function (t) {
        t.setAttribute("aria-selected", String(t === tab));
      });
      loadApprovals(true);
    });
  });
  document.getElementById("approvals-search").addEventListener("input", renderApprovalQueue);
  document.getElementById("approvals-sort").addEventListener("change", renderApprovalQueue);
  function updateApprovalsPager(pageLength) {
    var from = approvalsPage.total === 0 ? 0 : approvalsPage.offset + 1;
    var to = Math.min(approvalsPage.offset + pageLength, approvalsPage.total);
    document.getElementById("approvals-count").textContent = approvalsPage.total === 0 ? "" : "Showing " + from + "–" + to + " of " + approvalsPage.total.toLocaleString("en-US");
    document.getElementById("approvals-prev").disabled = approvalsPage.offset === 0;
    document.getElementById("approvals-next").disabled = to >= approvalsPage.total;
  }
  document.getElementById("approvals-prev").addEventListener("click", function () {
    if (approvalsPage.offset >= approvalsPage.limit) { approvalsPage.offset -= approvalsPage.limit; loadApprovals(); }
  });
  document.getElementById("approvals-next").addEventListener("click", function () {
    if (approvalsPage.offset + approvalsPage.limit < approvalsPage.total) { approvalsPage.offset += approvalsPage.limit; loadApprovals(); }
  });
  async function decide(id, verb) {
    var status = document.getElementById("approvals-status");
    if (verb === "reject" && !window.confirm("Reject this action? This cannot be undone.")) return;
    try {
      await api("/api/v1/actions/" + id + "/" + verb, { method: "POST" });
      await loadApprovals();
      updateBadges();
      status.className = "status ok";
      status.textContent = verb === "approve" ? "Approved." : "Rejected.";
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not " + verb + ": " + err.message;
    }
  }
  async function executeApproval(id) {
    var status = document.getElementById("approvals-status");
    if (!window.confirm("Execute this action now? It runs once and cannot be repeated.")) return;
    try {
      var result = await api("/api/v1/actions/" + id + "/execute", { method: "POST" });
      await loadApprovals();
      updateBadges();
      status.className = "status ok";
      status.textContent = result.alreadyExecuted ? "Already executed — nothing ran twice." : "Executed.";
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not execute: " + err.message;
    }
  }

  // ---- Pipeline ---------------------------------------------------------------
  var STAGES = ["discovery", "evaluation", "proposal", "negotiation", "closed"];
  var STAGE_LABELS = { discovery: "Discovery", evaluation: "Evaluation", proposal: "Proposal", negotiation: "Negotiation", closed: "Closed" };
  var pipelineData = null;
  var pipelineSearchTimer = null;
  function stageLabel(stage) { return STAGE_LABELS[stage] || String(stage || "").replace(/_/g, " "); }
  function dealStatus(deal) {
    if (deal.pendingApproval) return { label: "Approval due", cls: "warn" };
    if (deal.daysSinceReply !== null && deal.daysSinceReply !== undefined && deal.daysSinceReply >= 7) return { label: "Stalled " + deal.daysSinceReply + "d", cls: "risk" };
    return { label: Math.round((deal.winProbability || 0) * 100) + "% win", cls: "" };
  }
  function dealMatches(deal) {
    var query = (document.getElementById("pipeline-search").value || "").trim().toLowerCase();
    var owner = document.getElementById("pipeline-owner").value;
    if (owner && (!deal.owner || deal.owner.id !== owner)) return false;
    if (!query) return true;
    return ((deal.name || "") + " " + (deal.accountName || "")).toLowerCase().indexOf(query) !== -1;
  }
  function renderPipelineSummary() {
    if (!pipelineData) return;
    var s = pipelineData.summary || {};
    document.getElementById("pipe-kpi-value").textContent = fmtMoney(s.openValueUsd || 0);
    document.getElementById("pipe-kpi-value-sub").textContent = (s.openDeals || 0) + " active deal" + ((s.openDeals || 0) === 1 ? "" : "s");
    document.getElementById("pipe-kpi-weighted").textContent = fmtMoney(Math.round(s.weightedValueUsd || 0));
    var pct = s.openValueUsd ? Math.round(((s.weightedValueUsd || 0) / s.openValueUsd) * 100) : 0;
    document.getElementById("pipe-kpi-weighted-sub").textContent = pct + "% stage-weighted";
    document.getElementById("pipe-kpi-stalled").textContent = String(s.stalledDeals || 0);
    document.getElementById("pipe-kpi-awaiting").textContent = String(s.awaitingApproval || 0);
  }
  function renderPipelineOwners() {
    var select = document.getElementById("pipeline-owner");
    var current = select.value;
    select.innerHTML = "";
    var all = document.createElement("option");
    all.value = "";
    all.textContent = "All owners";
    select.appendChild(all);
    ((pipelineData && pipelineData.owners) || []).forEach(function (o) {
      var opt = document.createElement("option");
      opt.value = o.id;
      opt.textContent = (o.email ? o.email.split("@")[0] : o.id.slice(0, 8)) + " (" + o.count + ")";
      select.appendChild(opt);
    });
    select.value = current;
  }
  function renderDealCard(deal, stage) {
    var card = el("div", "deal-card");
    var top = el("div", "dtop");
    var titleWrap = el("div");
    var titleBtn = el("button", "deal-link", deal.name || deal.id);
    titleBtn.type = "button";
    titleBtn.addEventListener("click", function () { window.location.hash = "deal/" + deal.id; });
    titleWrap.appendChild(titleBtn);
    titleWrap.appendChild(el("div", "dacct", deal.accountName || "No account"));
    top.appendChild(titleWrap);
    var st = dealStatus(deal);
    top.appendChild(el("span", "deal-badge" + (st.cls ? " " + st.cls : ""), st.label));
    card.appendChild(top);
    var row = el("div", "drow");
    row.appendChild(el("span", "damt", fmtMoney(deal.amountUsd)));
    row.appendChild(el("span", "dclose", deal.daysSinceReply === null || deal.daysSinceReply === undefined ? "No reply data" : "Reply " + deal.daysSinceReply + "d ago"));
    card.appendChild(row);
    var foot = el("div", "dfoot");
    var owner = el("span", "downer");
    var dealOwnerAvatar = initials(deal.owner ? deal.owner.email : ""); if (dealOwnerAvatar) owner.appendChild(el("span", "avatar", dealOwnerAvatar));
    owner.appendChild(el("span", null, ownerLabel(deal.owner)));
    foot.appendChild(owner);
    if (deal.nextStep) {
      var next = el("span", "dnext", deal.nextStep);
      next.title = deal.nextStep;
      foot.appendChild(next);
    }
    card.appendChild(foot);
    var select = el("select", "stage-move");
    select.setAttribute("aria-label", "Move " + (deal.name || "deal") + " to stage");
    if (!canWrite) select.disabled = true;
    STAGES.forEach(function (s) {
      var opt = document.createElement("option");
      opt.value = s;
      opt.textContent = "Move to " + stageLabel(s).toLowerCase();
      if (s === stage) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener("change", function () { moveDeal(deal.id, select.value); });
    card.appendChild(select);
    return card;
  }
  function renderPipeline() {
    if (!pipelineData) return;
    renderPipelineSummary();
    var status = document.getElementById("pipeline-status");
    var board = document.getElementById("pipeline-board");
    var listBody = document.getElementById("pipeline-list-body");
    board.innerHTML = "";
    listBody.innerHTML = "";
    var visible = [];
    (pipelineData.columns || []).forEach(function (col) {
      col.deals.forEach(function (deal) { if (dealMatches(deal)) visible.push({ deal: deal, stage: col.stage }); });
    });
    status.hidden = visible.length > 0;
    if (visible.length === 0) {
      status.textContent = "No deals match these filters.";
      board.appendChild(el("div", "empty", "No deals match these filters."));
      return;
    }
    status.textContent = "";
    (pipelineData.columns || []).forEach(function (col) {
      var filtered = col.deals.filter(dealMatches);
      var wrap = el("div", "stage-col");
      var head = el("div", "stage-head");
      var headText = el("div");
      headText.appendChild(el("h3", null, stageLabel(col.stage)));
      var sum = filtered.reduce(function (t, d) { return t + (d.amountUsd || 0); }, 0);
      headText.appendChild(el("div", "stage-sub", filtered.length + (filtered.length === 1 ? " deal · $" : " deals · $") + sum.toLocaleString("en-US")));
      head.appendChild(headText);
      head.appendChild(el("span", "stage-odds", Math.round((col.weight || 0) * 100) + "%"));
      wrap.appendChild(head);
      filtered.forEach(function (deal) { wrap.appendChild(renderDealCard(deal, col.stage)); });
      board.appendChild(wrap);
    });
    visible.forEach(function (v) {
      var deal = v.deal;
      var tr = document.createElement("tr");
      var nameTd = document.createElement("td");
      var nameBtn = el("button", "deal-link", deal.name || deal.id);
      nameBtn.type = "button";
      nameBtn.addEventListener("click", function () { window.location.hash = "deal/" + deal.id; });
      nameTd.appendChild(nameBtn);
      nameTd.appendChild(el("div", "acct-meta", deal.accountName || "No account"));
      tr.appendChild(nameTd);
      tr.appendChild(el("td", null, stageLabel(v.stage)));
      tr.appendChild(el("td", "num", fmtMoney(deal.amountUsd)));
      tr.appendChild(el("td", null, ownerLabel(deal.owner)));
      var statusTd = document.createElement("td");
      var st = dealStatus(deal);
      statusTd.appendChild(el("span", "deal-badge" + (st.cls ? " " + st.cls : ""), st.label));
      tr.appendChild(statusTd);
      listBody.appendChild(tr);
    });
  }
  function setPipelineMode(mode) {
    document.getElementById("pipe-board-btn").setAttribute("aria-pressed", mode === "board" ? "true" : "false");
    document.getElementById("pipe-list-btn").setAttribute("aria-pressed", mode === "list" ? "true" : "false");
    document.getElementById("pipeline-board").hidden = mode !== "board";
    document.getElementById("pipeline-list").hidden = mode !== "list";
  }
  document.getElementById("pipe-board-btn").addEventListener("click", function () { setPipelineMode("board"); });
  document.getElementById("pipe-list-btn").addEventListener("click", function () { setPipelineMode("list"); });
  document.getElementById("pipeline-search").addEventListener("input", function () {
    clearTimeout(pipelineSearchTimer);
    pipelineSearchTimer = setTimeout(renderPipeline, 150);
  });
  document.getElementById("pipeline-owner").addEventListener("change", renderPipeline);
  async function loadPipeline() {
    var status = document.getElementById("pipeline-status");
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading pipeline…";
    try {
      pipelineData = await api("/api/v1/pipeline");
      renderPipelineOwners();
      renderPipeline();
    } catch (err) {
      status.textContent = "Could not load the pipeline. " + err.message;
      status.className = "status error";
    }
  }
  async function moveDeal(dealId, stage) {
    var status = document.getElementById("pipeline-status");
    if (stage === "closed" && !window.confirm("Mark this deal closed? This records a stage change.")) {
      loadPipeline();
      return;
    }
    status.className = "status";
    status.textContent = "Moving deal…";
    try {
      await api("/api/v1/deals/" + encodeURIComponent(dealId) + "/stage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: stage }),
      });
      await loadPipeline();
      status.className = "status ok";
      status.textContent = "Deal moved to " + stage + ".";
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not move deal: " + err.message;
      loadPipeline();
    }
  }

  // ---- Settings (admin only): brute-force lockout switch ---------------------
  if (isAdmin) {
    var toggle = document.getElementById("lockout-toggle");
    var desc = document.getElementById("lockout-desc");
    var lockStatus = document.getElementById("lockout-status");
    function renderLockout(enabled) {
      toggle.checked = enabled;
      desc.textContent = enabled
        ? "After 5 failed sign-ins, an account locks for 15 minutes."
        : "Sign-in attempts are not locked out. Anyone can keep guessing passwords.";
      lockStatus.textContent = enabled ? "Lockout is on." : "Lockout is off.";
    }
    fetch("/api/v1/admin/settings/login-lockout", { headers: { Authorization: "Bearer " + token } })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("settings")); })
      .then(function (data) { renderLockout(!!data.enabled); })
      .catch(function () { lockStatus.textContent = "Could not load settings."; });
    toggle.addEventListener("change", async function () {
      var enabled = toggle.checked;
      if (!enabled && !window.confirm("Turn off brute-force lockout? Anyone will be able to keep guessing passwords.")) {
        toggle.checked = true;
        return;
      }
      try {
        var res = await fetch("/api/v1/admin/settings/login-lockout", {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
          body: JSON.stringify({ enabled: enabled }),
        });
        if (!res.ok) throw new Error("update failed");
        var data2 = await res.json();
        renderLockout(!!data2.enabled);
      } catch (err) {
        toggle.checked = !enabled;
        lockStatus.textContent = "Could not update settings. Try again.";
      }
    });
    async function loadQuotas() {
      var wrap = document.getElementById("quota-rows");
      var status = document.getElementById("quota-status");
      wrap.innerHTML = "";
      status.textContent = "";
      try {
        var data = await api("/api/v1/admin/quotas");
        (data.quotas || []).forEach(function (q) {
          var row = el("div", "setting-row");
          var info = el("div");
          info.appendChild(el("p", "setting-title", q.email));
          row.appendChild(info);
          var input = document.createElement("input");
          input.type = "number";
          input.min = "0";
          input.step = "any";
          input.className = "sort-select";
          input.setAttribute("aria-label", "Quota for " + q.email);
          input.value = q.quotaUsd === null || q.quotaUsd === undefined ? "" : String(q.quotaUsd);
          input.addEventListener("change", async function () {
            var raw = input.value.trim();
            try {
              await api("/api/v1/admin/quotas", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: q.userId, quotaUsd: raw === "" ? null : Number(raw) }),
              });
              status.textContent = "Saved quota for " + q.email + ".";
            } catch (err) {
              status.textContent = "Could not save quota: " + err.message;
            }
          });
          row.appendChild(input);
          wrap.appendChild(row);
        });
      } catch (err) {
        status.textContent = "Could not load quotas: " + err.message;
      }
    }
    loadQuotas();
  }

  // ---- Data migration ---------------------------------------------------------
  document.getElementById("migration-file").addEventListener("change", function () {
    var file = document.getElementById("migration-file").files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      document.getElementById("migration-csv").value = String(reader.result || "");
    };
    reader.readAsText(file);
  });
  function renderMigrationResult(result) {
    var host = document.getElementById("migration-result");
    host.innerHTML = "";
    var card = el("div", "record-card");
    var head = el("div", "record-head");
    head.appendChild(el("h3", null, (result.dryRun ? "Dry run" : "Import") + " · batch " + result.batchId));
    head.appendChild(el("span", "home-caption", result.entityType));
    card.appendChild(head);
    var body = el("div", "brief-body");
    var mappingBits = Object.keys(result.mapping || {}).map(function (k) { return k + " ← " + result.mapping[k]; });
    body.appendChild(el("div", "acct-meta", "Detected columns: " + (mappingBits.join(" · ") || "none")));
    (result.sample || []).forEach(function (s) { body.appendChild(el("div", "summary", "Line " + s.line + ": " + s.name)); });
    (result.failed || []).slice(0, 5).forEach(function (f) { body.appendChild(el("div", "error-text", "Line " + f.line + ": " + f.error)); });
    (result.warnings || []).slice(0, 5).forEach(function (w) { body.appendChild(el("div", "acct-meta", "Line " + w.line + ": " + w.warning)); });
    (result.skipped || []).slice(0, 3).forEach(function (s) { body.appendChild(el("div", "acct-meta", "Line " + s.line + ": skipped - " + s.reason)); });
    card.appendChild(body);
    host.appendChild(card);
  }
  async function runMigration(dryRun) {
    var status = document.getElementById("migration-status");
    var csv = document.getElementById("migration-csv").value;
    if (!csv.trim()) {
      status.className = "setting-status error";
      status.textContent = "Choose a CSV file or paste CSV first.";
      return;
    }
    var btn = dryRun ? document.getElementById("migration-preview-btn") : document.getElementById("migration-import-btn");
    btn.disabled = true;
    status.className = "setting-status";
    status.textContent = dryRun ? "Previewing…" : "Importing…";
    try {
      var result = await api("/api/v1/migration/csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityType: document.getElementById("migration-entity").value, csv: csv, dryRun: dryRun }),
      });
      status.className = "setting-status ok";
      status.textContent = (dryRun ? "Preview: " : "Imported: ") + result.created + (dryRun ? " would be created" : " created")
        + " · " + result.skipped.length + " skipped"
        + " · " + result.failed.length + " failed"
        + (result.warnings.length ? " · " + result.warnings.length + " warnings" : "") + ".";
      renderMigrationResult(result);
    } catch (err) {
      status.className = "setting-status error";
      status.textContent = "Migration failed. " + err.message;
    } finally {
      btn.disabled = false;
    }
  }
  document.getElementById("migration-preview-btn").addEventListener("click", function () { runMigration(true); });
  document.getElementById("migration-import-btn").addEventListener("click", function () { runMigration(false); });
  document.getElementById("sample-data-btn").addEventListener("click", async function () {
    var status = document.getElementById("sample-data-status");
    var btn = document.getElementById("sample-data-btn");
    btn.disabled = true;
    status.className = "setting-status";
    status.textContent = "Loading sample data…";
    try {
      var result = await api("/api/v1/onboarding/sample-data", { method: "POST" });
      status.className = "setting-status ok";
      status.textContent = "Loaded " + result.accountsCreated + " accounts, " + result.peopleCreated + " contacts, " + result.dealsCreated + " deals" + (result.skipped ? " (" + result.skipped + " existing records kept)" : "") + ". Open Home or Pipeline to explore.";
    } catch (err) {
      status.className = "setting-status error";
      status.textContent = "Could not load sample data: " + err.message;
    } finally {
      btn.disabled = false;
    }
  });

  // ---- Localization (LIoN) ----------------------------------------------------
  async function loadLocalization() {
    var status = document.getElementById("locale-status");
    try {
      var data = await api("/api/v1/localization");
      var select = document.getElementById("locale-country");
      select.innerHTML = "";
      (data.locales || []).forEach(function (locale) {
        var opt = document.createElement("option");
        opt.value = locale.country;
        opt.textContent = locale.name + " (" + locale.country + ") · " + locale.currency + " · " + locale.timeZone;
        if (locale.country === data.current) opt.selected = true;
        select.appendChild(opt);
      });
      status.textContent = "Current: " + data.profile.name + " · formatting for " + data.profile.language + ". " + (data.currencyNote || "");
    } catch (e) {
      status.textContent = "Could not load localization: " + e.message;
    }
  }
  loadLocalization();
  document.getElementById("locale-save-btn").addEventListener("click", async function () {
    var status = document.getElementById("locale-status");
    try {
      var data = await api("/api/v1/admin/locale", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: document.getElementById("locale-country").value }),
      });
      localStorage.setItem("actioncrm.locale", JSON.stringify(data.profile));
      status.textContent = "Saved: " + data.profile.name + ". Reload to apply the locale to every screen.";
    } catch (err) {
      status.textContent = "Could not save locale: " + err.message;
    }
  });

  async function loadDealDeskSettings() {
    try {
      var data = await api("/api/v1/meta/deal-desk");
      document.getElementById("deal-desk-pack").textContent = data.pack.name + " pack";
      var matrix = document.getElementById("deal-desk-matrix");
      matrix.innerHTML = "";
      var previous = 0;
      (data.discountMatrix || []).forEach(function (band) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, band.maxDiscountPct >= 100 ? "Above " + previous + "%" : previous === 0 ? "0% – " + band.maxDiscountPct + "%" : previous + "% – " + band.maxDiscountPct + "%"));
        var chipTd = document.createElement("td");
        chipTd.appendChild(el("span", "deal-badge", capitalize(band.approver)));
        tr.appendChild(chipTd);
        tr.appendChild(el("td", "acct-meta", "Active"));
        matrix.appendChild(tr);
        previous = band.maxDiscountPct;
      });
      var thresholds = document.getElementById("deal-desk-thresholds");
      thresholds.innerHTML = "";
      function thresholdRow(label, value) {
        var row = document.createElement("div");
        row.appendChild(el("dt", null, label));
        var dd = el("dd", null, value);
        row.appendChild(dd);
        thresholds.appendChild(row);
        return dd;
      }
      thresholdRow("Quote approval threshold", fmtMoney(data.quoteThresholdUsd));
      thresholdRow("Discount approval threshold", data.discountThresholdPct + "%");
      var renewalDd = thresholdRow("Renewal watch", data.renewalWatchDays + " days");
      renewalDd.id = "live-renewal-watch";
      thresholdRow("Policy engine", "Fail-closed");
      document.getElementById("renewal-days").value = String(data.renewalWatchDays);
      document.getElementById("churn-save-toggle").checked = !!data.churnSaveEnabled;
      document.getElementById("save-status").textContent = "";
      var events = document.getElementById("deal-desk-events");
      events.innerHTML = "";
      var audit = await api("/api/v1/audit?limit=25&offset=0");
      var rows = (audit.entries || []).filter(function (e) { return String(e.action).indexOf("action.") === 0; }).slice(0, 3);
      if (!rows.length) events.appendChild(el("li", "empty", "No policy events recorded yet."));
      rows.forEach(function (e) {
        var li = el("li", "record-approval");
        var info = document.createElement("div");
        info.appendChild(el("div", "applet-title", capitalize(statusLabel(e.action)) + (e.details && e.details.actionType ? " · " + actionLabel(String(e.details.actionType)) : "")));
        info.appendChild(el("div", "summary", (e.actorEmail || "System") + (e.dealName ? " · " + e.dealName : "")));
        li.appendChild(info);
        li.appendChild(el("span", "home-caption", fmtAgo(e.createdAt)));
        events.appendChild(li);
      });
    } catch (err) {
      document.getElementById("deal-desk-pack").textContent = "Could not load policy settings: " + err.message;
    }
  }
  loadDealDeskSettings();
  ["renewal-days", "churn-save-toggle"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", function () {
      document.getElementById("save-status").textContent = "Unsaved changes";
    });
  });
  document.getElementById("save-policy-btn").addEventListener("click", async function () {
    var status = document.getElementById("save-status");
    try {
      await api("/api/v1/admin/policy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          renewalWatchDays: Number(document.getElementById("renewal-days").value),
          churnSaveEnabled: document.getElementById("churn-save-toggle").checked,
        }),
      });
      document.getElementById("live-renewal-watch").textContent = document.getElementById("renewal-days").value + " days";
      status.textContent = "Saved just now.";
    } catch (err) {
      status.textContent = "Could not save policy: " + err.message;
    }
  });

  // ---- Account security: password + 2FA ---------------------------------------
  async function loadMfaState() {
    try {
      var data = await api("/api/v1/me/mfa");
      document.getElementById("mfa-enroll-btn").hidden = !!data.enabled;
      document.getElementById("mfa-disable").hidden = !data.enabled;
      document.getElementById("mfa-desc").textContent = data.enabled
        ? "Two-factor authentication is on for your account."
        : "Require a 6-digit code from an authenticator app at sign-in.";
      if (data.enabled) document.getElementById("mfa-enroll").hidden = true;
    } catch (e) { /* best effort */ }
  }
  loadMfaState();
  document.getElementById("mfa-enroll-btn").addEventListener("click", async function () {
    var status = document.getElementById("mfa-status");
    try {
      var data = await api("/api/v1/me/mfa/enroll", { method: "POST" });
      document.getElementById("mfa-enroll").hidden = false;
      document.getElementById("mfa-secret").textContent = data.secret;
      document.getElementById("mfa-activate-code").focus();
      status.textContent = "Scan or paste the secret into your authenticator app, then enter its code.";
    } catch (err) {
      status.textContent = "Could not start 2FA setup: " + err.message;
    }
  });
  document.getElementById("mfa-activate-btn").addEventListener("click", async function () {
    var status = document.getElementById("mfa-status");
    try {
      await api("/api/v1/me/mfa/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: document.getElementById("mfa-activate-code").value }),
      });
      document.getElementById("mfa-activate-code").value = "";
      status.textContent = "Two-factor authentication is on.";
      loadMfaState();
    } catch (err) {
      status.textContent = "Could not turn on 2FA: " + err.message;
    }
  });
  document.getElementById("mfa-disable-btn").addEventListener("click", async function () {
    if (!window.confirm("Turn off two-factor authentication for your account?")) return;
    var status = document.getElementById("mfa-status");
    try {
      await api("/api/v1/me/mfa/disable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: document.getElementById("mfa-disable-password").value }),
      });
      document.getElementById("mfa-disable-password").value = "";
      status.textContent = "Two-factor authentication is off.";
      loadMfaState();
    } catch (err) {
      status.textContent = "Could not turn off 2FA: " + err.message;
    }
  });
  document.getElementById("pw-change-btn").addEventListener("click", async function () {
    var status = document.getElementById("pw-change-status");
    var next = document.getElementById("pw-new").value;
    if (next.length < 8) {
      status.textContent = "The new password must be at least 8 characters.";
      return;
    }
    try {
      await api("/api/v1/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: document.getElementById("pw-current").value,
          newPassword: next,
        }),
      });
      document.getElementById("pw-current").value = "";
      document.getElementById("pw-new").value = "";
      status.textContent = "Password updated.";
    } catch (err) {
      status.textContent = "Could not update the password: " + err.message;
    }
  });

  // ---- Routing -----------------------------------------------------------------
  // ---- Reports ------------------------------------------------------------------
  /* ---------- report builder + forecast ---------- */
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  const REPORT_GROUP_FIELDS = {
    deal: ["stage"],
    account: ["region", "segment", "status", "industry"],
    person: ["title"],
    activity: ["subject"],
  };
  function syncReportFields(entity) {
    const opts = (REPORT_GROUP_FIELDS[entity] || ["stage"])
      .map((f) => '<option value="' + f + '">' + f + "</option>")
      .join("");
    document.getElementById("rpt-group").innerHTML = opts;
    document.getElementById("rpt-group2").innerHTML =
      '<option value="">None</option>' + opts;
    document.getElementById("rpt-filter-field").innerHTML =
      '<option value="">None</option>' + opts;
  }
  function currentReportDefinition() {
    const def = {
      entity: document.getElementById("rpt-entity").value,
      groupBy: document.getElementById("rpt-group").value,
    };
    const g2 = document.getElementById("rpt-group2").value;
    if (g2 && g2 !== def.groupBy) def.groupBy2 = g2;
    const ff = document.getElementById("rpt-filter-field").value;
    if (ff) {
      def.filterField = ff;
      def.filterOp = document.getElementById("rpt-filter-op").value;
      const raw = document.getElementById("rpt-filter-value").value.trim();
      const num = Number(raw);
      def.filterValue =
        raw !== "" && Number.isFinite(num) && String(num) === raw ? num : raw;
    }
    return def;
  }
  var lastReportRows = [];
  async function runReportBuild(def) {
    const status = document.getElementById("rpt-status");
    try {
      const res = await api("/api/v1/reports/build", {
        method: "POST",
        body: JSON.stringify(def),
      });
      const tbody = document.getElementById("rpt-results-body");
      if (!res.rows || res.rows.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="3">No ' + def.entity + "s match.</td></tr>";
      } else {
        tbody.innerHTML = res.rows
          .map(
            (r) =>
              "<tr><td>" +
              esc(r.group) +
              "</td><td>" +
              r.count +
              "</td><td>" +
              fmtMoney(r.sumAmountUsd) +
              "</td></tr>",
          )
          .join("");
      }
      status.textContent = res.rows.length + " groups";
      lastReportRows = res.rows || [];
      const chart = document.getElementById("rpt-chart");
      chart.innerHTML = "";
      if (lastReportRows.length) {
        chart.appendChild(barRows(lastReportRows.slice(0, 20).map(function (r) {
          return { label: r.group, value: r.count, text: r.count + " · " + fmtMoney(r.sumAmountUsd) };
        })));
      }
    } catch (e) {
      status.textContent = "Could not build report: " + e.message;
    }
  }
  async function loadSavedReports() {
    const ul = document.getElementById("saved-reports");
    try {
      const data = await api("/api/v1/reports/saved");
      if (!data.reports || data.reports.length === 0) {
        ul.innerHTML = '<li class="row"><p>No saved reports yet.</p></li>';
        ul._saved = [];
        return;
      }
      ul.innerHTML = data.reports
        .map(
          (r) =>
            '<li class="row"><div><p class="row-title">' +
            esc(r.name) +
            '</p><p class="row-meta">' +
            esc(r.definition.entity) +
            " by " +
            esc(r.definition.groupBy) +
            '</p></div><div class="row-actions"><button type="button" class="btn" data-report-run="' +
            r.id +
            '">Run</button><button type="button" class="btn-danger" data-report-delete="' +
            r.id +
            '">Delete</button></div></li>',
        )
        .join("");
      ul._saved = data.reports;
    } catch (e) {
      ul.innerHTML =
        '<li class="row"><p>Could not load saved reports: ' +
        esc(e.message) +
        "</p></li>";
    }
  }
  async function loadForecast() {
    const chart = document.getElementById("forecast-chart");
    const line = document.getElementById("forecast-line");
    try {
      const data = await api("/api/v1/forecast?horizonDays=90");
      if (!data.buckets || data.buckets.length === 0) {
        chart.innerHTML =
          '<p class="muted">No open deals expected to close in the next ' +
          data.horizonDays +
          " days.</p>";
      } else {
        chart.replaceChildren(
          barRows(
            data.buckets.map((b) => ({
              label: b.month,
              value: b.expectedValueUsd,
              text:
                b.deals + " deals · " + fmtMoney(b.expectedValueUsd) + " expected",
            })),
          ),
        );
      }
      line.textContent =
        "Weighted expected " +
        fmtMoney(data.totalExpectedUsd) +
        " across " +
        data.openDeals +
        " open deals (next " +
        data.horizonDays +
        " days).";
    } catch (e) {
      chart.innerHTML =
        '<p class="muted">Forecast unavailable: ' + esc(e.message) + "</p>";
    }
  }
  var reportsOverview = null;
  var reportPeriod = "quarter";
  function renderMonthBarsInto(containerId, months) {
    var wrap = document.getElementById(containerId);
    if (!wrap) return;
    wrap.innerHTML = "";
    var max = 1;
    months.forEach(function (m) {
      if (m.wonValueUsd > max) max = m.wonValueUsd;
      if (m.forecastValueUsd > max) max = m.forecastValueUsd;
    });
    months.forEach(function (m) {
      var col = el("div", "month-col");
      col.appendChild(el("div", "month-value", "$" + Number(m.wonValueUsd).toLocaleString("en-US")));
      var group = el("div", "month-bar-group");
      var won = el("div", "month-bar");
      won.style.height = Math.max(2, Math.round((m.wonValueUsd / max) * 130)) + "px";
      won.setAttribute("aria-hidden", "true");
      group.appendChild(won);
      var fc = el("div", "month-bar forecast");
      fc.style.height = Math.max(2, Math.round(((m.forecastValueUsd || 0) / max) * 130)) + "px";
      fc.setAttribute("aria-hidden", "true");
      fc.title = "Weighted forecast: $" + Number(m.forecastValueUsd || 0).toLocaleString("en-US");
      group.appendChild(fc);
      col.appendChild(group);
      var d = new Date(m.month + "-01T00:00:00");
      col.appendChild(el("div", "month-label", d.toLocaleDateString("en-US", { month: "short" })));
      wrap.appendChild(col);
    });
  }
  function renderBookings(months) { renderMonthBarsInto("rep-bookings", months); }
  function renderFunnel(rows) {
    var wrap = document.getElementById("rep-funnel");
    wrap.innerHTML = "";
    var base = rows.length ? Math.max(1, rows[0].deals) : 1;
    rows.forEach(function (row) {
      var pct = Math.round((row.deals / base) * 100);
      var item = el("div", "funnel-item");
      var label = el("div", "funnel-label");
      label.appendChild(el("span", "funnel-stage", stageLabel(row.stage)));
      label.appendChild(el("span", "funnel-meta", pct + "% · " + fmtMoney(row.valueUsd)));
      item.appendChild(label);
      var track = el("div", "funnel-track");
      track.setAttribute("aria-hidden", "true");
      var fill = el("div", "funnel-fill" + (row.stage === "closed" ? " ok" : ""));
      fill.style.width = Math.max(2, pct) + "%";
      track.appendChild(fill);
      item.appendChild(track);
      wrap.appendChild(item);
    });
  }
  function renderReps(reps) {
    var tbody = document.getElementById("rep-rows");
    tbody.innerHTML = "";
    document.getElementById("rep-count").textContent = reps.length + (reps.length === 1 ? " rep" : " reps");
    if (!reps.length) {
      var tr0 = document.createElement("tr");
      var td0 = el("td", null, "No rep activity yet.");
      td0.colSpan = 7;
      tr0.appendChild(td0);
      tbody.appendChild(tr0);
      return;
    }
    reps.forEach(function (rep) {
      var tr = document.createElement("tr");
      var nameTd = document.createElement("td");
      var wrap = el("div", "owner-cell");
      var repAvatar = initials(rep.email || ""); if (repAvatar) wrap.appendChild(el("span", "avatar", repAvatar));
      var info = el("div");
      info.appendChild(el("div", "acct-name", rep.email ? rep.email.split("@")[0] : "Unassigned"));
      if (rep.email) info.appendChild(el("div", "acct-meta", rep.email));
      wrap.appendChild(info);
      nameTd.appendChild(wrap);
      tr.appendChild(nameTd);
      tr.appendChild(el("td", "num", fmtMoney(rep.closedWonUsd)));
      tr.appendChild(el("td", "num", fmtMoney(rep.pipelineUsd)));
      tr.appendChild(el("td", "num", String(rep.deals)));
      var attTd = document.createElement("td");
      if (rep.attainment === null || rep.attainment === undefined) {
        attTd.appendChild(el("span", "acct-meta", "No quota"));
      } else {
        var attWrap = el("div", "rate-wrap");
        var attTrack = el("div", "rate-track");
        attTrack.setAttribute("aria-hidden", "true");
        var attFill = el("div", "rate-fill" + (rep.attainment >= 1 ? " ok" : ""));
        attFill.style.width = Math.min(100, Math.round(rep.attainment * 100)) + "%";
        attTrack.appendChild(attFill);
        attWrap.appendChild(attTrack);
        attWrap.appendChild(el("span", "rate-num", Math.round(rep.attainment * 100) + "%"));
        attTd.appendChild(attWrap);
      }
      tr.appendChild(attTd);
      var rateTd = document.createElement("td");
      if (rep.closeRate === null || rep.closeRate === undefined) {
        rateTd.appendChild(el("span", "acct-meta", "–"));
      } else {
        var rateWrap = el("div", "rate-wrap");
        var track = el("div", "rate-track");
        track.setAttribute("aria-hidden", "true");
        var fill = el("div", "rate-fill" + (rep.closeRate >= 0.5 ? " ok" : ""));
        fill.style.width = Math.round(rep.closeRate * 100) + "%";
        track.appendChild(fill);
        rateWrap.appendChild(track);
        rateWrap.appendChild(el("span", "rate-num", Math.round(rep.closeRate * 100) + "%"));
        rateTd.appendChild(rateWrap);
      }
      tr.appendChild(rateTd);
      tr.appendChild(el("td", "num", rep.avgCycleDays === null || rep.avgCycleDays === undefined ? "–" : rep.avgCycleDays + "d"));
      tbody.appendChild(tr);
    });
  }
  async function loadReportsOverview() {
    var status = document.getElementById("reports-status");
    status.className = "status";
    status.textContent = "Loading reports…";
    try {
      var owner = document.getElementById("rep-owner").value;
      var data = await api("/api/v1/reports/overview?period=" + encodeURIComponent(reportPeriod) + (owner ? "&owner=" + encodeURIComponent(owner) : ""));
      reportsOverview = data;
      var k = data.kpis || {};
      document.getElementById("rep-kpi-won").textContent = fmtMoney(k.wonValueUsd || 0);
      document.getElementById("rep-kpi-won-sub").textContent = (k.closedDeals || 0) + " closed deals";
      document.getElementById("rep-kpi-winrate").textContent = k.winRate === null || k.winRate === undefined ? "–" : Math.round(k.winRate * 100) + "%";
      document.getElementById("rep-kpi-approval").textContent = k.avgApprovalHours === null || k.avgApprovalHours === undefined ? "–" : Number(k.avgApprovalHours).toFixed(1) + " hrs";
      document.getElementById("rep-kpi-open").textContent = fmtMoney(k.openValueUsd || 0);
      document.getElementById("rep-kpi-open-sub").textContent = (k.openDeals || 0) + " open deals";
      renderOwnerFilter(data.owners || []);
      renderBookings(data.bookings || []);
      renderFunnel(data.funnel || []);
      renderReps(data.reps || []);
      renderExecBrief(data);
      status.textContent = "";
    } catch (err) {
      status.textContent = "Could not load reports. " + err.message;
      status.className = "status error";
    }
  }
  function renderOwnerFilter(owners) {
    var select = document.getElementById("rep-owner");
    var current = select.value;
    select.innerHTML = "";
    var all = document.createElement("option");
    all.value = "";
    all.textContent = "All reps";
    select.appendChild(all);
    owners.forEach(function (o) {
      var opt = document.createElement("option");
      opt.value = o.id;
      opt.textContent = (o.email ? o.email.split("@")[0] : "Unassigned") + " (" + o.count + ")";
      select.appendChild(opt);
    });
    select.value = current;
  }
  function renderExecBrief(data) {
    var exec = data.exec || {};
    var k = data.kpis || {};
    document.getElementById("exec-period-chip").textContent =
      (reportPeriod === "quarter" ? "This quarter" : reportPeriod === "last_quarter" ? "Last quarter" : "Year to date") +
      " · " + (exec.daysLeftInQuarter || 0) + " days left in quarter";
    document.getElementById("exec-won").textContent = fmtMoney(k.wonValueUsd || 0);
    var book = (k.wonValueUsd || 0) + (k.openValueUsd || 0);
    var share = book ? Math.round(((k.wonValueUsd || 0) / book) * 100) : 0;
    document.getElementById("exec-won-sub").textContent = share + "% of the open+won book · " + (k.closedDeals || 0) + " closed deals";
    document.getElementById("exec-progress-fill").style.width = Math.min(100, share) + "%";
    var takeaways = document.getElementById("exec-takeaways");
    takeaways.innerHTML = "";
    var segments = (exec.bySegment || []).filter(function (s) { return s.segment !== "unassigned"; });
    var totalOpen = (exec.bySegment || []).reduce(function (t, s) { return t + s.openUsd; }, 0);
    if (segments.length && totalOpen > 0) {
      var topSeg = segments.slice().sort(function (a, b) { return b.openUsd - a.openUsd; })[0];
      takeaways.appendChild(takeawayItem(
        segmentLabel(topSeg.segment) + " leads pipeline: " + Math.round((topSeg.openUsd / totalOpen) * 100) + "% of " + fmtMoney(totalOpen) + " open.",
        ""));
    }
    if ((exec.awaitingDeals || 0) > 0) {
      takeaways.appendChild(takeawayItem(
        fmtMoney(exec.awaitingValueUsd || 0) + " in " + exec.awaitingDeals + (exec.awaitingDeals === 1 ? " deal is" : " deals are") + " waiting on approval.",
        "warn"));
    } else {
      takeaways.appendChild(takeawayItem("No deals are waiting on approval.", ""));
    }
    takeaways.appendChild(takeawayItem(
      exec.stalled30Deals + (exec.stalled30Deals === 1 ? " deal worth " : " deals worth ") + fmtMoney(exec.stalled30ValueUsd || 0) + " have had no reply in 30+ days.",
      (exec.stalled30Deals || 0) > 0 ? "warn" : ""));
    document.getElementById("exec-watchlist-total").textContent = fmtMoney(exec.watchlistTotalUsd || 0) + " total";
    var segWrap = document.getElementById("exec-segments");
    segWrap.innerHTML = "";
    var segRows = exec.bySegment || [];
    var segTotal = segRows.reduce(function (t, s) { return t + s.wonUsd; }, 0);
    if (!segRows.length) {
      segWrap.appendChild(el("p", "empty", "No segment data yet."));
    }
    segRows.forEach(function (s) {
      var pct = segTotal ? Math.round((s.wonUsd / segTotal) * 100) : 0;
      var item = el("div", "funnel-item");
      var label = el("div", "funnel-label");
      label.appendChild(el("span", "funnel-stage", segmentLabel(s.segment)));
      label.appendChild(el("span", "funnel-meta", pct + "% · " + fmtMoney(s.wonUsd) + " won · " + fmtMoney(s.openUsd) + " open"));
      item.appendChild(label);
      var track = el("div", "funnel-track");
      track.setAttribute("aria-hidden", "true");
      var fill = el("div", "funnel-fill");
      fill.style.width = Math.max(2, pct) + "%";
      track.appendChild(fill);
      item.appendChild(track);
      segWrap.appendChild(item);
    });
    var watchList = document.getElementById("exec-watchlist");
    watchList.innerHTML = "";
    var watchlist = exec.watchlist || [];
    if (!watchlist.length) { watchList.appendChild(el("li", "empty", "No open deals to watch.")); return; }
    watchlist.forEach(function (d) {
      var li = el("li", "record-approval watch-row");
      li.tabIndex = 0;
      li.setAttribute("role", "button");
      li.setAttribute("aria-label", "Open deal " + (d.name || d.id));
      var info = el("div");
      info.appendChild(el("div", "applet-title", (d.accountName ? d.accountName + " · " : "") + (d.name || d.id)));
      info.appendChild(el("div", "summary", [d.ownerEmail ? "Owner: " + d.ownerEmail.split("@")[0] : null, stageLabel(d.stage)].filter(Boolean).join(" · ")));
      li.appendChild(info);
      var right = el("div", "record-deal-right");
      right.appendChild(el("span", "deal-badge" + (d.pendingApproval ? " warn" : ""), d.pendingApproval ? "Approval due" : Math.round((d.winProbability || 0) * 100) + "% win"));
      right.appendChild(el("span", "record-deal-amount", fmtMoney(d.amountUsd)));
      li.appendChild(right);
      li.addEventListener("click", function () { window.location.hash = "deal/" + d.id; });
      li.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); window.location.hash = "deal/" + d.id; }
      });
      watchList.appendChild(li);
    });
  }
  function takeawayItem(text, cls) {
    var li = document.createElement("li");
    li.appendChild(el("span", "takeaway-dot" + (cls ? " " + cls : "")));
    li.appendChild(el("span", null, text));
    return li;
  }
  document.querySelectorAll("#report-period-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      reportPeriod = tab.getAttribute("data-period") || "quarter";
      document.querySelectorAll("#report-period-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      loadReportsOverview();
    });
  });
  document.getElementById("rep-export-btn").addEventListener("click", function () {
    if (!reportsOverview) return;
    var lines = ["Account Executive,Email,Closed-Won (USD),Active Pipeline (USD),Deals,Close Rate,Avg Cycle (days)"];
    (reportsOverview.reps || []).forEach(function (r) {
      lines.push([
        csvCell(r.email ? r.email.split("@")[0] : "Unassigned"),
        csvCell(r.email),
        csvCell(r.closedWonUsd),
        csvCell(r.pipelineUsd),
        csvCell(r.deals),
        csvCell(r.closeRate === null || r.closeRate === undefined ? "" : Math.round(r.closeRate * 100) + "%"),
        csvCell(r.avgCycleDays === null || r.avgCycleDays === undefined ? "" : r.avgCycleDays)
      ].join(","));
    });
    downloadCsv("reports-" + reportPeriod + ".csv", lines);
  });
  document.getElementById("rep-owner").addEventListener("change", function () { loadReportsOverview(); });
  function setReportsMode(mode) {
    ["detail", "exec", "dealdesk"].forEach(function (m) {
      document.getElementById("rep-" + m + "-btn").setAttribute("aria-pressed", m === mode ? "true" : "false");
    });
    document.getElementById("reports-detail").hidden = mode !== "detail";
    document.getElementById("reports-exec").hidden = mode !== "exec";
    document.getElementById("reports-dealdesk").hidden = mode !== "dealdesk";
    if (mode === "dealdesk" && !dealDeskReport) loadDealDeskReport();
  }
  document.getElementById("rep-detail-btn").addEventListener("click", function () { setReportsMode("detail"); });
  document.getElementById("rep-exec-btn").addEventListener("click", function () { setReportsMode("exec"); });
  document.getElementById("rep-dealdesk-btn").addEventListener("click", function () { setReportsMode("dealdesk"); });
  var dealDeskReport = null;
  async function loadDealDeskReport() {
    try {
      var data = await api("/api/v1/reports/deal-desk");
      dealDeskReport = data;
      document.getElementById("dd-kpi-discount").textContent = data.avgDiscount === null ? "–" : data.avgDiscount.toFixed(1) + "%";
      document.getElementById("dd-kpi-discount-sub").textContent = data.discountCount + " discount actions · policy cap 20%";
      document.getElementById("dd-kpi-sla").textContent = data.approvalAvgHours === null ? "–" : data.approvalAvgHours.toFixed(1) + " hrs";
      document.getElementById("dd-kpi-sla-sub").textContent = data.proposedCount + " awaiting decision · target < 4 hrs";
      document.getElementById("dd-kpi-stalled").textContent = String(data.stalledDeals);
      document.getElementById("dd-kpi-stalled-sub").textContent = fmtMoney(data.stalledValueUsd) + " · no reply 30d+";
      var bandWrap = document.getElementById("dd-bands");
      bandWrap.innerHTML = "";
      document.getElementById("dd-bands-caption").textContent = data.bands.reduce(function (s, b) { return s + b.deals; }, 0) + " discounted deals";
      data.bands.forEach(function (band) {
        var card = el("div", "band-card");
        card.appendChild(el("div", "acct-meta", band.label));
        card.appendChild(el("div", "metric-value", band.winRate === null ? "–" : Math.round(band.winRate * 100) + "% win"));
        card.appendChild(el("div", "acct-meta", band.deals + (band.deals === 1 ? " deal" : " deals") + (band.avgCycleDays === null ? "" : " · " + band.avgCycleDays + "d cycle")));
        bandWrap.appendChild(card);
      });
      var stageBody = document.getElementById("dd-stage-rows");
      stageBody.innerHTML = "";
      if (!data.stages.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No open deals.");
        emptyTd.colSpan = 4;
        emptyTr.appendChild(emptyTd);
        stageBody.appendChild(emptyTr);
      }
      data.stages.forEach(function (row) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, stageLabel(row.stage)));
        tr.appendChild(el("td", "num", row.avgAgeDays === null ? "–" : row.avgAgeDays + "d"));
        tr.appendChild(el("td", "num", row.deals + " (" + fmtMoney(row.valueUsd) + ")"));
        tr.appendChild(el("td", "num", row.exceptionRate === null ? "–" : Math.round(row.exceptionRate * 100) + "%"));
        stageBody.appendChild(tr);
      });
    } catch (err) {
      var status = document.getElementById("reports-status");
      status.textContent = "Could not load the Deal Desk report. " + err.message;
      status.className = "status error";
    }
  }
  document.getElementById("exec-print-btn").addEventListener("click", function () { window.print(); });
  document.getElementById("exec-share-btn").addEventListener("click", async function () {
    var text = document.getElementById("exec-won").textContent + " booked · " +
      (reportsOverview && reportsOverview.kpis ? reportsOverview.kpis.openDeals : 0) + " open deals · Action CRM executive brief";
    try {
      if (navigator.share) {
        await navigator.share({ title: "Action CRM executive brief", text: text, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(text + " " + window.location.href);
        var st = document.getElementById("digest-status");
        if (st) { st.className = "status ok"; st.textContent = "Brief copied to clipboard."; }
      }
    } catch (e) { /* share cancelled */ }
  });
  async function loadDigest() {
    var box = document.getElementById("digest-current");
    box.innerHTML = "";
    try {
      var data = await api("/api/v1/reports/digest");
      if (!data.schedule) { box.appendChild(el("p", "acct-meta", "No digest scheduled.")); return; }
      var row = el("div", "record-approval");
      var info = el("div");
      info.appendChild(el("div", "applet-title", (data.schedule.frequency === "daily" ? "Daily" : "Weekly") + " digest"));
      info.appendChild(el("div", "summary", data.schedule.lastSentAt ? "Last sent " + fmtAgo(data.schedule.lastSentAt) : "Scheduled"));
      row.appendChild(info);
      var cancel = el("button", "btn", "Cancel digest");
      cancel.type = "button";
      cancel.addEventListener("click", async function () {
        try {
          await api("/api/v1/reports/digest", { method: "DELETE" });
        } catch (e) { /* reload below shows truth */ }
        loadDigest();
      });
      row.appendChild(cancel);
      box.appendChild(row);
    } catch (e) {
      box.appendChild(el("p", "acct-meta", "Could not load digest schedule."));
    }
  }
  document.getElementById("rep-digest-btn").addEventListener("click", function () {
    var f = document.getElementById("digest-form");
    f.hidden = !f.hidden;
    if (!f.hidden) loadDigest();
  });
  document.getElementById("digest-cancel").addEventListener("click", function () {
    document.getElementById("digest-form").hidden = true;
  });
  document.getElementById("digest-save").addEventListener("click", async function () {
    var status = document.getElementById("digest-status");
    try {
      await api("/api/v1/reports/digest", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frequency: document.getElementById("digest-frequency").value }),
      });
      status.className = "status ok";
      status.textContent = "Digest scheduled.";
      loadDigest();
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not schedule digest. " + err.message;
    }
  });
  document
    .getElementById("rpt-entity")
    .addEventListener("change", (e) => syncReportFields(e.target.value));
  document
    .getElementById("rpt-build-btn")
    .addEventListener("click", () => runReportBuild(currentReportDefinition()));
  document.getElementById("rpt-export-btn").addEventListener("click", function () {
    var lines = ["Group,Count,Total amount (USD)"];
    lastReportRows.forEach(function (r) {
      lines.push([csvCell(r.group), csvCell(r.count), csvCell(r.sumAmountUsd)].join(","));
    });
    downloadCsv("report.csv", lines);
  });
  document.getElementById("rpt-save-btn").addEventListener("click", async () => {
    const status = document.getElementById("rpt-status");
    const name = document.getElementById("rpt-save-name").value.trim();
    if (!name) {
      status.textContent = "Give the report a name first.";
      return;
    }
    try {
      await api("/api/v1/reports/saved", {
        method: "POST",
        body: JSON.stringify({ name, definition: currentReportDefinition() }),
      });
      status.textContent = 'Saved "' + name + '".';
      document.getElementById("rpt-save-name").value = "";
      loadSavedReports();
    } catch (e) {
      status.textContent = "Could not save: " + e.message;
    }
  });
  document.getElementById("saved-reports").addEventListener("click", async (e) => {
    const runBtn = e.target.closest("[data-report-run]");
    const delBtn = e.target.closest("[data-report-delete]");
    const ul = document.getElementById("saved-reports");
    const saved = ul._saved || [];
    if (runBtn) {
      const r = saved.find((x) => x.id === runBtn.getAttribute("data-report-run"));
      if (!r) return;
      const d = r.definition;
      document.getElementById("rpt-entity").value = d.entity;
      syncReportFields(d.entity);
      document.getElementById("rpt-group").value = d.groupBy;
      document.getElementById("rpt-group2").value = d.groupBy2 || "";
      document.getElementById("rpt-filter-field").value = d.filterField || "";
      if (d.filterOp) document.getElementById("rpt-filter-op").value = d.filterOp;
      document.getElementById("rpt-filter-value").value =
        d.filterValue !== undefined ? String(d.filterValue) : "";
      runReportBuild(d);
    } else if (delBtn) {
      try {
        await api("/api/v1/reports/saved/" + delBtn.getAttribute("data-report-delete"), {
          method: "DELETE",
        });
      } catch (err) {
        /* reload below shows truth */
      }
      loadSavedReports();
    }
  });
  syncReportFields("deal");

  async function loadReports() {
    var status = document.getElementById("reports-status");
    var tbody = document.getElementById("reports-stages");
    var actionsList = document.getElementById("reports-actions");
    tbody.innerHTML = "";
    actionsList.innerHTML = "";
    status.className = "status";
    status.textContent = "Loading reports…";
    try {
      var data = await api("/api/v1/reports");
      (data.pipelineByStage || []).forEach(function (row) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, stageLabel(row.stage)));
        tr.appendChild(el("td", null, String(row.deals)));
        tr.appendChild(el("td", null, "$" + Number(row.valueUsd).toLocaleString("en-US")));
        tbody.appendChild(tr);
      });
      var entries = Object.entries(data.actionsByStatus || {});
      if (!entries.length) actionsList.appendChild(el("li", "empty", "No actions recorded yet."));
      entries.forEach(function (pair) {
        var li = el("li", "row");
        var left = document.createElement("div");
        left.appendChild(el("span", "chip", capitalize(statusLabel(pair[0]))));
        li.appendChild(left);
        li.appendChild(el("span", null, String(pair[1])));
        actionsList.appendChild(li);
      });
      status.textContent = "";
    } catch (err) {
      status.textContent = "Could not load reports. " + err.message;
      status.className = "status error";
    }
  }

  // ---- Create forms -------------------------------------------------------------
  async function populateAccountSelect(select) {
    select.innerHTML = "";
    var none = document.createElement("option");
    none.value = "";
    none.textContent = "(none)";
    select.appendChild(none);
    try {
      var data = await api("/api/v1/accounts");
      (data.accounts || []).forEach(function (a) {
        var opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent = a.name || a.id;
        select.appendChild(opt);
      });
    } catch (e) { /* leave the none option only */ }
  }
  document.getElementById("account-new-btn").addEventListener("click", function () {
    var f = document.getElementById("account-create-form");
    f.hidden = !f.hidden;
    if (!f.hidden) document.getElementById("new-account-name").focus();
  });
  document.getElementById("account-create-cancel").addEventListener("click", function () {
    document.getElementById("account-create-form").hidden = true;
  });
  document.getElementById("account-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("account-create-status");
    var name = document.getElementById("new-account-name").value.trim();
    if (!name) { status.textContent = "Add an account name first."; status.className = "status error"; return; }
    try {
      await api("/api/v1/accounts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name }) });
      document.getElementById("account-create-form").hidden = true;
      document.getElementById("new-account-name").value = "";
      loadAccounts();
    } catch (err) { status.className = "status error"; status.textContent = "Could not create account: " + err.message; }
  });
  document.getElementById("person-new-btn").addEventListener("click", function () {
    var f = document.getElementById("person-create-form");
    f.hidden = !f.hidden;
    if (!f.hidden) {
      populateAccountSelect(document.getElementById("new-person-account"));
      document.getElementById("new-person-name").focus();
    }
  });
  document.getElementById("person-create-cancel").addEventListener("click", function () {
    document.getElementById("person-create-form").hidden = true;
  });
  document.getElementById("person-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("person-create-status");
    var name = document.getElementById("new-person-name").value.trim();
    var email = document.getElementById("new-person-email").value.trim();
    var accountId = document.getElementById("new-person-account").value || undefined;
    if (!name) { status.textContent = "Add a name first."; status.className = "status error"; return; }
    try {
      await api("/api/v1/people", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name, email: email || undefined, accountId: accountId }) });
      document.getElementById("person-create-form").hidden = true;
      document.getElementById("new-person-name").value = "";
      document.getElementById("new-person-email").value = "";
      loadPeople();
    } catch (err) { status.className = "status error"; status.textContent = "Could not create person: " + err.message; }
  });
  var pendingDealAccountId = null;
  var pendingDealAccountName = "";
  function openDealForm() {
    var f = document.getElementById("deal-create-form");
    f.hidden = false;
    populateAccountSelect(document.getElementById("new-deal-account")).then(function () {
      if (!pendingDealAccountId) return;
      var select = document.getElementById("new-deal-account");
      var found = false;
      for (var i = 0; i < select.options.length; i++) if (select.options[i].value === pendingDealAccountId) found = true;
      if (!found) {
        var opt = document.createElement("option");
        opt.value = pendingDealAccountId;
        opt.textContent = pendingDealAccountName || pendingDealAccountId;
        select.appendChild(opt);
      }
      select.value = pendingDealAccountId;
      pendingDealAccountId = null;
    });
    document.getElementById("new-deal-name").focus();
  }
  document.getElementById("deal-new-btn").addEventListener("click", function () {
    var f = document.getElementById("deal-create-form");
    if (f.hidden) openDealForm(); else f.hidden = true;
  });
  document.getElementById("account-new-deal-btn").addEventListener("click", function () {
    if (!accountRecord) return;
    pendingDealAccountId = accountRecord.entity.id;
    pendingDealAccountName = accountRecord.entity.name || "";
    window.location.hash = "pipeline";
    openDealForm();
  });
  document.getElementById("deal-create-cancel").addEventListener("click", function () {
    document.getElementById("deal-create-form").hidden = true;
  });
  document.getElementById("deal-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("deal-create-status");
    var name = document.getElementById("new-deal-name").value.trim();
    var amountRaw = document.getElementById("new-deal-amount").value.trim();
    if (!name) { status.textContent = "Add a deal name first."; status.className = "status error"; return; }
    try {
      await api("/api/v1/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name,
          accountId: document.getElementById("new-deal-account").value || undefined,
          amountUsd: amountRaw ? Number(amountRaw) : undefined,
          stage: document.getElementById("new-deal-stage").value,
          contactEmail: document.getElementById("new-deal-contact").value.trim() || undefined,
        }),
      });
      document.getElementById("deal-create-form").hidden = true;
      document.getElementById("new-deal-name").value = "";
      document.getElementById("new-deal-amount").value = "";
      document.getElementById("new-deal-contact").value = "";
      loadPipeline();
    } catch (err) { status.className = "status error"; status.textContent = "Could not create deal: " + err.message; }
  });

  // ---- Notifications ------------------------------------------------------------
  var notifItems = [];
  async function loadNotifications() {
    try {
      var data = await api("/api/v1/notifications");
      notifItems = data.items || [];
      var badge = document.getElementById("bell-badge");
      badge.hidden = !(notifItems.length > 0);
      var totalCount = typeof data.count === "number" ? data.count : notifItems.length;
      badge.textContent = totalCount > 999 ? "999+" : String(totalCount);
      renderNotifications();
    } catch (e) { /* bell is best-effort */ }
  }
  function renderNotifications() {
    var panel = document.getElementById("notif-panel");
    panel.innerHTML = "";
    if (!notifItems.length) {
      panel.appendChild(el("p", "applet-empty", "All clear. Nothing needs attention."));
      return;
    }
    notifItems.slice(0, 8).forEach(function (item) {
      var btn = el("button", "notif-item");
      btn.type = "button";
      btn.appendChild(el("div", "notif-kind", item.kind));
      btn.appendChild(el("div", null, item.text));
      btn.addEventListener("click", function () {
        panel.hidden = true;
        document.getElementById("bell-btn").setAttribute("aria-expanded", "false");
        window.location.hash = item.link.replace(/^#/, "");
      });
      panel.appendChild(btn);
    });
  }
  document.getElementById("bell-btn").addEventListener("click", function () {
    var panel = document.getElementById("notif-panel");
    panel.hidden = !panel.hidden;
    this.setAttribute("aria-expanded", panel.hidden ? "false" : "true");
    if (!panel.hidden) loadNotifications();
  });
  document.addEventListener("click", function (event) {
    var panel = document.getElementById("notif-panel");
    if (!panel || panel.hidden) return;
    if (event.target.closest && !event.target.closest("#notif-panel") && !event.target.closest("#bell-btn")) {
      panel.hidden = true;
      document.getElementById("bell-btn").setAttribute("aria-expanded", "false");
    }
  });

  // ---- Orders & money -------------------------------------------------------------
  var moneyProducts = [];
  var moneyAccounts = [];
  var moneyOrders = [];
  var moneyInvoices = [];
  var orderLines = [];
  function moneyStatus(text, kind) {
    var s = document.getElementById("orders-status");
    s.className = "status" + (kind === "error" ? " error" : kind === "ok" ? " ok" : "");
    s.textContent = text;
  }
  function renderProducts() {
    var list = document.getElementById("products-list");
    list.innerHTML = "";
    if (!moneyProducts.length) { list.appendChild(el("li", "empty", "No products yet. Add your first product below.")); return; }
    moneyProducts.forEach(function (p) {
      var li = el("li", "row");
      var left = document.createElement("div");
      left.appendChild(el("div", "applet-title", p.name));
      left.appendChild(el("div", "summary", p.sku + " · " + fmtMoney(p.unitPriceUsd)));
      li.appendChild(left);
      list.appendChild(li);
    });
  }
  function renderOrderLines() {
    var list = document.getElementById("order-lines");
    list.innerHTML = "";
    var total = 0;
    orderLines.forEach(function (line, idx) {
      total += line.unitPriceUsd * line.qty;
      var li = el("li", "row");
      var left = document.createElement("div");
      left.appendChild(el("div", null, line.name + " × " + line.qty));
      left.appendChild(el("div", "summary", "$" + (line.unitPriceUsd * line.qty).toLocaleString("en-US")));
      var rm = el("button", "icon-btn", "Remove line");
      rm.type = "button";
      rm.addEventListener("click", function () { orderLines.splice(idx, 1); renderOrderLines(); });
      li.appendChild(left);
      li.appendChild(rm);
      list.appendChild(li);
    });
    document.getElementById("order-total").textContent = "Total: $" + total.toLocaleString("en-US");
  }
  var ordersOverview = null;
  var ordersFilter = { q: "", status: "" };
  function fmtDate(iso) {
    if (!iso) return "–";
    var d = new Date(iso);
    if (isNaN(d)) return String(iso);
    var opts = { month: "short", day: "numeric", year: "numeric" };
    try {
      return d.toLocaleDateString(localeTag() || "en-US", Object.assign({ timeZone: localeTimeZone() }, opts));
    } catch (e) {
      return d.toLocaleDateString("en-US", opts);
    }
  }
  function orderStatusChip(provisioning) {
    if (provisioning === "Live") return "chip ok";
    if (provisioning === "Cancelled" || provisioning === "Refunded") return "chip warn";
    if (provisioning === "Pending sign-off") return "chip warn";
    return "chip";
  }
  function orderMatchesFilter(o) {
    var f = ordersFilter.status;
    if (f === "provisioning" && !(o.provisioning === "Provisioning" || o.provisioning === "Shipping" || o.provisioning === "Awaiting payment")) return false;
    if (f === "signature" && o.provisioning !== "Pending sign-off") return false;
    if (f === "live" && o.provisioning !== "Live") return false;
    if (!ordersFilter.q) return true;
    return [o.number, o.accountName, o.dealName, o.ownerEmail, o.provisioning, o.billingStatus].join(" ").toLowerCase().indexOf(ordersFilter.q) !== -1;
  }
  function renderOrders() {
    if (!ordersOverview) return;
    var tbody = document.getElementById("orders-tbody");
    tbody.innerHTML = "";
    var rows = ordersOverview.orders.filter(orderMatchesFilter);
    if (!rows.length) {
      var emptyTr = document.createElement("tr");
      var emptyTd = el("td", null, ordersOverview.orders.length ? "No orders match these filters." : "No orders yet. Create your first order below.");
      emptyTd.colSpan = 8;
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
      return;
    }
    rows.forEach(function (order) {
      var tr = document.createElement("tr");
      tr.appendChild(el("td", "ledger-id", order.number));
      var infoTd = document.createElement("td");
      infoTd.appendChild(el("div", "acct-name", order.accountName || "Unknown account"));
      infoTd.appendChild(el("div", "acct-meta", order.dealName || "No linked deal"));
      tr.appendChild(infoTd);
      tr.appendChild(el("td", null, order.ownerEmail ? order.ownerEmail.split("@")[0] : "Unassigned"));
      tr.appendChild(el("td", "num", fmtMoney(order.totalUsd)));
      var provTd = document.createElement("td");
      provTd.appendChild(el("span", orderStatusChip(order.provisioning), order.provisioning));
      tr.appendChild(provTd);
      tr.appendChild(el("td", "acct-meta", order.billingStatus));
      tr.appendChild(el("td", "acct-meta", fmtDate(order.createdAt)));
      var actionTd = document.createElement("td");
      actionTd.className = "right";
      if (canWrite && !order.invoice && order.status !== "cancelled" && order.status !== "refunded") {
        var invBtn = el("button", "btn", "Create invoice");
        invBtn.type = "button";
        invBtn.addEventListener("click", function () { createInvoiceForOrder(order.id); });
        actionTd.appendChild(invBtn);
      }
      tr.appendChild(actionTd);
      tbody.appendChild(tr);
      if (canWrite && (order.status === "paid" || order.status === "fulfilled")) {
        var shipTr = document.createElement("tr");
        var shipTd = document.createElement("td");
        shipTd.colSpan = 8;
        var shipBox = el("div", "ship-box");
        shipBox.appendChild(el("p", "applet-empty", "Loading shipments…"));
        shipTd.appendChild(shipBox);
        shipTr.appendChild(shipTd);
        tbody.appendChild(shipTr);
        loadShipmentsInto(order, shipBox);
      }
    });
  }
  function renderInvoices() {
    if (!ordersOverview) return;
    var tbody = document.getElementById("invoices-tbody");
    tbody.innerHTML = "";
    var invoices = ordersOverview.invoices;
    if (!invoices.length) {
      var emptyTr = document.createElement("tr");
      var emptyTd = el("td", null, "No invoices yet. Create an invoice from an order in All Orders.");
      emptyTd.colSpan = 6;
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
      return;
    }
    invoices.forEach(function (inv) {
      var tr = document.createElement("tr");
      tr.appendChild(el("td", "ledger-id", inv.number));
      var infoTd = document.createElement("td");
      infoTd.appendChild(el("div", "acct-name", inv.accountName || "Unknown account"));
      infoTd.appendChild(el("div", "acct-meta", inv.orderNumber));
      tr.appendChild(infoTd);
      tr.appendChild(el("td", "num", fmtMoney(inv.totalUsd)));
      tr.appendChild(el("td", "acct-meta", inv.dueDate ? fmtDate(inv.dueDate) : "No due date"));
      var stTd = document.createElement("td");
      var chipCls = inv.status === "paid" ? "chip ok" : inv.status === "void" ? "chip warn" : inv.overdue ? "chip bad" : "chip";
      stTd.appendChild(el("span", chipCls, capitalize(statusLabel(inv.status)) + (inv.overdue ? " · Overdue" : "")));
      tr.appendChild(stTd);
      var actionTd = document.createElement("td");
      actionTd.className = "right";
      var box = el("div", "row-actions");
      if (canWrite && (inv.status === "draft" || inv.status === "sent")) {
        var payBtn = el("button", "btn primary", "Pay now");
        payBtn.type = "button";
        payBtn.addEventListener("click", function () { payInvoice(inv.id); });
        box.appendChild(payBtn);
      }
      if (canApprove && inv.status === "paid") {
        var refundBtn = el("button", "btn danger", "Refund");
        refundBtn.type = "button";
        refundBtn.addEventListener("click", function () { refundInvoice(inv); });
        box.appendChild(refundBtn);
      }
      actionTd.appendChild(box);
      tr.appendChild(actionTd);
      tbody.appendChild(tr);
    });
  }
  function renderOrdersKpis() {
    if (!ordersOverview) return;
    var k = ordersOverview.kpis;
    document.getElementById("ord-kpi-active").textContent = fmtMoney(k.activeOrderValueUsd);
    document.getElementById("ord-kpi-active-sub").textContent = ordersOverview.orders.length + (ordersOverview.orders.length === 1 ? " order" : " orders");
    document.getElementById("ord-kpi-pending").textContent = k.pendingProvisioning + (k.pendingProvisioning === 1 ? " order" : " orders");
    document.getElementById("ord-kpi-pending-sub").textContent = fmtMoney(k.pendingProvisioningValueUsd) + " awaiting activation";
    document.getElementById("ord-kpi-invoiced").textContent = fmtMoney(k.invoicedThisMonthUsd);
    document.getElementById("ord-kpi-live").textContent = k.avgOrderToLiveDays === null ? "–" : k.avgOrderToLiveDays + " days";
    document.getElementById("ful-kpi-queue").textContent = fmtMoney(k.pendingProvisioningValueUsd);
    document.getElementById("ful-kpi-queue-sub").textContent = k.pendingProvisioning + " in flight";
    document.getElementById("ful-kpi-avg").textContent = k.avgOrderToLiveDays === null ? "–" : k.avgOrderToLiveDays + " days";
    document.getElementById("ful-kpi-blocked").textContent = k.blockedOnCustomer + (k.blockedOnCustomer === 1 ? " order" : " orders");
    document.getElementById("bil-kpi-collected").textContent = fmtMoney(k.collectedUsd);
    document.getElementById("bil-kpi-outstanding").textContent = fmtMoney(k.outstandingUsd);
    document.getElementById("bil-kpi-outstanding-sub").textContent = k.outstandingCount + " open invoices";
    document.getElementById("bil-kpi-overdue").textContent = fmtMoney(k.overdueUsd);
    document.getElementById("bil-kpi-overdue-sub").textContent = k.overdueCount + " past due";
  }
  function renderFulfillment() {
    if (!ordersOverview) return;
    var wrap = document.getElementById("fulfillment-cards");
    wrap.innerHTML = "";
    var active = ordersOverview.orders.filter(function (o) {
      return o.status !== "fulfilled" && o.status !== "cancelled" && o.status !== "refunded";
    });
    if (!active.length) {
      wrap.appendChild(el("div", "empty", "No orders in provisioning. Signed orders appear here until they are live."));
    }
    active.forEach(function (o) {
      var card = el("div", "ful-card");
      var head = el("div", "ful-head");
      var info = document.createElement("div");
      var badges = el("div", "detail-badges");
      badges.appendChild(el("span", "ledger-id", o.number));
      badges.appendChild(el("span", orderStatusChip(o.provisioning), o.provisioning));
      info.appendChild(badges);
      info.appendChild(el("h2", "ful-title", (o.accountName || "Unknown account") + (o.dealName ? " · " + o.dealName : "")));
      info.appendChild(el("div", "acct-meta", [o.ownerEmail ? "Owner: " + o.ownerEmail.split("@")[0] : "Unassigned", "Start: " + fmtDate(o.createdAt)].join(" · ")));
      head.appendChild(info);
      head.appendChild(el("div", "ful-amount", fmtMoney(o.totalUsd)));
      card.appendChild(head);
      var grid = el("div", "check-grid");
      var firstUndone = true;
      o.steps.forEach(function (s) {
        var state = s.done ? "done" : firstUndone ? "active" : "todo";
        if (!s.done) firstUndone = false;
        var item = el("div", "check-item " + state);
        item.appendChild(el("span", "check-mark", s.done ? "✓" : state === "active" ? "●" : "○"));
        item.appendChild(el("span", null, s.label));
        grid.appendChild(item);
      });
      card.appendChild(grid);
      wrap.appendChild(card);
    });
    var handoffs = document.getElementById("fulfillment-handoffs");
    handoffs.innerHTML = "";
    var live = ordersOverview.orders.filter(function (o) { return o.status === "fulfilled"; });
    document.getElementById("handoff-count").textContent = live.length + " live";
    if (!live.length) {
      handoffs.appendChild(el("li", "empty", "No hand-offs yet. Fulfilled orders appear here."));
    }
    live.slice(0, 8).forEach(function (o) {
      var li = el("li", "record-approval");
      var info = document.createElement("div");
      info.appendChild(el("div", "applet-title", (o.accountName || "Account") + " · " + o.number));
      info.appendChild(el("div", "summary", "Live since " + fmtAgo(o.updatedAt)));
      li.appendChild(info);
      li.appendChild(el("span", "chip ok", "Live"));
      handoffs.appendChild(li);
    });
  }
  function setOrdersView(view) {
    document.getElementById("orders-view-all").hidden = view !== "all";
    document.getElementById("orders-view-fulfillment").hidden = view !== "fulfillment";
    document.getElementById("orders-view-billing").hidden = view !== "billing";
    document.querySelectorAll("#orders-tabs .tab").forEach(function (t) {
      t.setAttribute("aria-selected", t.getAttribute("data-orders-view") === view ? "true" : "false");
    });
  }
  document.querySelectorAll("#orders-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () { setOrdersView(tab.getAttribute("data-orders-view") || "all"); });
  });
  document.getElementById("orders-search").addEventListener("input", function () {
    ordersFilter.q = document.getElementById("orders-search").value.trim().toLowerCase();
    renderOrders();
  });
  document.querySelectorAll("#orders-filter-pills .pill").forEach(function (pill) {
    pill.addEventListener("click", function () {
      ordersFilter.status = pill.getAttribute("data-order-filter") || "";
      document.querySelectorAll("#orders-filter-pills .pill").forEach(function (p) {
        p.setAttribute("aria-pressed", p === pill ? "true" : "false");
      });
      renderOrders();
    });
  });
  async function loadOrdersPage() {
    moneyStatus("Loading orders…", "");
    try {
      var productsData = await api("/api/v1/products");
      moneyProducts = productsData.products || [];
      var accountsData = await api("/api/v1/accounts?limit=200&offset=0");
      moneyAccounts = accountsData.accounts || [];
      var overview = await api("/api/v1/orders/overview");
      ordersOverview = overview;
      moneyOrders = overview.orders || [];
      moneyInvoices = overview.invoices || [];
      renderProducts();
      var accountSelect = document.getElementById("order-account");
      accountSelect.innerHTML = "";
      moneyAccounts.forEach(function (a) { var o = document.createElement("option"); o.value = a.id; o.textContent = a.name || a.id; accountSelect.appendChild(o); });
      var productSelect = document.getElementById("order-product");
      productSelect.innerHTML = "";
      moneyProducts.forEach(function (p) { var o = document.createElement("option"); o.value = p.id; o.textContent = p.name + " · " + fmtMoney(p.unitPriceUsd); productSelect.appendChild(o); });
      renderOrderLines();
      renderOrdersKpis();
      renderOrders();
      renderInvoices();
      renderFulfillment();
      moneyStatus("", "");
    } catch (err) {
      moneyStatus("Could not load orders: " + err.message, "error");
    }
  }
  document.getElementById("product-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("product-create-status");
    var name = document.getElementById("new-product-name").value.trim();
    var sku = document.getElementById("new-product-sku").value.trim();
    var priceRaw = document.getElementById("new-product-price").value.trim();
    if (!name || !sku || !priceRaw) { status.textContent = "Add a name, SKU, and price first."; status.className = "status error"; return; }
    try {
      await api("/api/v1/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sku: sku, name: name, unitPriceUsd: Number(priceRaw) }) });
      document.getElementById("new-product-name").value = "";
      document.getElementById("new-product-sku").value = "";
      document.getElementById("new-product-price").value = "";
      status.className = "status ok";
      status.textContent = "Product added.";
      loadOrdersPage();
    } catch (err) { status.className = "status error"; status.textContent = "Could not add product: " + err.message; }
  });
  document.getElementById("order-add-line").addEventListener("click", function () {
    var productId = document.getElementById("order-product").value;
    var qty = parseInt(document.getElementById("order-qty").value, 10);
    var product = null;
    moneyProducts.forEach(function (p) { if (p.id === productId) product = p; });
    var status = document.getElementById("order-status");
    if (!product || !(qty > 0)) { status.textContent = "Choose a product and a quantity above 0."; status.className = "status error"; return; }
    status.textContent = "";
    orderLines.push({ productId: product.id, name: product.name, qty: qty, unitPriceUsd: product.unitPriceUsd });
    renderOrderLines();
  });
  document.getElementById("order-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("order-status");
    var accountId = document.getElementById("order-account").value;
    if (!accountId) { status.textContent = "Choose an account first."; status.className = "status error"; return; }
    if (!orderLines.length) { status.textContent = "Add at least one line first."; status.className = "status error"; return; }
    try {
      await api("/api/v1/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: accountId, lines: orderLines.map(function (l) { return { productId: l.productId, qty: l.qty }; }) }) });
      orderLines = [];
      status.className = "status ok";
      status.textContent = "Order created.";
      loadOrdersPage();
    } catch (err) { status.className = "status error"; status.textContent = "Could not create order: " + err.message; }
  });
  async function createInvoiceForOrder(orderId) {
    try {
      await api("/api/v1/orders/" + orderId + "/invoice", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      moneyStatus("Invoice created.", "ok");
      loadOrdersPage();
    } catch (err) { moneyStatus("Could not create invoice: " + err.message, "error"); }
  }
  async function payInvoice(invoiceId) {
    moneyStatus("Processing payment…", "");
    try {
      var created = await api("/api/v1/invoices/" + invoiceId + "/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ gateway: "mock" }) });
      await api("/api/v1/payments/" + created.payment.id + "/complete", { method: "POST" });
      moneyStatus("Payment complete — invoice paid.", "ok");
      loadOrdersPage();
    } catch (err) { moneyStatus("Payment failed: " + err.message, "error"); }
  }
  async function refundInvoice(inv) {
    if (!window.confirm("Refund " + inv.number + " in full?")) return;
    try {
      await api("/api/v1/invoices/" + inv.id + "/refund", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amountUsd: inv.totalUsd, reason: "Customer refund" }) });
      moneyStatus("Refund issued for " + inv.number + ".", "ok");
      loadOrdersPage();
    } catch (err) { moneyStatus("Refund failed: " + err.message, "error"); }
  }
  async function loadShipmentsInto(order, box) {
    try {
      var data = await api("/api/v1/orders/" + order.id + "/shipments");
      var shipments = data.shipments || [];
      box.innerHTML = "";
      if (!shipments.length) box.appendChild(el("p", "applet-empty", "No shipments yet."));
      shipments.forEach(function (s) {
        var line = el("div", "ship-line");
        var left = document.createElement("div");
        var chipCls = s.status === "delivered" ? "chip ok" : s.status === "returned" ? "chip warn" : "chip";
        left.appendChild(el("span", chipCls, s.status));
        left.appendChild(el("span", null, " " + (s.carrier || "carrier") + " · " + (s.trackingRef || "no tracking") + (s.shippedAt ? " · shipped " + fmtWhen(s.shippedAt) : "") + (s.deliveredAt ? " · delivered " + fmtWhen(s.deliveredAt) : "")));
        var actions = el("div", "row-actions");
        var next = s.status === "packed" ? "Mark shipped" : s.status === "shipped" ? "Mark delivered" : null;
        if (canWrite && next) {
          var adv = el("button", "btn", next);
          adv.type = "button";
          adv.addEventListener("click", function () { advanceShipment(s.id, s.status === "packed" ? "shipped" : "delivered"); });
          actions.appendChild(adv);
        }
        line.appendChild(left);
        line.appendChild(actions);
        box.appendChild(line);
      });
      if (canWrite && (order.status === "paid" || order.status === "fulfilled")) {
        var form = el("div", "ship-form");
        var carrierInput = el("input");
        carrierInput.type = "text";
        carrierInput.placeholder = "Carrier (e.g. DHL)";
        carrierInput.setAttribute("aria-label", "Carrier");
        var trackingInput = el("input");
        trackingInput.type = "text";
        trackingInput.placeholder = "Tracking reference";
        trackingInput.setAttribute("aria-label", "Tracking reference");
        var createBtn = el("button", "btn primary", "Create shipment");
        createBtn.type = "button";
        createBtn.addEventListener("click", function () { createShipment(order.id, carrierInput.value.trim() || null, trackingInput.value.trim() || null); });
        form.appendChild(carrierInput);
        form.appendChild(trackingInput);
        form.appendChild(createBtn);
        box.appendChild(form);
      }
    } catch (err) {
      box.innerHTML = "";
      box.appendChild(el("p", "error-text", "Could not load shipments: " + err.message));
    }
  }
  async function createShipment(orderId, carrier, trackingRef) {
    try {
      await api("/api/v1/orders/" + orderId + "/shipments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ carrier: carrier, trackingRef: trackingRef }) });
      moneyStatus("Shipment created.", "ok");
      loadOrdersPage();
    } catch (err) { moneyStatus("Could not create shipment: " + err.message, "error"); }
  }
  async function advanceShipment(shipmentId, status) {
    try {
      await api("/api/v1/shipments/" + shipmentId + "/status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: status }) });
      moneyStatus("Shipment marked " + status + ".", "ok");
      loadOrdersPage();
    } catch (err) { moneyStatus("Could not update shipment: " + err.message, "error"); }
  }
  async function fulfillOrder(orderId) {
    try {
      await api("/api/v1/orders/" + orderId + "/fulfill", { method: "POST" });
      moneyStatus("Order fulfilled.", "ok");
      loadOrdersPage();
    } catch (err) { moneyStatus("Could not fulfill: " + err.message, "error"); }
  }

  // ---- Audit log ------------------------------------------------------------------
  var auditPage = { offset: 0, limit: 50, total: 0 };
  var auditData = [];
  var auditFilter = { category: "", q: "", severity: "" };
  var selectedAuditId = null;
  var auditSummary = null;
  function auditChip(severity) {
    return severity === "Critical" ? "chip bad" : severity === "Elevated" ? "chip warn" : "chip";
  }
  function auditMatches(e) {
    if (auditFilter.category && e.category !== auditFilter.category) return false;
    if (auditFilter.severity && e.severity !== auditFilter.severity) return false;
    if (!auditFilter.q) return true;
    return [e.action, e.actorEmail, e.dealName, e.entityType, e.category, e.severity].join(" ").toLowerCase().indexOf(auditFilter.q) !== -1;
  }
  function selectAuditEntry(entry) {
    selectedAuditId = entry.id;
    document.querySelectorAll("#audit-tbody tr.audit-select-row").forEach(function (tr) {
      tr.classList.toggle("selected", tr.getAttribute("data-audit-id") === entry.id);
    });
    var box = document.getElementById("audit-inspector");
    box.innerHTML = "";
    box.appendChild(el("div", "applet-title", entry.action));
    box.appendChild(el("p", "acct-meta", "Seq " + entry.seq + " · " + (entry.actorEmail || "System") + " · " + fmtWhen(entry.createdAt)));
    if (entry.dealName || entry.entityType) {
      box.appendChild(el("p", "acct-meta", "Resource: " + [entry.dealName, entry.entityType ? capitalize(statusLabel(entry.entityType)) : null].filter(Boolean).join(" · ")));
    }
    box.appendChild(el("h3", "brief-h3", "Payload"));
    var dl = el("dl", "signal-list");
    var details = entry.details && typeof entry.details === "object" ? entry.details : {};
    var keys = Object.keys(details);
    if (!keys.length) {
      var row = document.createElement("div");
      row.appendChild(el("dt", null, "Details"));
      row.appendChild(el("dd", null, "No payload recorded."));
      dl.appendChild(row);
    }
    keys.forEach(function (key) {
      var row = document.createElement("div");
      row.appendChild(el("dt", null, key));
      row.appendChild(el("dd", null, fmtValue(details[key])));
      dl.appendChild(row);
    });
    box.appendChild(dl);
  }
  function renderAudit() {
    var tbody = document.getElementById("audit-tbody");
    tbody.innerHTML = "";
    var rows = auditData.filter(auditMatches);
    if (!rows.length) {
      var emptyTr = document.createElement("tr");
      var emptyTd = el("td", null, auditData.length ? "No audit events match these filters." : "No audit entries yet. Authorizations, approvals, and executions will appear here.");
      emptyTd.colSpan = 6;
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
      return;
    }
    rows.forEach(function (entry) {
      var tr = document.createElement("tr");
      tr.className = "audit-select-row" + (entry.id === selectedAuditId ? " selected" : "");
      tr.setAttribute("data-audit-id", entry.id);
      tr.appendChild(el("td", "acct-meta", fmtWhen(entry.createdAt)));
      tr.appendChild(el("td", null, entry.actorEmail ? entry.actorEmail.split("@")[0] : "System"));
      var eventTd = document.createElement("td");
      eventTd.appendChild(el("div", "acct-name", entry.action));
      eventTd.appendChild(el("div", "acct-meta", entry.dealName || (entry.entityType ? capitalize(statusLabel(entry.entityType)) : "Tenant")));
      tr.appendChild(eventTd);
      tr.appendChild(el("td", null, entry.category));
      tr.appendChild(el("td", "num", String(entry.seq)));
      var sevTd = document.createElement("td");
      sevTd.appendChild(el("span", auditChip(entry.severity), entry.severity));
      tr.appendChild(sevTd);
      tr.addEventListener("click", function () { selectAuditEntry(entry); });
      tbody.appendChild(tr);
    });
  }
  async function loadAudit(reset) {
    if (reset) auditPage.offset = 0;
    var status = document.getElementById("audit-status");
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading audit log…";
    try {
      var data = await api("/api/v1/audit?limit=" + auditPage.limit + "&offset=" + auditPage.offset);
      auditData = data.entries || [];
      auditPage.total = data.total || 0;
      auditSummary = data.summary || null;
      status.hidden = auditData.length > 0;
      status.textContent = auditData.length ? "" : "No audit entries yet. Authorizations, approvals, and executions will appear here.";
      if (auditSummary) {
        document.getElementById("audit-kpi-events").textContent = String(auditSummary.last30 || 0);
        document.getElementById("audit-kpi-pricing").textContent = String(auditSummary.pricing || 0);
        document.getElementById("audit-kpi-security").textContent = String(auditSummary.security || 0);
      }
      document.getElementById("audit-retention-entries").textContent = auditPage.total.toLocaleString("en-US");
      renderAudit();
      var from = auditPage.total === 0 ? 0 : auditPage.offset + 1;
      var to = Math.min(auditPage.offset + auditData.length, auditPage.total);
      document.getElementById("audit-count").textContent = auditPage.total === 0 ? "" : "Showing " + from + "–" + to + " of " + auditPage.total.toLocaleString("en-US");
      document.getElementById("audit-prev").disabled = auditPage.offset === 0;
      document.getElementById("audit-next").disabled = to >= auditPage.total;
    } catch (err) {
      status.textContent = "Could not load the audit log. " + err.message;
      status.className = "status error";
    }
  }
  document.getElementById("audit-prev").addEventListener("click", function () {
    if (auditPage.offset >= auditPage.limit) { auditPage.offset -= auditPage.limit; loadAudit(); }
  });
  document.getElementById("audit-next").addEventListener("click", function () {
    if (auditPage.offset + auditPage.limit < auditPage.total) { auditPage.offset += auditPage.limit; loadAudit(); }
  });
  document.getElementById("audit-search").addEventListener("input", function () {
    auditFilter.q = document.getElementById("audit-search").value.trim().toLowerCase();
    renderAudit();
  });
  document.getElementById("audit-severity").addEventListener("change", function () {
    auditFilter.severity = document.getElementById("audit-severity").value;
    renderAudit();
  });
  document.querySelectorAll("#audit-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      auditFilter.category = tab.getAttribute("data-audit-cat") || "";
      document.querySelectorAll("#audit-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderAudit();
    });
  });
  document.getElementById("audit-verify-btn").addEventListener("click", async function () {
    var status = document.getElementById("audit-verify-status");
    status.hidden = false;
    status.className = "status";
    status.textContent = "Verifying…";
    try {
      var result = await api("/api/v1/audit/integrity");
      status.className = "status " + (result.ok ? "ok" : "error");
      status.textContent = (result.ok ? "Verified " : "Integrity check failed for ")
        + result.entries.toLocaleString("en-US") + " entries"
        + (result.firstSeq !== null ? " · seq " + result.firstSeq + "–" + result.lastSeq : "")
        + " · checked " + fmtAgo(result.checkedAt) + ".";
      document.getElementById("audit-retention-verified").textContent = fmtAgo(result.checkedAt);
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not verify integrity. " + err.message;
    }
  });
  document.getElementById("audit-export-btn").addEventListener("click", async function () {
    var btn = document.getElementById("audit-export-btn");
    var status = document.getElementById("audit-status");
    btn.disabled = true;
    try {
      var all = [];
      var offset = 0;
      var total = Infinity;
      while (offset < total && offset < 10000) {
        var page = await api("/api/v1/audit?limit=200&offset=" + offset);
        total = page.total || 0;
        var entries = page.entries || [];
        if (!entries.length) break;
        entries.forEach(function (e) { all.push(e); });
        offset += entries.length;
      }
      var lines = ["Timestamp (UTC),Seq,Actor,Event,Resource,Category,Severity,Payload"];
      all.forEach(function (e) {
        lines.push([
          csvCell(e.createdAt),
          csvCell(e.seq),
          csvCell(e.actorEmail),
          csvCell(e.action),
          csvCell(e.dealName || e.entityType),
          csvCell(e.category),
          csvCell(e.severity),
          csvCell(JSON.stringify(e.details || {}))
        ].join(","));
      });
      downloadCsv("audit-log.csv", lines);
      status.className = "status ok";
      status.textContent = "Exported " + all.length + " audit entries.";
    } catch (err) {
      status.className = "status error";
      status.textContent = "Export failed. " + err.message;
    } finally {
      btn.disabled = false;
    }
  });

  // ---- Calls + screen-pop -----------------------------------------------------
  var popCallId = null;
  var popEntityId = null;
  var callsData = [];
  var callsFilter = { status: "", q: "", outcome: "" };
  var selectedCallId = null;
  function fmtDuration(sec) {
    if (sec === null || sec === undefined) return "–";
    var m = Math.floor(sec / 60);
    var s = Math.round(sec % 60);
    return m + "m " + (s < 10 ? "0" : "") + s + "s";
  }
  function callChip(status) {
    return status === "completed" ? "chip ok" : status === "missed" || status === "failed" ? "chip warn" : "chip";
  }
  function callMatches(c) {
    if (callsFilter.status === "missed" && c.status !== "missed" && c.status !== "failed") return false;
    if (callsFilter.status && callsFilter.status !== "missed" && c.status !== callsFilter.status) return false;
    if (callsFilter.outcome && c.status !== callsFilter.outcome) return false;
    if (!callsFilter.q) return true;
    return [c.entityName, c.toNumber, c.fromNumber, c.ownerEmail, c.status, c.direction].join(" ").toLowerCase().indexOf(callsFilter.q) !== -1;
  }
  function selectCall(call) {
    selectedCallId = call.id;
    document.querySelectorAll("#calls-tbody .call-select-row").forEach(function (tr) {
      tr.classList.toggle("selected", tr.getAttribute("data-call-id") === call.id);
    });
    document.getElementById("brief-title").textContent = (call.entityName || "Unknown account") + " · " + capitalize(call.direction || "") + " call";
    document.getElementById("brief-chip").textContent = capitalize(statusLabel(call.status));
    var body = document.getElementById("brief-body");
    body.innerHTML = "";
    body.appendChild(el("p", "acct-meta", [
      call.toNumber || call.fromNumber,
      call.ownerEmail ? "Rep: " + call.ownerEmail.split("@")[0] : null,
      call.durationSec !== null && call.durationSec !== undefined ? fmtDuration(call.durationSec) : null,
      fmtWhen(call.startedAt)
    ].filter(Boolean).join(" · ")));
    body.appendChild(el("h3", "brief-h3", "Key takeaways"));
    body.appendChild(el("p", "brief-summary", call.transcript
      ? (call.transcript.length > 600 ? call.transcript.slice(0, 600) + "…" : call.transcript)
      : "No transcript captured for this call."));
    body.appendChild(el("h3", "brief-h3", "Actions"));
    var actions = el("div", "row-actions");
    if (call.entityId) {
      var openBtn = el("button", "btn", "Open account record");
      openBtn.type = "button";
      openBtn.addEventListener("click", function () { window.location.hash = "account/" + call.entityId; });
      actions.appendChild(openBtn);
      var ctxBtn = el("button", "btn", "Load context");
      ctxBtn.type = "button";
      ctxBtn.addEventListener("click", function () { openCallContext(call.id); });
      actions.appendChild(ctxBtn);
    }
    if (call.recordingUrl) {
      var rec = document.createElement("a");
      rec.className = "btn";
      rec.href = call.recordingUrl;
      rec.target = "_blank";
      rec.rel = "noopener noreferrer";
      rec.textContent = "Recording";
      actions.appendChild(rec);
    }
    if (call.transcript) {
      var tBtn = el("button", "btn", "View full transcript");
      tBtn.type = "button";
      tBtn.addEventListener("click", function () {
        var existing = document.getElementById("brief-transcript");
        if (existing) { existing.remove(); return; }
        var pre = el("pre", "brief-transcript", call.transcript);
        pre.id = "brief-transcript";
        body.appendChild(pre);
      });
      actions.appendChild(tBtn);
    }
    body.appendChild(actions);
  }
  function renderCalls() {
    var tbody = document.getElementById("calls-tbody");
    tbody.innerHTML = "";
    var rows = callsData.filter(callMatches);
    var counts = { all: callsData.length, completed: 0, missed: 0 };
    callsData.forEach(function (c) {
      if (c.status === "completed") counts.completed += 1;
      if (c.status === "missed" || c.status === "failed") counts.missed += 1;
    });
    document.getElementById("calls-tab-all").textContent = "(" + counts.all + ")";
    document.getElementById("calls-tab-completed").textContent = "(" + counts.completed + ")";
    document.getElementById("calls-tab-missed").textContent = "(" + counts.missed + ")";
    if (!rows.length) {
      var emptyTr = document.createElement("tr");
      var emptyTd = el("td", null, callsData.length ? "No calls match these filters." : "No calls yet. Place your first call with Log call.");
      emptyTd.colSpan = 6;
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
    }
    rows.forEach(function (call) {
      var tr = document.createElement("tr");
      tr.className = "call-select-row" + (call.id === selectedCallId ? " selected" : "");
      tr.setAttribute("data-call-id", call.id);
      var infoTd = document.createElement("td");
      infoTd.appendChild(el("div", "acct-name", (call.direction === "inbound" ? "Inbound from " : "Outbound to ") + (call.toNumber || call.fromNumber || "unknown number")));
      infoTd.appendChild(el("div", "acct-meta", capitalize(call.direction || "") + " · " + capitalize(statusLabel(call.status))));
      tr.appendChild(infoTd);
      var accountTd = document.createElement("td");
      if (call.entityId) {
        var accountBtn = el("button", "deal-link", call.entityName || "Account");
        accountBtn.type = "button";
        accountBtn.addEventListener("click", function (event) { event.stopPropagation(); window.location.hash = "account/" + call.entityId; });
        accountTd.appendChild(accountBtn);
      } else {
        accountTd.appendChild(el("span", "acct-meta", "No account"));
      }
      tr.appendChild(accountTd);
      tr.appendChild(el("td", null, call.ownerEmail ? call.ownerEmail.split("@")[0] : "–"));
      tr.appendChild(el("td", "acct-meta", fmtWhen(call.startedAt)));
      tr.appendChild(el("td", "num", fmtDuration(call.durationSec)));
      var chipTd = document.createElement("td");
      chipTd.appendChild(el("span", callChip(call.status), capitalize(statusLabel(call.status))));
      tr.appendChild(chipTd);
      tr.addEventListener("click", function () { selectCall(call); });
      tbody.appendChild(tr);
    });
    var weekStart = new Date();
    var day = (weekStart.getDay() + 6) % 7;
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - day);
    var thisWeek = callsData.filter(function (c) { return new Date(c.startedAt).getTime() >= weekStart.getTime(); });
    var completed = callsData.filter(function (c) { return c.status === "completed"; });
    var durations = completed.map(function (c) { return c.durationSec || 0; });
    var avgDur = durations.length ? Math.round(durations.reduce(function (a, b) { return a + b; }, 0) / durations.length) : null;
    var transcribed = callsData.filter(function (c) { return c.transcript; }).length;
    document.getElementById("call-kpi-week").textContent = String(thisWeek.length);
    document.getElementById("call-kpi-week-sub").textContent = completed.length + " completed · " + (callsData.length - completed.length) + " other";
    document.getElementById("call-kpi-connect").textContent = callsData.length ? Math.round((completed.length / callsData.length) * 100) + "%" : "–";
    document.getElementById("call-kpi-duration").textContent = avgDur === null ? "–" : fmtDuration(avgDur);
    document.getElementById("call-kpi-transcribed").textContent = callsData.length ? Math.round((transcribed / callsData.length) * 100) + "%" : "–";
    var liveList = document.getElementById("calls-live");
    liveList.innerHTML = "";
    var liveCalls = callsData.filter(function (c) { return c.status === "ringing" || c.status === "ongoing"; });
    document.getElementById("live-count").textContent = liveCalls.length + " in progress";
    if (!liveCalls.length) liveList.appendChild(el("li", "empty", "No calls in progress."));
    liveCalls.forEach(function (call) {
      var li = el("li", "record-approval");
      var info = document.createElement("div");
      info.appendChild(el("div", "applet-title", call.entityName || call.toNumber || "Call"));
      info.appendChild(el("div", "summary", capitalize(statusLabel(call.status)) + " · " + fmtAgo(call.startedAt)));
      li.appendChild(info);
      var endBtn = el("button", "btn danger", "End call");
      endBtn.type = "button";
      endBtn.addEventListener("click", function () { completeCall(call.id); });
      li.appendChild(endBtn);
      liveList.appendChild(li);
    });
    var signalList = document.getElementById("call-signals");
    signalList.innerHTML = "";
    var inbound = callsData.filter(function (c) { return c.direction === "inbound"; }).length;
    function signalRow(label, value) {
      var row = document.createElement("div");
      row.appendChild(el("dt", null, label));
      row.appendChild(el("dd", null, value));
      signalList.appendChild(row);
    }
    signalRow("Outbound / inbound", (callsData.length - inbound) + " / " + inbound);
    signalRow("Connect rate", callsData.length ? Math.round((completed.length / callsData.length) * 100) + "%" : "–");
    signalRow("Avg. duration", avgDur === null ? "–" : fmtDuration(avgDur));
    signalRow("Transcribed", transcribed + " of " + callsData.length);
  }
  async function loadCalls() {
    var status = document.getElementById("calls-status");
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading calls…";
    try {
      var accountsData = await api("/api/v1/accounts?limit=200&offset=0");
      var accountSelect = document.getElementById("call-entity");
      accountSelect.innerHTML = "";
      var noneOpt = document.createElement("option");
      noneOpt.value = "";
      noneOpt.textContent = "(no linked account)";
      accountSelect.appendChild(noneOpt);
      (accountsData.accounts || []).forEach(function (a) {
        var opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent = a.name || a.id;
        accountSelect.appendChild(opt);
      });
      var data = await api("/api/v1/calls?limit=50&offset=0");
      callsData = data.calls || [];
      status.hidden = callsData.length > 0;
      status.textContent = callsData.length ? "" : "No calls yet. Place your first call with Log call.";
      renderCalls();
    } catch (err) {
      status.textContent = "Could not load calls. " + err.message;
      status.className = "status error";
    }
  }
  document.getElementById("call-log-btn").addEventListener("click", function () {
    var f = document.getElementById("call-place-form");
    f.hidden = !f.hidden;
    if (!f.hidden) document.getElementById("call-to").focus();
  });
  document.getElementById("calls-search").addEventListener("input", function () {
    callsFilter.q = document.getElementById("calls-search").value.trim().toLowerCase();
    renderCalls();
  });
  document.getElementById("calls-outcome").addEventListener("change", function () {
    callsFilter.outcome = document.getElementById("calls-outcome").value;
    renderCalls();
  });
  document.querySelectorAll("#calls-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      callsFilter.status = tab.getAttribute("data-call-filter") || "";
      document.querySelectorAll("#calls-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderCalls();
    });
  });
  document.getElementById("calls-export-btn").addEventListener("click", function () {
    var lines = ["Call & contact,Account,Rep,Date & time,Duration (s),Outcome"];
    callsData.forEach(function (c) {
      lines.push([
        csvCell((c.direction === "inbound" ? "Inbound from " : "Outbound to ") + (c.toNumber || c.fromNumber || "")),
        csvCell(c.entityName),
        csvCell(c.ownerEmail),
        csvCell(c.startedAt),
        csvCell(c.durationSec),
        csvCell(c.status)
      ].join(","));
    });
    downloadCsv("call-log.csv", lines);
  });
  async function openCallContext(callId) {
    var host = document.getElementById("call-context");
    host.innerHTML = "";
    try {
      var data = await api("/api/v1/calls/" + callId + "/context");
      var card = el("div", "card");
      card.style.marginTop = "16px";
      var left = document.createElement("div");
      var entity = data.entity;
      left.appendChild(el("div", "deal", entity ? (entity.name || "Linked record") : "No linked record"));
      var fields = data.fields || {};
      var bits = [];
      if (fields.email) bits.push(String(fields.email));
      if (fields.stage) bits.push(String(fields.stage));
      if (fields.amountUsd !== undefined && fields.amountUsd !== null) bits.push(fmtMoney(fields.amountUsd));
      if (bits.length) left.appendChild(el("div", "summary", bits.join(" · ")));
      var acts = data.activities || [];
      if (acts.length) {
        var ul = el("ul", "applet-lines");
        ul.style.marginTop = "10px";
        acts.slice(0, 5).forEach(function (a) { ul.appendChild(lineRow(a.title, fmtWhen(a.at))); });
        left.appendChild(ul);
      }
      card.appendChild(left);
      host.appendChild(card);
    } catch (err) {
      host.appendChild(el("p", "error-text", "Could not load call context: " + err.message));
    }
  }
  async function completeCall(callId) {
    try {
      await api("/api/v1/calls/" + callId + "/complete", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      pollCallPop();
      if (!document.getElementById("view-calls").hidden) loadCalls();
    } catch (err) {
      var s = document.getElementById("calls-status");
      s.textContent = "Could not end call: " + err.message;
      s.className = "status error";
    }
  }
  document.getElementById("call-place-btn").addEventListener("click", async function () {
    var status = document.getElementById("call-place-status");
    var toNumber = document.getElementById("call-to").value.trim();
    if (!toNumber) { status.textContent = "Add a phone number first."; status.className = "status error"; return; }
    try {
      await api("/api/v1/calls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityId: document.getElementById("call-entity").value || undefined,
          direction: document.getElementById("call-direction").value,
          toNumber: toNumber,
        }),
      });
      status.className = "status ok";
      status.textContent = "Call placed — it will show as ringing below.";
      document.getElementById("call-to").value = "";
      pollCallPop();
      loadCalls();
    } catch (err) { status.className = "status error"; status.textContent = "Could not place call: " + err.message; }
  });
  async function pollCallPop() {
    try {
      var data = await api("/api/v1/calls?status=ringing,ongoing&limit=5&offset=0");
      var calls = data.calls || [];
      var pop = document.getElementById("call-pop");
      if (!calls.length) { pop.hidden = true; popCallId = null; return; }
      var call = calls[0];
      popCallId = call.id;
      popEntityId = call.entityId;
      document.getElementById("call-pop-title").textContent = call.status === "ongoing" ? "Call in progress" : "Incoming call";
      document.getElementById("call-pop-sub").textContent = (call.entityName || call.toNumber || "Unknown") + " · " + call.direction;
      pop.hidden = false;
    } catch (e) { /* pop is best-effort */ }
  }
  document.getElementById("call-pop-open").addEventListener("click", function () {
    if (popEntityId) window.location.hash = "account/" + popEntityId;
    else window.location.hash = "calls";
  });
  document.getElementById("call-pop-end").addEventListener("click", function () {
    if (popCallId) completeCall(popCallId);
  });

  // ---- Campaigns ----------------------------------------------------------------
  var campaignsOverview = null;
  var campaignsFilter = { status: "", q: "", channel: "" };
  function campaignStatusChip(status) {
    return status === "executed" ? "chip ok" : status === "cancelled" ? "chip warn" : "chip";
  }
  function campaignStatusLabel(status) {
    return status === "proposed" ? "Pending" : status === "executed" ? "Sent" : status === "cancelled" ? "Cancelled" : capitalize(statusLabel(status));
  }
  function campaignMatches(c) {
    if (campaignsFilter.status && c.status !== campaignsFilter.status) return false;
    if (campaignsFilter.channel === "__none" && c.channel) return false;
    if (campaignsFilter.channel && campaignsFilter.channel !== "__none" && c.channel !== campaignsFilter.channel) return false;
    if (!campaignsFilter.q) return true;
    return [c.name, c.subject, c.channel, c.ownerEmail, c.status].join(" ").toLowerCase().indexOf(campaignsFilter.q) !== -1;
  }
  function renderCampaigns() {
    if (!campaignsOverview) return;
    var counts = campaignsOverview.statusCounts || {};
    var k = campaignsOverview.kpis || {};
    document.getElementById("camp-tab-all").textContent = "(" + (k.totalCampaigns || 0) + ")";
    document.getElementById("camp-tab-proposed").textContent = "(" + (counts.proposed || 0) + ")";
    document.getElementById("camp-tab-executed").textContent = "(" + (counts.executed || 0) + ")";
    document.getElementById("camp-tab-cancelled").textContent = "(" + (counts.cancelled || 0) + ")";
    document.getElementById("camp-kpi-total").textContent = String(k.totalCampaigns || 0);
    document.getElementById("camp-kpi-total-sub").textContent = (counts.proposed || 0) + " pending · " + (counts.executed || 0) + " sent · " + (counts.cancelled || 0) + " cancelled";
    document.getElementById("camp-kpi-pipeline").textContent = fmtMoney(k.pipelineInfluencedUsd || 0);
    document.getElementById("camp-kpi-reply").textContent = k.avgReplyRate === null || k.avgReplyRate === undefined ? "–" : Math.round(k.avgReplyRate * 100) + "%";
    document.getElementById("camp-kpi-recipients").textContent = String(k.recipientsReached || 0);
    var tbody = document.getElementById("campaigns-tbody");
    tbody.innerHTML = "";
    var rows = campaignsOverview.campaigns.filter(campaignMatches);
    if (!rows.length) {
      var emptyTr = document.createElement("tr");
      var emptyTd = el("td", null, campaignsOverview.campaigns.length ? "No campaigns match these filters." : "No campaigns yet. Create your first campaign with New campaign.");
      emptyTd.colSpan = 8;
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
    }
    rows.forEach(function (camp) {
      var tr = document.createElement("tr");
      var nameTd = document.createElement("td");
      var nameBtn = el("button", "deal-link", camp.name);
      nameBtn.type = "button";
      nameBtn.addEventListener("click", function () { window.location.hash = "campaign/" + camp.id; });
      nameTd.appendChild(nameBtn);
      nameTd.appendChild(el("div", "acct-meta", camp.subject));
      tr.appendChild(nameTd);
      tr.appendChild(el("td", null, camp.channel || "No channel"));
      tr.appendChild(el("td", null, camp.ownerEmail ? camp.ownerEmail.split("@")[0] : "Unassigned"));
      tr.appendChild(el("td", "num", String(camp.recipients)));
      tr.appendChild(el("td", "num", camp.replyRate === null || camp.replyRate === undefined ? "–" : Math.round(camp.replyRate * 100) + "%"));
      tr.appendChild(el("td", "num", fmtMoney(camp.pipelineUsd)));
      var statusTd = document.createElement("td");
      statusTd.appendChild(el("span", campaignStatusChip(camp.status), campaignStatusLabel(camp.status)));
      tr.appendChild(statusTd);
      var actionTd = document.createElement("td");
      actionTd.className = "right";
      if (canApprove && camp.status === "proposed") {
        var approveBtn = el("button", "btn primary", "Approve & send");
        approveBtn.type = "button";
        approveBtn.addEventListener("click", function () { approveCampaign(camp); });
        var cancelBtn = el("button", "btn danger", "Cancel");
        cancelBtn.type = "button";
        cancelBtn.addEventListener("click", function () { cancelCampaign(camp.id); });
        actionTd.appendChild(approveBtn);
        actionTd.appendChild(cancelBtn);
      }
      tr.appendChild(actionTd);
      tbody.appendChild(tr);
    });
    var attrWrap = document.getElementById("camp-attribution");
    attrWrap.innerHTML = "";
    var attribution = campaignsOverview.attribution || [];
    var attrTotal = attribution.reduce(function (s, a) { return s + a.pipelineUsd; }, 0);
    document.getElementById("camp-attr-total").textContent = fmtMoney(attrTotal) + " total";
    if (!attribution.length) attrWrap.appendChild(el("p", "empty", "No channel attribution yet."));
    attribution.forEach(function (a) {
      var pct = attrTotal ? Math.round((a.pipelineUsd / attrTotal) * 100) : 0;
      var item = el("div", "funnel-item");
      var label = el("div", "funnel-label");
      label.appendChild(el("span", "funnel-stage", a.channel + " (" + a.campaigns + ")"));
      label.appendChild(el("span", "funnel-meta", fmtMoney(a.pipelineUsd) + " · " + pct + "%"));
      item.appendChild(label);
      var track = el("div", "funnel-track");
      track.setAttribute("aria-hidden", "true");
      var fill = el("div", "funnel-fill");
      fill.style.width = Math.max(2, pct) + "%";
      track.appendChild(fill);
      item.appendChild(track);
      attrWrap.appendChild(item);
    });
    var sigWrap = document.getElementById("camp-signals");
    sigWrap.innerHTML = "";
    var signals = campaignsOverview.signals || [];
    if (!signals.length) sigWrap.appendChild(el("li", "empty", "No recent signals."));
    signals.forEach(function (s) {
      var li = el("li", "record-approval");
      var info = document.createElement("div");
      info.appendChild(el("div", "applet-title", s.dealName));
      info.appendChild(el("div", "summary", actionLabel(s.actionType) + " · " + s.reason));
      li.appendChild(info);
      li.appendChild(el("span", "home-caption", fmtAgo(s.at)));
      sigWrap.appendChild(li);
    });
  }
  async function loadCampaigns() {
    var status = document.getElementById("campaigns-status");
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading campaigns…";
    try {
      campaignsOverview = await api("/api/v1/campaigns/overview");
      status.hidden = true;
      renderCampaigns();
    } catch (err) {
      status.textContent = "Could not load campaigns. " + err.message;
      status.className = "status error";
    }
  }
  async function approveCampaign(camp) {
    if (!window.confirm("Send " + camp.name + " to " + camp.recipientCount + " recipients now?")) return;
    var status = document.getElementById("campaigns-status");
    try {
      var result = await api("/api/v1/campaigns/" + camp.id + "/approve", { method: "POST" });
      status.className = "status ok";
      status.textContent = "Campaign sent: " + result.sent + " delivered" + (result.failed ? ", " + result.failed + " failed" : "") + ".";
      loadCampaigns();
      updateBadges();
    } catch (err) { status.className = "status error"; status.textContent = "Could not send campaign: " + err.message; }
  }
  async function cancelCampaign(id) {
    if (!window.confirm("Cancel this campaign? Pending emails will not send.")) return;
    var status = document.getElementById("campaigns-status");
    try {
      await api("/api/v1/campaigns/" + id + "/cancel", { method: "POST" });
      status.className = "status ok";
      status.textContent = "Campaign cancelled.";
      loadCampaigns();
    } catch (err) { status.className = "status error"; status.textContent = "Could not cancel campaign: " + err.message; }
  }
  document.getElementById("camp-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("camp-create-status");
    var name = document.getElementById("camp-name").value.trim();
    var subject = document.getElementById("camp-subject").value.trim();
    var bodyText = document.getElementById("camp-body").value;
    var emails = document.getElementById("camp-emails").value.split(",").join(String.fromCharCode(10)).split(String.fromCharCode(10)).map(function (e) { return e.trim(); }).filter(Boolean);
    if (!name || !subject || !bodyText.trim() || !emails.length) {
      status.textContent = "Add a name, subject, message, and at least one recipient email.";
      status.className = "status error";
      return;
    }
    try {
      var rateRaw = document.getElementById("camp-rate").value.trim();
      await api("/api/v1/campaigns", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name, subject: subject, bodyText: bodyText, recipientEmails: emails, channel: document.getElementById("camp-channel").value, sendRatePerMinute: rateRaw ? Number(rateRaw) : undefined }) });
      status.className = "status ok";
      status.textContent = "Campaign created — an approver needs to send it.";
      document.getElementById("camp-name").value = "";
      document.getElementById("camp-subject").value = "";
      document.getElementById("camp-body").value = "";
      document.getElementById("camp-emails").value = "";
      loadCampaigns();
      updateBadges();
    } catch (err) { status.className = "status error"; status.textContent = "Could not create campaign: " + err.message; }
  });

  document.getElementById("camp-new-btn").addEventListener("click", function () {
    var f = document.getElementById("campaign-create-form");
    f.hidden = !f.hidden;
    if (!f.hidden) {
      loadCampaignTemplates();
      document.getElementById("camp-name").focus();
    }
  });
  var campaignTemplates = [];
  async function loadCampaignTemplates() {
    try {
      var data = await api("/api/v1/email-templates");
      campaignTemplates = data.templates || [];
      var select = document.getElementById("camp-template");
      var current = select.value;
      select.innerHTML = "";
      var none = document.createElement("option");
      none.value = "";
      none.textContent = "(no template)";
      select.appendChild(none);
      campaignTemplates.forEach(function (t) {
        var opt = document.createElement("option");
        opt.value = t.id;
        opt.textContent = t.name;
        select.appendChild(opt);
      });
      select.value = current;
    } catch (e) { /* templates are optional */ }
  }
  document.getElementById("camp-template").addEventListener("change", function () {
    var id = document.getElementById("camp-template").value;
    var tpl = null;
    campaignTemplates.forEach(function (t) { if (t.id === id) tpl = t; });
    if (!tpl) return;
    document.getElementById("camp-subject").value = tpl.subject;
    document.getElementById("camp-body").value = tpl.bodyText;
  });
  document.getElementById("camp-save-template").addEventListener("click", async function () {
    var status = document.getElementById("camp-create-status");
    var name = document.getElementById("camp-name").value.trim() || document.getElementById("camp-subject").value.trim();
    var subject = document.getElementById("camp-subject").value.trim();
    var bodyText = document.getElementById("camp-body").value;
    if (!name || !subject || !bodyText.trim()) {
      status.className = "status error";
      status.textContent = "Fill the campaign name, subject, and message first.";
      return;
    }
    try {
      await api("/api/v1/email-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, subject: subject, bodyText: bodyText }),
      });
      status.className = "status ok";
      status.textContent = "Template saved.";
      loadCampaignTemplates();
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not save template: " + err.message;
    }
  });
  document.getElementById("campaign-search").addEventListener("input", function () {
    campaignsFilter.q = document.getElementById("campaign-search").value.trim().toLowerCase();
    renderCampaigns();
  });
  document.getElementById("channel-filter").addEventListener("change", function () {
    campaignsFilter.channel = document.getElementById("channel-filter").value;
    renderCampaigns();
  });
  document.querySelectorAll("#campaign-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      campaignsFilter.status = tab.getAttribute("data-camp-status") || "";
      document.querySelectorAll("#campaign-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderCampaigns();
    });
  });
  document.getElementById("camp-export-btn").addEventListener("click", function () {
    if (!campaignsOverview) return;
    var lines = ["Campaign,Channel,Owner,Recipients,Reply rate,Pipeline influenced (USD),Status"];
    campaignsOverview.campaigns.forEach(function (c) {
      lines.push([
        csvCell(c.name),
        csvCell(c.channel),
        csvCell(c.ownerEmail),
        csvCell(c.recipients),
        csvCell(c.replyRate === null || c.replyRate === undefined ? "" : Math.round(c.replyRate * 100) + "%"),
        csvCell(c.pipelineUsd),
        csvCell(c.status)
      ].join(","));
    });
    downloadCsv("campaigns.csv", lines);
  });
  function campaignStepRow(wrap, title, meta, right) {
    var row = el("div", "funnel-label");
    var left = document.createElement("div");
    left.appendChild(el("div", "guide-title", title));
    left.appendChild(el("div", "acct-meta", meta));
    row.appendChild(left);
    row.appendChild(el("span", "funnel-meta", right));
    wrap.appendChild(row);
  }
  async function loadCampaignDetail(id) {
    var status = document.getElementById("campaign-detail-status");
    status.className = "status";
    status.textContent = "Loading campaign…";
    try {
      var data = await api("/api/v1/campaigns/" + encodeURIComponent(id) + "/detail");
      var camp = data.campaign;
      var name = camp.name || "Campaign";
      document.getElementById("campaign-name").textContent = name;
      document.getElementById("campaign-crumb").textContent = name;
      document.title = name + " · Action CRM";
      document.getElementById("campaign-status-badge").textContent = campaignStatusLabel(camp.status);
      document.getElementById("campaign-channel-badge").textContent = camp.channel || "No channel";
      document.getElementById("campaign-meta").textContent = [
        camp.ownerEmail ? "Owner: " + camp.ownerEmail.split("@")[0] : null,
        "Started " + fmtDate(camp.createdAt),
        data.kpis.accountsTouched + " target accounts"
      ].filter(Boolean).join(" · ");
      var k = data.kpis;
      document.getElementById("campd-kpi-enrolled").textContent = String(k.enrolled);
      document.getElementById("campd-kpi-enrolled-sub").textContent = "Across " + k.accountsTouched + (k.accountsTouched === 1 ? " account" : " accounts");
      document.getElementById("campd-kpi-reply").textContent = k.enrolled ? Math.round((k.replied / k.enrolled) * 100) + "%" : "–";
      document.getElementById("campd-kpi-replied").textContent = String(k.replied);
      document.getElementById("campd-kpi-pipeline").textContent = fmtMoney(k.pipelineUsd);
      var actionBtn = document.getElementById("campaign-action-btn");
      actionBtn.hidden = !(canApprove && camp.status === "proposed");
      actionBtn.onclick = function () { approveCampaign(camp); };
      var steps = document.getElementById("campaign-steps");
      steps.innerHTML = "";
      document.getElementById("campaign-seq-caption").textContent = k.enrolled + " enrolled";
      campaignStepRow(steps, "Send · " + camp.subject, k.sent + " sent · " + (data.guardrails.pending || 0) + " queued", k.enrolled ? Math.round((k.sent / k.enrolled) * 100) + "% sent" : "–");
      Object.keys(data.outcomeCounts || {}).forEach(function (key) {
        campaignStepRow(steps, "Outcome · " + capitalize(statusLabel(key)), data.outcomeCounts[key] + " recipients", "");
      });
      var tbody = document.getElementById("campaign-recipients");
      tbody.innerHTML = "";
      if (!data.recipients.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No recipients recorded.");
        emptyTd.colSpan = 6;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
      }
      data.recipients.forEach(function (rec) {
        var tr = document.createElement("tr");
        var contactTd = document.createElement("td");
        contactTd.appendChild(el("div", "acct-name", rec.person ? (rec.person.name || rec.email) : rec.email));
        if (rec.person && rec.person.title) contactTd.appendChild(el("div", "acct-meta", rec.person.title));
        tr.appendChild(contactTd);
        var accountTd = document.createElement("td");
        if (rec.accountId) {
          var accountBtn = el("button", "deal-link", rec.accountName || "Account");
          accountBtn.type = "button";
          accountBtn.addEventListener("click", function () { window.location.hash = "account/" + rec.accountId; });
          accountTd.appendChild(accountBtn);
        } else {
          accountTd.appendChild(el("span", "acct-meta", "Unmatched"));
        }
        tr.appendChild(accountTd);
        tr.appendChild(el("td", null, rec.actionStatus ? capitalize(statusLabel(rec.actionStatus)) : "No action"));
        tr.appendChild(el("td", null, rec.outcome ? capitalize(statusLabel(rec.outcome)) : "–"));
        tr.appendChild(el("td", null, rec.engagement ? capitalize(statusLabel(rec.engagement)) : "–"));
        tr.appendChild(el("td", "acct-meta", rec.executedAt ? fmtWhen(rec.executedAt) : "–"));
        tbody.appendChild(tr);
      });
      var opps = document.getElementById("campaign-opps");
      opps.innerHTML = "";
      document.getElementById("campaign-opps-count").textContent = data.opportunities.length + " shown";
      if (!data.opportunities.length) opps.appendChild(el("li", "empty", "No open opportunities on touched accounts."));
      data.opportunities.forEach(function (o) {
        var li = el("li", "record-approval watch-row");
        li.tabIndex = 0;
        li.setAttribute("role", "button");
        var info = document.createElement("div");
        info.appendChild(el("div", "applet-title", o.accountName || "Account"));
        info.appendChild(el("div", "summary", (o.dealName || "Deal") + " · " + stageLabel(o.stage || "")));
        li.appendChild(info);
        li.appendChild(el("span", "record-deal-amount", fmtMoney(o.amountUsd)));
        li.addEventListener("click", function () { window.location.hash = "deal/" + o.id; });
        li.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); window.location.hash = "deal/" + o.id; }
        });
        opps.appendChild(li);
      });
      var guardrails = document.getElementById("campaign-guardrails");
      guardrails.innerHTML = "";
      function grow(label, value) {
        var row = document.createElement("div");
        row.appendChild(el("dt", null, label));
        row.appendChild(el("dd", null, value));
        guardrails.appendChild(row);
      }
      var engagement = data.engagement || {};
      grow("Opened", String(engagement.opened || 0));
      grow("Clicked", String(engagement.clicked || 0));
      grow("Replied", String(engagement.replied || 0));
      grow("Bounced", String(engagement.bounced || 0));
      grow("Unsubscribed", String(engagement.unsubscribed || 0));
      grow("Approval", data.guardrails.needsApproval ? "Requires approver" : "Cleared");
      grow("Queued sends", String(data.guardrails.pending));
      grow("Attribution model", data.guardrails.attributionModel);
      grow("Execution", camp.executedCount + " of " + camp.recipientCount + " sent");
      status.textContent = "";
    } catch (err) {
      status.textContent = "Could not load this campaign. It may belong to another workspace.";
      status.className = "status error";
    }
  }
  document.getElementById("campaign-back").addEventListener("click", function () {
    window.location.hash = "campaigns";
  });

  // ---- Help -------------------------------------------------------------------
  var HELP_GUIDES = [
    { topic: "Pipeline & Deal Desk", title: "How deal stages and the weighted forecast work", body: "Deals move through Discovery, Evaluation, Proposal, Negotiation, and Closed. Each stage carries a probability weight (20/40/70/90/100%) which powers the weighted forecast on the Pipeline page. Move a deal from the board, the stage bar on a deal record, or the accounts table - closing a deal always asks for confirmation and is recorded in the audit ledger." },
    { topic: "Pipeline & Deal Desk", title: "Reading a deal record", body: "Open any deal from the Pipeline board, list, account record, or search palette to reach its detail page: amount and win-probability metrics, the field provenance ledger, Deal Desk approval gates, the next best action from the inbox engine, stakeholders, and an account snapshot. Edit deal changes the name, amount, and contact email - every change is versioned in the ledger." },
    { topic: "Pipeline & Deal Desk", title: "When does approval block sending?", body: "Quotes over $100,000 and discounts over 20% need an approver before they can execute. Approvers see the request in Approvals, must tick the review confirmation, and can reject with a reason. Everything else a seller sends goes through policy checks (including content guardrails) exactly once." },
    { topic: "Orders & Billing", title: "Order lifecycle and the provisioning checklist", body: "An order is built from catalog lines and priced server-side. From the order you issue an invoice, record payment, and dispatch a shipment - the Fulfillment tab shows each order's checklist (contract, invoice, payment, shipment, live) derived from its real state. An order is live once fulfilled." },
    { topic: "Orders & Billing", title: "Invoices, payments, and collections", body: "The Billing & Renewals tab lists every invoice with its collection status and due date. Open invoices can be paid from the ledger (that marks the order paid), unpaid invoices past their due date flag as overdue, and refunds on paid invoices require an approver." },
    { topic: "Campaigns & Calls", title: "How campaigns send", body: "A campaign is one message to many recipients; every recipient becomes a separate send action. After creation an approver must approve the campaign before anything leaves - approving shows a confirmation with the recipient count. Approving, cancelling, and per-recipient sends are all recorded in the audit ledger." },
    { topic: "Campaigns & Calls", title: "Drafting replies in the Action inbox", body: "Suggestions are ranked by expected impact and explain why they surfaced. Selecting one drafts a reply from deal facts only; edit it, then Review email shows exactly what will be sent. Confirm send is final and idempotent - retrying never sends twice. Drafts survive reloads; snoozing is session-only." },
    { topic: "Campaigns & Calls", title: "Logging calls", body: "Use Log call (or press C) to place a call against an account. While it is ringing or ongoing a pop-up follows the call; ending it records duration and (when the provider supplies them) recording and transcript. The Calls ledger shows the rep, duration, and outcome, and the brief panel summarizes any transcript." },
    { topic: "Security & Audit", title: "Where did this field come from?", body: "Every value on a record shows its source, confidence, model, observation time, and how many versions it has. Open any account, person, or deal and read the provenance table - superseded values are retained in the lineage, never overwritten." },
    { topic: "Security & Audit", title: "The audit ledger", body: "Every authorization, approval, execution, and rollback is appended to the audit log with a monotonic sequence number - entries cannot be edited or deleted. Verify integrity checks the ledger for consistency, and Export CSV downloads the full ledger including payloads." },
    { topic: "Security & Audit", title: "Roles, quotas, and digests", body: "Roles are admin, approver, seller, and viewer - viewers cannot send or approve. Administrators manage rep quotas and sign-in security in Settings, and schedule report digests from Reports; a due digest is delivered in the notifications panel." },
  ];
  var helpTopic = "";
  function renderHelpGuides() {
    var list = document.getElementById("guides-list");
    if (!list) return;
    list.innerHTML = "";
    var query = document.getElementById("help-search").value.trim().toLowerCase();
    var visible = 0;
    HELP_GUIDES.forEach(function (g) {
      if (helpTopic && g.topic !== helpTopic) return;
      var hay = (g.title + " " + g.body + " " + g.topic).toLowerCase();
      if (query && hay.indexOf(query) === -1) return;
      visible += 1;
      var det = document.createElement("details");
      det.className = "guide-item";
      var sum = document.createElement("summary");
      sum.appendChild(el("span", "guide-title", g.title));
      sum.appendChild(el("span", "deal-badge", g.topic));
      det.appendChild(sum);
      det.appendChild(el("p", "guide-body", g.body));
      list.appendChild(det);
    });
    document.getElementById("help-empty").hidden = visible > 0;
    document.getElementById("help-reset-topic").hidden = !helpTopic;
    var counts = { "Pipeline & Deal Desk": 0, "Orders & Billing": 0, "Campaigns & Calls": 0, "Security & Audit": 0 };
    HELP_GUIDES.forEach(function (g) { if (counts[g.topic] !== undefined) counts[g.topic] += 1; });
    document.getElementById("help-topic-pipeline").textContent = counts["Pipeline & Deal Desk"] + " guides";
    document.getElementById("help-topic-orders").textContent = counts["Orders & Billing"] + " guides";
    document.getElementById("help-topic-comms").textContent = counts["Campaigns & Calls"] + " guides";
    document.getElementById("help-topic-security").textContent = counts["Security & Audit"] + " guides";
  }
  async function loadHelp() {
    renderHelpGuides();
    var dl = document.getElementById("help-workspace");
    dl.innerHTML = "";
    function row(label, value) {
      var r = document.createElement("div");
      r.appendChild(el("dt", null, label));
      r.appendChild(el("dd", null, value));
      dl.appendChild(r);
    }
    row("Signed in as", localStorage.getItem("actioncrm.email") || "–");
    var roles = [];
    try { roles = JSON.parse(localStorage.getItem("actioncrm.roles") || "[]"); } catch (e) { roles = []; }
    row("Roles", roles.length ? roles.join(", ") : "–");
    try {
      var usersData = await api("/api/v1/users");
      var admins = (usersData.users || []).filter(function (u) { return (u.roles || []).indexOf("admin") !== -1; });
      row("Administrators", admins.length ? admins.map(function (u) { return u.email; }).join(", ") : "No administrators configured");
    } catch (e) {
      row("Administrators", "Could not load the user directory");
    }
  }
  document.getElementById("help-search").addEventListener("input", renderHelpGuides);
  document.querySelectorAll("#help-topics .topic-card").forEach(function (card) {
    card.addEventListener("click", function () {
      var topic = card.getAttribute("data-topic") || "";
      helpTopic = helpTopic === topic ? "" : topic;
      document.querySelectorAll("#help-topics .topic-card").forEach(function (c) {
        c.setAttribute("aria-pressed", c.getAttribute("data-topic") === helpTopic ? "true" : "false");
      });
      renderHelpGuides();
    });
  });
  document.getElementById("help-reset-topic").addEventListener("click", function () {
    helpTopic = "";
    document.querySelectorAll("#help-topics .topic-card").forEach(function (c) {
      c.setAttribute("aria-pressed", "false");
    });
    renderHelpGuides();
  });
  document.getElementById("help-status-btn").addEventListener("click", async function () {
    var status = document.getElementById("help-status");
    status.hidden = false;
    status.className = "status";
    status.textContent = "Checking system status…";
    try {
      var res = await fetch("/health");
      status.className = "status " + (res.ok ? "ok" : "error");
      status.textContent = res.ok
        ? "All systems operational · the API is responding · checked just now."
        : "The API is not responding (" + res.status + "). Try again in a moment.";
    } catch (e) {
      status.className = "status error";
      status.textContent = "Could not reach the server. Check your connection and try again.";
    }
  });
  document.getElementById("help-support-btn").addEventListener("click", function () {
    document.getElementById("workspace-title").scrollIntoView({ block: "nearest" });
  });

  // ---- Renewal War Room ---------------------------------------------------------
  var warData = null;
  var warFilter = { health: "", q: "" };
  var warSelected = null;
  function warRowMatches(r) {
    if (warFilter.health && r.status !== warFilter.health) return false;
    if (!warFilter.q) return true;
    return [r.accountName, r.dealName, r.ownerEmail, r.blocker, r.status].join(" ").toLowerCase().indexOf(warFilter.q) !== -1;
  }
  function renderWarTable() {
    if (!warData) return;
    var tbody = document.getElementById("warroom-tbody");
    tbody.innerHTML = "";
    var rows = warData.renewals.filter(warRowMatches);
    if (!rows.length) {
      var emptyTr = document.createElement("tr");
      var emptyTd = el("td", null, warData.renewals.length ? "No renewal accounts match these filters." : "No renewals in the window. Load sample data in Settings or set renewal dates on deals.");
      emptyTd.colSpan = 6;
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
      return;
    }
    rows.forEach(function (r) {
      var tr = document.createElement("tr");
      tr.className = "war-row" + (warSelected && warSelected.dealId === r.dealId ? " selected" : "");
      var infoTd = document.createElement("td");
      var nameBtn = el("button", "deal-link", r.accountName || "Account");
      nameBtn.type = "button";
      nameBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        if (r.accountId) window.location.hash = "account/" + r.accountId;
      });
      infoTd.appendChild(nameBtn);
      infoTd.appendChild(el("div", "acct-meta", (r.dealName || "Renewal") + (r.planTier ? " · " + capitalize(r.planTier) + " plan" : "")));
      tr.appendChild(infoTd);
      tr.appendChild(el("td", null, r.ownerEmail ? r.ownerEmail.split("@")[0] : "Unassigned"));
      tr.appendChild(el("td", "acct-meta", fmtDate(r.renewalDate) + " (" + (r.daysUntil >= 0 ? "in " + r.daysUntil + "d" : Math.abs(r.daysUntil) + "d overdue") + ")"));
      tr.appendChild(el("td", r.blocker ? "error-text" : "acct-meta", r.blocker || "No blockers"));
      tr.appendChild(el("td", "num", fmtMoney(r.arrUsd)));
      var statusTd = document.createElement("td");
      statusTd.appendChild(el("span", "deal-badge" + (r.status === "At Risk" ? " warn" : " ok"), r.status));
      tr.appendChild(statusTd);
      tr.addEventListener("click", function () { selectRenewal(r); });
      tbody.appendChild(tr);
    });
  }
  async function selectRenewal(r) {
    warSelected = r;
    renderWarTable();
    var body = document.getElementById("playbook-body");
    body.innerHTML = "";
    body.appendChild(el("p", "acct-meta", "Loading playbook…"));
    document.getElementById("playbook-title").textContent = (r.accountName || "Renewal") + " - Stakeholder alignment";
    document.getElementById("playbook-badge").textContent = r.status;
    try {
      var results = await Promise.all([
        r.accountId ? api("/api/v1/accounts/" + encodeURIComponent(r.accountId) + "/record") : Promise.resolve(null),
        api("/api/v1/deals/" + encodeURIComponent(r.dealId) + "/detail"),
      ]);
      if (warSelected !== r) return;
      var record = results[0];
      var detail = results[1];
      body.innerHTML = "";
      body.appendChild(el("p", "acct-meta", [
        r.ownerEmail ? "Owner: " + r.ownerEmail.split("@")[0] : null,
        fmtMoney(r.arrUsd) + " ARR",
        "Renewal " + fmtDate(r.renewalDate),
        detail.account ? detail.account.name : null
      ].filter(Boolean).join(" · ")));
      var slots = { exec: null, tech: null, proc: null };
      var contacts = record ? ((record.linked && record.linked.people) || []) : [];
      contacts.forEach(function (p) {
        var t = String(p.title || "").toLowerCase();
        var slot = /procure|legal|counsel|finance/.test(t) ? "proc" : /cto|tech|security|eng|ops/.test(t) ? "tech" : "exec";
        if (!slots[slot]) slots[slot] = p;
      });
      var grid = el("div", "check-grid");
      [["exec", "Executive sponsor"], ["tech", "Technical / Security"], ["proc", "Procurement / Legal"]].forEach(function (pair) {
        var card = el("div", "band-card");
        card.appendChild(el("div", "acct-meta", pair[1]));
        var person = slots[pair[0]];
        card.appendChild(el("div", "acct-name", person ? (person.name || person.email) : "No contact linked"));
        if (person) {
          var state = r.pendingApproval ? "Blocked" : (r.daysSinceReply !== null && r.daysSinceReply > 14) ? "Pending" : "Aligned";
          card.appendChild(el("span", "deal-badge" + (state === "Aligned" ? " ok" : state === "Blocked" ? " risk" : " warn"), state));
        }
        grid.appendChild(card);
      });
      body.appendChild(grid);
      body.appendChild(el("h3", "brief-h3", "Recommended unblock action"));
      body.appendChild(el("p", "brief-summary", detail.suggestion ? actionLabel(detail.suggestion.actionType) + " - " + detail.suggestion.reason : "No suggested action for this renewal right now."));
      var actions = el("div", "row-actions");
      var simBtn = el("button", "btn", "Model terms in Deal Desk Simulator");
      simBtn.type = "button";
      simBtn.addEventListener("click", function () { window.location.hash = "simulator/" + r.dealId; });
      actions.appendChild(simBtn);
      if (canWrite) {
        var dispatch = el("button", "btn primary", "Dispatch unblock play");
        dispatch.type = "button";
        dispatch.addEventListener("click", function () { dispatchPlay([r]); });
        actions.appendChild(dispatch);
      }
      body.appendChild(actions);
    } catch (err) {
      body.innerHTML = "";
      body.appendChild(el("p", "error-text", "Could not load the playbook: " + err.message));
    }
  }
  async function dispatchPlay(renewals) {
    if (!renewals.length) return;
    if (!window.confirm("Create churn-save actions for " + renewals.length + (renewals.length === 1 ? " renewal?" : " renewals?") + " They will appear in Approvals and the Action inbox.")) return;
    var banner = document.getElementById("warroom-banner");
    var created = 0;
    for (const r of renewals) {
      try {
        await api("/api/v1/actions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "churn_save",
            targetEntityId: r.dealId,
            payload: { dealId: r.dealId, accountId: r.accountId, risk: r.churnRisk, reason: r.blocker || "renewal escalation" },
          }),
        });
        created += 1;
      } catch (err) { /* keep dispatching the rest */ }
    }
    banner.hidden = false;
    banner.textContent = created + (created === 1 ? " escalation play dispatched to Approvals." : " escalation plays dispatched to Approvals.");
    updateBadges();
  }
  function renderWarCadence() {
    if (!warData) return;
    var dl = document.getElementById("warroom-cadence");
    dl.innerHTML = "";
    function row(label, value) {
      var d = document.createElement("div");
      d.appendChild(el("dt", null, label));
      d.appendChild(el("dd", null, value));
      dl.appendChild(d);
    }
    row("Quarter close", fmtDate(warData.quarterEnd));
    row("Days remaining", String(warData.daysLeftInQuarter));
    row("Renewal window", warData.windowDays + " days");
    row("Today", fmtDate(new Date().toISOString()));
  }
  async function loadWarRoom() {
    var status = document.getElementById("warroom-status");
    status.className = "status";
    status.textContent = "Loading renewals…";
    try {
      warData = await api("/api/v1/war-room");
      document.getElementById("warroom-days").textContent = warData.daysLeftInQuarter + " Days Remaining";
      var k = warData.kpis;
      document.getElementById("war-kpi-window").textContent = fmtMoney(k.windowUsd);
      document.getElementById("war-kpi-window-sub").textContent = warData.renewals.length + (warData.renewals.length === 1 ? " account · " : " accounts · ") + "next " + warData.windowDays + " days";
      document.getElementById("war-kpi-ontrack").textContent = fmtMoney(k.onTrackUsd);
      document.getElementById("war-kpi-ontrack-sub").textContent = k.windowUsd ? Math.round((k.onTrackUsd / k.windowUsd) * 100) + "% of the window" : "–";
      document.getElementById("war-kpi-atrisk").textContent = fmtMoney(k.atRiskUsd);
      document.getElementById("war-kpi-atrisk-sub").textContent = warData.renewals.filter(function (r) { return r.status === "At Risk"; }).length + " accounts need attention";
      document.getElementById("war-kpi-blockers").textContent = String(k.openBlockers);
      status.hidden = warData.renewals.length > 0;
      status.textContent = warData.renewals.length ? "" : "No renewals in the window. Load sample data in Settings or set renewal dates on deals.";
      renderWarTable();
      renderWarCadence();
      if (warData.renewals.length) selectRenewal(warData.renewals[0]);
    } catch (err) {
      status.textContent = "Could not load the war room. " + err.message;
      status.className = "status error";
    }
  }
  document.getElementById("warroom-back").addEventListener("click", function () { window.location.hash = "dashboard"; });
  document.getElementById("warroom-search").addEventListener("input", function () {
    warFilter.q = document.getElementById("warroom-search").value.trim().toLowerCase();
    renderWarTable();
  });
  document.querySelectorAll("#warroom-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      warFilter.health = tab.getAttribute("data-war-health") || "";
      document.querySelectorAll("#warroom-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderWarTable();
    });
  });
  document.getElementById("warroom-export").addEventListener("click", function () {
    if (!warData) return;
    var lines = ["Account,Deal,Owner,Renewal date,Days until,Blocker,ARR (USD),Status"];
    warData.renewals.forEach(function (r) {
      lines.push([csvCell(r.accountName), csvCell(r.dealName), csvCell(r.ownerEmail), csvCell(r.renewalDate), csvCell(r.daysUntil), csvCell(r.blocker), csvCell(r.arrUsd), csvCell(r.status)].join(","));
    });
    downloadCsv("renewal-war-room.csv", lines);
  });
  document.getElementById("warroom-escalate").addEventListener("click", function () {
    if (!warData) return;
    dispatchPlay(warData.renewals.filter(function (r) { return r.status === "At Risk"; }));
  });

  // ---- Cases --------------------------------------------------------------------
  var casesPage = { offset: 0, limit: 50, total: 0, status: "", q: "" };
  var selectedCaseId = null;
  async function loadCases(reset) {
    if (reset) casesPage.offset = 0;
    var status = document.getElementById("cases-status");
    var tbody = document.getElementById("cases-tbody");
    tbody.innerHTML = "";
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading cases…";
    try {
      var path = "/api/v1/cases?limit=" + casesPage.limit + "&offset=" + casesPage.offset
        + (casesPage.status ? "&status=" + encodeURIComponent(casesPage.status) : "")
        + (casesPage.q ? "&q=" + encodeURIComponent(casesPage.q) : "");
      var data = await api(path);
      var caseItems = data.cases || [];
      casesPage.total = data.total || 0;
      status.hidden = caseItems.length > 0;
      status.textContent = caseItems.length ? "" : "No cases yet. Create one with New case.";
      caseItems.forEach(function (c) {
        var tr = document.createElement("tr");
        tr.className = "war-row" + (selectedCaseId === c.id ? " selected" : "");
        var subjectTd = document.createElement("td");
        var subjectBtn = el("button", "deal-link", c.subject);
        subjectBtn.type = "button";
        subjectBtn.addEventListener("click", function (event) {
          event.stopPropagation();
          openCase(c.id);
        });
        subjectTd.appendChild(subjectBtn);
        tr.appendChild(subjectTd);
        tr.appendChild(el("td", null, c.accountName || "–"));
        var priorityTd = document.createElement("td");
        priorityTd.appendChild(el("span", "deal-badge" + (c.priority === "urgent" ? " risk" : c.priority === "high" ? " warn" : ""), capitalize(c.priority)));
        tr.appendChild(priorityTd);
        tr.appendChild(el("td", null, capitalize(statusLabel(c.status))));
        tr.appendChild(el("td", "acct-meta", fmtWhen(c.updatedAt)));
        tr.addEventListener("click", function () { openCase(c.id); });
        tbody.appendChild(tr);
      });
    } catch (err) {
      status.textContent = "Could not load cases. " + err.message;
      status.className = "status error";
    }
  }
  async function openCase(id) {
    selectedCaseId = id;
    var detail = document.getElementById("case-detail");
    detail.hidden = false;
    try {
      var data = await api("/api/v1/cases/" + encodeURIComponent(id));
      var fmap = {};
      (data.fields || []).forEach(function (f) { fmap[f.field] = f.value; });
      document.getElementById("case-detail-title").textContent = fmap.subject || data.entity.name || "Case";
      document.getElementById("case-detail-account").textContent = data.account ? data.account.name : "No account";
      document.getElementById("case-detail-status-select").value = fmap.status || "new";
      document.getElementById("case-detail-priority-select").value = fmap.priority || "medium";
      document.getElementById("case-resolution").value = fmap.resolution || "";
      var tbody = document.getElementById("case-detail-fields");
      tbody.innerHTML = "";
      (data.fields || []).forEach(function (f) { renderFieldRow(f, tbody); });
      loadCases();
    } catch (err) {
      detail.hidden = true;
    }
  }
  document.getElementById("case-new-btn").addEventListener("click", async function () {
    var form = document.getElementById("case-create-form");
    form.hidden = !form.hidden;
    if (form.hidden) return;
    document.getElementById("case-subject").focus();
    var select = document.getElementById("case-account");
    if (select.options.length === 0) {
      try {
        var accountsData = await api("/api/v1/accounts?limit=200&offset=0");
        var none = document.createElement("option");
        none.value = "";
        none.textContent = "(no linked account)";
        select.appendChild(none);
        (accountsData.accounts || []).forEach(function (a) {
          var opt = document.createElement("option");
          opt.value = a.id;
          opt.textContent = a.name || a.id;
          select.appendChild(opt);
        });
      } catch (e) { /* account list is optional */ }
    }
  });
  document.getElementById("case-create-cancel").addEventListener("click", function () {
    document.getElementById("case-create-form").hidden = true;
  });
  document.getElementById("case-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("case-create-status");
    var subject = document.getElementById("case-subject").value.trim();
    if (!subject) {
      status.className = "status error";
      status.textContent = "Add a subject first.";
      return;
    }
    try {
      await api("/api/v1/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject,
          description: document.getElementById("case-description").value.trim() || undefined,
          accountId: document.getElementById("case-account").value || undefined,
          priority: document.getElementById("case-priority").value,
        }),
      });
      status.className = "status ok";
      status.textContent = "Case created.";
      document.getElementById("case-subject").value = "";
      document.getElementById("case-description").value = "";
      document.getElementById("case-create-form").hidden = true;
      loadCases(true);
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not create case: " + err.message;
    }
  });
  document.getElementById("case-save-btn").addEventListener("click", async function () {
    if (!selectedCaseId) return;
    var status = document.getElementById("case-save-status");
    try {
      await api("/api/v1/cases/" + encodeURIComponent(selectedCaseId), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: document.getElementById("case-detail-status-select").value,
          priority: document.getElementById("case-detail-priority-select").value,
          resolution: document.getElementById("case-resolution").value,
        }),
      });
      status.className = "status ok";
      status.textContent = "Case updated.";
      openCase(selectedCaseId);
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not save: " + err.message;
    }
  });
  document.getElementById("case-close-detail").addEventListener("click", function () {
    selectedCaseId = null;
    document.getElementById("case-detail").hidden = true;
    loadCases();
  });
  document.querySelectorAll("#case-status-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      casesPage.status = tab.getAttribute("data-case-status") || "";
      document.querySelectorAll("#case-status-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      loadCases(true);
    });
  });
  document.getElementById("cases-search").addEventListener("input", function () {
    clearTimeout(casesPage.timer);
    var value = document.getElementById("cases-search").value;
    casesPage.timer = setTimeout(function () {
      casesPage.q = value.trim();
      loadCases(true);
    }, 250);
  });

  // ---- Leads --------------------------------------------------------------------
  var leadsPage = { offset: 0, limit: 50, total: 0, status: "", q: "" };
  var selectedLeadId = null;
  async function loadLeads(reset) {
    if (reset) leadsPage.offset = 0;
    var status = document.getElementById("leads-status");
    var tbody = document.getElementById("leads-tbody");
    tbody.innerHTML = "";
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading leads…";
    try {
      var path = "/api/v1/leads?limit=" + leadsPage.limit + "&offset=" + leadsPage.offset
        + (leadsPage.status ? "&status=" + encodeURIComponent(leadsPage.status) : "")
        + (leadsPage.q ? "&q=" + encodeURIComponent(leadsPage.q) : "");
      var data = await api(path);
      var leadItems = data.leads || [];
      leadsPage.total = data.total || 0;
      status.hidden = leadItems.length > 0;
      status.textContent = leadItems.length ? "" : "No leads yet. Capture one with New lead.";
      leadItems.forEach(function (l) {
        var tr = document.createElement("tr");
        tr.className = "war-row" + (selectedLeadId === l.id ? " selected" : "");
        var leadTd = document.createElement("td");
        var leadBtn = el("button", "deal-link", l.name);
        leadBtn.type = "button";
        leadBtn.addEventListener("click", function (event) {
          event.stopPropagation();
          openLead(l.id);
        });
        leadTd.appendChild(leadBtn);
        if (l.title) leadTd.appendChild(el("div", "acct-meta", l.title));
        tr.appendChild(leadTd);
        tr.appendChild(el("td", null, l.company || "–"));
        tr.appendChild(el("td", "acct-meta", l.email || "–"));
        tr.appendChild(el("td", null, l.source || "–"));
        tr.appendChild(el("td", null, capitalize(statusLabel(l.status))));
        tr.appendChild(el("td", "acct-meta", fmtDate(l.createdAt)));
        tr.addEventListener("click", function () { openLead(l.id); });
        tbody.appendChild(tr);
      });
    } catch (err) {
      status.textContent = "Could not load leads. " + err.message;
      status.className = "status error";
    }
  }
  async function openLead(id) {
    selectedLeadId = id;
    var detail = document.getElementById("lead-detail");
    detail.hidden = false;
    try {
      var data = await api("/api/v1/leads/" + encodeURIComponent(id));
      var fmap = {};
      (data.fields || []).forEach(function (f) { fmap[f.field] = f.value; });
      document.getElementById("lead-detail-title").textContent = data.entity.name || "Lead";
      document.getElementById("lead-detail-converted").textContent = data.convertedAccount ? "Converted to " + (data.convertedAccount.name || "account") : "";
      document.getElementById("lead-detail-status").value = fmap.status || "new";
      document.getElementById("lead-detail-source").value = fmap.source || "";
      document.getElementById("lead-detail-description").value = fmap.description || "";
      var convertBtn = document.getElementById("lead-convert-btn");
      convertBtn.disabled = fmap.status === "converted";
      var tbody = document.getElementById("lead-detail-fields");
      tbody.innerHTML = "";
      (data.fields || []).forEach(function (f) { renderFieldRow(f, tbody); });
      loadLeads();
    } catch (err) {
      detail.hidden = true;
    }
  }
  document.getElementById("lead-new-btn").addEventListener("click", function () {
    var form = document.getElementById("lead-create-form");
    form.hidden = !form.hidden;
    if (!form.hidden) document.getElementById("lead-first").focus();
  });
  document.getElementById("lead-create-cancel").addEventListener("click", function () {
    document.getElementById("lead-create-form").hidden = true;
  });
  document.getElementById("lead-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("lead-create-status");
    var payload = {
      firstName: document.getElementById("lead-first").value.trim() || undefined,
      lastName: document.getElementById("lead-last").value.trim() || undefined,
      company: document.getElementById("lead-company").value.trim() || undefined,
      email: document.getElementById("lead-email").value.trim() || undefined,
      title: document.getElementById("lead-title").value.trim() || undefined,
      source: document.getElementById("lead-source").value.trim() || undefined,
      description: document.getElementById("lead-description").value.trim() || undefined,
    };
    if (!payload.firstName && !payload.lastName && !payload.company) {
      status.className = "status error";
      status.textContent = "Add a name or company first.";
      return;
    }
    try {
      await api("/api/v1/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      status.className = "status ok";
      status.textContent = "Lead captured.";
      ["lead-first", "lead-last", "lead-company", "lead-email", "lead-title", "lead-source", "lead-description"].forEach(function (id) {
        document.getElementById(id).value = "";
      });
      document.getElementById("lead-create-form").hidden = true;
      loadLeads(true);
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not create lead: " + err.message;
    }
  });
  document.getElementById("lead-save-btn").addEventListener("click", async function () {
    if (!selectedLeadId) return;
    var status = document.getElementById("lead-save-status");
    try {
      await api("/api/v1/leads/" + encodeURIComponent(selectedLeadId), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: document.getElementById("lead-detail-status").value,
          source: document.getElementById("lead-detail-source").value,
          description: document.getElementById("lead-detail-description").value,
        }),
      });
      status.className = "status ok";
      status.textContent = "Lead updated.";
      openLead(selectedLeadId);
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not save: " + err.message;
    }
  });
  document.getElementById("lead-convert-btn").addEventListener("click", async function () {
    if (!selectedLeadId) return;
    if (!window.confirm("Convert this lead? This creates (or links) the account and contact, and opens a new opportunity when the lead has a company.")) return;
    var status = document.getElementById("lead-save-status");
    try {
      var result = await api("/api/v1/leads/" + encodeURIComponent(selectedLeadId) + "/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ createDeal: true }),
      });
      status.className = "status ok";
      status.textContent = "Converted." + (result.accountId ? " Account created." : "") + (result.dealId ? " Opportunity opened." : "");
      openLead(selectedLeadId);
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not convert: " + err.message;
    }
  });
  document.getElementById("lead-close-detail").addEventListener("click", function () {
    selectedLeadId = null;
    document.getElementById("lead-detail").hidden = true;
    loadLeads();
  });
  document.querySelectorAll("#lead-status-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      leadsPage.status = tab.getAttribute("data-lead-status") || "";
      document.querySelectorAll("#lead-status-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      loadLeads(true);
    });
  });
  document.getElementById("leads-search").addEventListener("input", function () {
    clearTimeout(leadsPage.timer);
    var value = document.getElementById("leads-search").value;
    leadsPage.timer = setTimeout(function () {
      leadsPage.q = value.trim();
      loadLeads(true);
    }, 250);
  });

  // ---- Ledger modules: contracts, documents, targets ---------------------------
  function statusControl(endpoint, item, statuses) {
    var select = document.createElement("select");
    select.className = "stage-move";
    select.setAttribute("aria-label", "Status for " + (item.name || item.title || item.id));
    statuses.forEach(function (s) {
      var opt = document.createElement("option");
      opt.value = s;
      opt.textContent = capitalize(statusLabel(s));
      if (s === item.status) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener("change", async function () {
      try {
        await api(endpoint + "/" + item.id, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: select.value }),
        });
      } catch (err) {
        select.value = item.status;
      }
    });
    return select;
  }
  function createLedgerModule(cfg) {
    var state = { filter: "", q: "" };
    async function load() {
      var status = document.getElementById(cfg.statusId);
      var tbody = document.getElementById(cfg.tbodyId);
      tbody.innerHTML = "";
      status.className = "status";
      status.hidden = false;
      status.textContent = "Loading " + cfg.plural + "…";
      try {
        var path = cfg.endpoint + "?limit=100&offset=0"
          + (state.filter ? "&" + cfg.filterParam + "=" + encodeURIComponent(state.filter) : "")
          + (state.q ? "&q=" + encodeURIComponent(state.q) : "")
          + (cfg.extraQuery ? cfg.extraQuery() : "");
        var data = await api(path);
        var items = data[cfg.rowsKey] || [];
        status.hidden = items.length > 0;
        status.textContent = items.length ? "" : "No " + cfg.plural + " yet.";
        items.forEach(function (item) {
          var tr = document.createElement("tr");
          cfg.cells(item).forEach(function (cell) {
            var td = document.createElement("td");
            if (cell !== null && typeof cell === "object" && cell.nodeType) td.appendChild(cell);
            else td.textContent = cell === null || cell === undefined ? "–" : String(cell);
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
      } catch (err) {
        status.textContent = "Could not load " + cfg.plural + ": " + err.message;
        status.className = "status error";
      }
    }
    document.querySelectorAll("#" + cfg.tabsId + " .tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        state.filter = tab.getAttribute("data-filter") || "";
        document.querySelectorAll("#" + cfg.tabsId + " .tab").forEach(function (t) {
          t.setAttribute("aria-selected", t === tab ? "true" : "false");
        });
        load();
      });
    });
    document.getElementById(cfg.searchId).addEventListener("input", function () {
      clearTimeout(state.timer);
      var value = document.getElementById(cfg.searchId).value;
      state.timer = setTimeout(function () { state.q = value.trim(); load(); }, 250);
    });
    document.getElementById(cfg.newBtnId).addEventListener("click", async function () {
      var form = document.getElementById(cfg.formId);
      form.hidden = !form.hidden;
      if (form.hidden) return;
      var select = cfg.accountSelectId ? document.getElementById(cfg.accountSelectId) : null;
      if (select && select.options.length === 0) {
        try {
          var accountsData = await api("/api/v1/accounts?limit=200&offset=0");
          var none = document.createElement("option");
          none.value = "";
          none.textContent = "(no linked account)";
          select.appendChild(none);
          (accountsData.accounts || []).forEach(function (a) {
            var opt = document.createElement("option");
            opt.value = a.id;
            opt.textContent = a.name || a.id;
            select.appendChild(opt);
          });
        } catch (e) { /* account list is optional */ }
      }
    });
    document.getElementById(cfg.cancelId).addEventListener("click", function () {
      document.getElementById(cfg.formId).hidden = true;
    });
    document.getElementById(cfg.createId).addEventListener("click", async function () {
      var status = document.getElementById(cfg.createStatusId);
      var payload = cfg.collect();
      if (!payload) {
        status.className = "status error";
        status.textContent = cfg.requiredMessage;
        return;
      }
      try {
        await api(cfg.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        status.className = "status ok";
        status.textContent = cfg.createdMessage;
        cfg.clear();
        document.getElementById(cfg.formId).hidden = true;
        load();
      } catch (err) {
        status.className = "status error";
        status.textContent = "Could not create: " + err.message;
      }
    });
    return { load: load, state: state };
  }

  var contractModule = createLedgerModule({
    endpoint: "/api/v1/contracts", rowsKey: "contracts", plural: "contracts", filterParam: "status",
    statusId: "contracts-status", tbodyId: "contracts-tbody", tabsId: "contract-tabs", searchId: "contracts-search",
    newBtnId: "contract-new-btn", formId: "contract-create-form", cancelId: "contract-create-cancel", createId: "contract-create-btn",
    createStatusId: "contract-create-status", accountSelectId: "contract-account",
    requiredMessage: "Add a contract name first.", createdMessage: "Contract created.",
    collect: function () {
      var name = document.getElementById("contract-name").value.trim();
      if (!name) return null;
      var value = document.getElementById("contract-value").value;
      return {
        name: name,
        accountId: document.getElementById("contract-account").value || undefined,
        valueUsd: value === "" ? undefined : Number(value),
        startDate: document.getElementById("contract-start").value || undefined,
        endDate: document.getElementById("contract-end").value || undefined,
      };
    },
    clear: function () {
      ["contract-name", "contract-value", "contract-start", "contract-end"].forEach(function (id) {
        document.getElementById(id).value = "";
      });
    },
    cells: function (item) {
      return [
        item.name,
        item.accountName,
        item.valueUsd === null ? null : fmtMoney(item.valueUsd),
        [item.startDate, item.endDate].filter(Boolean).join(" → ") || null,
        statusControl("/api/v1/contracts", item, ["draft", "active", "expiring", "expired", "terminated"]),
      ];
    },
  });

  var documentModule = createLedgerModule({
    endpoint: "/api/v1/documents", rowsKey: "documents", plural: "documents", filterParam: "kind",
    statusId: "documents-status", tbodyId: "documents-tbody", tabsId: "document-tabs", searchId: "documents-search",
    newBtnId: "document-new-btn", formId: "document-create-form", cancelId: "document-create-cancel", createId: "document-create-btn",
    createStatusId: "document-create-status", accountSelectId: "document-account",
    extraQuery: function () {
      var sel = document.getElementById("doc-folder-filter");
      return sel && sel.value ? "&folderId=" + encodeURIComponent(sel.value) : "";
    },
    requiredMessage: "Add a document title first.", createdMessage: "Document created.",
    collect: function () {
      var title = document.getElementById("document-title").value.trim();
      if (!title) return null;
      return {
        title: title,
        kind: document.getElementById("document-kind").value,
        accountId: document.getElementById("document-account").value || undefined,
        url: document.getElementById("document-url").value.trim() || undefined,
        notes: document.getElementById("document-notes").value.trim() || undefined,
      };
    },
    clear: function () {
      ["document-title", "document-url", "document-notes"].forEach(function (id) {
        document.getElementById(id).value = "";
      });
    },
    cells: function (item) {
      var linkTd = document.createElement("span");
      if (item.url) {
        var link = document.createElement("a");
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Open";
        linkTd.appendChild(link);
      } else {
        linkTd.textContent = "–";
      }
      var historyBtn = document.createElement("button");
      historyBtn.type = "button";
      historyBtn.className = "btn";
      historyBtn.textContent = "History";
      historyBtn.addEventListener("click", function () { loadDocHistory(item.id, item.title); });
      var folderSel = document.createElement("select");
      folderSel.className = "stage-move";
      folderSel.setAttribute("aria-label", "Folder for " + item.title);
      var folderNone = document.createElement("option");
      folderNone.value = "";
      folderNone.textContent = "(none)";
      folderSel.appendChild(folderNone);
      (docFoldersCache || []).forEach(function (f) {
        var opt = document.createElement("option");
        opt.value = f.id;
        opt.textContent = f.name;
        if (f.id === item.folderId) opt.selected = true;
        folderSel.appendChild(opt);
      });
      folderSel.addEventListener("change", async function () {
        try {
          await api("/api/v1/documents/" + item.id + "/folder", {
            method: "POST",
            body: JSON.stringify({ folderId: folderSel.value || null }),
          });
          documentModule.load();
        } catch (err) {
          window.alert("Could not move document: " + err.message);
        }
      });
      return [
        item.title,
        item.accountName,
        capitalize(statusLabel(item.kind)),
        linkTd,
        statusControl("/api/v1/documents", item, ["draft", "final", "archived"]),
        folderSel,
        historyBtn,
      ];
    },
  });

  var targetModule = createLedgerModule({
    endpoint: "/api/v1/targets", rowsKey: "targets", plural: "targets", filterParam: "status",
    statusId: "targets-status", tbodyId: "targets-tbody", tabsId: "target-tabs", searchId: "targets-search",
    newBtnId: "target-new-btn", formId: "target-create-form", cancelId: "target-create-cancel", createId: "target-create-btn",
    createStatusId: "target-create-status",
    requiredMessage: "Add a name or company first.", createdMessage: "Target captured.",
    collect: function () {
      var first = document.getElementById("target-first").value.trim();
      var last = document.getElementById("target-last").value.trim();
      var company = document.getElementById("target-company").value.trim();
      if (!first && !last && !company) return null;
      return {
        firstName: first || undefined,
        lastName: last || undefined,
        company: company || undefined,
        email: document.getElementById("target-email").value.trim() || undefined,
        title: document.getElementById("target-title").value.trim() || undefined,
      };
    },
    clear: function () {
      ["target-first", "target-last", "target-company", "target-email", "target-title"].forEach(function (id) {
        document.getElementById(id).value = "";
      });
    },
    cells: function (item) {
      var actionTd = document.createElement("span");
      if (item.status === "converted") {
        actionTd.textContent = "Converted";
      } else {
        var convert = document.createElement("button");
        convert.className = "btn";
        convert.type = "button";
        convert.textContent = "Convert";
        convert.addEventListener("click", async function () {
          if (!window.confirm("Convert this target into a lead?")) return;
          try {
            await api("/api/v1/targets/" + item.id + "/convert", { method: "POST" });
            targetModule.load();
          } catch (err) {
            window.alert("Could not convert: " + err.message);
          }
        });
        actionTd.appendChild(convert);
      }
      return [item.name, item.company, item.email, capitalize(statusLabel(item.status)), actionTd];
    },
  });

  // ---- Workflow rules (Settings) -----------------------------------------------
  async function loadWorkflows() {
    var tbody = document.getElementById("wf-rows");
    tbody.innerHTML = "";
    try {
      var data = await api("/api/v1/workflows");
      var rules = data.rules || [];
      if (!rules.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No workflow rules yet. Add one above.");
        emptyTd.colSpan = 5;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }
      rules.forEach(function (r) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", r.name));
        tr.appendChild(el("td", "acct-meta", r.entityType || "deal"));
        tr.appendChild(el("td", "acct-meta", r.field + " " + statusLabel(r.op) + (r.value ? " " + r.value : "")));
        tr.appendChild(el("td", null, r.schedule || "none"));
        tr.appendChild(el("td", null, actionLabel(r.actionType)));
        var enabledTd = document.createElement("td");
        var toggle = document.createElement("input");
        toggle.type = "checkbox";
        toggle.checked = r.enabled;
        toggle.setAttribute("aria-label", "Enable " + r.name);
        toggle.addEventListener("change", async function () {
          try {
            await api("/api/v1/workflows/" + r.id, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ enabled: toggle.checked }),
            });
          } catch (err) {
            toggle.checked = !toggle.checked;
          }
        });
        enabledTd.appendChild(toggle);
        tr.appendChild(enabledTd);
        var actionTd = document.createElement("td");
        actionTd.className = "right";
        var del = document.createElement("button");
        del.className = "btn danger";
        del.type = "button";
        del.textContent = "Delete";
        del.addEventListener("click", async function () {
          if (!window.confirm("Delete this workflow rule?")) return;
          try {
            await api("/api/v1/workflows/" + r.id, { method: "DELETE" });
            loadWorkflows();
          } catch (err) {
            window.alert("Could not delete: " + err.message);
          }
        });
        actionTd.appendChild(del);
        tr.appendChild(actionTd);
        tbody.appendChild(tr);
      });
    } catch (err) {
      var errTr = document.createElement("tr");
      var errTd = el("td", "error-text", "Could not load workflow rules: " + err.message);
      errTd.colSpan = 7;
      errTr.appendChild(errTd);
      tbody.appendChild(errTr);
    }
  }
  document.getElementById("wf-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("wf-status");
    try {
      await api("/api/v1/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: document.getElementById("wf-name").value.trim(),
          entityType: document.getElementById("wf-entity").value,
          field: document.getElementById("wf-field").value.trim(),
          op: document.getElementById("wf-op").value,
          value: document.getElementById("wf-value").value.trim() || undefined,
          schedule: document.getElementById("wf-schedule").value,
          actionType: document.getElementById("wf-action").value,
          reason: document.getElementById("wf-reason").value.trim(),
        }),
      });
      status.className = "setting-status ok";
      status.textContent = "Rule added - it applies on the next inbox refresh.";
      ["wf-name", "wf-entity", "wf-field", "wf-value", "wf-reason"].forEach(function (id) {
        document.getElementById(id).value = "";
      });
      loadWorkflows();
    } catch (err) {
      status.className = "setting-status error";
      status.textContent = "Could not add rule: " + err.message;
    }
  });
  loadWorkflows();
  loadWorkflowTemplates();

  // ---- Quotes -------------------------------------------------------------------
  var QUOTE_TRANSITIONS = {
    draft: ["in_review", "expired"],
    in_review: ["approved", "rejected", "draft"],
    approved: ["sent", "expired"],
    sent: ["accepted", "rejected", "expired"],
    accepted: [],
    rejected: ["draft"],
    expired: ["draft"],
  };
  var quotesPage = { filter: "", q: "", selectedId: null };
  var quoteLines = [];
  var quoteProducts = [];
  function renderQuoteLines() {
    var list = document.getElementById("quote-lines");
    list.innerHTML = "";
    var subtotal = 0;
    quoteLines.forEach(function (line) {
      subtotal += line.unitPriceUsd * line.qty;
      var li = el("li", "row");
      var info = document.createElement("div");
      info.appendChild(el("div", "applet-title", line.name));
      info.appendChild(el("div", "summary", line.qty + " × " + fmtMoney(line.unitPriceUsd) + " = " + fmtMoney(line.qty * line.unitPriceUsd)));
      li.appendChild(info);
      list.appendChild(li);
    });
    var discount = Number(document.getElementById("quote-discount").value) || 0;
    var total = Math.round(subtotal * (1 - Math.min(100, Math.max(0, discount)) / 100) * 100) / 100;
    document.getElementById("quote-total").textContent = "Subtotal " + fmtMoney(subtotal) + " · discount " + discount + "% · total " + fmtMoney(total);
  }
  async function loadQuotes() {
    var status = document.getElementById("quotes-status");
    var tbody = document.getElementById("quotes-tbody");
    tbody.innerHTML = "";
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading quotes…";
    try {
      var path = "/api/v1/quotes?limit=100&offset=0"
        + (quotesPage.filter ? "&status=" + encodeURIComponent(quotesPage.filter) : "")
        + (quotesPage.q ? "&q=" + encodeURIComponent(quotesPage.q) : "");
      var data = await api(path);
      var items = data.quotes || [];
      status.hidden = items.length > 0;
      status.textContent = items.length ? "" : "No quotes yet. Create one with New quote.";
      items.forEach(function (q) {
        var tr = document.createElement("tr");
        tr.className = "war-row" + (quotesPage.selectedId === q.id ? " selected" : "");
        var nameTd = document.createElement("td");
        var btn = el("button", "deal-link", q.name);
        btn.type = "button";
        btn.addEventListener("click", function (event) { event.stopPropagation(); openQuote(q.id); });
        nameTd.appendChild(btn);
        tr.appendChild(nameTd);
        var linkTd = document.createElement("td");
        linkTd.appendChild(el("div", "acct-name", q.accountName || "No account"));
        linkTd.appendChild(el("div", "acct-meta", q.dealName || "No deal"));
        tr.appendChild(linkTd);
        tr.appendChild(el("td", "num", q.totalUsd === null ? "–" : fmtMoney(q.totalUsd)));
        tr.appendChild(el("td", "num", q.discountPct === null ? "–" : q.discountPct + "%"));
        tr.appendChild(el("td", "acct-meta", q.validUntil ? fmtDate(q.validUntil) : "No expiry"));
        tr.appendChild(el("td", null, capitalize(statusLabel(q.status))));
        tr.addEventListener("click", function () { openQuote(q.id); });
        tbody.appendChild(tr);
      });
    } catch (err) {
      status.textContent = "Could not load quotes. " + err.message;
      status.className = "status error";
    }
  }
  async function openQuote(id) {
    quotesPage.selectedId = id;
    var detail = document.getElementById("quote-detail");
    detail.hidden = false;
    try {
      var data = await api("/api/v1/quotes/" + encodeURIComponent(id));
      var fmap = {};
      (data.fields || []).forEach(function (f) { fmap[f.field] = f.value; });
      document.getElementById("quote-detail-title").textContent = data.entity.name || "Quote";
      document.getElementById("quote-detail-status").textContent = capitalize(statusLabel(fmap.status || "draft"));
      document.getElementById("quote-detail-meta").textContent = [
        data.account ? data.account.name : "No account",
        data.deal ? data.deal.name : "No deal",
        fmap.validUntil ? "Valid until " + fmtDate(fmap.validUntil) : null
      ].filter(Boolean).join(" · ");
      var linesBody = document.getElementById("quote-detail-lines");
      linesBody.innerHTML = "";
      var lines = Array.isArray(fmap.lines) ? fmap.lines : [];
      lines.forEach(function (line) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, line.name));
        tr.appendChild(el("td", "num", String(line.qty)));
        tr.appendChild(el("td", "num", fmtMoney(line.unitPriceUsd)));
        tr.appendChild(el("td", "num", fmtMoney(line.qty * line.unitPriceUsd)));
        linesBody.appendChild(tr);
      });
      var totals = document.getElementById("quote-detail-totals");
      totals.innerHTML = "";
      [["Subtotal", fmtMoney(Number(fmap.subtotalUsd || 0))], ["Discount", Number(fmap.discountPct || 0) + "%"], ["Total", fmtMoney(Number(fmap.totalUsd || 0))]].forEach(function (pair) {
        var row = document.createElement("div");
        row.appendChild(el("dt", null, pair[0]));
        row.appendChild(el("dd", null, pair[1]));
        totals.appendChild(row);
      });
      var statusSelect = document.getElementById("quote-detail-status-select");
      statusSelect.innerHTML = "";
      var current = String(fmap.status || "draft");
      var transitions = QUOTE_TRANSITIONS[current] || [];
      if (!transitions.length) {
        var opt = document.createElement("option");
        opt.value = "";
        opt.textContent = "No transitions from " + statusLabel(current);
        statusSelect.appendChild(opt);
        statusSelect.disabled = true;
      } else {
        statusSelect.disabled = false;
        transitions.forEach(function (s) {
          var opt = document.createElement("option");
          opt.value = s;
          opt.textContent = capitalize(statusLabel(s));
          statusSelect.appendChild(opt);
        });
      }
      document.getElementById("quote-detail-discount").value = String(fmap.discountPct ?? 0);
      document.getElementById("quote-submit-btn").disabled = current !== "draft";
    } catch (err) {
      detail.hidden = true;
    }
  }
  document.getElementById("quote-new-btn").addEventListener("click", async function () {
    var form = document.getElementById("quote-create-form");
    form.hidden = !form.hidden;
    if (form.hidden) return;
    try {
      var results = await Promise.all([
        api("/api/v1/products"),
        api("/api/v1/accounts?limit=200&offset=0"),
        api("/api/v1/pipeline"),
      ]);
      quoteProducts = results[0].products || [];
      var productSelect = document.getElementById("quote-product");
      productSelect.innerHTML = "";
      quoteProducts.forEach(function (p) {
        var opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.name + " · " + fmtMoney(p.unitPriceUsd);
        productSelect.appendChild(opt);
      });
      var accountSelect = document.getElementById("quote-account");
      accountSelect.innerHTML = "";
      var noneA = document.createElement("option");
      noneA.value = "";
      noneA.textContent = "(no account)";
      accountSelect.appendChild(noneA);
      (results[1].accounts || []).forEach(function (a) {
        var opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent = a.name || a.id;
        accountSelect.appendChild(opt);
      });
      var dealSelect = document.getElementById("quote-deal");
      dealSelect.innerHTML = "";
      var noneD = document.createElement("option");
      noneD.value = "";
      noneD.textContent = "(no deal)";
      dealSelect.appendChild(noneD);
      (results[2].columns || []).forEach(function (col) {
        col.deals.forEach(function (d) {
          if (d.stage === "closed") return;
          var opt = document.createElement("option");
          opt.value = d.id;
          opt.textContent = d.name || d.id;
          dealSelect.appendChild(opt);
        });
      });
    } catch (e) { /* selects stay minimal */ }
  });
  document.getElementById("quote-add-line").addEventListener("click", function () {
    var productId = document.getElementById("quote-product").value;
    var qty = parseInt(document.getElementById("quote-qty").value, 10);
    var product = null;
    quoteProducts.forEach(function (p) { if (p.id === productId) product = p; });
    if (!product || !(qty > 0)) return;
    quoteLines.push({ productId: product.id, name: product.name, qty: qty, unitPriceUsd: product.unitPriceUsd });
    renderQuoteLines();
  });
  document.getElementById("quote-discount").addEventListener("input", renderQuoteLines);
  document.getElementById("quote-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("quote-create-status");
    if (!quoteLines.length) {
      status.className = "status error";
      status.textContent = "Add at least one line first.";
      return;
    }
    try {
      var created = await api("/api/v1/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: document.getElementById("quote-account").value || undefined,
          dealId: document.getElementById("quote-deal").value || undefined,
          lines: quoteLines.map(function (l) { return { productId: l.productId, qty: l.qty }; }),
          discountPct: Number(document.getElementById("quote-discount").value) || 0,
          validUntil: document.getElementById("quote-valid").value || undefined,
        }),
      });
      status.className = "status ok";
      status.textContent = "Quote created.";
      quoteLines = [];
      renderQuoteLines();
      document.getElementById("quote-create-form").hidden = true;
      loadQuotes();
      openQuote(created.quote.id);
    } catch (err) {
      status.className = "status error";
      status.textContent = "Could not create quote: " + err.message;
    }
  });
  document.getElementById("quote-update-btn").addEventListener("click", async function () {
    if (!quotesPage.selectedId) return;
    var msg = document.getElementById("quote-detail-msg");
    try {
      var payload = { discountPct: Number(document.getElementById("quote-detail-discount").value) || 0 };
      var nextStatus = document.getElementById("quote-detail-status-select").value;
      if (nextStatus) payload.status = nextStatus;
      await api("/api/v1/quotes/" + encodeURIComponent(quotesPage.selectedId), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      msg.className = "status ok";
      msg.textContent = "Quote updated.";
      openQuote(quotesPage.selectedId);
      loadQuotes();
    } catch (err) {
      msg.className = "status error";
      msg.textContent = "Could not save: " + err.message;
    }
  });
  document.getElementById("quote-submit-btn").addEventListener("click", async function () {
    if (!quotesPage.selectedId) return;
    var msg = document.getElementById("quote-detail-msg");
    try {
      var result = await api("/api/v1/quotes/" + encodeURIComponent(quotesPage.selectedId) + "/submit", { method: "POST" });
      msg.className = "status ok";
      msg.textContent = "Submitted for approval - action " + String(result.actionId).slice(0, 8) + "… is in Approvals.";
      openQuote(quotesPage.selectedId);
      loadQuotes();
      updateBadges();
    } catch (err) {
      msg.className = "status error";
      msg.textContent = "Could not submit: " + err.message;
    }
  });
  document.getElementById("quote-close-detail").addEventListener("click", function () {
    quotesPage.selectedId = null;
    document.getElementById("quote-detail").hidden = true;
    loadQuotes();
  });
  document.querySelectorAll("#quote-tabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      quotesPage.filter = tab.getAttribute("data-filter") || "";
      document.querySelectorAll("#quote-tabs .tab").forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      loadQuotes();
    });
  });
  document.getElementById("quotes-search").addEventListener("input", function () {
    clearTimeout(quotesPage.timer);
    var value = document.getElementById("quotes-search").value;
    quotesPage.timer = setTimeout(function () {
      quotesPage.q = value.trim();
      loadQuotes();
    }, 250);
  });

  // ---- Capture review (V2 auto-capture) ---------------------------------------
  async function loadCapture() {
    var status = document.getElementById("capture-status");
    var tbody = document.getElementById("capture-rows");
    tbody.innerHTML = "";
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading captured updates…";
    try {
      var data = await api("/api/v1/capture/suggestions?status=pending&limit=100");
      var rows = data.suggestions || [];
      status.hidden = rows.length > 0;
      status.textContent = rows.length ? "" : "Nothing waiting — captured calls, emails, and meetings will queue field updates here for your review.";
      rows.forEach(function (s) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", s.field));
        tr.appendChild(el("td", null, fmtValue(s.proposedValue)));
        tr.appendChild(el("td", "acct-meta", s.sourceType + " · " + s.sourceId));
        tr.appendChild(el("td", null, s.confidence === null || s.confidence === undefined ? "—" : Math.round(Number(s.confidence) * 100) + "%"));
        tr.appendChild(el("td", "acct-meta", String(s.evidence || "—").slice(0, 140)));
        var td = document.createElement("td");
        td.className = "right";
        var applyBtn = document.createElement("button");
        applyBtn.type = "button";
        applyBtn.className = "btn primary";
        applyBtn.textContent = "Apply";
        applyBtn.addEventListener("click", async function () {
          applyBtn.disabled = true;
          try {
            await api("/api/v1/capture/suggestions/" + s.id + "/apply", { method: "POST" });
            loadCapture();
            updateBadges();
          } catch (err) {
            applyBtn.disabled = false;
            window.alert("Could not apply update: " + err.message);
          }
        });
        var rejectBtn = document.createElement("button");
        rejectBtn.type = "button";
        rejectBtn.className = "btn danger";
        rejectBtn.textContent = "Reject";
        rejectBtn.addEventListener("click", async function () {
          rejectBtn.disabled = true;
          try {
            await api("/api/v1/capture/suggestions/" + s.id + "/reject", { method: "POST" });
            loadCapture();
            updateBadges();
          } catch (err) {
            rejectBtn.disabled = false;
            window.alert("Could not reject update: " + err.message);
          }
        });
        td.appendChild(applyBtn);
        td.appendChild(document.createTextNode(" "));
        td.appendChild(rejectBtn);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (err) {
      status.textContent = "Could not load captured updates. " + err.message;
      status.className = "status error";
    }
  }

  // ---- Forecast & risk (V2 forecasting + revenue intelligence) ----------------
  async function loadForecastRisk() {
    var period = document.getElementById("forecast-period").value;
    var status = document.getElementById("forecast-status");
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading forecast…";
    try {
      var settled = await Promise.all([
        api("/api/v1/forecast/pipeline?period=" + period),
        api("/api/v1/forecast/attainment?period=" + period),
        api("/api/v1/revenue/at-risk?limit=20"),
        api("/api/v1/revenue/forecast-risk"),
        api("/api/v1/einstein/scores?limit=10").catch(function () { return { scores: [] }; }),
      ]);
      var pipe = settled[0];
      var att = settled[1];
      var risk = settled[2];
      var frisk = settled[3];
      var aiScores = settled[4];
      document.getElementById("fk-weighted").textContent = fmtMoney(pipe.weightedUsd || 0);
      document.getElementById("fk-weighted-foot").textContent = pipe.label ? "Period " + pipe.label + " · amount × stage probability" : "Amount × stage probability";
      document.getElementById("fk-pipeline").textContent = fmtMoney(pipe.pipelineUsd || 0);
      document.getElementById("fk-pipeline-foot").textContent = (pipe.dealCount || 0) + " open deal(s) closing in period";
      document.getElementById("fk-won").textContent = fmtMoney(pipe.wonUsd || 0);
      document.getElementById("fk-won-foot").textContent = (pipe.wonCount || 0) + " closed-won deal(s) in period";
      document.getElementById("fk-atrisk").textContent = fmtMoney(frisk.atRiskUsd || 0);
      document.getElementById("fk-atrisk-foot").textContent = (frisk.atRiskDeals || 0) + " deal(s) · quota " + (frisk.quotaUsd === null || frisk.quotaUsd === undefined ? "not set" : fmtMoney(frisk.quotaUsd));
      status.hidden = true;

      var barsEl = document.getElementById("forecast-stages");
      barsEl.innerHTML = "";
      var stageRows = (pipe.byStage || []).map(function (s) {
        return { label: capitalize(s.stage) + " (" + Math.round(Number(s.probability || 0) * 100) + "%)", value: Number(s.weightedUsd || 0), text: fmtMoney(s.weightedUsd || 0) };
      });
      if (stageRows.length) barsEl.appendChild(barRows(stageRows));
      else barsEl.appendChild(el("p", "hint", "No open pipeline closes in this period."));

      var attBody = document.getElementById("attainment-rows");
      attBody.innerHTML = "";
      var reps = att.reps || [];
      if (!reps.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No won deals or quotas recorded for this period yet.");
        emptyTd.colSpan = 5;
        emptyTr.appendChild(emptyTd);
        attBody.appendChild(emptyTr);
      }
      reps.forEach(function (r) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", r.email || r.ownerId));
        tr.appendChild(el("td", null, fmtMoney(r.wonUsd || 0) + " (" + (r.wonCount || 0) + ")"));
        tr.appendChild(el("td", null, r.quotaUsd === null || r.quotaUsd === undefined ? "—" : fmtMoney(r.quotaUsd)));
        tr.appendChild(el("td", null, r.remainingUsd === null || r.remainingUsd === undefined ? "—" : fmtMoney(r.remainingUsd)));
        tr.appendChild(el("td", null, r.attainmentPct === null || r.attainmentPct === undefined ? "—" : r.attainmentPct + "%"));
        attBody.appendChild(tr);
      });

      var riskBody = document.getElementById("atrisk-rows");
      riskBody.innerHTML = "";
      var riskDeals = risk.deals || [];
      if (!riskDeals.length) {
        var noneTr = document.createElement("tr");
        var noneTd = el("td", null, "No high-risk deals right now.");
        noneTd.colSpan = 6;
        noneTr.appendChild(noneTd);
        riskBody.appendChild(noneTr);
      }
      riskDeals.forEach(function (d) {
        var tr = document.createElement("tr");
        var dealTd = document.createElement("td");
        var dealBtn = el("button", "deal-link", d.name || d.dealId);
        dealBtn.type = "button";
        dealBtn.addEventListener("click", function () { window.location.hash = "deal/" + encodeURIComponent(d.dealId); });
        dealTd.appendChild(dealBtn);
        tr.appendChild(dealTd);
        tr.appendChild(el("td", null, capitalize(d.stage || "")));
        tr.appendChild(el("td", null, fmtMoney(d.amountUsd || 0)));
        tr.appendChild(el("td", null, String(d.score)));
        tr.appendChild(el("td", null, capitalize(d.riskLevel || "")));
        var factorLabels = (d.factors || []).slice(0, 3).map(function (f) { return f.label; }).join("; ");
        tr.appendChild(el("td", "acct-meta", factorLabels || "—"));
        riskBody.appendChild(tr);
      });
      var aiBody = document.getElementById("ai-rows");
      aiBody.innerHTML = "";
      var aiList = (aiScores && aiScores.scores) || [];
      if (!aiList.length) {
        var aiEmpty = document.createElement("tr");
        var aiEmptyTd = el("td", null, "No AI scores computed yet — score a lead or deal from the Einstein endpoints.");
        aiEmptyTd.colSpan = 4;
        aiEmpty.appendChild(aiEmptyTd);
        aiBody.appendChild(aiEmpty);
      }
      aiList.forEach(function (s) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-meta", s.entityType + " " + String(s.entityId).slice(0, 8) + "…"));
        tr.appendChild(el("td", null, s.scoreType));
        tr.appendChild(el("td", null, String(Math.round(Number(s.score)))));
        tr.appendChild(el("td", "acct-meta", fmtDate(s.computedAt)));
        aiBody.appendChild(tr);
      });
    } catch (err) {
      status.textContent = "Could not load forecast. " + err.message;
      status.className = "status error";
    }
    try {
      var fcData = await api("/api/v1/forecast/categories");
      var fcEl = document.getElementById("fc-summary");
      if (fcEl) {
        var cats = fcData.categories || {};
        var fcDefs = [
          ["pipeline", "Pipeline"],
          ["best_case", "Best Case"],
          ["commit", "Commit"],
          ["closed", "Closed"],
          ["omitted", "Omitted"],
        ];
        fcEl.innerHTML = "";
        fcDefs.forEach(function (def, idx) {
          if (idx > 0) fcEl.appendChild(document.createTextNode(" · "));
          var cat = cats[def[0]] || {};
          var chip = el("span", "chip", def[1] + " " + fmtMoney(cat.totalUsd || 0) + " (" + (cat.count || 0) + ")");
          fcEl.appendChild(chip);
        });
      }
    } catch (e) { /* forecast categories are best-effort */ }
  }
  document.getElementById("forecast-period").addEventListener("change", loadForecastRisk);
  document.getElementById("forecast-refresh-btn").addEventListener("click", loadForecastRisk);
  document.getElementById("revenue-recommend-btn").addEventListener("click", async function () {
    var status = document.getElementById("forecast-status");
    try {
      var data = await api("/api/v1/revenue/actions/recommend", {
        method: "POST",
        body: JSON.stringify({ limit: 10 }),
      });
      status.hidden = false;
      status.className = "status";
      status.textContent = "Created " + (data.created || []).length + " proposed follow-up(s); " + (data.skipped || []).length + " already proposed today. Review them in Approvals.";
      updateBadges();
    } catch (err) {
      status.hidden = false;
      status.className = "status error";
      status.textContent = "Could not create recommendations: " + err.message;
    }
  });
  document.getElementById("ai-train-btn").addEventListener("click", async function () {
    var btn = document.getElementById("ai-train-btn");
    var statusEl = document.getElementById("ai-train-status");
    function accPct(data) {
      var acc = data && data.model && data.model.metrics ? data.model.metrics.accuracy : null;
      if (typeof acc !== "number") return "—";
      return Math.round(acc <= 1 ? acc * 100 : acc) + "%";
    }
    btn.disabled = true;
    statusEl.className = "status";
    statusEl.textContent = "Training models…";
    try {
      var dealData = await api("/api/v1/einstein/models/train", { method: "POST", body: JSON.stringify({ entityType: "deal" }) });
      var leadData = await api("/api/v1/einstein/models/train", { method: "POST", body: JSON.stringify({ entityType: "lead" }) });
      statusEl.textContent = "Deal model: " + accPct(dealData) + " · Lead model: " + accPct(leadData);
    } catch (err) {
      statusEl.className = "status error";
      statusEl.textContent = "Could not train models: " + err.message;
    } finally {
      btn.disabled = false;
    }
    loadForecastRisk();
  });

  // ---- Integrations settings (V2 webhooks, deliveries, Slack identities) -------
  var v2UserEmails = {};
  async function loadWebhooks() {
    var tbody = document.getElementById("wh-rows");
    tbody.innerHTML = "";
    try {
      var data = await api("/api/v1/integrations/webhooks");
      var subs = data.subscriptions || [];
      if (!subs.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No webhook subscriptions yet.");
        emptyTd.colSpan = 6;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }
      subs.forEach(function (s) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", s.name || "Webhook"));
        tr.appendChild(el("td", "acct-meta", s.url));
        tr.appendChild(el("td", null, s.type === "slack_webhook" ? "Slack" : "Webhook"));
        tr.appendChild(el("td", "acct-meta", (s.events || []).length ? s.events.join(", ") : "all events"));
        tr.appendChild(el("td", null, s.active ? "Active" : "Inactive"));
        var td = document.createElement("td");
        td.className = "right";
        if (s.active) {
          var del = document.createElement("button");
          del.type = "button";
          del.className = "btn danger";
          del.textContent = "Deactivate";
          del.addEventListener("click", async function () {
            if (!window.confirm("Deactivate this webhook subscription?")) return;
            try {
              await api("/api/v1/integrations/webhooks/" + s.id, { method: "DELETE" });
              loadWebhooks();
            } catch (err) {
              window.alert("Could not deactivate: " + err.message);
            }
          });
          td.appendChild(del);
        }
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (err) {
      var errTr = document.createElement("tr");
      var errTd = el("td", "error-text", "Could not load subscriptions: " + err.message);
      errTd.colSpan = 6;
      errTr.appendChild(errTd);
      tbody.appendChild(errTr);
    }
  }
  async function loadDeliveries() {
    var tbody = document.getElementById("deliveries-rows");
    tbody.innerHTML = "";
    try {
      var data = await api("/api/v1/integrations/deliveries?limit=20");
      var rows = data.deliveries || [];
      if (!rows.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No deliveries yet. Events fire on deal stage changes, approvals, accepted quotes, and overdue invoices.");
        emptyTd.colSpan = 5;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }
      rows.forEach(function (d) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", d.eventType));
        tr.appendChild(el("td", null, d.status));
        tr.appendChild(el("td", null, String(d.attempts) + "/" + String(d.maxAttempts)));
        tr.appendChild(el("td", "acct-meta", d.lastError || "—"));
        tr.appendChild(el("td", "acct-meta", fmtDate(d.createdAt)));
        tbody.appendChild(tr);
      });
    } catch (err) {
      var errTr = document.createElement("tr");
      var errTd = el("td", "error-text", "Could not load deliveries: " + err.message);
      errTd.colSpan = 5;
      errTr.appendChild(errTd);
      tbody.appendChild(errTr);
    }
  }
  async function loadIdentities() {
    var tbody = document.getElementById("slack-rows");
    tbody.innerHTML = "";
    try {
      var data = await api("/api/v1/integrations/identities");
      var rows = data.identities || [];
      if (!rows.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No Slack identities linked yet.");
        emptyTd.colSpan = 4;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }
      rows.forEach(function (i) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", i.externalUserId));
        tr.appendChild(el("td", "acct-meta", i.teamId || "—"));
        tr.appendChild(el("td", null, v2UserEmails[i.userId] || i.userId));
        var td = document.createElement("td");
        td.className = "right";
        var del = document.createElement("button");
        del.type = "button";
        del.className = "btn danger";
        del.textContent = "Delete";
        del.addEventListener("click", async function () {
          if (!window.confirm("Delete this identity link?")) return;
          try {
            await api("/api/v1/integrations/identities/" + i.id, { method: "DELETE" });
            loadIdentities();
          } catch (err) {
            window.alert("Could not delete identity: " + err.message);
          }
        });
        td.appendChild(del);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (err) {
      var errTr = document.createElement("tr");
      var errTd = el("td", "error-text", "Could not load identities: " + err.message);
      errTd.colSpan = 4;
      errTr.appendChild(errTd);
      tbody.appendChild(errTr);
    }
  }
  async function loadIntegrations() {
    if (!isAdmin) return;
    try {
      var usersData = await api("/api/v1/users");
      var sel = document.getElementById("slack-crm-user");
      sel.innerHTML = "";
      v2UserEmails = {};
      (usersData.users || []).forEach(function (u) {
        v2UserEmails[u.id] = u.email;
        var opt = document.createElement("option");
        opt.value = u.id;
        opt.textContent = u.email + (u.roles && u.roles.length ? " (" + u.roles.join(", ") + ")" : "");
        sel.appendChild(opt);
      });
    } catch (e) { /* user select stays empty; linking surfaces the server error */ }
    loadWebhooks();
    loadDeliveries();
    loadIdentities();
  }
  document.getElementById("wh-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("wh-status");
    var eventsRaw = document.getElementById("wh-events").value.trim();
    var events = eventsRaw ? eventsRaw.split(",").map(function (e) { return e.trim(); }).filter(Boolean) : [];
    var secret = document.getElementById("wh-secret").value.trim();
    try {
      var data = await api("/api/v1/integrations/webhooks", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("wh-name").value.trim() || undefined,
          url: document.getElementById("wh-url").value.trim(),
          type: document.getElementById("wh-type").value,
          events: events,
          secret: secret || undefined,
        }),
      });
      status.className = "setting-status ok";
      status.textContent = "Subscription created." + (data.subscription && data.subscription.secret ? " Signing secret (shown once, store it now): " + data.subscription.secret : "");
      document.getElementById("wh-name").value = "";
      document.getElementById("wh-url").value = "";
      document.getElementById("wh-events").value = "";
      document.getElementById("wh-secret").value = "";
      loadWebhooks();
    } catch (err) {
      status.className = "setting-status error";
      status.textContent = "Could not add subscription: " + err.message;
    }
  });
  document.getElementById("deliveries-retry-btn").addEventListener("click", async function () {
    var status = document.getElementById("wh-status");
    try {
      var data = await api("/api/v1/integrations/deliveries/retry", { method: "POST" });
      status.className = "setting-status ok";
      status.textContent = "Retried " + data.processed + " delivery(ies): " + data.delivered + " delivered, " + data.failed + " failed, " + data.deadLetter + " dead-lettered.";
      loadDeliveries();
    } catch (err) {
      status.className = "setting-status error";
      status.textContent = "Retry failed: " + err.message;
    }
  });
  document.getElementById("slack-link-btn").addEventListener("click", async function () {
    var status = document.getElementById("slack-status");
    try {
      await api("/api/v1/integrations/identities", {
        method: "POST",
        body: JSON.stringify({
          externalUserId: document.getElementById("slack-external-id").value.trim(),
          teamId: document.getElementById("slack-team-id").value.trim() || undefined,
          externalEmail: document.getElementById("slack-email").value.trim() || undefined,
          userId: document.getElementById("slack-crm-user").value || undefined,
        }),
      });
      status.className = "setting-status ok";
      status.textContent = "Slack identity linked.";
      document.getElementById("slack-external-id").value = "";
      document.getElementById("slack-team-id").value = "";
      document.getElementById("slack-email").value = "";
      loadIdentities();
    } catch (err) {
      status.className = "setting-status error";
      status.textContent = "Could not link identity: " + err.message;
    }
  });

  // ---- Gamification (V1 spec) ---------------------------------------------------
  async function refreshGamificationNav() {
    try {
      var data = await api("/api/v1/gamification/settings");
      document.getElementById("nav-gamification").hidden = !(data.settings && data.settings.enabled);
    } catch (e) {
      document.getElementById("nav-gamification").hidden = true;
    }
  }
  async function loadGamification() {
    var status = document.getElementById("gam-status");
    document.getElementById("gam-admin-tools").hidden = !isAdmin;
    status.className = "status";
    status.hidden = false;
    status.textContent = "Loading gamification…";
    try {
      var settingsData = await api("/api/v1/gamification/settings");
      var settings = settingsData.settings || {};
      document.getElementById("gam-enabled-toggle").checked = Boolean(settings.enabled);
      document.getElementById("gam-reset-select").value = settings.leaderboardReset || "monthly";
      document.getElementById("gam-deal-points").value = String(settings.dealClosePoints !== undefined ? settings.dealClosePoints : 100);
      document.getElementById("gam-reset-foot").textContent = settings.leaderboardReset === "lifetime" ? "Lifetime leaderboard" : "This month";
      if (!settings.enabled) {
        status.textContent = "Gamification is disabled for this workspace. " + (isAdmin ? "Turn it on below." : "Ask an admin to enable it in Settings… Gamification.");
        document.getElementById("gam-my-points").textContent = "–";
        document.getElementById("gam-my-lifetime").textContent = "–";
        document.getElementById("gam-badge-count").textContent = "–";
        document.getElementById("gam-quest-rows").innerHTML = "";
        document.getElementById("gam-leader-rows").innerHTML = "";
        document.getElementById("gam-contests").innerHTML = "";
        return;
      }
      var settled = await Promise.all([
        api("/api/v1/gamification/me"),
        api("/api/v1/gamification/leaderboard"),
        api("/api/v1/gamification/contests"),
      ]);
      var me = settled[0];
      var leader = settled[1];
      var contestData = settled[2];
      status.hidden = true;
      document.getElementById("gam-my-points").textContent = String(me.points || 0);
      document.getElementById("gam-my-lifetime").textContent = String(me.lifetimePoints || 0);
      document.getElementById("gam-badge-count").textContent = String((me.badges || []).length);
      document.getElementById("gam-badges").textContent = (me.badges || []).map(function (b) { return b.badgeName; }).join(" · ") || "No badges yet";

      var questBody = document.getElementById("gam-quest-rows");
      questBody.innerHTML = "";
      var quests = me.quests || [];
      if (!quests.length) {
        var qEmpty = document.createElement("tr");
        var qEmptyTd = el("td", null, "No active quests right now.");
        qEmptyTd.colSpan = 5;
        qEmpty.appendChild(qEmptyTd);
        questBody.appendChild(qEmpty);
      }
      quests.forEach(function (item) {
        var q = item.quest;
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", q.name));
        tr.appendChild(el("td", null, item.progress + " / " + item.target));
        tr.appendChild(el("td", null, (q.rewardPoints || 0) > 0 ? "+" + q.rewardPoints + " pts" : "—"));
        tr.appendChild(el("td", "acct-meta", q.badgeName || "—"));
        var td = document.createElement("td");
        td.className = "right";
        if (item.claimed) {
          td.appendChild(el("span", "acct-meta", "Claimed"));
        } else if (item.claimable) {
          var claimBtn = document.createElement("button");
          claimBtn.type = "button";
          claimBtn.className = "btn primary";
          claimBtn.textContent = "Claim";
          claimBtn.addEventListener("click", async function () {
            claimBtn.disabled = true;
            try {
              await api("/api/v1/gamification/quests/" + q.id + "/claim", { method: "POST" });
              loadGamification();
            } catch (err) {
              claimBtn.disabled = false;
              window.alert("Could not claim quest: " + err.message);
            }
          });
          td.appendChild(claimBtn);
        } else {
          td.appendChild(el("span", "acct-meta", "In progress"));
        }
        tr.appendChild(td);
        questBody.appendChild(tr);
      });

      var leaderBody = document.getElementById("gam-leader-rows");
      leaderBody.innerHTML = "";
      var leaderRows = leader.rows || [];
      if (!leaderRows.length) {
        var lEmpty = document.createElement("tr");
        var lEmptyTd = el("td", null, "No points awarded yet this period.");
        lEmptyTd.colSpan = 5;
        lEmpty.appendChild(lEmptyTd);
        leaderBody.appendChild(lEmpty);
      }
      leaderRows.forEach(function (r) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, String(r.rank)));
        tr.appendChild(el("td", "acct-name", r.email));
        tr.appendChild(el("td", null, String(r.points)));
        tr.appendChild(el("td", null, String(r.dealsClosed)));
        tr.appendChild(el("td", null, String(r.activitiesLogged)));
        leaderBody.appendChild(tr);
      });

      var contestsEl = document.getElementById("gam-contests");
      contestsEl.innerHTML = "";
      var contestItems = contestData.contests || [];
      if (!contestItems.length) contestsEl.appendChild(el("p", "hint", "No territory contests yet."));
      contestItems.forEach(function (item) {
        var c = item.contest;
        var wrap = el("div", null);
        var title = el("p", "setting-title", c.name + " — " + c.territory);
        wrap.appendChild(title);
        var meta = el("p", "acct-meta", (c.prize ? "Prize: " + c.prize + " · " : "") + c.startsAt + " → " + c.endsAt + " · " + c.pointsPerDeal + " pts/deal");
        wrap.appendChild(meta);
        if (item.winner) {
          wrap.appendChild(el("p", "acct-meta", "Winner: " + item.winner.email + " (" + item.winner.points + " pts)"));
        } else if ((item.leaders || []).length > 1) {
          wrap.appendChild(el("p", "acct-meta", "Tied at the top: " + item.leaders.map(function (l) { return l.email; }).join(", ")));
        }
        var standings = item.standings || [];
        if (standings.length) {
          var table = document.createElement("table");
          table.className = "fields accounts-table";
          var caption = document.createElement("caption");
          caption.textContent = "Standings";
          table.appendChild(caption);
          var tbody = document.createElement("tbody");
          standings.forEach(function (s) {
            var tr = document.createElement("tr");
            tr.appendChild(el("td", null, String(s.rank)));
            tr.appendChild(el("td", null, s.email));
            tr.appendChild(el("td", null, s.points + " pts (" + s.dealsClosedInTerritory + " deals)"));
            tbody.appendChild(tr);
          });
          table.appendChild(tbody);
          wrap.appendChild(table);
        } else {
          wrap.appendChild(el("p", "acct-meta", "No territory deals closed yet."));
        }
        contestsEl.appendChild(wrap);
      });
    } catch (err) {
      status.textContent = "Could not load gamification. " + err.message;
      status.className = "status error";
    }
  }
  document.getElementById("gam-settings-save").addEventListener("click", async function () {
    var status = document.getElementById("gam-status");
    try {
      await api("/api/v1/gamification/settings", {
        method: "PUT",
        body: JSON.stringify({
          enabled: document.getElementById("gam-enabled-toggle").checked,
          leaderboardReset: document.getElementById("gam-reset-select").value,
          dealClosePoints: Number(document.getElementById("gam-deal-points").value || 0),
        }),
      });
      status.hidden = false;
      status.className = "status";
      status.textContent = "Gamification settings saved.";
      refreshGamificationNav();
      loadGamification();
    } catch (err) {
      status.hidden = false;
      status.className = "status error";
      status.textContent = "Could not save settings: " + err.message;
    }
  });
  document.getElementById("gq-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("gam-status");
    try {
      await api("/api/v1/gamification/quests", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("gq-name").value.trim(),
          metric: document.getElementById("gq-metric").value,
          target: Number(document.getElementById("gq-target").value || 0),
          rewardPoints: Number(document.getElementById("gq-reward").value || 0),
          badgeName: document.getElementById("gq-badge").value.trim() || undefined,
          periodType: document.getElementById("gq-period").value,
        }),
      });
      status.hidden = false;
      status.className = "status";
      status.textContent = "Quest created.";
      loadGamification();
    } catch (err) {
      status.hidden = false;
      status.className = "status error";
      status.textContent = "Could not create quest: " + err.message;
    }
  });
  document.getElementById("gc-create-btn").addEventListener("click", async function () {
    var status = document.getElementById("gam-status");
    try {
      await api("/api/v1/gamification/contests", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("gc-name").value.trim(),
          territory: document.getElementById("gc-territory").value.trim(),
          prize: document.getElementById("gc-prize").value.trim() || undefined,
          pointsPerDeal: Number(document.getElementById("gc-ppd").value || 10),
          startsAt: document.getElementById("gc-starts").value,
          endsAt: document.getElementById("gc-ends").value,
        }),
      });
      status.hidden = false;
      status.className = "status";
      status.textContent = "Contest created.";
      loadGamification();
    } catch (err) {
      status.hidden = false;
      status.className = "status error";
      status.textContent = "Could not create contest: " + err.message;
    }
  });

  // ---- Subscriptions --------------------------------------------------------------
  var SUB_TRANSITIONS = {
    trialing: ["active", "cancelled"],
    active: ["past_due", "cancelled"],
    past_due: ["active", "cancelled"],
    cancelled: [],
  };
  async function loadSubscriptions() {
    var statusEl = document.getElementById("sub-status");
    statusEl.className = "status";
    statusEl.hidden = false;
    statusEl.textContent = "Loading subscriptions…";
    try {
      var settledSub = await Promise.all([
        api("/api/v1/subscriptions/mrr"),
        api("/api/v1/subscriptions?limit=200"),
        api("/api/v1/subscriptions/renewals?withinDays=30"),
        api("/api/v1/accounts?limit=200"),
        api("/api/v1/contracts?limit=200"),
      ]);
      var summary = settledSub[0];
      var allSubs = settledSub[1].subscriptions || [];
      var renewals = settledSub[2].renewals || [];
      var accounts = settledSub[3].accounts || [];
      var contracts = settledSub[4].contracts || [];
      statusEl.hidden = true;
      document.getElementById("sub-mrr").textContent = fmtMoney(summary.mrrUsd || 0);
      document.getElementById("sub-arr").textContent = fmtMoney(summary.arrUsd || 0);
      document.getElementById("sub-active-count").textContent = String(summary.activeCount || 0);
      document.getElementById("sub-renewals-foot").textContent = "Renewing soon: " + renewals.length;

      var accountNames = {};
      accounts.forEach(function (a) { accountNames[a.id] = a.name || a.id; });

      var accountSel = document.getElementById("sub-account");
      accountSel.innerHTML = "";
      accounts.forEach(function (a) {
        var opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent = a.name || a.id;
        accountSel.appendChild(opt);
      });
      var contractSel = document.getElementById("sub-contract");
      contractSel.innerHTML = "";
      var noneOpt = document.createElement("option");
      noneOpt.value = "";
      noneOpt.textContent = "None";
      contractSel.appendChild(noneOpt);
      contracts.forEach(function (c) {
        var opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = c.name || c.id;
        contractSel.appendChild(opt);
      });

      var renewalBody = document.getElementById("sub-renewal-rows");
      renewalBody.innerHTML = "";
      if (!renewals.length) {
        var rEmpty = document.createElement("tr");
        var rEmptyTd = el("td", null, "Nothing renews in the next 30 days.");
        rEmptyTd.colSpan = 5;
        rEmpty.appendChild(rEmptyTd);
        renewalBody.appendChild(rEmpty);
      }
      renewals.forEach(function (s) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", s.planName));
        tr.appendChild(el("td", null, accountNames[s.accountId] || s.accountId));
        tr.appendChild(el("td", null, s.renewalDate || "—"));
        tr.appendChild(el("td", null, fmtMoney(s.mrrUsd || 0)));
        tr.appendChild(el("td", null, s.status));
        renewalBody.appendChild(tr);
      });

      var subBody = document.getElementById("sub-rows");
      subBody.innerHTML = "";
      if (!allSubs.length) {
        var sEmpty = document.createElement("tr");
        var sEmptyTd = el("td", null, "No subscriptions yet. Create one above.");
        sEmptyTd.colSpan = 6;
        sEmpty.appendChild(sEmptyTd);
        subBody.appendChild(sEmpty);
      }
      allSubs.forEach(function (s) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", s.planName));
        tr.appendChild(el("td", null, accountNames[s.accountId] || s.accountId));
        tr.appendChild(el("td", null, s.status + (s.renewingSoon ? " · renewing soon" : "")));
        tr.appendChild(el("td", null, fmtMoney(s.mrrUsd || 0)));
        tr.appendChild(el("td", "acct-meta", s.renewalDate || "—"));
        var td = document.createElement("td");
        td.className = "right";
        var allowed = (SUB_TRANSITIONS[s.status] || []).slice();
        if (s.status === "cancelled" && isAdmin) allowed = ["active", "trialing"];
        allowed.forEach(function (next) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn";
          btn.textContent = capitalize(next);
          btn.addEventListener("click", async function () {
            btn.disabled = true;
            try {
              await api("/api/v1/subscriptions/" + s.id + "/status", {
                method: "PATCH",
                body: JSON.stringify({ status: next }),
              });
              loadSubscriptions();
            } catch (err) {
              btn.disabled = false;
              window.alert("Could not change status: " + err.message);
            }
          });
          td.appendChild(btn);
          td.appendChild(document.createTextNode(" "));
        });
        tr.appendChild(td);
        subBody.appendChild(tr);
      });
    } catch (err) {
      statusEl.textContent = "Could not load subscriptions. " + err.message;
      statusEl.className = "status error";
    }
  }
  document.getElementById("sub-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("sub-status");
    var startVal = document.getElementById("sub-start").value;
    var renewalVal = document.getElementById("sub-renewal").value;
    try {
      await api("/api/v1/subscriptions", {
        method: "POST",
        body: JSON.stringify({
          accountId: document.getElementById("sub-account").value || undefined,
          contractId: document.getElementById("sub-contract").value || undefined,
          planName: document.getElementById("sub-plan").value.trim(),
          mrrUsd: Number(document.getElementById("sub-mrr-input").value || 0),
          billingCycle: document.getElementById("sub-cycle").value,
          status: document.getElementById("sub-status-select").value,
          startDate: startVal || undefined,
          renewalDate: renewalVal || undefined,
        }),
      });
      statusEl.hidden = false;
      statusEl.className = "status";
      statusEl.textContent = "Subscription created.";
      loadSubscriptions();
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not create subscription: " + err.message;
    }
  });

  // ---- Plan settings --------------------------------------------------------------
  async function loadPlanSettings() {
    if (!isAdmin) return;
    try {
      var planData = await api("/api/v1/admin/plan");
      document.getElementById("plan-current").value = planData.plan || "trial";
      var limits = planData.limits || {};
      var usage = planData.usage || {};
      document.getElementById("plan-usage").textContent =
        "Current plan: " + planData.plan +
        " · Users: " + usage.users + "/" + (limits.maxUsers === null || limits.maxUsers === undefined ? "∞" : limits.maxUsers) +
        " · Active webhooks: " + usage.activeWebhooks + "/" + (limits.maxActiveWebhooks === null || limits.maxActiveWebhooks === undefined ? "∞" : limits.maxActiveWebhooks);
    } catch (e) { /* plan usage is best-effort */ }
    try {
      var usersData = await api("/api/v1/users");
      var tbody = document.getElementById("plan-users-rows");
      tbody.innerHTML = "";
      (usersData.users || []).forEach(function (u) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", u.email));
        tr.appendChild(el("td", "acct-meta", (u.roles || []).join(", ")));
        tbody.appendChild(tr);
      });
    } catch (e) { /* users list is best-effort */ }
  }
  document.getElementById("plan-save-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("plan-status");
    try {
      await api("/api/v1/admin/plan", {
        method: "PUT",
        body: JSON.stringify({ plan: document.getElementById("plan-current").value }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Workspace plan saved.";
      loadPlanSettings();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not save plan: " + err.message;
    }
  });
  document.getElementById("pu-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("pu-status");
    try {
      await api("/api/v1/users", {
        method: "POST",
        body: JSON.stringify({
          email: document.getElementById("pu-email").value.trim(),
          password: document.getElementById("pu-password").value,
          roles: [document.getElementById("pu-role").value],
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "User added.";
      document.getElementById("pu-email").value = "";
      document.getElementById("pu-password").value = "";
      loadPlanSettings();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not add user: " + err.message;
    }
  });

  // ---- Knowledge base ------------------------------------------------------------
  async function loadKnowledge() {
    var statusEl = document.getElementById("kb-status");
    var tbody = document.getElementById("kb-rows");
    tbody.innerHTML = "";
    statusEl.className = "status";
    statusEl.hidden = false;
    statusEl.textContent = "Loading articles…";
    try {
      var q = document.getElementById("kb-q").value.trim();
      var st = document.getElementById("kb-status-filter").value;
      var path = "/api/v1/knowledge/articles?limit=100" + (st ? "&status=" + encodeURIComponent(st) : "") + (q ? "&q=" + encodeURIComponent(q) : "");
      var data = await api(path);
      var articles = data.articles || [];
      statusEl.hidden = true;
      if (!articles.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No articles match. Draft one above.");
        emptyTd.colSpan = 6;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
      }
      articles.forEach(function (a) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", a.title));
        tr.appendChild(el("td", null, a.category || "—"));
        tr.appendChild(el("td", null, a.status));
        tr.appendChild(el("td", null, String(a.viewCount || 0)));
        tr.appendChild(el("td", "acct-meta", fmtDate(a.updatedAt)));
        var td = document.createElement("td");
        td.className = "right";
        var viewBtn = document.createElement("button");
        viewBtn.type = "button";
        viewBtn.className = "btn";
        viewBtn.textContent = "View";
        viewBtn.addEventListener("click", function () {
          document.getElementById("kb-detail").hidden = false;
          document.getElementById("kb-detail-title").textContent = a.title;
          document.getElementById("kb-detail-content").textContent = a.content;
          kbCurrentId = a.id;
          var attEl = document.getElementById("kb-attachments");
          attEl.innerHTML = "";
          (a.attachments || []).forEach(function (u) {
            var link = document.createElement("a");
            link.href = u;
            link.target = "_blank";
            link.rel = "noopener";
            link.textContent = u;
            attEl.appendChild(link);
            attEl.appendChild(document.createElement("br"));
          });
          loadKbRating(a.id);
          loadKbVersions(a.id);
        });
        td.appendChild(viewBtn);
        td.appendChild(document.createTextNode(" "));
        if (a.status === "draft") {
          var submitBtn = document.createElement("button");
          submitBtn.type = "button";
          submitBtn.className = "btn";
          submitBtn.textContent = "Submit for review";
          submitBtn.addEventListener("click", async function () {
            submitBtn.disabled = true;
            try {
              await api("/api/v1/knowledge/articles/" + a.id + "/submit-review", { method: "POST" });
              loadKnowledge();
            } catch (err) {
              submitBtn.disabled = false;
              window.alert("Could not submit for review: " + err.message);
            }
          });
          td.appendChild(submitBtn);
          td.appendChild(document.createTextNode(" "));
        }
        if (a.status === "draft") {
          var pub = document.createElement("button");
          pub.type = "button";
          pub.className = "btn primary";
          pub.textContent = "Publish";
          pub.addEventListener("click", async function () {
            pub.disabled = true;
            try {
              await api("/api/v1/knowledge/articles/" + a.id + "/publish", { method: "POST" });
              loadKnowledge();
            } catch (err) {
              pub.disabled = false;
              window.alert("Could not publish: " + err.message);
            }
          });
          td.appendChild(pub);
          td.appendChild(document.createTextNode(" "));
        }
        if (a.status !== "archived") {
          var arc = document.createElement("button");
          arc.type = "button";
          arc.className = "btn danger";
          arc.textContent = "Archive";
          arc.addEventListener("click", async function () {
            if (!window.confirm("Archive this article?")) return;
            try {
              await api("/api/v1/knowledge/articles/" + a.id + "/archive", { method: "POST" });
              loadKnowledge();
            } catch (err) {
              window.alert("Could not archive: " + err.message);
            }
          });
          td.appendChild(arc);
        }
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (err) {
      statusEl.textContent = "Could not load articles. " + err.message;
      statusEl.className = "status error";
    }
    try {
      var analytics = await api("/api/v1/knowledge/analytics");
      var top = (analytics.topArticles || [])[0];
      document.getElementById("kb-analytics").textContent =
        analytics.totalViews + " total views across " + analytics.totalArticles + " articles" +
        (top ? " · most viewed: " + top.title + " (" + top.viewCount + ")" : "") +
        " · ratings: " + ((analytics.ratings || {}).helpful || 0) + " helpful";
    } catch (e) { /* analytics line is best-effort */ }
  }
  document.getElementById("kb-search-btn").addEventListener("click", loadKnowledge);
  document.getElementById("kb-q").addEventListener("keydown", function (event) {
    if (event.key === "Enter") loadKnowledge();
  });
  var kbCurrentId = "";
  async function loadKbRating(articleId) {
    try {
      var data = await api("/api/v1/knowledge/articles/" + articleId + "/rating-summary");
      var s = data.summary || { helpful: 0, notHelpful: 0 };
      document.getElementById("kb-rating-summary").textContent = "Helpful: " + s.helpful + " · Not helpful: " + s.notHelpful;
    } catch (e) { /* rating summary is best-effort */ }
  }
  async function loadKbVersions(articleId) {
    var el = document.getElementById("kb-versions");
    el.innerHTML = "";
    try {
      var data = await api("/api/v1/knowledge/articles/" + articleId + "/versions");
      var versions = data.versions || [];
      if (!versions.length) { el.textContent = "No saved versions yet (created on first edit)."; return; }
      var head = document.createElement("p");
      head.className = "setting-title";
      head.textContent = "Version history";
      el.appendChild(head);
      versions.forEach(function (v) {
        var p = document.createElement("p");
        p.className = "acct-meta";
        p.textContent = "v" + v.version + " · " + fmtDate(v.createdAt) + " — " + v.title;
        el.appendChild(p);
      });
    } catch (e) { /* versions are best-effort */ }
  }
  async function rateCurrentArticle(helpful) {
    if (!kbCurrentId) return;
    try {
      await api("/api/v1/knowledge/articles/" + kbCurrentId + "/ratings", {
        method: "POST",
        body: JSON.stringify({ helpful: helpful }),
      });
      loadKbRating(kbCurrentId);
    } catch (err) {
      window.alert("Could not record rating: " + err.message);
    }
  }
  document.getElementById("kb-rate-up").addEventListener("click", function () { rateCurrentArticle(true); });
  document.getElementById("kb-rate-down").addEventListener("click", function () { rateCurrentArticle(false); });
  document.getElementById("kb-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("kb-status");
    var tagsRaw = document.getElementById("kb-tags").value.trim();
    try {
      await api("/api/v1/knowledge/articles", {
        method: "POST",
        body: JSON.stringify({
          title: document.getElementById("kb-title").value.trim(),
          content: document.getElementById("kb-content").value.trim(),
          category: document.getElementById("kb-category").value.trim() || undefined,
          tags: tagsRaw ? tagsRaw.split(",").map(function (t) { return t.trim(); }).filter(Boolean) : [],
          attachments: document.getElementById("kb-attachments-input").value.split(",").map(function (t) { return t.trim(); }).filter(Boolean),
        }),
      });
      document.getElementById("kb-title").value = "";
      document.getElementById("kb-content").value = "";
      document.getElementById("kb-category").value = "";
      document.getElementById("kb-tags").value = "";
      statusEl.hidden = false;
      statusEl.className = "status";
      statusEl.textContent = "Draft created — publish it when ready.";
      loadKnowledge();
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not create article: " + err.message;
    }
  });

  // ---- Chatter -------------------------------------------------------------------
  function renderChatterPost(container, p) {
    var card = el("div", "card");
    var head = el("p", "acct-meta", (p.authorEmail || "Someone") + " · " + fmtDate(p.createdAt) + " · " + p.recordType);
    card.appendChild(head);
    card.appendChild(el("p", null, p.content));
    (p.comments || []).forEach(function (c) {
      card.appendChild(el("p", "acct-meta", (c.authorEmail || "Someone") + ": " + c.content));
    });
    var row = document.createElement("div");
    row.className = "row-actions";
    var input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Add a comment…";
    input.style.flex = "1";
    input.setAttribute("aria-label", "Comment on post");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.textContent = "Comment";
    btn.addEventListener("click", async function () {
      var text = input.value.trim();
      if (!text) return;
      btn.disabled = true;
      try {
        await api("/api/v1/chatter/posts/" + p.id + "/comments", {
          method: "POST",
          body: JSON.stringify({ content: text }),
        });
        loadChatterFeed();
        loadChatterThread();
      } catch (err) {
        btn.disabled = false;
        window.alert("Could not comment: " + err.message);
      }
    });
    row.appendChild(input);
    row.appendChild(btn);
    card.appendChild(row);
    container.appendChild(card);
  }
  async function loadChatterFeed() {
    var feedEl = document.getElementById("ch-feed");
    feedEl.innerHTML = "";
    try {
      var data = await api("/api/v1/chatter/feed?limit=30");
      var posts = data.posts || [];
      if (!posts.length) {
        feedEl.appendChild(el("p", "hint", "Your feed is empty. Load a record thread below and post — you automatically follow records you post on."));
        return;
      }
      posts.forEach(function (p) { renderChatterPost(feedEl, p); });
    } catch (err) {
      feedEl.appendChild(el("p", "status error", "Could not load feed: " + err.message));
    }
    try {
      var mentionsData = await api("/api/v1/chatter/mentions");
      var mentionsEl = document.getElementById("ch-mentions");
      mentionsEl.innerHTML = "";
      var mentions = mentionsData.posts || [];
      if (!mentions.length) mentionsEl.appendChild(el("p", "hint", "No mentions yet."));
      mentions.forEach(function (p) { renderChatterPost(mentionsEl, p); });
    } catch (e) { /* mentions are best-effort */ }
  }
  async function loadChatterThread() {
    var threadEl = document.getElementById("ch-thread");
    threadEl.innerHTML = "";
    var recordType = document.getElementById("ch-record-type").value;
    var recordId = document.getElementById("ch-record-id").value.trim();
    if (!recordId) return;
    try {
      var data = await api("/api/v1/chatter/posts?recordType=" + encodeURIComponent(recordType) + "&recordId=" + encodeURIComponent(recordId));
      var posts = data.posts || [];
      if (!posts.length) threadEl.appendChild(el("p", "hint", "No posts on this record yet — start the conversation below."));
      posts.forEach(function (p) { renderChatterPost(threadEl, p); });
    } catch (err) {
      threadEl.appendChild(el("p", "status error", "Could not load thread: " + err.message));
    }
  }
  async function loadChatter() {
    loadChatterFeed();
    loadChatterThread();
    try {
      var groupsData = await api("/api/v1/chatter/groups");
      var sel = document.getElementById("ch-group-select");
      sel.innerHTML = "";
      var noneOpt = document.createElement("option");
      noneOpt.value = "";
      noneOpt.textContent = "(my groups)";
      sel.appendChild(noneOpt);
      (groupsData.groups || []).forEach(function (g) {
        var opt = document.createElement("option");
        opt.value = g.id;
        opt.textContent = g.name;
        sel.appendChild(opt);
      });
    } catch (e) { /* groups list is best-effort */ }
    try {
      var inboxData = await api("/api/v1/omnichannel/inbox");
      var inboxEl = document.getElementById("ch-inbox");
      inboxEl.innerHTML = "";
      var inboxItems = inboxData.items || [];
      if (!inboxItems.length) inboxEl.appendChild(el("p", "hint", "Nothing yet."));
      inboxItems.forEach(function (item) {
        var row = el("div", "acct-meta", "");
        row.appendChild(el("span", null, item.channel + " — " + item.text));
        var metaParts = [];
        if (item.label) metaParts.push(item.label);
        if (item.at) metaParts.push(fmtDate(item.at));
        if (metaParts.length) row.appendChild(el("span", "hint", " · " + metaParts.join(" · ")));
        inboxEl.appendChild(row);
      });
    } catch (e) { /* omnichannel inbox is best-effort */ }
  }
  document.getElementById("ch-group-select").addEventListener("change", function () {
    var gid = document.getElementById("ch-group-select").value;
    if (!gid) return;
    document.getElementById("ch-record-type").value = "group";
    document.getElementById("ch-record-id").value = gid;
    loadChatterThread();
  });
  document.getElementById("ch-create-group-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("ch-status");
    try {
      await api("/api/v1/chatter/groups", {
        method: "POST",
        body: JSON.stringify({ name: document.getElementById("ch-group-name").value.trim() }),
      });
      document.getElementById("ch-group-name").value = "";
      loadChatter();
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not create group: " + err.message;
    }
  });
  document.getElementById("ch-load-btn").addEventListener("click", loadChatterThread);
  document.getElementById("ch-refresh-btn").addEventListener("click", loadChatterFeed);
  document.getElementById("ch-post-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("ch-status");
    var recordType = document.getElementById("ch-record-type").value;
    var recordId = document.getElementById("ch-record-id").value.trim();
    var content = document.getElementById("ch-content").value.trim();
    try {
      await api("/api/v1/chatter/posts", {
        method: "POST",
        body: JSON.stringify({ recordType: recordType, recordId: recordId, content: content }),
      });
      document.getElementById("ch-content").value = "";
      statusEl.hidden = false;
      statusEl.className = "status";
      statusEl.textContent = "Posted.";
      loadChatterThread();
      loadChatterFeed();
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not post: " + err.message;
    }
  });

  // ---- Collaboration settings: territories, queues, portal changes, pack -------
  var collabUsersByEmail = {};
  function fillUserSelect(id, includeEmpty) {
    var sel = document.getElementById(id);
    sel.innerHTML = "";
    if (includeEmpty) {
      var empty = document.createElement("option");
      empty.value = "";
      empty.textContent = "None";
      sel.appendChild(empty);
    }
    Object.keys(collabUsersByEmail).forEach(function (email) {
      var opt = document.createElement("option");
      opt.value = collabUsersByEmail[email];
      opt.textContent = email;
      sel.appendChild(opt);
    });
  }
  var currentModuleKey = null;
  async function loadModuleRecords() {
    var tbody = document.getElementById("mod-rec-rows");
    tbody.innerHTML = "";
    if (!currentModuleKey) return;
    try {
      var data = await api("/api/v1/modules/" + encodeURIComponent(currentModuleKey) + "/records");
      var records = data.records || [];
      if (!records.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No records yet.");
        emptyTd.colSpan = 4;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }
      records.forEach(function (r) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", r.name || ""));
        tr.appendChild(el("td", "acct-meta", JSON.stringify(r.fields || {})));
        tr.appendChild(el("td", "acct-meta", fmtDate(r.updatedAt)));
        var td = document.createElement("td");
        td.className = "right";
        var histBtn = document.createElement("button");
        histBtn.type = "button";
        histBtn.className = "btn";
        histBtn.textContent = "History";
        histBtn.addEventListener("click", async function () {
          var statusEl = document.getElementById("mod-rec-status");
          try {
            var histData = await api("/api/v1/records/" + encodeURIComponent(r.id) + "/history");
            var histEntries = histData.history || [];
            var histLines = histEntries.slice(0, 12).map(function (h) {
              var when = h.observedAt ? fmtDate(h.observedAt) : "—";
              return h.field + " = " + JSON.stringify(h.value) + " (" + when + ")";
            });
            if (!histLines.length) histLines = ["No history for this record yet."];
            if (statusEl) {
              statusEl.className = "setting-status";
              statusEl.style.whiteSpace = "pre-line";
              statusEl.textContent = histLines.join("\\n");
            }
          } catch (err) {
            if (statusEl) {
              statusEl.className = "setting-status error";
              statusEl.textContent = "Could not load history: " + err.message;
            }
          }
        });
        td.appendChild(histBtn);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (e) { /* module records are best-effort */ }
  }
  async function loadModules() {
    var tbody = document.getElementById("mod-rows");
    if (!tbody) return;
    tbody.innerHTML = "";
    try {
      var data = await api("/api/v1/modules");
      var customs = data.custom || [];
      if (!customs.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No custom modules yet.");
        emptyTd.colSpan = 2;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }
      customs.forEach(function (m) {
        var key = m.key;
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", m.label || key));
        var td = document.createElement("td");
        td.className = "right";
        var recordsBtn = document.createElement("button");
        recordsBtn.type = "button";
        recordsBtn.className = "btn";
        recordsBtn.textContent = "Records";
        recordsBtn.addEventListener("click", function () {
          currentModuleKey = key;
          document.getElementById("mod-records-title").textContent = (m.label || key) + " records";
          loadModuleRecords();
        });
        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn danger";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", async function () {
          if (!window.confirm("Delete module " + (m.label || key) + "?")) return;
          try {
            await api("/api/v1/modules/" + encodeURIComponent(key), { method: "DELETE" });
            if (currentModuleKey === key) {
              currentModuleKey = null;
              document.getElementById("mod-records-title").textContent = "Records";
              document.getElementById("mod-rec-rows").innerHTML = "";
            }
            loadModules();
          } catch (err) {
            window.alert("Could not delete module: " + err.message);
          }
        });
        td.appendChild(recordsBtn);
        td.appendChild(document.createTextNode(" "));
        td.appendChild(delBtn);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (e) { /* custom modules are best-effort */ }
  }
  async function loadTrash() {
    var tbody = document.getElementById("trash-rows");
    if (!tbody) return;
    tbody.innerHTML = "";
    try {
      var data = await api("/api/v1/recycle-bin");
      var records = data.records || [];
      if (!records.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "Recycle bin is empty.");
        emptyTd.colSpan = 4;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }
      records.forEach(function (r) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, r.entityType || "—"));
        tr.appendChild(el("td", "acct-name", r.name || r.id || ""));
        tr.appendChild(el("td", "acct-meta", fmtDate(r.deletedAt)));
        var td = document.createElement("td");
        td.className = "right";
        var restoreBtn = document.createElement("button");
        restoreBtn.type = "button";
        restoreBtn.className = "btn";
        restoreBtn.textContent = "Restore";
        restoreBtn.addEventListener("click", async function () {
          restoreBtn.disabled = true;
          try {
            await api("/api/v1/recycle-bin/" + encodeURIComponent(r.id) + "/restore", { method: "POST" });
            loadTrash();
          } catch (err) {
            restoreBtn.disabled = false;
            window.alert("Could not restore record: " + err.message);
          }
        });
        var permBtn = document.createElement("button");
        permBtn.type = "button";
        permBtn.className = "btn danger";
        permBtn.textContent = "Delete permanently";
        permBtn.addEventListener("click", async function () {
          if (!window.confirm("Delete " + (r.name || r.id) + " permanently? This cannot be undone.")) return;
          permBtn.disabled = true;
          try {
            await api("/api/v1/recycle-bin/" + encodeURIComponent(r.id) + "/permanent", { method: "DELETE" });
            loadTrash();
          } catch (err) {
            permBtn.disabled = false;
            window.alert("Could not delete record permanently: " + err.message);
          }
        });
        td.appendChild(restoreBtn);
        td.appendChild(document.createTextNode(" "));
        td.appendChild(permBtn);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (e) { /* recycle bin is best-effort */ }
  }
  async function loadDuplicates() {
    var statusEl = document.getElementById("dup-status");
    var container = document.getElementById("dup-clusters");
    if (!container) return;
    container.innerHTML = "";
    var typeEl = document.getElementById("dup-type");
    var dupType = typeEl ? typeEl.value : "person";
    if (statusEl) {
      statusEl.className = "setting-status";
      statusEl.textContent = "Scanning…";
    }
    try {
      var data = await api("/api/v1/duplicates?type=" + encodeURIComponent(dupType));
      var clusters = data.clusters || [];
      if (statusEl) {
        statusEl.className = "setting-status ok";
        statusEl.textContent = clusters.length ? clusters.length + " duplicate cluster(s) found." : "No duplicates found.";
      }
      if (!clusters.length) {
        container.appendChild(el("p", "hint", "No duplicate clusters."));
        return;
      }
      clusters.forEach(function (cluster) {
        var records = cluster.records || [];
        if (!records.length && cluster.entityIds) {
          records = cluster.entityIds.map(function (entityId) { return { id: entityId, name: entityId }; });
        }
        var block = document.createElement("div");
        block.className = "record-card";
        var headParts = [cluster.entityType || dupType];
        if (cluster.score !== undefined && cluster.score !== null) headParts.push("score " + cluster.score);
        if (cluster.reason) headParts.push(cluster.reason);
        block.appendChild(el("p", "acct-name", headParts.filter(Boolean).join(" · ")));
        records.forEach(function (rec, idx) {
          var label = (idx === 0 ? "Primary: " : "") + (rec.name || rec.id || "") + " (" + (rec.id || "") + ")";
          block.appendChild(el("p", "acct-meta", label));
        });
        var mergeBtn = document.createElement("button");
        mergeBtn.type = "button";
        mergeBtn.className = "btn primary";
        mergeBtn.textContent = "Merge into first";
        mergeBtn.addEventListener("click", async function () {
          if (records.length < 2) return;
          mergeBtn.disabled = true;
          try {
            await api("/api/v1/duplicates/merge", {
              method: "POST",
              body: JSON.stringify({
                primaryId: records[0].id,
                duplicateIds: records.slice(1).map(function (rec) { return rec.id; }),
              }),
            });
            loadDuplicates();
          } catch (err) {
            mergeBtn.disabled = false;
            if (statusEl) {
              statusEl.className = "setting-status error";
              statusEl.textContent = "Could not merge duplicates: " + err.message;
            }
          }
        });
        var dismissBtn = document.createElement("button");
        dismissBtn.type = "button";
        dismissBtn.className = "btn";
        dismissBtn.textContent = "Dismiss pair";
        dismissBtn.addEventListener("click", async function () {
          if (records.length < 2) return;
          dismissBtn.disabled = true;
          try {
            await api("/api/v1/duplicates/dismiss", {
              method: "POST",
              body: JSON.stringify({ entityA: records[0].id, entityB: records[1].id }),
            });
            loadDuplicates();
          } catch (err) {
            dismissBtn.disabled = false;
            if (statusEl) {
              statusEl.className = "setting-status error";
              statusEl.textContent = "Could not dismiss duplicates: " + err.message;
            }
          }
        });
        block.appendChild(mergeBtn);
        block.appendChild(document.createTextNode(" "));
        block.appendChild(dismissBtn);
        container.appendChild(block);
      });
    } catch (err) {
      if (statusEl) {
        statusEl.className = "setting-status error";
        statusEl.textContent = "Could not scan duplicates: " + err.message;
      }
    }
  }
  var currentPriceBookId = null;
  async function loadPriceBookDetail(priceBookId) {
    currentPriceBookId = priceBookId;
    var titleEl = document.getElementById("pb-detail-title");
    var tbody = document.getElementById("pb-entry-rows");
    if (!tbody) return;
    tbody.innerHTML = "";
    if (!priceBookId) {
      if (titleEl) titleEl.textContent = "Price book detail";
      return;
    }
    try {
      var data = await api("/api/v1/price-books/" + encodeURIComponent(priceBookId));
      var book = data.priceBook || {};
      if (titleEl) titleEl.textContent = book.name ? "Price book: " + book.name : "Price book detail";
      var entries = data.entries || [];
      if (!entries.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No entries yet.");
        emptyTd.colSpan = 5;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }
      entries.forEach(function (entry) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", entry.productName || entry.productId || ""));
        tr.appendChild(el("td", "acct-meta", entry.sku || "—"));
        tr.appendChild(el("td", null, fmtMoney(entry.unitPriceUsd)));
        tr.appendChild(el("td", "acct-meta", fmtMoney(entry.catalogPriceUsd)));
        var td = document.createElement("td");
        td.className = "right";
        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn danger";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", async function () {
          if (!window.confirm("Remove " + (entry.productName || entry.sku || "this product") + " from this price book?")) return;
          try {
            await api("/api/v1/price-books/entries/" + encodeURIComponent(entry.id), { method: "DELETE" });
            loadPriceBookDetail(priceBookId);
          } catch (err) {
            window.alert("Could not delete entry: " + err.message);
          }
        });
        td.appendChild(delBtn);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (e) { /* price book detail is best-effort */ }
  }
  async function loadPriceBooks() {
    var tbody = document.getElementById("pb-rows");
    if (!tbody) return;
    tbody.innerHTML = "";
    try {
      var data = await api("/api/v1/price-books");
      var books = data.priceBooks || [];
      if (!books.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No price books yet.");
        emptyTd.colSpan = 3;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }
      books.forEach(function (book) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", book.name || ""));
        tr.appendChild(el("td", null, book.currency || "USD"));
        var td = document.createElement("td");
        td.className = "right";
        var viewBtn = document.createElement("button");
        viewBtn.type = "button";
        viewBtn.className = "btn";
        viewBtn.textContent = "View";
        viewBtn.addEventListener("click", function () { loadPriceBookDetail(book.id); });
        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn danger";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", async function () {
          if (!window.confirm("Delete price book " + (book.name || book.id) + "?")) return;
          try {
            await api("/api/v1/price-books/" + encodeURIComponent(book.id), { method: "DELETE" });
            if (currentPriceBookId === book.id) loadPriceBookDetail(null);
            loadPriceBooks();
          } catch (err) {
            window.alert("Could not delete price book: " + err.message);
          }
        });
        td.appendChild(viewBtn);
        td.appendChild(document.createTextNode(" "));
        td.appendChild(delBtn);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (e) { /* price books are best-effort */ }
  }
  async function loadCollabSettings() {
    if (!isAdmin) return;
    try {
      var usersData = await api("/api/v1/users");
      collabUsersByEmail = {};
      (usersData.users || []).forEach(function (u) { collabUsersByEmail[u.email] = u.id; });
      fillUserSelect("terr-owner", true);
      fillUserSelect("terr-rep-user", false);
      fillUserSelect("rule-assignee-user", true);
    } catch (e) { /* selects stay empty */ }
    try {
      var terrData = await api("/api/v1/territories");
      var terrBody = document.getElementById("terr-rows");
      terrBody.innerHTML = "";
      var terrSel = document.getElementById("terr-rep-territory");
      terrSel.innerHTML = "";
      var parentSel = document.getElementById("terr-parent");
      parentSel.innerHTML = "";
      var noneOpt2 = document.createElement("option");
      noneOpt2.value = "";
      noneOpt2.textContent = "None (root)";
      parentSel.appendChild(noneOpt2);
      var transferSel = document.getElementById("terr-transfer-to");
      transferSel.innerHTML = "";
      (terrData.territories || []).forEach(function (t) {
        var opt = document.createElement("option");
        opt.value = t.id;
        opt.textContent = t.name;
        terrSel.appendChild(opt);
        var opt2 = document.createElement("option");
        opt2.value = t.id;
        opt2.textContent = t.name;
        parentSel.appendChild(opt2);
        var opt3 = document.createElement("option");
        opt3.value = t.id;
        opt3.textContent = t.name;
        transferSel.appendChild(opt3);
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", t.name));
        tr.appendChild(el("td", null, t.type));
        tr.appendChild(el("td", "acct-meta", JSON.stringify(t.criteria || [])));
        tr.appendChild(el("td", "acct-meta", t.ownerId ? "set" : "—"));
        tr.appendChild(el("td", "acct-meta", String((t.reps || []).length)));
        var td = document.createElement("td");
        td.className = "right";
        var del = document.createElement("button");
        del.type = "button";
        del.className = "btn danger";
        del.textContent = "Delete";
        del.addEventListener("click", async function () {
          if (!window.confirm("Delete territory " + t.name + "?")) return;
          try {
            await api("/api/v1/territories/" + t.id, { method: "DELETE" });
            loadCollabSettings();
          } catch (err) {
            window.alert("Could not delete territory: " + err.message);
          }
        });
        td.appendChild(del);
        tr.appendChild(td);
        terrBody.appendChild(tr);
      });
    } catch (e) { /* territories table is best-effort */ }
    try {
      var accountsData = await api("/api/v1/accounts?limit=200");
      var accSel = document.getElementById("terr-assign-account");
      accSel.innerHTML = "";
      (accountsData.accounts || []).forEach(function (a) {
        var opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent = a.name || a.id;
        accSel.appendChild(opt);
      });
    } catch (e) { /* assign select is best-effort */ }
    try {
      var queuesData = await api("/api/v1/omnichannel/queues");
      var queueBody = document.getElementById("queue-rows");
      queueBody.innerHTML = "";
      var ruleQueueSel = document.getElementById("rule-queue");
      ruleQueueSel.innerHTML = "";
      var supQueueSel = document.getElementById("sup-queue");
      supQueueSel.innerHTML = "";
      (queuesData.queues || []).forEach(function (qq) {
        var opt = document.createElement("option");
        opt.value = qq.id;
        opt.textContent = qq.name;
        ruleQueueSel.appendChild(opt);
        var supOpt = document.createElement("option");
        supOpt.value = qq.id;
        supOpt.textContent = qq.name;
        supQueueSel.appendChild(supOpt);
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", qq.name));
        tr.appendChild(el("td", null, qq.type));
        tr.appendChild(el("td", null, qq.isDefault ? "Yes" : "—"));
        tr.appendChild(el("td", null, qq.firstResponseHours + "h"));
        tr.appendChild(el("td", null, qq.resolutionHours + "h"));
        queueBody.appendChild(tr);
      });
    } catch (e) { /* queues table is best-effort */ }
    try {
      var rulesData = await api("/api/v1/omnichannel/rules");
      var ruleBody = document.getElementById("rule-rows");
      ruleBody.innerHTML = "";
      (rulesData.rules || []).forEach(function (r) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-meta", r.queueId.slice(0, 8) + "…"));
        tr.appendChild(el("td", null, r.conditionField + " " + r.conditionOp + " " + r.conditionValue));
        tr.appendChild(el("td", null, r.assigneeType === "user" ? "User" : r.assigneeType === "round_robin" ? "Round robin (" + (r.roundRobinUserIds || []).length + ")" : "Queue"));
        tr.appendChild(el("td", null, String(r.priority)));
        ruleBody.appendChild(tr);
      });
    } catch (e) { /* rules table is best-effort */ }
    try {
      var slaData = await api("/api/v1/omnichannel/sla?limit=20");
      var slaBody = document.getElementById("sla-rows");
      slaBody.innerHTML = "";
      (slaData.sla || []).forEach(function (s) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", s.caseSubject || s.caseId));
        tr.appendChild(el("td", null, s.caseStatus || "new"));
        tr.appendChild(el("td", "acct-meta", fmtDate(s.firstResponseDue)));
        tr.appendChild(el("td", "acct-meta", fmtDate(s.resolutionDue)));
        tr.appendChild(el("td", null, s.breached ? "Breached" : "OK"));
        slaBody.appendChild(tr);
      });
      if (!(slaData.sla || []).length) {
        var sEmpty = document.createElement("tr");
        var sEmptyTd = el("td", null, "No SLA records yet — they open when cases are created.");
        sEmptyTd.colSpan = 5;
        sEmpty.appendChild(sEmptyTd);
        slaBody.appendChild(sEmpty);
      }
    } catch (e) { /* sla table is best-effort */ }
    try {
      var ppcData = await api("/api/v1/admin/portal-profile-changes?status=pending");
      var ppcBody = document.getElementById("ppc-rows");
      ppcBody.innerHTML = "";
      var changes = ppcData.changes || [];
      if (!changes.length) {
        var pEmpty = document.createElement("tr");
        var pEmptyTd = el("td", null, "No pending portal profile changes.");
        pEmptyTd.colSpan = 5;
        pEmpty.appendChild(pEmptyTd);
        ppcBody.appendChild(pEmpty);
      }
      changes.forEach(function (c) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", c.requesterEmail));
        tr.appendChild(el("td", null, c.field));
        tr.appendChild(el("td", "acct-meta", c.currentValue || "—"));
        tr.appendChild(el("td", null, c.requestedValue));
        var td = document.createElement("td");
        td.className = "right";
        var approve = document.createElement("button");
        approve.type = "button";
        approve.className = "btn primary";
        approve.textContent = "Approve";
        approve.addEventListener("click", async function () {
          approve.disabled = true;
          try {
            await api("/api/v1/admin/portal-profile-changes/" + c.id + "/approve", { method: "POST" });
            loadCollabSettings();
          } catch (err) {
            approve.disabled = false;
            window.alert("Could not approve: " + err.message);
          }
        });
        var reject = document.createElement("button");
        reject.type = "button";
        reject.className = "btn danger";
        reject.textContent = "Reject";
        reject.addEventListener("click", async function () {
          reject.disabled = true;
          try {
            await api("/api/v1/admin/portal-profile-changes/" + c.id + "/reject", { method: "POST" });
            loadCollabSettings();
          } catch (err) {
            reject.disabled = false;
            window.alert("Could not reject: " + err.message);
          }
        });
        td.appendChild(approve);
        td.appendChild(document.createTextNode(" "));
        td.appendChild(reject);
        tr.appendChild(td);
        ppcBody.appendChild(tr);
      });
    } catch (e) { /* profile changes are best-effort */ }
    try {
      var packsData = await api("/api/v1/meta/packs");
      var packSel = document.getElementById("pack-select");
      packSel.innerHTML = "";
      (packsData.packs || []).forEach(function (p) {
        var opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.name;
        packSel.appendChild(opt);
      });
      var metaData = await api("/api/v1/meta/deal-desk");
      if (metaData.pack && metaData.pack.id) packSel.value = metaData.pack.id;
    } catch (e) { /* pack selector is best-effort */ }
    try {
      var capData = await api("/api/v1/admin/capture-policy");
      document.getElementById("cap-fields").value = (capData.autoApplyFields || []).join(", ");
      document.getElementById("cap-confidence").value = String(capData.minConfidence !== undefined ? capData.minConfidence : 0.9);
    } catch (e) { /* capture policy is best-effort */ }
    try {
      var rulesData = await api("/api/v1/cpq/rules");
      var rulesBody = document.getElementById("cpq-rule-rows");
      rulesBody.innerHTML = "";
      var ruleRows = rulesData.rules || [];
      if (!ruleRows.length) {
        var rEmpty = document.createElement("tr");
        var rEmptyTd = el("td", null, "No CPQ rules yet.");
        rEmptyTd.colSpan = 4;
        rEmpty.appendChild(rEmptyTd);
        rulesBody.appendChild(rEmpty);
      }
      ruleRows.forEach(function (r) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", r.name));
        tr.appendChild(el("td", null, r.kind));
        tr.appendChild(el("td", "acct-meta", r.triggerSku + " → " + r.targetSku + (r.discountPct ? " (" + r.discountPct + "%)" : "")));
        var td = document.createElement("td");
        td.className = "right";
        var del = document.createElement("button");
        del.type = "button";
        del.className = "btn danger";
        del.textContent = "Delete";
        del.addEventListener("click", async function () {
          if (!window.confirm("Delete CPQ rule " + r.name + "?")) return;
          try {
            await api("/api/v1/cpq/rules/" + r.id, { method: "DELETE" });
            loadCollabSettings();
          } catch (err) {
            window.alert("Could not delete rule: " + err.message);
          }
        });
        td.appendChild(del);
        tr.appendChild(td);
        rulesBody.appendChild(tr);
      });
    } catch (e) { /* cpq rules are best-effort */ }
    try {
      var segData = await api("/api/v1/segments");
      var segBody = document.getElementById("seg-rows");
      segBody.innerHTML = "";
      var segSel = document.getElementById("cad-enroll-seg");
      segSel.innerHTML = "";
      var segPlaceholder = document.createElement("option");
      segPlaceholder.value = "";
      segPlaceholder.textContent = "Select a segment";
      segSel.appendChild(segPlaceholder);
      var segmentRows = segData.segments || [];
      if (!segmentRows.length) {
        var segEmpty = document.createElement("tr");
        var segEmptyTd = el("td", null, "No segments yet.");
        segEmptyTd.colSpan = 4;
        segEmpty.appendChild(segEmptyTd);
        segBody.appendChild(segEmpty);
      }
      segmentRows.forEach(function (s) {
        var segOpt = document.createElement("option");
        segOpt.value = s.id;
        segOpt.textContent = s.name;
        segSel.appendChild(segOpt);
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", s.name));
        tr.appendChild(el("td", null, s.entityType));
        tr.appendChild(el("td", "acct-meta", JSON.stringify(s.conditions || [])));
        var td = document.createElement("td");
        td.className = "right";
        var evalBtn = document.createElement("button");
        evalBtn.type = "button";
        evalBtn.className = "btn";
        evalBtn.textContent = "Evaluate";
        evalBtn.addEventListener("click", async function () {
          var statusEl = document.getElementById("seg-status");
          try {
            var result = await api("/api/v1/segments/" + s.id + "/evaluate", { method: "POST" });
            statusEl.className = "setting-status ok";
            statusEl.textContent = s.name + ": " + (result.count || 0) + " matching record(s).";
          } catch (err) {
            statusEl.className = "setting-status error";
            statusEl.textContent = "Could not evaluate segment: " + err.message;
          }
        });
        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn danger";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", async function () {
          if (!window.confirm("Delete segment " + s.name + "?")) return;
          try {
            await api("/api/v1/segments/" + s.id, { method: "DELETE" });
            loadCollabSettings();
          } catch (err) {
            window.alert("Could not delete segment: " + err.message);
          }
        });
        td.appendChild(evalBtn);
        td.appendChild(document.createTextNode(" "));
        td.appendChild(delBtn);
        tr.appendChild(td);
        segBody.appendChild(tr);
      });
    } catch (e) { /* segments table is best-effort */ }
    try {
      var cadData = await api("/api/v1/cadences");
      var enrollCadSel = document.getElementById("cad-enroll-cad");
      enrollCadSel.innerHTML = "";
      var viewCadSel = document.getElementById("cad-view-sel");
      viewCadSel.innerHTML = "";
      (cadData.cadences || []).forEach(function (c) {
        var enrollOpt = document.createElement("option");
        enrollOpt.value = c.id;
        enrollOpt.textContent = c.name;
        enrollCadSel.appendChild(enrollOpt);
        var viewOpt = document.createElement("option");
        viewOpt.value = c.id;
        viewOpt.textContent = c.name;
        viewCadSel.appendChild(viewOpt);
      });
    } catch (e) { /* cadences are best-effort */ }
    try { await loadModules(); } catch (e) { /* custom modules are best-effort */ }
    try { await loadTrash(); } catch (e) { /* recycle bin is best-effort */ }
    try { await loadPriceBooks(); } catch (e) { /* price books are best-effort */ }
    try {
      var pbProductsData = await api("/api/v1/products?limit=200");
      var pbProductSel = document.getElementById("pb-product-sel");
      if (pbProductSel) {
        pbProductSel.innerHTML = "";
        (pbProductsData.products || []).forEach(function (p) {
          var opt = document.createElement("option");
          opt.value = p.id;
          var pbPrice = p.unitPriceUsd !== undefined ? p.unitPriceUsd : p.priceUsd;
          opt.textContent = (p.name || p.id) + (p.sku ? " · " + p.sku : "") + (pbPrice !== undefined && pbPrice !== null ? " · " + fmtMoney(pbPrice) : "");
          pbProductSel.appendChild(opt);
        });
      }
    } catch (e) { /* products for price books are best-effort */ }
  }
  document.getElementById("cpq-rule-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("cpq-rule-status");
    var discountRaw = document.getElementById("cpq-rule-discount").value.trim();
    try {
      await api("/api/v1/cpq/rules", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("cpq-rule-name").value.trim(),
          kind: document.getElementById("cpq-rule-kind").value,
          triggerSku: document.getElementById("cpq-rule-trigger").value.trim(),
          targetSku: document.getElementById("cpq-rule-target").value.trim(),
          discountPct: discountRaw ? Number(discountRaw) : undefined,
          message: document.getElementById("cpq-rule-message").value.trim() || undefined,
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "CPQ rule added.";
      loadCollabSettings();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not add rule: " + err.message;
    }
  });
  document.getElementById("cap-save-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("cap-status");
    try {
      await api("/api/v1/admin/capture-policy", {
        method: "PUT",
        body: JSON.stringify({
          autoApplyFields: document.getElementById("cap-fields").value.split(",").map(function (f) { return f.trim(); }).filter(Boolean),
          minConfidence: Number(document.getElementById("cap-confidence").value || 0.9),
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Capture auto-apply policy saved.";
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not save capture policy: " + err.message;
    }
  });
  document.getElementById("terr-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("terr-status");
    var criteria = null;
    try {
      criteria = JSON.parse(document.getElementById("terr-criteria").value || "[]");
    } catch (e) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Criteria must be valid JSON.";
      return;
    }
    try {
      var createdTerritory = await api("/api/v1/territories", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("terr-name").value.trim(),
          type: document.getElementById("terr-type").value,
          criteria: criteria,
          ownerId: document.getElementById("terr-owner").value || undefined,
          parentId: document.getElementById("terr-parent").value || undefined,
        }),
      });
      var quotaVal = Number(document.getElementById("terr-quota").value || 0);
      if (quotaVal > 0 && createdTerritory.territory && createdTerritory.territory.id) {
        await api("/api/v1/territories/" + createdTerritory.territory.id + "/quota", {
          method: "PUT",
          body: JSON.stringify({ periodType: "month", quotaUsd: quotaVal }),
        });
      }
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Territory created — matching accounts and leads auto-assign on create/update.";
      loadCollabSettings();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not create territory: " + err.message;
    }
  });
  document.getElementById("terr-add-rep-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("terr-status");
    try {
      await api("/api/v1/territories/" + document.getElementById("terr-rep-territory").value + "/reps", {
        method: "POST",
        body: JSON.stringify({ userId: document.getElementById("terr-rep-user").value }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Rep added.";
      loadCollabSettings();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not add rep: " + err.message;
    }
  });
  document.getElementById("terr-assign-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("terr-status");
    try {
      var data = await api("/api/v1/territories/" + document.getElementById("terr-rep-territory").value + "/assign-account", {
        method: "POST",
        body: JSON.stringify({ accountId: document.getElementById("terr-assign-account").value }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = data.assigned ? "Account assigned to the territory owner." : "Account does not match this territory's criteria.";
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not assign account: " + err.message;
    }
  });
  document.getElementById("terr-transfer-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("terr-status");
    try {
      var data = await api("/api/v1/territories/" + document.getElementById("terr-rep-territory").value + "/transfer", {
        method: "POST",
        body: JSON.stringify({
          accountIds: [document.getElementById("terr-assign-account").value],
          toTerritoryId: document.getElementById("terr-transfer-to").value,
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Transferred " + data.transferred + " account(s).";
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not transfer account: " + err.message;
    }
  });
  document.getElementById("queue-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("queue-status");
    try {
      await api("/api/v1/omnichannel/queues", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("queue-name").value.trim(),
          type: document.getElementById("queue-type").value,
          isDefault: document.getElementById("queue-is-default").checked,
          firstResponseHours: Number(document.getElementById("queue-first-hours").value || 4),
          resolutionHours: Number(document.getElementById("queue-res-hours").value || 24),
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Queue created.";
      loadCollabSettings();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not create queue: " + err.message;
    }
  });
  document.getElementById("rule-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("rule-status");
    var rrRaw = document.getElementById("rule-rr-emails").value.trim();
    var rrIds = rrRaw
      ? rrRaw.split(",").map(function (e) { return collabUsersByEmail[e.trim().toLowerCase()] || ""; }).filter(Boolean)
      : [];
    try {
      await api("/api/v1/omnichannel/rules", {
        method: "POST",
        body: JSON.stringify({
          queueId: document.getElementById("rule-queue").value,
          conditionField: document.getElementById("rule-field").value.trim(),
          conditionOp: document.getElementById("rule-op").value,
          conditionValue: document.getElementById("rule-value").value,
          assigneeType: document.getElementById("rule-assignee-type").value,
          assigneeUserId: document.getElementById("rule-assignee-user").value || undefined,
          roundRobinUserIds: rrIds,
          priority: Number(document.getElementById("rule-priority").value || 100),
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Rule created — it applies to new cases.";
      loadCollabSettings();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not create rule: " + err.message;
    }
  });
  document.getElementById("pack-save-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("pack-status");
    try {
      var data = await api("/api/v1/admin/pack", {
        method: "PUT",
        body: JSON.stringify({ packId: document.getElementById("pack-select").value }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Pack applied: " + data.pack.name + " (" + data.seededFields + " fields seeded).";
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not apply pack: " + err.message;
    }
  });
  document.getElementById("seg-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("seg-status");
    var conditions = null;
    try {
      conditions = JSON.parse(document.getElementById("seg-cond").value.trim() || "[]");
    } catch (e) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Conditions must be valid JSON.";
      return;
    }
    try {
      await api("/api/v1/segments", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("seg-name").value.trim(),
          entityType: document.getElementById("seg-type").value,
          conditions: conditions,
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Segment created.";
      loadCollabSettings();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not create segment: " + err.message;
    }
  });
  document.getElementById("cad-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("cad-status");
    var steps = null;
    try {
      steps = JSON.parse(document.getElementById("cad-steps").value.trim() || "[]");
    } catch (e) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Steps must be valid JSON.";
      return;
    }
    try {
      await api("/api/v1/cadences", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("cad-name").value.trim(),
          entityType: document.getElementById("cad-type").value,
          steps: steps,
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Cadence created.";
      loadCollabSettings();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not create cadence: " + err.message;
    }
  });
  document.getElementById("cad-enroll-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("cad-status");
    var cadenceId = document.getElementById("cad-enroll-cad").value;
    var segmentId = document.getElementById("cad-enroll-seg").value;
    if (!cadenceId) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Select a cadence first.";
      return;
    }
    try {
      var data = await api("/api/v1/cadences/" + cadenceId + "/enroll", {
        method: "POST",
        body: JSON.stringify(segmentId ? { segmentId: segmentId } : {}),
      });
      var enrolledCount = Array.isArray(data.enrolled) ? data.enrolled.length : (data.enrolled || 0);
      var duplicateCount = Array.isArray(data.duplicates) ? data.duplicates.length : (data.duplicates || 0);
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Enrolled " + enrolledCount + " record(s)" + (duplicateCount ? "; " + duplicateCount + " already enrolled." : ".");
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not enroll segment: " + err.message;
    }
  });
  document.getElementById("cad-view-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("cad-status");
    var cadenceId = document.getElementById("cad-view-sel").value;
    var enrBody = document.getElementById("cad-enr-rows");
    enrBody.innerHTML = "";
    if (!cadenceId) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Select a cadence first.";
      return;
    }
    try {
      var data = await api("/api/v1/cadences/" + cadenceId + "/enrollments");
      var enrollments = data.enrollments || [];
      if (!enrollments.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No enrollments yet.");
        emptyTd.colSpan = 4;
        emptyTr.appendChild(emptyTd);
        enrBody.appendChild(emptyTr);
        return;
      }
      enrollments.forEach(function (enr) {
        var entityLabel = enr.entityName || enr.entityLabel || enr.entityId || enr.id || "—";
        var stepVal = enr.currentStep !== undefined ? enr.currentStep : (enr.stepIndex !== undefined ? enr.stepIndex : (enr.step !== undefined ? enr.step : "—"));
        var stepLabel = typeof stepVal === "object" && stepVal !== null ? JSON.stringify(stepVal) : String(stepVal);
        var dueVal = enr.nextDueAt || enr.nextStepAt || enr.nextDue || enr.nextActionAt;
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", entityLabel));
        tr.appendChild(el("td", null, stepLabel));
        tr.appendChild(el("td", null, enr.status || "—"));
        tr.appendChild(el("td", "acct-meta", dueVal ? fmtDate(dueVal) : "—"));
        enrBody.appendChild(tr);
      });
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not load enrollments: " + err.message;
    }
  });
  document.getElementById("mod-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("mod-status");
    try {
      await api("/api/v1/modules", {
        method: "POST",
        body: JSON.stringify({
          key: document.getElementById("mod-key").value.trim(),
          label: document.getElementById("mod-label").value.trim(),
          pluralLabel: document.getElementById("mod-plural").value.trim() || undefined,
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Module created.";
      loadModules();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not create module: " + err.message;
    }
  });
  document.getElementById("mod-rec-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("mod-rec-status");
    if (!currentModuleKey) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Open a module's Records first.";
      return;
    }
    var fields = null;
    try {
      fields = JSON.parse(document.getElementById("mod-rec-fields").value.trim() || "{}");
    } catch (e) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Fields must be valid JSON.";
      return;
    }
    try {
      await api("/api/v1/modules/" + encodeURIComponent(currentModuleKey) + "/records", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("mod-rec-name").value.trim(),
          fields: fields,
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Record added.";
      loadModuleRecords();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not add record: " + err.message;
    }
  });
  document.getElementById("trash-reload-btn").addEventListener("click", function () { loadTrash(); });
  document.getElementById("dup-scan-btn").addEventListener("click", function () { loadDuplicates(); });
  document.getElementById("pb-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("pb-status");
    try {
      await api("/api/v1/price-books", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("pb-name").value.trim(),
          currency: document.getElementById("pb-currency").value.trim() || "USD",
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Price book created.";
      loadPriceBooks();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not create price book: " + err.message;
    }
  });
  document.getElementById("pb-add-entry-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("pb-status");
    if (!currentPriceBookId) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Open a price book with View first.";
      return;
    }
    var productId = document.getElementById("pb-product-sel").value;
    var entryPriceRaw = document.getElementById("pb-entry-price").value.trim();
    if (!productId || !entryPriceRaw) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Choose a product and a book price first.";
      return;
    }
    try {
      await api("/api/v1/price-books/" + encodeURIComponent(currentPriceBookId) + "/entries", {
        method: "POST",
        body: JSON.stringify({ productId: productId, unitPriceUsd: Number(entryPriceRaw) }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Entry added.";
      loadPriceBookDetail(currentPriceBookId);
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not add entry: " + err.message;
    }
  });
  document.getElementById("mass-apply-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("mass-status");
    var entityType = document.getElementById("mass-type").value.trim();
    var action = document.getElementById("mass-action").value;
    var entityIds = document.getElementById("mass-ids").value.split("\\n").map(function (line) { return line.trim(); }).filter(Boolean);
    var segmentId = document.getElementById("mass-segment").value.trim();
    var field = document.getElementById("mass-field").value.trim();
    var value = document.getElementById("mass-value").value;
    var toUserId = document.getElementById("mass-user").value.trim();
    if (!entityType) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Add an entity type (module key, e.g. person) first.";
      return;
    }
    if (!entityIds.length && !segmentId) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Add at least one record ID or a segment ID.";
      return;
    }
    if (action === "update" && !field) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Add a field to update first.";
      return;
    }
    if (action === "transfer" && !toUserId) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Add a user ID to transfer to first.";
      return;
    }
    if (action === "delete" && !window.confirm("Delete the selected " + entityType + " record(s)? This cannot be undone.")) return;
    if (action === "transfer" && !window.confirm("Transfer the selected " + entityType + " record(s) to the given user?")) return;
    try {
      var data = null;
      if (action === "delete") {
        var deletePayload = { entityType: entityType, entityIds: entityIds };
        if (segmentId) deletePayload.segmentId = segmentId;
        data = await api("/api/v1/mass-delete", { method: "POST", body: JSON.stringify(deletePayload) });
        statusEl.className = "setting-status ok";
        statusEl.textContent = "Deleted " + (data.deleted !== undefined ? data.deleted : entityIds.length) + " record(s).";
      } else if (action === "transfer") {
        var transferPayload = { entityType: entityType, entityIds: entityIds, toUserId: toUserId };
        if (segmentId) transferPayload.segmentId = segmentId;
        data = await api("/api/v1/mass-transfer", { method: "POST", body: JSON.stringify(transferPayload) });
        statusEl.className = "setting-status ok";
        statusEl.textContent = "Transferred " + (data.transferred !== undefined ? data.transferred : entityIds.length) + " record(s).";
      } else {
        var updatePayload = { entityType: entityType, field: field, value: value };
        if (entityIds.length) updatePayload.entityIds = entityIds;
        if (segmentId) updatePayload.segmentId = segmentId;
        data = await api("/api/v1/mass-update", { method: "POST", body: JSON.stringify(updatePayload) });
        statusEl.className = "setting-status ok";
        statusEl.textContent = "Updated " + (data.updated !== undefined ? data.updated : entityIds.length) + " record(s).";
      }
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not apply mass action: " + err.message;
    }
  });

  // ---- Projects & tasks ---------------------------------------------------------
  var projOpenId = "";
  async function loadProjects() {
    var statusEl = document.getElementById("proj-status");
    try {
      var settled = await Promise.all([api("/api/v1/projects"), api("/api/v1/accounts?limit=100")]);
      var accSel = document.getElementById("proj-account");
      accSel.innerHTML = "";
      var noneOpt = document.createElement("option");
      noneOpt.value = "";
      noneOpt.textContent = "None";
      accSel.appendChild(noneOpt);
      (settled[1].accounts || []).forEach(function (a) {
        var opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent = a.name || a.id;
        accSel.appendChild(opt);
      });
      var tbody = document.getElementById("proj-rows");
      tbody.innerHTML = "";
      var projects = settled[0].projects || [];
      if (!projects.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No projects yet. Create one above.");
        emptyTd.colSpan = 5;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
      }
      projects.forEach(function (p) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", p.name));
        tr.appendChild(el("td", null, capitalize(p.status || "planning")));
        tr.appendChild(el("td", null, (p.doneCount || 0) + " / " + (p.taskCount || 0)));
        tr.appendChild(el("td", "acct-meta", p.dueDate || "—"));
        var td = document.createElement("td");
        td.className = "right";
        var open = document.createElement("button");
        open.type = "button";
        open.className = "btn";
        open.textContent = "Open";
        open.addEventListener("click", function () { openProject(p.id, p.name); });
        td.appendChild(open);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
      statusEl.hidden = true;
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not load projects. " + err.message;
    }
  }
  async function openProject(id, name) {
    projOpenId = id;
    document.getElementById("proj-detail").hidden = false;
    document.getElementById("proj-detail-title").textContent = name || "Project tasks";
    try {
      var data = await api("/api/v1/projects/" + id);
      var tbody = document.getElementById("task-rows");
      tbody.innerHTML = "";
      var tasks = data.tasks || [];
      if (!tasks.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No tasks yet — add one above.");
        emptyTd.colSpan = 4;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
      }
      tasks.forEach(function (t) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", t.title));
        tr.appendChild(el("td", null, capitalize(t.priority || "medium")));
        tr.appendChild(el("td", "acct-meta", t.dueAt ? fmtDate(t.dueAt) : "—"));
        var td = document.createElement("td");
        var sel = document.createElement("select");
        sel.className = "stage-move";
        sel.setAttribute("aria-label", "Status for " + t.title);
        ["todo", "in_progress", "blocked", "done"].forEach(function (s) {
          var opt = document.createElement("option");
          opt.value = s;
          opt.textContent = s.replace(/_/g, " ");
          if (s === t.status) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener("change", async function () {
          try {
            await api("/api/v1/tasks/" + t.id, { method: "PATCH", body: JSON.stringify({ status: sel.value }) });
            loadProjects();
            openProject(id, name);
          } catch (err) {
            window.alert("Could not update task: " + err.message);
          }
        });
        td.appendChild(sel);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (err) {
      window.alert("Could not load project tasks: " + err.message);
    }
  }
  document.getElementById("proj-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("proj-status");
    try {
      await api("/api/v1/projects", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("proj-name").value.trim(),
          accountId: document.getElementById("proj-account").value || undefined,
          status: document.getElementById("proj-status-select").value,
          dueDate: document.getElementById("proj-due").value || undefined,
        }),
      });
      document.getElementById("proj-name").value = "";
      loadProjects();
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not create project: " + err.message;
    }
  });
  document.getElementById("task-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("proj-status");
    if (!projOpenId) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Open a project first.";
      return;
    }
    try {
      await api("/api/v1/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: document.getElementById("task-title").value.trim(),
          projectId: projOpenId,
          priority: document.getElementById("task-priority").value,
          assigneeId: document.getElementById("task-assignee").value || undefined,
          dueAt: document.getElementById("task-due").value || undefined,
        }),
      });
      document.getElementById("task-title").value = "";
      openProject(projOpenId, document.getElementById("proj-detail-title").textContent);
      loadProjects();
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not create task: " + err.message;
    }
  });

  // ---- Calendar -------------------------------------------------------------------
  var calCursor = null;
  function calMonthKey(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  }
  async function loadCalendar() {
    if (!calCursor) calCursor = new Date();
    var statusEl = document.getElementById("cal-status");
    var month = calMonthKey(calCursor);
    document.getElementById("cal-label").textContent = calCursor.toLocaleString("en-US", { month: "long", year: "numeric" });
    var grid = document.getElementById("cal-grid");
    grid.innerHTML = "";
    statusEl.className = "status";
    statusEl.hidden = false;
    statusEl.textContent = "Loading calendar…";
    try {
      var data = await api("/api/v1/calendar?month=" + month);
      var byDate = {};
      (data.events || []).forEach(function (ev) {
        var list = byDate[ev.date] || [];
        list.push(ev);
        byDate[ev.date] = list;
      });
      var year = calCursor.getFullYear();
      var mon = calCursor.getMonth();
      var first = new Date(year, mon, 1);
      var startOffset = (first.getDay() + 6) % 7;
      var cursor = new Date(year, mon, 1 - startOffset);
      for (var week = 0; week < 6; week++) {
        var tr = document.createElement("tr");
        for (var dow = 0; dow < 7; dow++) {
          var cellDate = new Date(cursor);
          var key = cellDate.getFullYear() + "-" + String(cellDate.getMonth() + 1).padStart(2, "0") + "-" + String(cellDate.getDate()).padStart(2, "0");
          var td = document.createElement("td");
          td.style.verticalAlign = "top";
          td.style.minHeight = "72px";
          if (cellDate.getMonth() !== mon) td.style.opacity = "0.45";
          var dayLabel = document.createElement("div");
          dayLabel.className = "acct-meta";
          dayLabel.textContent = String(cellDate.getDate());
          td.appendChild(dayLabel);
          (byDate[key] || []).forEach(function (ev) {
            var chip = document.createElement("button");
            chip.type = "button";
            chip.className = "deal-link";
            chip.textContent = ev.kind + ": " + ev.title;
            chip.style.display = "block";
            chip.addEventListener("click", function () {
              if (ev.entityType === "deal") window.location.hash = "deal/" + encodeURIComponent(ev.entityId);
              else if (ev.entityType === "account") window.location.hash = "account/" + encodeURIComponent(ev.entityId);
              else if (ev.entityType === "case") window.location.hash = "cases";
              else if (ev.entityType === "task") window.location.hash = "projects";
              else if (ev.entityType === "work_order") window.location.hash = "workorders";
              else window.location.hash = "activity";
            });
            td.appendChild(chip);
          });
          tr.appendChild(td);
          cursor.setDate(cursor.getDate() + 1);
        }
        grid.appendChild(tr);
        if (cursor.getMonth() !== mon && week >= 3) break;
      }
      statusEl.hidden = true;
    } catch (err) {
      statusEl.textContent = "Could not load calendar. " + err.message;
      statusEl.className = "status error";
    }
  }
  document.getElementById("cal-prev-btn").addEventListener("click", function () {
    if (!calCursor) calCursor = new Date();
    calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() - 1, 1);
    loadCalendar();
  });
  document.getElementById("cal-next-btn").addEventListener("click", function () {
    if (!calCursor) calCursor = new Date();
    calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() + 1, 1);
    loadCalendar();
  });
  document.getElementById("cal-today-btn").addEventListener("click", function () {
    calCursor = new Date();
    loadCalendar();
  });

  // ---- Studio + Security Groups settings -------------------------------------------
  async function loadStudioGroups() {
    if (!isAdmin) return;
    try {
      var usersData = await api("/api/v1/users");
      collabUsersByEmail = {};
      var userOptions = [];
      (usersData.users || []).forEach(function (u) {
        collabUsersByEmail[u.email] = u.id;
        userOptions.push(u);
      });
      var memberSel = document.getElementById("sg-member-user");
      memberSel.innerHTML = "";
      userOptions.forEach(function (u) {
        var opt = document.createElement("option");
        opt.value = u.id;
        opt.textContent = u.email;
        memberSel.appendChild(opt);
      });
      var taskAssigneeSel = document.getElementById("task-assignee");
      if (taskAssigneeSel) {
        taskAssigneeSel.innerHTML = "";
        var meOpt = document.createElement("option");
        meOpt.value = "";
        meOpt.textContent = "Me";
        taskAssigneeSel.appendChild(meOpt);
        userOptions.forEach(function (u) {
          var opt = document.createElement("option");
          opt.value = u.id;
          opt.textContent = u.email;
          taskAssigneeSel.appendChild(opt);
        });
      }
    } catch (e) { /* user selects are best-effort */ }
    loadStudioFields();
    loadSecurityGroups();
  }
  async function loadStudioFields() {
    var tbody = document.getElementById("studio-rows");
    tbody.innerHTML = "";
    var entityType = document.getElementById("studio-entity").value;
    try {
      var data = await api("/api/v1/studio/fields?entityType=" + encodeURIComponent(entityType));
      var rows = data.fields || [];
      if (!rows.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No custom fields for this type yet.");
        emptyTd.colSpan = 4;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
      }
      rows.forEach(function (f) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", f.key));
        tr.appendChild(el("td", null, f.type));
        tr.appendChild(el("td", null, f.required ? "Yes" : "No"));
        var td = document.createElement("td");
        td.className = "right";
        var del = document.createElement("button");
        del.type = "button";
        del.className = "btn danger";
        del.textContent = "Delete";
        del.addEventListener("click", async function () {
          if (!window.confirm("Delete custom field " + f.key + "?")) return;
          try {
            await api("/api/v1/studio/fields/" + f.id, { method: "DELETE" });
            loadStudioFields();
          } catch (err) {
            window.alert("Could not delete field: " + err.message);
          }
        });
        td.appendChild(del);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (e) { /* studio table is best-effort */ }
  }
  async function loadSecurityGroups() {
    var tbody = document.getElementById("sg-rows");
    tbody.innerHTML = "";
    var groupSel = document.getElementById("sg-member-group");
    var recordSel = document.getElementById("sg-record-group");
    groupSel.innerHTML = "";
    recordSel.innerHTML = "";
    var noneOpt = document.createElement("option");
    noneOpt.value = "";
    noneOpt.textContent = "None (open)";
    recordSel.appendChild(noneOpt);
    try {
      var data = await api("/api/v1/security-groups");
      var groups = data.groups || [];
      if (!groups.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No security groups yet.");
        emptyTd.colSpan = 3;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
      }
      groups.forEach(function (g) {
        var opt = document.createElement("option");
        opt.value = g.id;
        opt.textContent = g.name;
        groupSel.appendChild(opt);
        var opt2 = document.createElement("option");
        opt2.value = g.id;
        opt2.textContent = g.name;
        recordSel.appendChild(opt2);
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", g.name));
        var memberEmails = (g.memberIds || []).map(function (id) {
          var found = "";
          Object.keys(collabUsersByEmail).forEach(function (email) {
            if (collabUsersByEmail[email] === id) found = email;
          });
          return found || id.slice(0, 8) + "…";
        }).join(", ");
        tr.appendChild(el("td", "acct-meta", memberEmails || "—"));
        var td = document.createElement("td");
        td.className = "right";
        var del = document.createElement("button");
        del.type = "button";
        del.className = "btn danger";
        del.textContent = "Delete";
        del.addEventListener("click", async function () {
          if (!window.confirm("Delete security group " + g.name + "? Records restricted to it become open.")) return;
          try {
            await api("/api/v1/security-groups/" + g.id, { method: "DELETE" });
            loadSecurityGroups();
          } catch (err) {
            window.alert("Could not delete group: " + err.message);
          }
        });
        td.appendChild(del);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    } catch (e) { /* groups table is best-effort */ }
  }
  document.getElementById("studio-entity").addEventListener("change", loadStudioFields);
  document.getElementById("studio-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("studio-status");
    var optionsRaw = document.getElementById("studio-options").value.trim();
    try {
      await api("/api/v1/studio/fields", {
        method: "POST",
        body: JSON.stringify({
          entityType: document.getElementById("studio-entity").value,
          key: document.getElementById("studio-key").value.trim(),
          type: document.getElementById("studio-type").value,
          required: document.getElementById("studio-required").checked,
          options: optionsRaw ? optionsRaw.split(",").map(function (o) { return o.trim(); }).filter(Boolean) : [],
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Custom field added.";
      loadStudioFields();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not add field: " + err.message;
    }
  });
  document.getElementById("sg-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("sg-status");
    try {
      await api("/api/v1/security-groups", {
        method: "POST",
        body: JSON.stringify({ name: document.getElementById("sg-name").value.trim() }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Security group created.";
      loadSecurityGroups();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not create group: " + err.message;
    }
  });
  document.getElementById("sg-add-member-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("sg-status");
    try {
      await api("/api/v1/security-groups/" + document.getElementById("sg-member-group").value + "/members", {
        method: "POST",
        body: JSON.stringify({ userId: document.getElementById("sg-member-user").value }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Member added.";
      loadSecurityGroups();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not add member: " + err.message;
    }
  });
  document.getElementById("sg-set-record-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("sg-status");
    var recordId = document.getElementById("sg-record-id").value.trim();
    var groupId = document.getElementById("sg-record-group").value || null;
    try {
      await api("/api/v1/records/" + encodeURIComponent(recordId) + "/security-group", {
        method: "POST",
        body: JSON.stringify({ groupId: groupId }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = groupId ? "Record restricted to the group." : "Record restriction cleared.";
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not set restriction: " + err.message;
    }
  });

  // ---- Work orders (field service) -------------------------------------------------
  async function loadWorkOrders() {
    var statusEl = document.getElementById("wo-status");
    try {
      var settled = await Promise.all([
        api("/api/v1/work-orders?limit=100"),
        api("/api/v1/accounts?limit=100"),
        api("/api/v1/users"),
      ]);
      var accSel = document.getElementById("wo-account");
      accSel.innerHTML = "";
      var noneOptW = document.createElement("option");
      noneOptW.value = "";
      noneOptW.textContent = "None";
      accSel.appendChild(noneOptW);
      (settled[1].accounts || []).forEach(function (a) {
        var opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent = a.name || a.id;
        accSel.appendChild(opt);
      });
      var techSel = document.getElementById("wo-tech");
      techSel.innerHTML = "";
      var noneTech = document.createElement("option");
      noneTech.value = "";
      noneTech.textContent = "Unassigned";
      techSel.appendChild(noneTech);
      var emailById = {};
      (settled[2].users || []).forEach(function (u) {
        emailById[u.id] = u.email;
        var opt = document.createElement("option");
        opt.value = u.id;
        opt.textContent = u.email;
        techSel.appendChild(opt);
      });
      var tbody = document.getElementById("wo-rows");
      tbody.innerHTML = "";
      var orders = settled[0].workOrders || [];
      if (!orders.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No work orders yet.");
        emptyTd.colSpan = 5;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
      }
      orders.forEach(function (o) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", o.title));
        tr.appendChild(el("td", null, o.technicianId ? (emailById[o.technicianId] || o.technicianId) : "Unassigned"));
        tr.appendChild(el("td", "acct-meta", o.scheduledAt ? fmtDate(o.scheduledAt) + " " + new Date(o.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"));
        tr.appendChild(el("td", null, capitalize(o.priority || "medium")));
        var td = document.createElement("td");
        var sel = document.createElement("select");
        sel.className = "stage-move";
        sel.setAttribute("aria-label", "Status for " + o.title);
        ["scheduled", "dispatched", "in_progress", "completed", "cancelled"].forEach(function (s) {
          var opt = document.createElement("option");
          opt.value = s;
          opt.textContent = s.replace(/_/g, " ");
          if (s === o.status) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener("change", async function () {
          try {
            await api("/api/v1/work-orders/" + o.id, { method: "PATCH", body: JSON.stringify({ status: sel.value }) });
            loadWorkOrders();
          } catch (err) {
            window.alert("Could not update work order: " + err.message);
            loadWorkOrders();
          }
        });
        td.appendChild(sel);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
      statusEl.hidden = true;
      try {
        var partsData = await api("/api/v1/parts");
        var parts = partsData.parts || [];
        var partsBody = document.getElementById("part-rows");
        partsBody.innerHTML = "";
        var partSel = document.getElementById("wo-part-select");
        partSel.innerHTML = "";
        if (!parts.length) {
          var pEmpty = document.createElement("tr");
          var pEmptyTd = el("td", null, "No parts yet.");
          pEmptyTd.colSpan = 4;
          pEmpty.appendChild(pEmptyTd);
          partsBody.appendChild(pEmpty);
        }
        parts.forEach(function (p) {
          var opt = document.createElement("option");
          opt.value = p.id;
          opt.textContent = p.sku + " — " + p.name;
          partSel.appendChild(opt);
          var tr = document.createElement("tr");
          tr.appendChild(el("td", "acct-name", p.sku));
          tr.appendChild(el("td", null, p.name));
          tr.appendChild(el("td", null, String(p.quantity)));
          tr.appendChild(el("td", null, fmtMoney(p.unitPriceUsd || 0)));
          partsBody.appendChild(tr);
        });
      } catch (e) { /* parts list is best-effort */ }
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not load work orders. " + err.message;
    }
  }
  document.getElementById("part-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("wo-status");
    try {
      await api("/api/v1/parts", {
        method: "POST",
        body: JSON.stringify({
          sku: document.getElementById("part-sku").value.trim(),
          name: document.getElementById("part-name").value.trim(),
          quantity: Number(document.getElementById("part-qty").value || 0),
          unitPriceUsd: Number(document.getElementById("part-price").value || 0),
        }),
      });
      loadWorkOrders();
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not add part: " + err.message;
    }
  });
  document.getElementById("wo-part-attach-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("wo-status");
    var orderId = document.getElementById("wo-part-order").value.trim();
    try {
      await api("/api/v1/work-orders/" + encodeURIComponent(orderId) + "/parts", {
        method: "POST",
        body: JSON.stringify({
          partId: document.getElementById("wo-part-select").value,
          quantity: Number(document.getElementById("wo-part-qty").value || 1),
        }),
      });
      statusEl.hidden = false;
      statusEl.className = "status";
      statusEl.textContent = "Part attached to work order.";
      loadWorkOrders();
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not attach part: " + err.message;
    }
  });
  document.getElementById("wo-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("wo-status");
    var whenRaw = document.getElementById("wo-when").value;
    try {
      await api("/api/v1/work-orders", {
        method: "POST",
        body: JSON.stringify({
          title: document.getElementById("wo-title").value.trim(),
          accountId: document.getElementById("wo-account").value || undefined,
          technicianId: document.getElementById("wo-tech").value || undefined,
          scheduledAt: whenRaw ? new Date(whenRaw).toISOString() : undefined,
          durationHours: Number(document.getElementById("wo-duration").value || 1),
          priority: document.getElementById("wo-priority").value,
        }),
      });
      document.getElementById("wo-title").value = "";
      loadWorkOrders();
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not create work order: " + err.message;
    }
  });

  // ---- Quote builder (guided selling) ---------------------------------------------
  var qbProducts = [];
  function qbAddLineRow() {
    var wrap = document.createElement("div");
    wrap.className = "form-grid qb-line";
    var productBox = document.createElement("div");
    var label = document.createElement("label");
    label.textContent = "Product";
    var sel = document.createElement("select");
    sel.className = "stage-move qb-product";
    qbProducts.forEach(function (p) {
      var opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = (p.name || p.sku) + " — " + fmtMoney(p.unitPriceUsd || 0) + (typeof p.stockQuantity === "number" ? " · " + p.stockQuantity + " in stock" : "");
      sel.appendChild(opt);
    });
    productBox.appendChild(label);
    productBox.appendChild(sel);
    var qtyBox = document.createElement("div");
    var qtyLabel = document.createElement("label");
    qtyLabel.textContent = "Quantity";
    var qty = document.createElement("input");
    qty.type = "number";
    qty.min = "1";
    qty.value = "1";
    qty.className = "qb-qty";
    qtyBox.appendChild(qtyLabel);
    qtyBox.appendChild(qty);
    wrap.appendChild(productBox);
    wrap.appendChild(qtyBox);
    sel.addEventListener("change", qbRecalcTotal);
    qty.addEventListener("input", qbRecalcTotal);
    document.getElementById("qb-lines").appendChild(wrap);
    qbRecalcTotal();
  }
  function qbRecalcTotal() {
    var total = 0;
    document.querySelectorAll("#qb-lines .qb-line").forEach(function (row) {
      var sel = row.querySelector(".qb-product");
      var qtyEl = row.querySelector(".qb-qty");
      var product = qbProducts.find(function (p) { return p.id === sel.value; });
      if (product) total += Number(product.unitPriceUsd || 0) * Number(qtyEl.value || 0);
    });
    var pct = Number(document.getElementById("qb-discount").value || 0);
    var discounted = total * (1 - Math.min(100, Math.max(0, pct)) / 100);
    document.getElementById("qb-total").textContent = "Subtotal " + fmtMoney(total) + " · after " + pct + "% discount: " + fmtMoney(Math.round(discounted * 100) / 100) + (pct > 20 ? " · over 20% routes for approval" : "");
  }
  async function loadQuoteBuilder() {
    var statusEl = document.getElementById("qb-status");
    try {
      var settled = await Promise.all([
        api("/api/v1/accounts?limit=100"),
        api("/api/v1/pipeline"),
        api("/api/v1/products"),
      ]);
      qbProducts = settled[2].products || [];
      var accSel = document.getElementById("qb-account");
      accSel.innerHTML = "";
      (settled[0].accounts || []).forEach(function (a) {
        var opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent = a.name || a.id;
        accSel.appendChild(opt);
      });
      var dealSel = document.getElementById("qb-deal");
      dealSel.innerHTML = "";
      var noneOpt = document.createElement("option");
      noneOpt.value = "";
      noneOpt.textContent = "None";
      dealSel.appendChild(noneOpt);
      (settled[1].deals || []).forEach(function (d) {
        var opt = document.createElement("option");
        opt.value = d.id;
        opt.textContent = d.name || d.id;
        dealSel.appendChild(opt);
      });
      document.getElementById("qb-lines").innerHTML = "";
      qbAddLineRow();
      statusEl.hidden = true;
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not load quote builder. " + err.message;
    }
  }
  document.getElementById("qb-add-line-btn").addEventListener("click", qbAddLineRow);
  document.getElementById("qb-configure-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("qb-status");
    var lines = [];
    document.querySelectorAll("#qb-lines .qb-line").forEach(function (row) {
      var sel = row.querySelector(".qb-product");
      var qtyEl = row.querySelector(".qb-qty");
      var qty = Number(qtyEl.value || 0);
      if (sel.value && qty > 0) lines.push({ productId: sel.value, qty: qty });
    });
    if (!lines.length) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Add at least one product line first.";
      return;
    }
    try {
      var data = await api("/api/v1/cpq/configure", { method: "POST", body: JSON.stringify({ lines: lines }) });
      var warningsEl = document.getElementById("qb-warnings");
      warningsEl.innerHTML = "";
      (data.warnings || []).forEach(function (w) {
        warningsEl.appendChild(el("p", "status error", w.message));
      });
      var applied = (data.appliedRules || []).map(function (r) { return r.detail; }).join(" · ");
      statusEl.hidden = false;
      statusEl.className = "status";
      statusEl.textContent = "Configuration applied" + (applied ? ": " + applied : "") + " — total " + fmtMoney(data.totalUsd || 0);
      document.getElementById("qb-discount").value = String(data.discountPct || 0);
      var container = document.getElementById("qb-lines");
      container.innerHTML = "";
      (data.lines || []).forEach(function (line) {
        qbAddLineRow();
        var rows = container.querySelectorAll(".qb-line");
        var row = rows[rows.length - 1];
        var product = qbProducts.find(function (p) { return p.sku === line.sku; });
        if (product && row) {
          row.querySelector(".qb-product").value = product.id;
          row.querySelector(".qb-qty").value = String(line.qty);
        }
      });
      qbRecalcTotal();
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not configure: " + err.message;
    }
  });
  document.getElementById("qb-discount").addEventListener("input", qbRecalcTotal);
  document.getElementById("qb-create-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("qb-status");
    var lines = [];
    document.querySelectorAll("#qb-lines .qb-line").forEach(function (row) {
      var sel = row.querySelector(".qb-product");
      var qtyEl = row.querySelector(".qb-qty");
      var qty = Number(qtyEl.value || 0);
      if (sel.value && qty > 0) lines.push({ productId: sel.value, qty: qty });
    });
    if (!lines.length) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Add at least one product line.";
      return;
    }
    try {
      await api("/api/v1/quotes", {
        method: "POST",
        body: JSON.stringify({
          accountId: document.getElementById("qb-account").value || undefined,
          dealId: document.getElementById("qb-deal").value || undefined,
          lines: lines,
          discountPct: Number(document.getElementById("qb-discount").value || 0),
        }),
      });
      statusEl.hidden = false;
      statusEl.className = "status ok";
      statusEl.textContent = "Draft quote created — review it in Quotes.";
      window.location.hash = "quotes";
    } catch (err) {
      statusEl.hidden = false;
      statusEl.className = "status error";
      statusEl.textContent = "Could not create quote: " + err.message;
    }
  });

  async function loadDocHistory(docId, title) {
    var panel = document.getElementById("doc-history");
    var body = document.getElementById("doc-history-body");
    panel.hidden = false;
    document.getElementById("doc-history-title").textContent = "Version history — " + (title || "Document");
    body.innerHTML = "";
    try {
      var data = await api("/api/v1/documents/" + docId + "/history");
      var history = data.history || [];
      if (!history.length) {
        body.appendChild(el("p", "hint", "No field versions recorded yet."));
        return;
      }
      history.forEach(function (entry) {
        var head = document.createElement("p");
        head.className = "setting-title";
        head.textContent = entry.field;
        body.appendChild(head);
        (entry.versions || []).forEach(function (v, idx, arr) {
          var row = document.createElement("p");
          row.className = "acct-meta";
          var isCurrent = idx === arr.length - 1;
          row.textContent =
            (isCurrent ? "Current: " : "v" + (idx + 1) + ": ") +
            fmtValue(v.value) +
            " · " + fmtDate(v.observedAt) +
            (v.sourceId ? " · " + v.sourceId : "") +
            (v.confidence !== null && v.confidence !== undefined ? " · conf " + Math.round(Number(v.confidence) * 100) + "%" : "");
          body.appendChild(row);
        });
      });
    } catch (err) {
      body.appendChild(el("p", "status error", "Could not load history: " + err.message));
    }
  }

  // ---- Document folders ------------------------------------------------------------
  var docFoldersCache = [];
  async function loadDocFolders() {
    try {
      var data = await api("/api/v1/documents/folders");
      docFoldersCache = data.folders || [];
      var sel = document.getElementById("doc-folder-filter");
      var current = sel.value || "";
      sel.innerHTML = "";
      var allOpt = document.createElement("option");
      allOpt.value = "";
      allOpt.textContent = "All folders";
      sel.appendChild(allOpt);
      docFoldersCache.forEach(function (f) {
        var opt = document.createElement("option");
        opt.value = f.id;
        opt.textContent = f.name;
        sel.appendChild(opt);
      });
      sel.value = current;
    } catch (e) { /* folders are best-effort */ }
  }
  document.getElementById("doc-folder-filter").addEventListener("change", function () {
    documentModule.load();
  });
  document.getElementById("doc-folder-create-btn").addEventListener("click", async function () {
    var name = document.getElementById("doc-folder-name").value.trim();
    if (!name) return;
    try {
      await api("/api/v1/documents/folders", { method: "POST", body: JSON.stringify({ name: name }) });
      document.getElementById("doc-folder-name").value = "";
      loadDocFolders();
      documentModule.load();
    } catch (err) {
      window.alert("Could not create folder: " + err.message);
    }
  });

  // ---- Workflow templates + supervisor queue ----------------------------------------
  async function loadWorkflowTemplates() {
    try {
      var data = await api("/api/v1/workflows/templates");
      var sel = document.getElementById("wf-template");
      sel.innerHTML = "";
      (data.templates || []).forEach(function (t) {
        var opt = document.createElement("option");
        opt.value = t.id;
        opt.textContent = t.name;
        sel.appendChild(opt);
      });
    } catch (e) { /* templates are best-effort */ }
  }
  document.getElementById("wf-template-apply-btn").addEventListener("click", async function () {
    var statusEl = document.getElementById("wf-status");
    try {
      var delayRaw = document.getElementById("wf-template-delay").value.trim();
      await api("/api/v1/workflows/from-template", {
        method: "POST",
        body: JSON.stringify({
          templateId: document.getElementById("wf-template").value,
          escalationDelayHours: delayRaw ? Number(delayRaw) : undefined,
        }),
      });
      statusEl.className = "setting-status ok";
      statusEl.textContent = "Template rule added — it applies on the next inbox refresh.";
      loadWorkflows();
    } catch (err) {
      statusEl.className = "setting-status error";
      statusEl.textContent = "Could not apply template: " + err.message;
    }
  });
  document.getElementById("sup-load-btn").addEventListener("click", async function () {
    var tbody = document.getElementById("sup-rows");
    tbody.innerHTML = "";
    var queueId = document.getElementById("sup-queue").value;
    if (!queueId) return;
    try {
      var data = await api("/api/v1/omnichannel/queues/" + queueId + "/cases");
      var cases = data.cases || [];
      if (!cases.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = el("td", null, "No cases in this queue.");
        emptyTd.colSpan = 4;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }
      cases.forEach(function (c) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", "acct-name", c.subject));
        tr.appendChild(el("td", null, c.status));
        tr.appendChild(el("td", null, capitalize(c.priority || "medium")));
        tr.appendChild(el("td", "acct-meta", c.ownerId ? "assigned" : "unassigned"));
        tbody.appendChild(tr);
      });
    } catch (err) {
      tbody.appendChild(el("tr", null, null)).appendChild(el("td", "error-text", "Could not load queue cases: " + err.message));
    }
  });

  function route() {
    var hash = (window.location.hash || "").replace(/^#/, "");
    if (hash.charAt(0) === "/") hash = hash.slice(1);
    var parts = hash.split("/");
    var view = parts[0] || "home";
    if (view === "account" && parts[1]) {
      showView("account");
      loadAccount(parts[1]);
      return;
    }
    if (view === "deal" && parts[1]) {
      showView("deal");
      loadDealDetail(parts[1]);
      return;
    }
    if (view === "simulator") {
      showView("simulator");
      loadSimulator(parts[1]);
      return;
    }
    if (view === "warroom") {
      showView("warroom");
      loadWarRoom();
      return;
    }
    if (view === "campaign" && parts[1]) {
      showView("campaign");
      loadCampaignDetail(parts[1]);
      return;
    }
    if (VIEWS.indexOf(view) === -1) { showView("notfound"); return; }
    showView(view);
    if (view === "home") loadHome();
    else if (view === "dashboard") loadDashboard();
    else if (view === "accounts") loadAccounts();
    else if (view === "inbox") {
      inboxPage.dealId = parts[1] || null;
      loadInbox(true).then(function () {
        if (!parts[1]) return;
        var targetIdx = -1;
        inboxItems.forEach(function (i, k) { if (i.dealId === parts[1]) targetIdx = k; });
        if (targetIdx >= 0) openComposer(targetIdx, null);
      });
    }
    else if (view === "approvals") loadApprovals();
    else if (view === "pipeline") loadPipeline();
    else if (view === "orders") loadOrdersPage();
    else if (view === "calls") loadCalls();
    else if (view === "cases") loadCases();
    else if (view === "leads") loadLeads();
    else if (view === "contracts") contractModule.load();
    else if (view === "documents") { loadDocFolders(); documentModule.load(); }
    else if (view === "targets") targetModule.load();
    else if (view === "quotes") loadQuotes();
    else if (view === "campaigns") loadCampaigns();
    else if (view === "audit") loadAudit();
    else if (view === "people") loadPeople();
    else if (view === "activity") loadActivity(true);
    else if (view === "help") loadHelp();
    else if (view === "reports") { loadReportsOverview(); loadReports(); loadForecast(); loadSavedReports(); }
    else if (view === "capture") loadCapture();
    else if (view === "forecast") loadForecastRisk();
    else if (view === "gamification") loadGamification();
    else if (view === "subscriptions") loadSubscriptions();
    else if (view === "knowledge") loadKnowledge();
    else if (view === "chatter") loadChatter();
    else if (view === "projects") loadProjects();
    else if (view === "workorders") loadWorkOrders();
    else if (view === "calendar") loadCalendar();
    else if (view === "quote-builder") loadQuoteBuilder();
    else if (view === "settings") { document.getElementById("admin-settings").hidden = !isAdmin; document.getElementById("migration-settings").hidden = !isAdmin; document.getElementById("integration-settings").hidden = !isAdmin; document.getElementById("plan-settings").hidden = !isAdmin; document.getElementById("collab-settings").hidden = !isAdmin; loadIntegrations(); loadPlanSettings(); loadCollabSettings(); loadStudioGroups(); }
  }
  document.querySelectorAll(".nav-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      window.location.hash = btn.getAttribute("data-view");
    });
  });
  document.getElementById("notfound-home").addEventListener("click", function () { window.location.hash = "home"; });
  document.getElementById("notfound-accounts").addEventListener("click", function () { window.location.hash = "accounts"; });
  document.getElementById("menu-toggle").addEventListener("click", function () {
    var sidebar = document.getElementById("sidebar");
    var open = sidebar.classList.toggle("open");
    document.getElementById("menu-toggle").setAttribute("aria-expanded", open ? "true" : "false");
  });
  window.addEventListener("hashchange", route);
  updateBadges();
  refreshGamificationNav();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(function () { /* offline is best-effort */ });
  }
  loadNotifications();
  pollCallPop();
  setInterval(pollCallPop, 5000);
  route();
</script>
</body>
</html>`;

export const LIVECHAT_PAGE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Chat with us · Action CRM</title>
<style>
${STYLE}
  .wrap { max-width: 560px; margin: 8vh auto; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  p { color: var(--muted); margin: 0 0 20px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 4px; }
  input { width: 100%; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink); box-sizing: border-box; }
  button { padding: 11px 18px; font-size: 15px; font-weight: 600; border: 0; border-radius: 8px; background: var(--primary); color: #fff; cursor: pointer; margin-top: 14px; }
  button:disabled { opacity: .6; cursor: default; }
  #lc-log { border: 1px solid var(--line); border-radius: 8px; padding: 12px; min-height: 180px; margin-top: 20px; display: flex; flex-direction: column; gap: 8px; }
  .lc-msg { max-width: 75%; padding: 8px 12px; border-radius: 12px; background: var(--surface-container); color: var(--ink); overflow-wrap: anywhere; }
  .lc-in { align-self: flex-end; background: var(--accent); }
  .lc-out { align-self: flex-start; }
  .lc-row { display: flex; gap: 10px; margin-top: 12px; }
  .lc-row input { flex: 1; }
  .lc-row button { margin-top: 0; }
  .lc-status { color: var(--muted); min-height: 1.4em; margin-top: 12px; }
</style>
</head>
<body>
<main class="wrap">
  <h1>Chat with us</h1>
  <p>Start a conversation with our team.</p>
  <label for="lc-tenant">Workspace</label>
  <input id="lc-tenant" type="text" placeholder="Workspace slug" autocomplete="organization" />
  <label for="lc-name">Name</label>
  <input id="lc-name" type="text" placeholder="Your name" autocomplete="name" />
  <label for="lc-email">Email</label>
  <input id="lc-email" type="email" placeholder="you@example.com" autocomplete="email" />
  <button type="button" id="lc-start">Start chat</button>
  <div id="lc-log" aria-live="polite"></div>
  <div class="lc-row">
    <input id="lc-input" type="text" placeholder="Type a message…" />
    <button type="button" id="lc-send">Send</button>
  </div>
  <p class="lc-status" id="lc-status" role="status"></p>
</main>
<script>
  var lcConversationId = null;
  var lcTimer = null;
  function lcTenant() { return document.getElementById("lc-tenant").value.trim(); }
  function lcAppend(text, cls) {
    var log = document.getElementById("lc-log");
    var bubble = document.createElement("div");
    bubble.className = "lc-msg " + cls;
    bubble.textContent = text;
    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
  }
  async function lcPoll() {
    if (!lcConversationId) return;
    try {
      var res = await fetch("/api/v1/omnichannel/livechat/" + encodeURIComponent(lcConversationId) + "/messages?tenant=" + encodeURIComponent(lcTenant()));
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) return;
      var log = document.getElementById("lc-log");
      log.innerHTML = "";
      (data.messages || []).forEach(function (m) {
        var text = m.body || m.text || m.content || "";
        var dir = m.direction || m.sender || m.from || "";
        var cls = (dir === "in" || dir === "visitor") ? "lc-in" : "lc-out";
        lcAppend(String(text), cls);
      });
    } catch (e) { /* polling is best-effort */ }
  }
  document.getElementById("lc-start").addEventListener("click", async function () {
    var status = document.getElementById("lc-status");
    var tenant = lcTenant();
    var name = document.getElementById("lc-name").value.trim();
    var email = document.getElementById("lc-email").value.trim();
    if (!tenant || !name || !email) { status.textContent = "Enter your workspace, name, and email to start."; return; }
    var btn = document.getElementById("lc-start");
    btn.disabled = true;
    try {
      var res = await fetch("/api/v1/omnichannel/livechat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenant: tenant, name: name, email: email }),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.message || "Could not start the chat. Try again.");
      lcConversationId = data.conversationId || (data.conversation && data.conversation.id) || data.id || null;
      if (!lcConversationId) throw new Error("Could not start the chat. Try again.");
      status.textContent = "Connected — send a message below.";
      lcAppend("Chat started.", "lc-out");
      lcPoll();
      if (lcTimer) clearInterval(lcTimer);
      lcTimer = setInterval(lcPoll, 3000);
    } catch (err) {
      btn.disabled = false;
      status.textContent = err.message;
    }
  });
  document.getElementById("lc-send").addEventListener("click", async function () {
    var status = document.getElementById("lc-status");
    var input = document.getElementById("lc-input");
    var body = input.value.trim();
    if (!lcConversationId) { status.textContent = "Start the chat first."; return; }
    if (!body) return;
    try {
      var res = await fetch("/api/v1/omnichannel/livechat/" + encodeURIComponent(lcConversationId) + "/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenant: lcTenant(), body: body }),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.message || "Could not send. Try again.");
      input.value = "";
      status.textContent = "";
      lcPoll();
    } catch (err) {
      status.textContent = err.message;
    }
  });
  document.getElementById("lc-input").addEventListener("keydown", function (e) {
    if (e.key === "Enter") document.getElementById("lc-send").click();
  });
</script>
</body>
</html>`;
