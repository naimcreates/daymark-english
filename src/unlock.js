(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    keyName = "daymark.access.v1",
    enc = new TextEncoder();
  let key,
    bookUrl,
    working = false,
    active = false;
  function forget() {
    for (const name of ["localStorage", "sessionStorage"])
      try {
        window[name].removeItem(keyName);
      } catch {}
  }
  async function read(name, secret = key) {
    const r = await fetch(name, { referrerPolicy: "no-referrer" });
    if (!r.ok) throw new Error("Network");
    const buf = new Uint8Array(await r.arrayBuffer());
    return crypto.subtle.decrypt(
      { name: "AES-GCM", iv: buf.slice(0, 12), additionalData: enc.encode(name) },
      secret,
      buf.slice(12),
    );
  }
  function link(buf, type) {
    return URL.createObjectURL(new Blob([buf], { type }));
  }
  const audioCache = new Map();
  async function getAudio(el) {
    const n = Number(el.dataset.track);
    if (!Number.isInteger(n) || n > 12 || n < 1) return;
    if (!audioCache.has(n))
      audioCache.set(
        n,
        read("voice-" + n + ".bin").then((data) => link(data, "audio/mpeg")),
      );
    try {
      const file = await audioCache.get(n);
      if (el.isConnected) el.src = file;
    } catch {
      audioCache.delete(n);
      if (el.isConnected) el.dispatchEvent(new Event("error"));
    }
  }
  async function openBook(e) {
    const anchor = e.target.closest("a[data-book]");
    if (!anchor) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const open = anchor.target === "_blank",
      tab = open ? window.open("", "_blank") : null;
    if (tab) {
      tab.opener = null;
      tab.document.title = "Daymark";
      tab.document.body.textContent = "Opening your book…";
    }
    const old = anchor.innerHTML;
    anchor.textContent = "Opening PDF…";
    try {
      if (!bookUrl) bookUrl = link(await read("book.bin"), "application/pdf");
      if (tab) {
        tab.location.replace(bookUrl);
        return;
      }
      const a = document.createElement("a");
      a.href = bookUrl;
      if (!open) a.download = anchor.download;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      if (tab) tab.close();
      alert("বইটি লোড হয়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো।");
    } finally {
      anchor.innerHTML = old;
    }
  }
  function parse(val) {
    return val.trim().split("#access=").pop().trim();
  }
  async function unlock(raw, save) {
    if (working || active) return;
    const btn = $("#enter"),
      err = $("#error"),
      code = parse(raw);
    err.textContent = "";
    if (!crypto.subtle) {
      err.textContent = "সুরক্ষিত HTTPS লিংকটি ব্রাউজারে খোলো।";
      return;
    }
    if (!/^[a-zA-Z0-9_-]{43}$/.test(code)) {
      err.textContent = "পুরো কোডটি কপি করে আবার চেষ্টা করো।";
      return;
    }
    working = true;
    btn.disabled = true;
    const old = btn.innerHTML;
    btn.textContent = "Opening…";
    try {
      const bytes = Uint8Array.from(atob(code.replaceAll("-", "+").replaceAll("_", "/") + "="), (v) =>
        v.charCodeAt(0),
      );
      const k = await crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["decrypt"]);
      const course = JSON.parse(new TextDecoder().decode(await read("course.bin", k)));
      key = k;
      forget();
      try {
        (save ? localStorage : sessionStorage).setItem(keyName, code);
      } catch {}
      active = true;
      document.body.replaceChildren($("#inside").content.cloneNode(true));
      document.addEventListener(
        "click",
        (e) => {
          if (e.target.closest("#lockCourse")) {
            forget();
            history.replaceState(null, "", location.pathname);
            location.reload();
            return;
          }
          if (e.target.closest("a[data-book]")) openBook(e);
        },
        true,
      );
      startDaymark(course, getAudio);
    } catch (e) {
      if (active) {
        document.body.textContent = "কোর্স শুরু করা যায়নি। পেজ রিলোড করো।";
        return;
      }
      if (e.name === "OperationError") {
        err.textContent = "কোডটি মেলেনি। ব্যক্তিগত কোডটি আবার পেস্ট করো।";
        forget();
      } else err.textContent = "কোর্সটি লোড হয়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো।";
      btn.disabled = false;
      btn.innerHTML = old;
    } finally {
      working = false;
    }
  }
  $("#access").addEventListener("submit", (e) => {
    e.preventDefault();
    unlock($("#code").value, $("#remember").checked);
  });
  function start() {
    const fromLink = location.hash.startsWith("#access=") ? parse(location.hash) : "";
    if (fromLink) history.replaceState(null, "", location.pathname);
    if (active) return;
    let saved = "",
      tab = "";
    try {
      saved = localStorage.getItem(keyName) || "";
    } catch {}
    try {
      tab = sessionStorage.getItem(keyName) || "";
    } catch {}
    const value = fromLink || tab || saved;
    if (value) unlock(value, value === saved);
  }
  window.addEventListener("hashchange", () => {
    if (location.hash.startsWith("#access=")) start();
  });
  start();
})();
