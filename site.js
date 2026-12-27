// typedbyus.com: header, credit demo, citation styles, waitlist form, phone action bar. No cookies, no storage.
(() => {
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])

  // Header line once the page scrolls
  const top = $(".top")
  const onScroll = () => top && top.classList.toggle("scrolled", window.scrollY > 8)
  addEventListener("scroll", onScroll, { passive: true }); onScroll()

  // Phone menu: Escape closes it and returns focus, choosing a link closes it
  const menu = $(".menu")
  if (menu) {
    menu.addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus() } })
    $$("nav a", menu).forEach(a => a.addEventListener("click", () => { menu.open = false }))
  }

  // Credit demo: the app's "Show who wrote what"
  const demo = $("[data-demo]")
  if (demo) {
    const show = $("#show-who", demo), hint = $("#demo-hint", demo), btns = $$("[data-who]", demo)
    const names = { a: "Ana Reyes", t: "Tom Okafor", q: "the quotes", l: "Lena Fischer" }
    const clear = () => { delete demo.dataset.focus; btns.forEach(b => b.setAttribute("aria-pressed", "false")) }
    show.addEventListener("change", () => {
      demo.classList.toggle("on", show.checked)
      if (!show.checked) clear()
      hint.textContent = show.checked ? "Choose a name to see only their words." : "Colours are off. Tick Show who wrote what to see them again."
    })
    btns.forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.who, turnOn = b.getAttribute("aria-pressed") !== "true"
      clear()
      if (turnOn) {
        demo.dataset.focus = k; b.setAttribute("aria-pressed", "true")
        if (!show.checked) { show.checked = true; demo.classList.add("on") }
        hint.textContent = `Showing only the words from ${names[k]}. Choose again to see everyone.`
      } else hint.textContent = "Showing everyone. Choose a name to see only their words."
    }))
  }

  // Citation styles
  $$(".styles").forEach(group => {
    const buttons = $$("button", group), outs = $$("[data-out]", group.closest(".cites"))
    buttons.forEach(b => b.addEventListener("click", () => {
      buttons.forEach(x => x.setAttribute("aria-pressed", String(x === b)))
      outs.forEach(o => { o.hidden = o.dataset.out !== b.dataset.style })
    }))
  })

  // Waitlist form: check in place, send to Web3Forms, show the result in place
  const MSG = { name: "Enter your name.", email: "Enter your work email.", company: "Enter your company or publication." }
  const check = inp => {
    const v = inp.value.trim()
    let m = v ? "" : MSG[inp.name]
    if (v && inp.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) m = "Check the email address. It should look like you@company.com."
    const err = document.getElementById(inp.id + "-e")
    if (err) err.textContent = m
    inp.setAttribute("aria-invalid", m ? "true" : "false")
    return !m
  }
  $$("form[data-wl]").forEach(f => {
    const req = $$("[required]", f), status = $(".status", f), btn = $("button[type=submit]", f)
    req.forEach(inp => inp.addEventListener("blur", () => { if (inp.value.trim() || inp.getAttribute("aria-invalid") === "true") check(inp) }))
    req.forEach(inp => inp.addEventListener("input", () => { if (inp.getAttribute("aria-invalid") === "true") check(inp) }))
    f.addEventListener("submit", async e => {
      e.preventDefault()
      status.textContent = ""
      const bad = req.filter(inp => !check(inp))
      if (bad.length) { bad[0].focus(); return }
      const data = Object.fromEntries(new FormData(f))
      if (data.botcheck) return
      btn.disabled = true; btn.textContent = "Sending..."
      try {
        const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) })
        const j = await r.json().catch(() => ({}))
        if (!r.ok || !j.success) throw new Error(j.message || String(r.status))
        f.classList.add("sent")
        status.innerHTML = `<div class="done" tabindex="-1"><h3>You're on the list</h3><p>Thanks, ${esc(data.name.trim().split(/\s+/)[0])}. We'll email ${esc(data.email.trim())} from support@typedbyhand.com about early access.</p></div>`
        $(".done", status).focus()
        try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: "waitlist-joined", title: "Waitlist joined", event: true }) } catch (_) { /* counting is optional */ }
      } catch (_) {
        status.innerHTML = `<div class="fail"><p>That didn't send. Check your connection and try again, or email <a href="mailto:support@typedbyhand.com?subject=Typed%20By%20Us%20early%20access">support@typedbyhand.com</a>.</p></div>`
        btn.disabled = false; btn.textContent = "Join the waitlist"
      }
    })
  })

  // Phone action bar: appears after the first call to action scrolls away, hides near a form or while typing
  const bar = document.getElementById("cta-bar")
  if (bar && "IntersectionObserver" in window) {
    const forms = $$("form[data-wl]")
    const link = $("a", bar)
    if (forms.length && document.getElementById("waitlist")) link.setAttribute("href", "#waitlist")
    document.body.classList.add("has-bar")
    let past = false, formSeen = false, typing = false
    const update = () => bar.classList.toggle("show", past && !formSeen && !typing)
    const anchor = document.getElementById("hero-cta") || $("h1")
    if (anchor) new IntersectionObserver(([en]) => { past = !en.isIntersecting && en.boundingClientRect.top < 0; update() }).observe(anchor)
    if (forms.length) { const io = new IntersectionObserver(ens => { ens.forEach(en => { en.target._seen = en.isIntersecting }); formSeen = forms.some(x => x._seen); update() }); forms.forEach(x => io.observe(x)) }
    addEventListener("focusin", e => { if (e.target.matches("input,select,textarea")) { typing = true; update() } })
    addEventListener("focusout", () => { typing = false; update() })
  }
})()
