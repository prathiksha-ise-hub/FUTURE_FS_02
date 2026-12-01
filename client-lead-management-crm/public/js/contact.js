const contactForm = document.getElementById("contactForm");
contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = document.getElementById("contactMessage");
  const button = contactForm.querySelector("button");
  message.textContent = "Submitting...";
  button.disabled = true;
  try {
    const payload = Object.fromEntries(new FormData(contactForm).entries());
    const response = await fetch("/api/leads/public", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Could not submit enquiry.");
    message.textContent = data.message;
    contactForm.reset();
  } catch (error) { message.textContent = error.message; message.classList.add("error"); }
  finally { button.disabled = false; }
});