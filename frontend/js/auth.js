
const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");
const message = document.querySelector("#msg");

function showMessage(text, error = true) {
  if (!message) return;
  message.textContent = text;
  message.style.color = error ? "#b42318" : "#16803c";
}

function saveSession(data) {
  localStorage.setItem("jcs_token", data.token);
  localStorage.setItem("jcs_user", JSON.stringify(data.user));
  location.href = "/checkout.html";
}

document.querySelector("#showLogin")?.addEventListener("click", () => {
  loginForm.hidden = false;
  registerForm.hidden = true;
  showMessage("");
});

document.querySelector("#showRegister")?.addEventListener("click", () => {
  loginForm.hidden = true;
  registerForm.hidden = false;
  showMessage("");
});

loginForm?.addEventListener("submit", async e => {
  e.preventDefault();
  const f = new FormData(loginForm);
  const btn = loginForm.querySelector('button[type="submit"]');
  btn.disabled = true;
  showMessage("Signing in...", false);

  try {
    const data = await JCS.api("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: f.get("email"),
        password: f.get("password")
      })
    });
    saveSession(data);
  } catch (err) {
    showMessage(err.message);
  } finally {
    btn.disabled = false;
  }
});

registerForm?.addEventListener("submit", async e => {
  e.preventDefault();
  const f = new FormData(registerForm);
  const btn = registerForm.querySelector('button[type="submit"]');
  btn.disabled = true;
  showMessage("Creating account...", false);

  try {
    const data = await JCS.api("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: f.get("name"),
        email: f.get("email"),
        password: f.get("password")
      })
    });
    saveSession(data);
  } catch (err) {
    showMessage(err.message);
  } finally {
    btn.disabled = false;
  }
});
