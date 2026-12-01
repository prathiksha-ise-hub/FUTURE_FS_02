const loginForm = document.getElementById("loginForm");
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = document.getElementById("loginMessage");
  message.classList.remove("error");
  message.textContent = "Signing in...";
  try {
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: document.getElementById("email").value, password: document.getElementById("password").value }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Login failed.");
    location.href = "/admin";
  } catch (error) { message.textContent = error.message; message.classList.add("error"); }
});