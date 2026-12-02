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
  const apps = {
    "my-computer": {
      title: "My Computer",
      summary: "A very important computer containing folders and links.",
      icon: "computer-icon",
      kind: "computer"
    },
    "my-documents": {
      title: "My Documents",
      summary: "Junior and secondary school notes, filed with questionable organisation.",
      icon: "folder-icon",
      kind: "documents"
    },
    "junior-ict": {
      title: "junior-ict.txt",
      kind: "text",
      text: "JUNIOR SCHOOL ICT — TERM 2\n\nToday we learned to save our work. I named my file my_story_FINAL_reallyfinal.doc and saved it to the floppy disk. The teacher said not to touch it until next week.\n\nI have also copied the story into my exercise book in pencil. This is the backup system. The floppy is now in a safe place, which means nobody knows where it is."
    },
    "secondary-planner": {
      title: "secondary-planner.txt",
      kind: "text",
      text: "SECONDARY SCHOOL PLANNER — MONDAY\n\nRemember: PE kit, science homework, permission slip.\n\nI wrote this list in my planner, then left the planner in my locker. I brought my PE kit to school, which is not the same as bringing it to PE.\n\nTutor signature: pending. Excuse: the planner is having a very busy day in the locker."
    },
    "ict-group-project": {
      title: "ict-group-project.txt",
      kind: "text",
      text: "ICT ROOM — GROUP PROJECT\n\nFour of us, one desktop computer, one shared mouse. I was put in charge of the title page. It now has WordArt, a gradient, and a flame effect that the group agreed was \"probably professional.\"\n\nThe teacher asked for a short presentation. We spent the whole lesson choosing a font, so the title page is ready for its own presentation."
    },
    "msn-evening": {
      title: "msn-evening.txt",
      kind: "text",
      text: "AFTER SCHOOL — 8:16 PM\n\nFinally signed into MSN on the family computer. My status says \"Doing homework\" and I have opened a blank document to maintain credibility.\n\nSomeone downstairs picked up the phone and the internet disconnected. The homework is still blank, but my status message looks extremely responsible."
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

  function makeIcon(app) {
    if (app.kind === "computer") {
      const icon = element("span", "icon-art computer-icon");
      icon.setAttribute("aria-hidden", "true");
      icon.append(element("span"));
      return icon;
    }
    if (app.kind === "documents") return element("span", "icon-art folder-icon");
    if (app.kind === "text") return element("span", "icon-art text-icon", "TXT");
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
      content.append(
        element("h2", "", app.title),
        element("p", "explorer-path", "C:\\My Documents")
      );
      const list = element("div", "file-list");
      ["junior-ict", "secondary-planner", "ict-group-project", "msn-evening"].forEach((fileKey) => {
        const shortcut = element("button", "file-shortcut");
        shortcut.type = "button";
        shortcut.dataset.app = fileKey;
        shortcut.append(makeIcon(apps[fileKey]), element("span", "", apps[fileKey].title));
        list.append(shortcut);
      });
      content.append(
        list,
        element("div", "explorer-status", "4 objects · Select a text file to open it")
      );
      return;
    }

    if (app.kind === "text") {
      content.append(
        element("pre", "notepad-text", app.text),
        element("div", "explorer-status", "Notepad · Plain text · All original content")
      );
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
    const win = control.closest(".app-window");
    if (control.dataset.action === "close") closeWindow(win);
    if (control.dataset.action === "minimize") minimizeWindow(win);
    if (control.dataset.action === "maximize") toggleMaximize(win);
  });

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
