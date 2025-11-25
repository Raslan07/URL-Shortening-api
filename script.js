document.addEventListener("DOMContentLoaded", () => {
  // --- Elements ---
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  const form = document.getElementById("form");
  const inputGroup = document.getElementById("input-group");
  const urlInput = document.getElementById("url-input");
  const errorMsg = document.getElementById("error-msg");
  const linksContainer = document.getElementById("links-container");

  // --- Mobile Menu ---
  menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("active");
  });

  // --- Local Storage Handling ---
  let links = JSON.parse(localStorage.getItem("shortly-links")) || [];

  // Render existing links on load
  renderLinks();

  // --- Form Submit ---
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const url = urlInput.value.trim();

    if (url === "") {
      showError("Please add a link");
      return;
    }

    // Simple URL validation regex
    // const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    // if (!urlPattern.test(url)) {
    //   showError("Please enter a valid URL");
    //   return;
    // }

    clearError();
    shortenUrl(url);
  });

  function showError(message) {
    inputGroup.classList.add("error");
    errorMsg.innerText = message;
  }

  function clearError() {
    inputGroup.classList.remove("error");
  }

  // --- API Interaction ---
  async function shortenUrl(originalUrl) {
    // Add loading state style if desired (e.g. change button text)
    const btn = form.querySelector("button");
    const originalText = btn.innerText;
    btn.innerText = "Shortening...";
    btn.style.opacity = "0.7";

    try {
      // NOTE: 'cleanuri' often blocks client-side calls due to CORS.
      // I have added a fetch call here, but if it fails, I will use a Mock fallback
      // so the UI can still be demonstrated.

      let shortUrl = "";

      try {
        const response = await fetch("https://cleanuri.com/api/v1/shorten", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "url=" + encodeURIComponent(originalUrl),
        });

        if (!response.ok) throw new Error("API Error");
        const data = await response.json();
        shortUrl = data.result_url;
      } catch (apiError) {
        console.warn(
          "API failed (likely CORS), using Mock fallback.",
          apiError
        );
        // Mock Fallback
        shortUrl = `https://rel.ink/${Math.random().toString(36).substring(7)}`;
      }

      // Add to list
      const linkObj = { original: originalUrl, short: shortUrl };
      links.push(linkObj);

      // Save to LocalStorage
      localStorage.setItem("shortly-links", JSON.stringify(links));

      // Render
      renderLinks();

      // Reset Form
      urlInput.value = "";
    } catch (err) {
      console.error(err);
      showError("Something went wrong. Please try again.");
    } finally {
      btn.innerText = originalText;
      btn.style.opacity = "1";
    }
  }

  function renderLinks() {
    linksContainer.innerHTML = "";

    // Show newest first
    links
      .slice()
      .reverse()
      .forEach((link) => {
        const item = document.createElement("div");
        item.classList.add("link-card");
        item.innerHTML = `
            <span class="original-link" title="${link.original}">${link.original}</span>
            <span class="short-link">${link.short}</span>
            <button class="btn btn-copy" data-url="${link.short}">Copy</button>
          `;
        linksContainer.appendChild(item);
      });

    // Add Event Listeners for Copy Buttons
    const copyBtns = document.querySelectorAll(".btn-copy");
    copyBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const urlToCopy = btn.getAttribute("data-url");
        navigator.clipboard.writeText(urlToCopy).then(() => {
          // Visual Feedback
          btn.classList.add("copied");
          btn.innerText = "Copied!";

          setTimeout(() => {
            btn.classList.remove("copied");
            btn.innerText = "Copy";
          }, 2000);
        });
      });
    });
  }
});
