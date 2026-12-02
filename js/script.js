document.addEventListener("DOMContentLoaded", () => {
  const desktop = document.getElementById("desktop");
  const windows = document.getElementById("windows");
  const taskButtons = document.getElementById("task-buttons");
  const startButton = document.getElementById("start-button");
  const startMenu = document.getElementById("start-menu");
  const bootScreen = document.getElementById("boot-screen");
  const biosScreen = document.getElementById("bios-screen");
  const splashScreen = document.getElementById("splash-screen");
  const shutdownScreen = document.getElementById("shutdown-screen");
  const hackedView = document.getElementById("hacked-view");
  const returnFromHack = document.getElementById("return-from-hack");
  const hackAudio = document.getElementById("hack-audio");
  const blogDatabaseName = "wh3ax-private-blog";
  const blogStoreName = "vault";
  const blogVaultId = "private-blog";
  const blogVersion = 1;
  const blogIterations = 600000;
  const blogAdditionalData = new TextEncoder().encode("wh3ax-private-blog-v1");
  let blogDatabasePromise;
  let blogEnvelope = null;
  let blogKey = null;
  let blogPosts = [];
  const apps = {
    "my-computer": {
      title: "My Computer",
      summary: "A very important computer containing folders and links.",
      icon: "computer-icon",
      kind: "computer"
    },
    "my-documents": {
      title: "My Documents",
      summary: "A passphrase-protected private blog.",
      icon: "folder-icon",
      kind: "documents"
    },
    github: {
      title: "GitHub",
      url: "https://github.com/wh3ax",
      summary: "Projects, code, and things I'm building.",
      icon: "github-icon",
      badge: "GH"
    },
    twitter: {
      title: "Twitter",
      url: "https://twitter.com/wh3ax",
      summary: "Find me on Twitter.",
      icon: "twitter-icon",
      badge: "t"
    },
    twitch: {
      title: "Twitch",
      url: "https://twitch.tv/wh3ax",
      summary: "Catch me on Twitch.",
      icon: "twitch-icon",
      badge: "▰"
    },
    discord: {
      title: "WH3 Studios Discord",
      url: "https://discord.gg/jhS9Q948jN",
      summary: "Join the WH3 Studios Discord community.",
      icon: "discord-icon",
      badge: "W"
    },
    about: {
      title: "About Will",
      summary: "Cybersecurity IT Guy and Designer.",
      icon: "info-icon",
      badge: "i",
      kind: "about"
    }
  };
  let topZ = 10;
  let bootTimers = [];
  let memoryTimer = null;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function openBlogDatabase() {
    if (blogDatabasePromise) return blogDatabasePromise;
    blogDatabasePromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("This browser does not support local blog storage."));
        return;
      }
      const request = window.indexedDB.open(blogDatabaseName, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(blogStoreName, { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open private blog storage."));
      request.onblocked = () => reject(new Error("Private blog storage is blocked by another browser tab."));
    });
    return blogDatabasePromise;
  }

  function readBlogVault() {
    return openBlogDatabase().then((database) => new Promise((resolve, reject) => {
      const transaction = database.transaction(blogStoreName, "readonly");
      const request = transaction.objectStore(blogStoreName).get(blogVaultId);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Could not read the private blog."));
      transaction.onabort = () => reject(transaction.error || new Error("Could not read the private blog."));
    }));
  }

  function writeBlogVault(envelope) {
    return openBlogDatabase().then((database) => new Promise((resolve, reject) => {
      const transaction = database.transaction(blogStoreName, "readwrite");
      transaction.objectStore(blogStoreName).put(envelope);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error("Could not save the private blog."));
      transaction.onabort = () => reject(transaction.error || new Error("Could not save the private blog."));
    }));
  }

  async function deriveBlogKey(passphrase, salt) {
    const material = await window.crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(passphrase),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return window.crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: blogIterations, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function encryptBlogPosts(posts, key, salt) {
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const plaintext = new TextEncoder().encode(JSON.stringify({ version: blogVersion, posts }));
    const ciphertext = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: blogAdditionalData },
      key,
      plaintext
    );
    return {
      id: blogVaultId,
      version: blogVersion,
      iterations: blogIterations,
      salt,
      iv,
      ciphertext
    };
  }

  function isValidBlogPosts(value) {
    return Array.isArray(value) && value.every((post) =>
      post &&
      typeof post.id === "string" &&
      typeof post.title === "string" &&
      typeof post.body === "string" &&
      typeof post.createdAt === "string" &&
      typeof post.updatedAt === "string"
    );
  }

  async function decryptBlogPosts(envelope, key) {
    if (
      !envelope ||
      envelope.version !== blogVersion ||
      envelope.iterations !== blogIterations ||
      !(envelope.salt instanceof Uint8Array) ||
      envelope.salt.length !== 16 ||
      !(envelope.iv instanceof Uint8Array) ||
      envelope.iv.length !== 12 ||
      !(envelope.ciphertext instanceof ArrayBuffer)
    ) {
      throw new Error("The encrypted blog has an unsupported or invalid format.");
    }
    const plaintext = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: envelope.iv, additionalData: blogAdditionalData },
      key,
      envelope.ciphertext
    );
    const saved = JSON.parse(new TextDecoder().decode(plaintext));
    if (saved.version !== blogVersion || !isValidBlogPosts(saved.posts)) {
      throw new Error("The encrypted blog content is invalid.");
    }
    return saved.posts;
  }

  async function saveBlogPosts(posts) {
    if (!blogKey || !blogEnvelope) throw new Error("Unlock the private blog before editing.");
    const envelope = await encryptBlogPosts(posts, blogKey, blogEnvelope.salt);
    await writeBlogVault(envelope);
    blogEnvelope = envelope;
    blogPosts = posts;
  }

  function blogMessage(content, message) {
    const status = content.querySelector(".blog-status");
    if (status) status.textContent = message;
  }

  async function renderBlog(content) {
    content.replaceChildren(
      element("h2", "", "My Documents"),
      element("p", "app-summary", "This site is public, but your posts are AES-GCM encrypted in this browser and require your passphrase to read. They are not hosted or synced.")
    );
    const status = element("p", "blog-status", "Opening private storage…");
    content.append(status);
    if (!window.isSecureContext || !window.crypto?.subtle) {
      status.textContent = "The encrypted blog requires a secure browser context (HTTPS or localhost) with Web Crypto support.";
      return;
    }
    try {
      const envelope = await readBlogVault();
      if (!content.isConnected) return;
      blogEnvelope = envelope;
      renderBlogGate(content, Boolean(envelope));
    } catch (error) {
      console.error("Could not open private blog storage.", error);
      if (content.isConnected) blogMessage(content, "Private blog storage is unavailable in this browser.");
    }
  }

  function renderBlogGate(content, hasVault) {
    content.replaceChildren(
      element("h2", "", "My Documents"),
      element("p", "app-summary", "Your posts are encrypted and stored only in this browser; the site itself remains public. They will not sync to other devices. If you forget the passphrase or clear browser data, posts cannot be recovered."),
      element("p", "blog-location-note", "Use a unique passphrase with at least 14 characters.")
    );
    const form = element("form", "blog-auth-form");
    const passphrase = element("input", "blog-input");
    passphrase.type = "password";
    passphrase.required = true;
    passphrase.minLength = 14;
    passphrase.autocomplete = hasVault ? "current-password" : "new-password";
    passphrase.setAttribute("aria-label", "Blog passphrase");
    const passphraseLabel = element("label", "blog-label", hasVault ? "Passphrase" : "Create a passphrase");
    passphraseLabel.htmlFor = "blog-passphrase";
    passphrase.id = "blog-passphrase";
    form.append(passphraseLabel, passphrase);

    let confirmation;
    if (!hasVault) {
      confirmation = element("input", "blog-input");
      confirmation.type = "password";
      confirmation.required = true;
      confirmation.minLength = 14;
      confirmation.autocomplete = "new-password";
      confirmation.id = "blog-passphrase-confirm";
      confirmation.setAttribute("aria-label", "Confirm blog passphrase");
      const confirmationLabel = element("label", "blog-label", "Confirm passphrase");
      confirmationLabel.htmlFor = confirmation.id;
      form.append(confirmationLabel, confirmation);
    }

    const submit = element("button", "blog-button", hasVault ? "Unlock blog" : "Create encrypted blog");
    submit.type = "submit";
    const status = element("p", "blog-status", "");
    form.append(submit, status);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      submit.disabled = true;
      status.textContent = hasVault ? "Unlocking…" : "Creating encrypted blog…";
      try {
        if (confirmation && passphrase.value !== confirmation.value) {
          status.textContent = "The passphrases do not match.";
          confirmation.focus();
          return;
        }
        if (hasVault) {
          const key = await deriveBlogKey(passphrase.value, blogEnvelope.salt);
          const posts = await decryptBlogPosts(blogEnvelope, key);
          blogKey = key;
          blogPosts = posts;
        } else {
          const salt = window.crypto.getRandomValues(new Uint8Array(16));
          const key = await deriveBlogKey(passphrase.value, salt);
          const envelope = await encryptBlogPosts([], key, salt);
          await writeBlogVault(envelope);
          blogEnvelope = envelope;
          blogKey = key;
          blogPosts = [];
        }
        renderBlogPosts(content);
      } catch (error) {
        if (hasVault) {
          status.textContent = "That passphrase did not unlock the blog, or its encrypted data is damaged.";
        } else {
          console.error("Could not create the encrypted blog.", error);
          status.textContent = "The encrypted blog could not be created in this browser.";
        }
      } finally {
        passphrase.value = "";
        if (confirmation) confirmation.value = "";
        submit.disabled = false;
      }
    });
    content.append(form);
    passphrase.focus();
  }

  function renderBlogPosts(content) {
    if (!blogKey) {
      renderBlog(content);
      return;
    }
    content.replaceChildren(
      element("h2", "", "My Documents"),
      element("p", "app-summary", "Private blog · encrypted in this browser only")
    );
    const toolbar = element("div", "blog-toolbar");
    const newPost = element("button", "blog-button", "New post");
    newPost.type = "button";
    newPost.addEventListener("click", () => renderBlogEditor(content, null));
    const lock = element("button", "blog-button blog-secondary-button", "Lock");
    lock.type = "button";
    lock.addEventListener("click", () => {
      blogKey = null;
      blogPosts = [];
      blogEnvelope = null;
      renderBlog(content);
    });
    toolbar.append(newPost, lock);
    content.append(toolbar);

    if (!blogPosts.length) {
      content.append(element("p", "blog-empty", "No posts yet. Create your first post to get started."));
      return;
    }
    const posts = element("div", "blog-post-list");
    blogPosts.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).forEach((post) => {
      const article = element("article", "blog-post");
      article.append(
        element("h3", "", post.title),
        element("p", "blog-post-date", `Updated ${new Date(post.updatedAt).toLocaleString()}`),
        element("p", "blog-post-body", post.body)
      );
      const actions = element("div", "blog-post-actions");
      const edit = element("button", "blog-button", "Edit");
      edit.type = "button";
      edit.addEventListener("click", () => renderBlogEditor(content, post));
      const remove = element("button", "blog-button blog-danger-button", "Delete");
      remove.type = "button";
      remove.addEventListener("click", async () => {
        if (!window.confirm(`Delete "${post.title}" permanently?`)) return;
        remove.disabled = true;
        try {
          await saveBlogPosts(blogPosts.filter((item) => item.id !== post.id));
          renderBlogPosts(content);
        } catch (error) {
          console.error("Could not delete blog post.", error);
          window.alert("The post could not be deleted from encrypted storage.");
          remove.disabled = false;
        }
      });
      actions.append(edit, remove);
      article.append(actions);
      posts.append(article);
    });
    content.append(posts);
  }

  function renderBlogEditor(content, post) {
    const editing = post !== null;
    const title = element("input", "blog-input");
    title.type = "text";
    title.required = true;
    title.maxLength = 160;
    title.value = post?.title || "";
    title.setAttribute("aria-label", "Post title");
    title.id = "blog-post-title";
    const titleLabel = element("label", "blog-label", "Title");
    titleLabel.htmlFor = title.id;
    const body = element("textarea", "blog-input blog-editor");
    body.required = true;
    body.maxLength = 100000;
    body.value = post?.body || "";
    body.setAttribute("aria-label", "Post text");
    body.id = "blog-post-body";
    const bodyLabel = element("label", "blog-label", "Post");
    bodyLabel.htmlFor = body.id;
    const form = element("form", "blog-post-form");
    const save = element("button", "blog-button", editing ? "Save changes" : "Publish post");
    save.type = "submit";
    const cancel = element("button", "blog-button blog-secondary-button", "Cancel");
    cancel.type = "button";
    cancel.addEventListener("click", () => renderBlogPosts(content));
    const status = element("p", "blog-status", "");
    form.append(titleLabel, title, bodyLabel, body, save, cancel, status);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      save.disabled = true;
      status.textContent = "Encrypting and saving…";
      const now = new Date().toISOString();
      const nextPost = {
        id: post?.id || window.crypto.randomUUID(),
        title: title.value.trim(),
        body: body.value,
        createdAt: post?.createdAt || now,
        updatedAt: now
      };
      if (!nextPost.title) {
        status.textContent = "Enter a title for this post.";
        title.focus();
        save.disabled = false;
        return;
      }
      try {
        const nextPosts = editing
          ? blogPosts.map((item) => item.id === post.id ? nextPost : item)
          : blogPosts.concat(nextPost);
        await saveBlogPosts(nextPosts);
        renderBlogPosts(content);
      } catch (error) {
        console.error("Could not save blog post.", error);
        status.textContent = "The post could not be saved to encrypted storage.";
        save.disabled = false;
      }
    });
    content.replaceChildren(
      element("h2", "", editing ? "Edit post" : "New post"),
      form
    );
    title.focus();
  }

  function makeIcon(app) {
    if (app.kind === "computer") {
      const icon = element("span", "icon-art computer-icon");
      icon.setAttribute("aria-hidden", "true");
      icon.append(element("span"));
      return icon;
    }
    if (app.kind === "documents") return element("span", "icon-art folder-icon");
    return element("span", `icon-art web-icon ${app.icon}`, app.badge);
  }

  function makeExternalLink(app) {
    const link = element("a", "classic-link", `Visit ${app.title}`);
    link.href = app.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function buildWindowContent(content, key) {
    const app = apps[key];
    if (app.kind === "computer") {
      content.append(
        element("h2", "", "My Computer"),
        element("p", "explorer-path", "C:\\")
      );
      content.append(element("h3", "folder-group-title", "Folders"));
      const list = element("div", "file-list");
      const documents = element("button", "file-shortcut");
      documents.type = "button";
      documents.dataset.app = "my-documents";
      documents.append(makeIcon(apps["my-documents"]), element("span", "", "My Documents"));
      list.append(documents);
      content.append(list, element("h3", "folder-group-title", "Internet Shortcuts"));
      const links = element("div", "file-list");
      ["github", "twitter", "twitch", "discord"].forEach((appKey) => {
        const shortcut = element("button", "file-shortcut");
        shortcut.type = "button";
        shortcut.dataset.app = appKey;
        shortcut.append(makeIcon(apps[appKey]), element("span", "", apps[appKey].title));
        links.append(shortcut);
      });
      content.append(links, element("div", "explorer-status", "5 objects"));
      return;
    }

    if (app.kind === "documents") {
      renderBlog(content);
      return;
    }

    if (app.kind === "about") {
      const profile = element("div", "profile-line");
      const avatar = element("img", "profile-avatar");
      avatar.src = "https://avatars.githubusercontent.com/wh3ax?s=220";
      avatar.alt = "Will's GitHub profile picture";
      profile.append(avatar);
      const detail = element("div");
      detail.append(element("h2", "", "Will"), element("p", "app-summary", app.summary));
      profile.append(detail);
      content.append(profile);
      const links = element("div", "app-links");
      links.append(makeExternalLink(apps.github));
      content.append(links);
      return;
    }

    content.append(
      element("h2", "", app.title),
      element("p", "app-summary", app.summary)
    );
    const links = element("div", "app-links");
    links.append(makeExternalLink(app));
    content.append(links);
  }

  function focusWindow(win) {
    topZ += 1;
    win.style.zIndex = String(topZ);
    windows.querySelectorAll(".app-window").forEach((other) => {
      other.classList.toggle("is-inactive", other !== win);
    });
    taskButtons.querySelectorAll(".task-button").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.window === win.dataset.window);
    });
  }

  function openApp(key) {
    const app = apps[key];
    if (!app) return;
    closeStartMenu();

    let win = windows.querySelector(`[data-app-window="${key}"]`);
    if (win) {
      win.hidden = false;
      win.classList.remove("is-minimized");
      focusWindow(win);
      return;
    }

    const windowId = `${key}-${Date.now()}`;
    win = element("section", "app-window");
    win.dataset.appWindow = key;
    win.dataset.window = windowId;
    win.setAttribute("aria-label", `${app.title} window`);
    win.tabIndex = -1;

    const titlebar = element("header", "window-titlebar");
    const titleIcon = makeIcon(app);
    titleIcon.classList.add("window-app-icon");
    titlebar.append(titleIcon, element("span", "window-title", app.title));

    const controls = element("div", "window-controls");
    [
      ["minimize", "_", `Minimize ${app.title}`],
      ["maximize", "□", `Maximize ${app.title}`],
      ["close", "×", `Close ${app.title}`]
    ].forEach(([action, label, accessibleName]) => {
      const button = element("button", "window-control", label);
      button.type = "button";
      button.dataset.action = action;
      button.setAttribute("aria-label", accessibleName);
      controls.append(button);
    });
    titlebar.append(controls);

    const content = element("div", "window-content");
    buildWindowContent(content, key);
    win.append(titlebar, content);
    windows.append(win);

    const task = element("button", "task-button", app.title);
    task.type = "button";
    task.dataset.window = windowId;
    task.setAttribute("aria-label", `Show ${app.title}`);
    taskButtons.append(task);
    task.addEventListener("click", () => {
      if (win.hidden) {
        win.hidden = false;
        win.classList.remove("is-minimized");
        focusWindow(win);
      } else if (win.style.zIndex === String(topZ) && !win.classList.contains("is-minimized")) {
        minimizeWindow(win);
      } else {
        focusWindow(win);
      }
    });

    win.addEventListener("pointerdown", () => focusWindow(win));
    titlebar.addEventListener("pointerdown", (event) => startDrag(event, win, titlebar));
    focusWindow(win);
  }

  function minimizeWindow(win) {
    win.hidden = true;
    win.classList.add("is-minimized");
    taskButtons.querySelector(`[data-window="${win.dataset.window}"]`)?.classList.remove("is-active");
  }

  function closeWindow(win) {
    if (win.dataset.appWindow === "my-documents") {
      blogKey = null;
      blogPosts = [];
      blogEnvelope = null;
    }
    taskButtons.querySelector(`[data-window="${win.dataset.window}"]`)?.remove();
    win.remove();
  }

  function startDrag(event, win, titlebar) {
    if (event.button !== 0 || event.target.closest("button") || win.classList.contains("is-maximized")) return;
    event.preventDefault();
    const bounds = win.getBoundingClientRect();
    const offsetX = event.clientX - bounds.left;
    const offsetY = event.clientY - bounds.top;
    win.style.left = `${bounds.left}px`;
    win.style.top = `${bounds.top}px`;
    win.style.transform = "none";
    titlebar.setPointerCapture(event.pointerId);

    function move(moveEvent) {
      const maxLeft = Math.max(0, window.innerWidth - win.offsetWidth);
      const taskbarHeight = document.querySelector(".taskbar").offsetHeight;
      const maxTop = Math.max(0, window.innerHeight - taskbarHeight - titlebar.offsetHeight);
      win.style.left = `${Math.max(0, Math.min(maxLeft, moveEvent.clientX - offsetX))}px`;
      win.style.top = `${Math.max(0, Math.min(maxTop, moveEvent.clientY - offsetY))}px`;
    }

    function stop() {
      titlebar.removeEventListener("pointermove", move);
      titlebar.removeEventListener("pointerup", stop);
      titlebar.removeEventListener("pointercancel", stop);
    }

    titlebar.addEventListener("pointermove", move);
    titlebar.addEventListener("pointerup", stop);
    titlebar.addEventListener("pointercancel", stop);
  }

  function toggleMaximize(win) {
    if (win.classList.contains("is-maximized")) {
      win.classList.remove("is-maximized");
      win.style.top = win.dataset.restoreTop || "50%";
      win.style.left = win.dataset.restoreLeft || "50%";
      win.style.transform = win.dataset.restoreTransform || "translate(-50%, -50%)";
    } else {
      win.dataset.restoreTop = win.style.top;
      win.dataset.restoreLeft = win.style.left;
      win.dataset.restoreTransform = win.style.transform;
      win.classList.add("is-maximized");
      win.style.top = "0";
      win.style.left = "0";
      win.style.transform = "none";
    }
    focusWindow(win);
  }

  function closeStartMenu() {
    startMenu.hidden = true;
    startButton.classList.remove("is-pressed");
    startButton.setAttribute("aria-expanded", "false");
  }

  function toggleStartMenu() {
    const open = startMenu.hidden;
    startMenu.hidden = !open;
    startButton.classList.toggle("is-pressed", open);
    startButton.setAttribute("aria-expanded", String(open));
  }

  function showHackedView() {
    closeStartMenu();
    desktop.inert = true;
    hackedView.hidden = false;
    returnFromHack.focus();
    hackAudio.currentTime = 0;
    const playback = hackAudio.play();
    if (playback) {
      playback.catch((error) => {
        console.error("Could not play hacked-view audio.", error);
        document.querySelector(".hack-status").textContent = "The simulation is running, but audio playback was blocked by the browser.";
      });
    }
  }

  function hideHackedView() {
    hackAudio.pause();
    hackAudio.currentTime = 0;
    hackedView.hidden = true;
    desktop.inert = false;
    desktop.querySelector('[data-action="show-hacked-view"]').focus();
  }

  function updateClock() {
    const now = new Date();
    const time = now.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit"
    });
    document.getElementById("clock").textContent = time;
    document.getElementById("gadget-clock").textContent = time;
  }

  function finishBoot() {
    bootTimers.forEach(window.clearTimeout);
    bootTimers = [];
    if (memoryTimer !== null) {
      window.clearInterval(memoryTimer);
      memoryTimer = null;
    }
    bootScreen.hidden = true;
    desktop.inert = false;
    desktop.focus({ preventScroll: true });
  }

  function startBoot() {
    shutdownScreen.hidden = true;
    bootScreen.hidden = false;
    desktop.inert = true;
    biosScreen.hidden = false;
    splashScreen.hidden = true;
    const memoryCount = document.getElementById("memory-count");
    const started = Date.now();
    if (memoryTimer !== null) window.clearInterval(memoryTimer);
    memoryTimer = window.setInterval(() => {
      memoryCount.textContent = String(Math.min(4096, Math.floor((Date.now() - started) * 3)));
    }, 40);
    bootTimers.push(window.setTimeout(() => {
      if (memoryTimer !== null) {
        window.clearInterval(memoryTimer);
        memoryTimer = null;
      }
      memoryCount.textContent = "4096";
      biosScreen.hidden = true;
      splashScreen.hidden = false;
    }, 1450));
    bootTimers.push(window.setTimeout(finishBoot, 3900));
  }

  desktop.addEventListener("click", (event) => {
    const shortcut = event.target.closest("[data-app]");
    if (shortcut) openApp(shortcut.dataset.app);

    const control = event.target.closest("[data-action]");
    if (!control) return;
    if (control.dataset.action === "show-hacked-view") {
      showHackedView();
      return;
    }
    const win = control.closest(".app-window");
    if (control.dataset.action === "close") closeWindow(win);
    if (control.dataset.action === "minimize") minimizeWindow(win);
    if (control.dataset.action === "maximize") toggleMaximize(win);
  });
  returnFromHack.addEventListener("click", hideHackedView);
  startMenu.addEventListener("click", (event) => {
    const shortcut = event.target.closest("[data-app]");
    if (shortcut) openApp(shortcut.dataset.app);
  });
  startButton.addEventListener("click", toggleStartMenu);
  document.getElementById("skip-boot").addEventListener("click", finishBoot);
  document.getElementById("shutdown-button").addEventListener("click", () => {
    closeStartMenu();
    desktop.inert = true;
    shutdownScreen.hidden = false;
  });
  document.getElementById("restart-button").addEventListener("click", startBoot);
  document.addEventListener("pointerdown", (event) => {
    if (!startMenu.hidden && !startMenu.contains(event.target) && !startButton.contains(event.target)) {
      closeStartMenu();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !hackedView.hidden) {
      hideHackedView();
      return;
    }
    if (event.key === "Escape" && !startMenu.hidden) closeStartMenu();
    if (event.key === "Escape" && startMenu.hidden) {
      const focused = windows.querySelector(".app-window:not([hidden])");
      if (focused) closeWindow(focused);
    }
  });

  updateClock();
  window.setInterval(updateClock, 15000);
  startBoot();
});
