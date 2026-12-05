/* ===== EDIT THESE SETTINGS ===== */
const CONFIG = {
  whatsapp: "917010895474",
  phoneDisplay: "+91 70105 95474",
  batchDay: 6,        // 6 = Saturday
  batchTime: "10:00", // IST, 24-hour HH:MM
  seatsLeft: null,    // e.g. 3 -> shows "Only 3 seats left". Keep null to hide
  seatsTotal: 30,     // total seats in the batch (for the progress bar)
  demoVideo: "./assets/demo.mp4", // YouTube / Vimeo link or .mp4 path. Empty = section hidden
  demoPoster: "",     // optional thumbnail image, e.g. "./assets/demo-poster.jpg"
  gateDemo: true,     // true = ask name + WhatsApp number before the video plays
  formEndpointOrAccessKey: "https://script.google.com/macros/s/AKfycbw_dKAvCdwwdUmb17aW56-_RU2sgbVeV2dxmHZJmzukTsa0XM39ep5aglUlWodAUXCz/exec", // Google Apps Script /exec URL, Web3Forms access key, or Formspree URL
  reviews: [
    // Add REAL student reviews only. Example:
    // { name: "Student Name", role: "MIS Executive", text: "Their real feedback here." }
  ]
};
/* ================================= */

const $ = id => document.getElementById(id);
let LANG = "en";

const waMsg = encodeURIComponent("Hi Master Mindz, I'm interested in the Excel & VBA course (offer ₹4,999). Please share details.");
const waURL = `https://wa.me/${CONFIG.whatsapp}?text=${waMsg}`;
["waHero", "waSyl", "waTicket", "waFloat", "waPanel"].forEach(id => {
  const el = $(id);
  if (el) el.href = waURL;
});
if ($("fPhone")) $("fPhone").textContent = CONFIG.phoneDisplay;
if ($("yr")) $("yr").textContent = new Date().getFullYear();

/* ===== mobile navigation ===== */
const burger = $("burger");
const menu = $("menu");
if (burger && menu) {
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  menu.addEventListener("click", e => {
    if (e.target.closest("a")) {
      menu.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    }
  });
}

/* ===== smooth scrolling for in-page links ===== */
(function () {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    if (link.hasAttribute("data-demo") || link.matches('a.btn-primary[href="#enroll"]') || link.id === "payBtn") {
      return;
    }
    link.addEventListener("click", e => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });
})();

/* ===== weekly countdown (resets to next batch day/time, IST) ===== */
(function () {
  const IST = 330 * 60000;
  const [hh, mm] = CONFIG.batchTime.split(":").map(Number);
  const nextBatch = () => {
    const now = Date.now();
    const ist = new Date(now + IST);
    const add = (CONFIG.batchDay - ist.getUTCDay() + 7) % 7;
    let t = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + add, hh, mm) - IST;
    if (t <= now) t += 7 * 864e5;
    return t;
  };
  const day = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][CONFIG.batchDay];
  const dayTa = ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"][CONFIG.batchDay];
  const el = $("stripTimer");
  const p = n => String(n).padStart(2, "0");
  let end = nextBatch();
  const tick = () => {
    let d = end - Date.now();
    if (d <= 0) {
      end = nextBatch();
      d = end - Date.now();
    }
    const days = Math.floor(d / 864e5);
    const h = Math.floor((d % 864e5) / 36e5);
    const m = Math.floor((d % 36e5) / 6e4);
    const s = Math.floor((d % 6e4) / 1e3);
    if (el) {
      el.textContent = LANG === "ta"
        ? `· அடுத்த பேட்ச் ${dayTa} – இன்னும் ${days}நா ${p(h)}ம ${p(m)}நி ${p(s)}வி`
        : `· Next weekend batch starts ${day} in ${days}d ${p(h)}h ${p(m)}m ${p(s)}s`;
    }
    if ($("cdD")) $("cdD").textContent = p(days);
    if ($("cdH")) $("cdH").textContent = p(h);
    if ($("cdM")) $("cdM").textContent = p(m);
    if ($("cdS")) $("cdS").textContent = p(s);
  };
  tick();
  setInterval(tick, 1000);
})();

/* ===== reviews ===== */
(function () {
  if (!CONFIG.reviews.length || !$("reviews") || !$("reviewList")) return;
  $("reviews").hidden = false;
  const esc = s => String(s || "").replace(/</g, "&lt;");
  $("reviewList").innerHTML = CONFIG.reviews.map(r =>
    `<figure class="rev reveal"><p>“${esc(r.text)}”</p><b>${esc(r.name)}</b><span>${esc(r.role)}</span></figure>`
  ).join("");
})();

/* ===== seats left ===== */
function renderSeats() {
  const n = Number(CONFIG.seatsLeft);
  const t = Number(CONFIG.seatsTotal) || 0;
  const box = $("seats");
  if (!box) return;
  if (!(n > 0)) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  $("seatsText").textContent = LANG === "ta"
    ? `இந்த பேட்சில் ${n} இடங்கள் மட்டுமே மீதம்`
    : `Only ${n} seat${n > 1 ? "s" : ""} left in this batch`;
  const filled = t > n ? Math.round(((t - n) / t) * 100) : 0;
  $("seatsPct").textContent = filled ? (LANG === "ta" ? `${filled}% நிரம்பியது` : `${filled}% filled`) : "";
  requestAnimationFrame(() => {
    $("seatsFill").style.width = `${filled || 90}%`;
  });
}

/* ===== form submission helper (Google Apps Script / Web3Forms / Formspree) ===== */
async function submitToFormService(payload) {
  const keyOrUrl = (CONFIG.formEndpointOrAccessKey || "").trim();
  if (!keyOrUrl || keyOrUrl === "YOUR_FORM_ENDPOINT_OR_ACCESS_KEY") {
    throw new Error("Form endpoint or access key is not configured.");
  }

  // Google Apps Script web apps require mode: "no-cors" and text/plain to avoid CORS preflight failure
  if (/^https:\/\/script\.google\.com\//i.test(keyOrUrl)) {
    await fetch(keyOrUrl, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain"
      },
      body: JSON.stringify(payload)
    });
    return { success: true };
  }

  const isFullUrl = /^https?:\/\//i.test(keyOrUrl);
  const endpoint = isFullUrl ? keyOrUrl : "https://api.web3forms.com/submit";
  const body = isFullUrl ? payload : { access_key: keyOrUrl, ...payload };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Submission failed.");
  }
  return data;
}

function setFieldError(input, errEl, message) {
  if (!input || !errEl) return;
  errEl.textContent = message;
  if (message) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
}

function clearFormFieldErrors(form) {
  form.querySelectorAll("[aria-invalid]").forEach(el => el.removeAttribute("aria-invalid"));
  form.querySelectorAll(".rf-field-err, .lm-field-err").forEach(el => {
    el.textContent = "";
  });
}

/* ===== demo video + free demo class lead form ===== */
const dlg = $("leadDlg");
let leadDone = false;
const isUnlocked = () => {
  if (leadDone) return true;
  try {
    return localStorage.getItem("mm_lead") === "1";
  } catch (_) {
    return false;
  }
};

function embedFor(u) {
  let m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  if (m) return { t: "iframe", src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1` };
  m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return { t: "iframe", src: `https://player.vimeo.com/video/${m[1]}?autoplay=1` };
  return { t: "video", src: u };
}

function loadVideo() {
  const box = $("vframe");
  const e = embedFor(CONFIG.demoVideo);
  let node;
  if (e.t === "iframe") {
    node = document.createElement("iframe");
    node.src = e.src;
    node.title = "Master Mindz demo class";
    node.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    node.allowFullscreen = true;
  } else {
    node = document.createElement("video");
    node.src = e.src;
    node.controls = true;
    node.autoplay = true;
    node.playsInline = true;
    if (CONFIG.demoPoster) node.poster = CONFIG.demoPoster;
  }
  box.innerHTML = "";
  box.appendChild(node);
}

function openLead() {
  const form = $("leadForm");
  $("lmFormWrap").hidden = false;
  $("lmThanks").hidden = true;
  $("leadErr").textContent = "";
  if (form) clearFormFieldErrors(form);
  if (dlg.showModal) dlg.showModal();
  else dlg.setAttribute("open", "");
}

function demoCTA() {
  if (CONFIG.demoVideo && (!CONFIG.gateDemo || isUnlocked())) {
    $("demo").scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(loadVideo, 500);
  } else {
    openLead();
  }
}

(function () {
  if (CONFIG.demoVideo) {
    $("demo").hidden = false;
    if (CONFIG.demoPoster) $("vposter").style.backgroundImage = `url("${CONFIG.demoPoster}")`;
    $("vplay").addEventListener("click", () => {
      (CONFIG.gateDemo && !isUnlocked()) ? openLead() : loadVideo();
    });
  }
  document.querySelectorAll("[data-demo]").forEach(a => {
    a.addEventListener("click", e => {
      e.preventDefault();
      demoCTA();
    });
  });
  $("lmClose").addEventListener("click", () => dlg.close());
  $("lmDone").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => {
    if (e.target === dlg) dlg.close();
  });

  const leadForm = $("leadForm");
  const leadBtn = $("leadBtn");
  const leadErr = $("leadErr");

  leadForm.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", () => {
      const errId = input.getAttribute("aria-describedby");
      if (errId && $(errId)) setFieldError(input, $(errId), "");
      leadErr.textContent = "";
    });
  });

  leadForm.addEventListener("submit", async e => {
    e.preventDefault();
    const f = leadForm.elements;
    if (f.botcheck && f.botcheck.checked) return;

    const name = f.name.value.trim();
    const phone = f.phone.value.trim();
    const email = f.email.value.trim();
    const digits = phone.replace(/\D/g, "");
    const ta = LANG === "ta";

    clearFormFieldErrors(leadForm);
    leadErr.textContent = "";

    let firstBad = null;
    if (name.length < 2) {
      const msg = ta ? "உங்கள் பெயரை உள்ளிடவும்." : "Please enter your name.";
      setFieldError(f.name, $("leadNameErr"), msg);
      if (!firstBad) firstBad = { el: f.name, msg };
    }
    if (digits.length < 10 || digits.length > 13) {
      const msg = ta ? "சரியான WhatsApp எண்ணை உள்ளிடவும்." : "Please enter a valid WhatsApp number.";
      setFieldError(f.phone, $("leadPhoneErr"), msg);
      if (!firstBad) firstBad = { el: f.phone, msg };
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      const msg = ta ? "சரியான மின்னஞ்சலை உள்ளிடவும்." : "Please enter a valid email.";
      setFieldError(f.email, $("leadEmailErr"), msg);
      if (!firstBad) firstBad = { el: f.email, msg };
    }

    if (firstBad) {
      leadErr.textContent = firstBad.msg;
      firstBad.el.focus();
      return;
    }

    const originalText = leadBtn.textContent;
    leadBtn.disabled = true;
    leadBtn.setAttribute("aria-busy", "true");
    leadBtn.textContent = ta ? "சமர்ப்பிக்கிறது..." : "Submitting...";

    try {
      await submitToFormService({
        subject: "New Free Demo Request - Master Mindz",
        name,
        phone,
        email,
        course: "Excel & VBA Mastery (free demo class)",
        botcheck: f.botcheck ? f.botcheck.checked : false
      });

      leadDone = true;
      try {
        localStorage.setItem("mm_lead", "1");
      } catch (_) {}

      leadForm.reset();
      if (CONFIG.demoVideo) {
        dlg.close();
        demoCTA();
      } else {
        $("lmFormWrap").hidden = true;
        $("lmThanks").hidden = false;
        $("lmThanksWa").hidden = true;
        $("lmThanksSaved").hidden = false;
      }
    } catch (_) {
      leadErr.textContent = ta
        ? "சமர்ப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது WhatsApp-ல் தொடர்பு கொள்ளவும்."
        : "Couldn't submit. Please try again or message us on WhatsApp.";
    } finally {
      leadBtn.disabled = false;
      leadBtn.removeAttribute("aria-busy");
      leadBtn.textContent = originalText;
    }
  });
})();

/* ===== registration form ===== */
(function () {
  const form = $("regForm");
  const err = $("regErr");
  const btn = $("regBtn");
  const todayISO = () => {
    const t = new Date();
    t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
    return t.toISOString().slice(0, 10);
  };
  form.elements.dob.max = todayISO();

  form.querySelectorAll("input, select").forEach(input => {
    input.addEventListener("input", () => {
      const errId = input.getAttribute("aria-describedby");
      if (errId && $(errId)) setFieldError(input, $(errId), "");
      err.textContent = "";
    });
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const f = form.elements;
    if (f.botcheck && f.botcheck.checked) return;

    const ta = LANG === "ta";
    const v = k => (f[k].value || "").trim();
    const name = v("name");
    const email = v("email");
    const phone = v("phone");
    const digits = phone.replace(/\D/g, "");

    clearFormFieldErrors(form);
    err.textContent = "";

    let firstBad = null;
    if (name.length < 2) {
      const msg = ta ? "உங்கள் பெயரை உள்ளிடவும்." : "Please enter your name.";
      setFieldError(f.name, $("regNameErr"), msg);
      if (!firstBad) firstBad = { el: f.name, msg };
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      const msg = ta ? "சரியான மின்னஞ்சலை உள்ளிடவும்." : "Please enter a valid email.";
      setFieldError(f.email, $("regEmailErr"), msg);
      if (!firstBad) firstBad = { el: f.email, msg };
    }
    if (digits.length < 10 || digits.length > 13) {
      const msg = ta ? "சரியான தொலைபேசி எண்ணை உள்ளிடவும்." : "Please enter a valid phone number.";
      setFieldError(f.phone, $("regPhoneErr"), msg);
      if (!firstBad) firstBad = { el: f.phone, msg };
    }
    if (!v("course")) {
      const msg = ta ? "பாடத்தைத் தேர்ந்தெடுக்கவும்." : "Please choose a course.";
      setFieldError(f.course, $("regCourseErr"), msg);
      if (!firstBad) firstBad = { el: f.course, msg };
    }

    if (firstBad) {
      err.textContent = firstBad.msg;
      firstBad.el.focus();
      return;
    }

    const gender = (form.querySelector("input[name=gender]:checked") || {}).value || "";
    const payload = {
      subject: "New Course Registration - Master Mindz",
      name,
      dob: v("dob"),
      date: todayISO(),
      gender,
      email,
      phone,
      course: v("course"),
      address: v("address"),
      botcheck: f.botcheck ? f.botcheck.checked : false
    };

    const btnLabel = btn.querySelector("span") || btn;
    const originalText = btnLabel.textContent;
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    btnLabel.textContent = ta ? "சமர்ப்பிக்கிறது..." : "Submitting...";

    try {
      await submitToFormService(payload);
      form.hidden = true;
      $("regThanks").hidden = false;
      form.reset();
      document.querySelector("#regDlg .lm-scroll").scrollTop = 0;
    } catch (_) {
      err.textContent = ta
        ? "சமர்ப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது WhatsApp-ல் தொடர்பு கொள்ளவும்."
        : "Couldn't submit. Please try again or message us on WhatsApp.";
    } finally {
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      btnLabel.textContent = originalText;
    }
  });
})();

/* ===== registration pop-up ===== */
(function () {
  const d = $("regDlg");
  const form = $("regForm");
  const open = e => {
    if (e) e.preventDefault();
    form.hidden = false;
    $("regThanks").hidden = true;
    $("regBtn").disabled = false;
    $("regErr").textContent = "";
    clearFormFieldErrors(form);
    if (d.showModal) d.showModal();
    else d.setAttribute("open", "");
  };
  document.querySelectorAll('a.btn-primary[href="#enroll"], #payBtn, #regOpen').forEach(el => {
    el.addEventListener("click", open);
  });
  $("regClose").addEventListener("click", () => d.close());
  d.addEventListener("click", e => {
    if (e.target === d) d.close();
  });
})();

/* ===== animated counters ===== */
(function () {
  const els = document.querySelectorAll("[data-count]");
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (calm || !("IntersectionObserver" in window)) return;
  els.forEach(el => {
    el.textContent = "0" + el.dataset.suffix;
  });
  const co = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    co.unobserve(en.target);
    const el = en.target;
    const end = +el.dataset.count;
    const t0 = performance.now();
    const dur = 1500;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur);
      const v = Math.round(end * (1 - Math.pow(1 - k, 3)));
      el.textContent = v + el.dataset.suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  els.forEach(el => co.observe(el));
})();

/* ===== 3D tilt on week cards ===== */
(function () {
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  document.querySelectorAll(".bcover").forEach(c => {
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      c.style.setProperty("--ry", (x * 14) + "deg");
      c.style.setProperty("--rx", (-y * 14) + "deg");
      c.style.setProperty("--ex", (-x * 22) + "px");
      c.style.setProperty("--ey", (-y * 22) + "px");
    });
    c.addEventListener("pointerleave", () => {
      ["--rx", "--ry", "--ex", "--ey"].forEach(v => c.style.removeProperty(v));
    });
  });
})();

/* ===== Tamil / English toggle ===== */
const TA = {
  "🔥 Launch offer: <b>₹4,999</b> instead of ₹14,999 — save ₹10,000": "🔥 அறிமுக சலுகை: <b>₹4,999</b> (₹14,999-க்கு பதிலாக) — ₹10,000 சேமியுங்கள்",
  "Why us": "ஏன் நாங்கள்", "Syllabus": "பாடத்திட்டம்", "Projects": "திட்டங்கள்", "Bonuses": "போனஸ்", "FAQ": "கேள்வி-பதில்",
  "Enroll Now": "இப்போதே சேருங்கள்", "Enroll Now →": "இப்போதே சேருங்கள் →",
  "● Weekend batch · 40 hrs live · Tamil &amp; English": "● வார இறுதி பேட்ச் · 40 மணி நேர நேரலை · தமிழ் &amp; ஆங்கிலம்",
  "Learn Excel. <em>Automate</em> everything.": "Excel கற்றுக்கொள்ளுங்கள். எல்லாவற்றையும் <em>தானியக்கமாக்குங்கள்</em>.",
  "Go beyond formulas. Build dashboards, automate your daily work with VBA, and become the person every team relies on for data.": "வெறும் ஃபார்முலாக்களுக்கு அப்பால் செல்லுங்கள். டாஷ்போர்டுகளை உருவாக்குங்கள், VBA மூலம் தினசரி வேலையை தானியக்கமாக்குங்கள், ஒவ்வொரு குழுவும் தரவுக்காக நம்பும் நபராகுங்கள்.",
  "67% OFF": "67% தள்ளுபடி",
  "▶ Free demo class": "▶ இலவச டெமோ வகுப்பு",
  "Ask on WhatsApp": "WhatsApp-ல் கேளுங்கள்",
  "Taught in Tamil &amp; English (தமிழ்)": "தமிழ் &amp; ஆங்கிலத்தில் பயிற்சி",
  "Weekend batch (Sat &amp; Sun)": "வார இறுதி பேட்ச் (சனி &amp; ஞாயிறு)",
  "2 hrs/day · 40 hrs total": "தினம் 2 மணி · மொத்தம் 40 மணி",
  "Lifetime recordings": "வாழ்நாள் பதிவுகள்",
  "The Story Behind Master Mindz": "Master Mindz-ன் கதை",
  "We believe learning data skills should be practical, affordable and easy to follow.": "தரவு திறன்களைக் கற்றல் நடைமுறைக்கேற்றதாகவும், குறைந்த செலவிலும், எளிதாகப் புரிவதாகவும் இருக்க வேண்டும் என்று நாங்கள் நம்புகிறோம்.",
  "We bridge the gap between education and industry.": "கல்விக்கும் தொழில்துறைக்கும் இடையிலான இடைவெளியை நாங்கள் நிரப்புகிறோம்.",
  "We don't just teach formulas. We teach you to build solutions that solve real business problems and save hours of manual work every week — in a language you're comfortable learning in.": "நாங்கள் ஃபார்முலாக்களை மட்டும் கற்பிப்பதில்லை. உண்மையான வணிகப் பிரச்சினைகளைத் தீர்க்கும், ஒவ்வொரு வாரமும் மணிக்கணக்கான கைமுறை வேலையைச் சேமிக்கும் தீர்வுகளை உருவாக்க கற்றுத் தருகிறோம் — நீங்கள் வசதியாகக் கற்கும் மொழியில்.",
  "With live weekend classes, recordings within 24 hours and a private community, you'll move from the basics to building complete automation systems.": "வார இறுதி நேரலை வகுப்புகள், 24 மணி நேரத்திற்குள் பதிவுகள், தனிப்பட்ட சமூகம் ஆகியவற்றுடன் அடிப்படையிலிருந்து முழுமையான தானியக்க அமைப்புகளை உருவாக்கும் நிலைக்கு முன்னேறுவீர்கள்.",
  "Live weekend training": "வார இறுதி நேரலை பயிற்சி",
  "Sat &amp; Sun, 2 hrs/day": "சனி &amp; ஞாயிறு, தினம் 2 மணி",
  "Real-world projects": "நிஜ உலக திட்டங்கள்",
  "Macro templates": "மேக்ரோ டெம்ப்ளேட்கள்",
  "See it in action": "செயல்பாட்டில் பாருங்கள்",
  "Watch a free demo class": "இலவச டெமோ வகுப்பைப் பாருங்கள்",
  "See how a live Master Mindz class works: real dashboards, real VBA, explained step by step.": "Master Mindz நேரலை வகுப்பு எப்படி நடக்கிறது என்று பாருங்கள்: உண்மையான டாஷ்போர்டுகள், உண்மையான VBA, படிப்படியான விளக்கம்.",
  "Why Choose Us?": "ஏன் எங்களைத் தேர்வு செய்ய வேண்டும்?",
  "The complete toolkit for data professionals, built around real business problems.": "தரவு நிபுணர்களுக்கான முழுமையான கருவித்தொகுப்பு, உண்மையான வணிகப் பிரச்சினைகளை மையமாகக் கொண்டது.",
  "Dashboards that impress": "கவரும் டாஷ்போர்டுகள்",
  "PivotTables, charts, slicers and dynamic dashboards that turn raw data into decisions.": "PivotTable, விளக்கப்படங்கள், slicer மற்றும் டைனமிக் டாஷ்போர்டுகள் மூலம் தரவை முடிவுகளாக மாற்றுங்கள்.",
  "VBA from zero": "VBA – பூஜ்யத்திலிருந்து",
  "No coding background needed. Build logic step by step and automate repetitive reports.": "கோடிங் பின்னணி தேவையில்லை. படிப்படியாக லாஜிக்கை உருவாக்கி, திரும்பத் திரும்ப வரும் அறிக்கைகளை தானியக்கமாக்குங்கள்.",
  "Live + recorded": "நேரலை + பதிவு",
  "Attend live and get every session recording within 24 hours. Miss nothing.": "நேரலையில் கலந்துகொள்ளுங்கள்; ஒவ்வொரு வகுப்பின் பதிவும் 24 மணி நேரத்தில் கிடைக்கும். எதையும் தவறவிடாதீர்கள்.",
  "Dedicated doubt support": "தனிப்பட்ட சந்தேக நிவர்த்தி",
  "Direct mentor guidance during live sessions and through a private community.": "நேரலை வகுப்புகளிலும் தனிப்பட்ட சமூகத்திலும் மென்டரின் நேரடி வழிகாட்டுதல்.",
  "🎓 Students &amp; freshers": "🎓 மாணவர்கள் &amp; புதியவர்கள்",
  "🧾 Accountants &amp; finance teams": "🧾 கணக்காளர்கள் &amp; நிதிக் குழுக்கள்",
  "📈 MIS &amp; data analysts": "📈 MIS &amp; தரவு ஆய்வாளர்கள்",
  "🏢 Office &amp; admin staff": "🏢 அலுவலகம் &amp; நிர்வாகப் பணியாளர்கள்",
  "👔 Managers &amp; business owners": "👔 மேலாளர்கள் &amp; தொழில் உரிமையாளர்கள்",
  "🔄 Career switchers": "🔄 துறை மாற விரும்புவோர்",
  "Our Exclusive Curriculum": "எங்கள் சிறப்புப் பாடத்திட்டம்",
  "A structured 10-week weekend curriculum (40 hours · 2 hours every Saturday &amp; Sunday), from foundations to complete automation systems.": "10 வார வார இறுதி பாடத்திட்டம் (40 மணி நேரம் · ஒவ்வொரு சனி &amp; ஞாயிறு 2 மணி நேரம்), அடிப்படையிலிருந்து முழுமையான தானியக்க அமைப்புகள் வரை.",
  "Week 1": "வாரம் 1", "Week 2": "வாரம் 2", "Week 3": "வாரம் 3", "Week 4": "வாரம் 4", "Week 5": "வாரம் 5",
  "Week 6": "வாரம் 6", "Week 7": "வாரம் 7", "Week 8": "வாரம் 8", "Week 9": "வாரம் 9", "Week 10": "வாரம் 10",
  "Get the detailed syllabus on WhatsApp": "விரிவான பாடத்திட்டத்தை WhatsApp-ல் பெறுங்கள்",
  "Portfolio ready": "போர்ட்ஃபோலியோவுக்கு தயார்",
  "Build real-world solutions": "நிஜ உலகத் தீர்வுகளை உருவாக்குங்கள்",
  "Theory isn't enough. You'll build 4 industry-style projects designed to solve practical business challenges from day one.": "கோட்பாடு மட்டும் போதாது. முதல் நாளிலிருந்தே நடைமுறை வணிகச் சவால்களைத் தீர்க்கும் 4 தொழில்துறை பாணி திட்டங்களை உருவாக்குவீர்கள்.",
  "Sales Performance Dashboard": "விற்பனை செயல்திறன் டாஷ்போர்டு",
  "An interactive dashboard with KPIs, trends and slicers for region, product and salesperson.": "KPI, போக்குகள் மற்றும் பகுதி, தயாரிப்பு, விற்பனையாளருக்கான slicer-களுடன் ஊடாடும் டாஷ்போர்டு.",
  "Automated Report Generator": "தானியங்கி அறிக்கை உருவாக்கி",
  "One click cleans raw data, builds the weekly report and exports it.": "ஒரே கிளிக்கில் தரவைச் சுத்தம் செய்து, வாராந்திர அறிக்கையை உருவாக்கி ஏற்றுமதி செய்யும்.",
  "Data Entry App with UserForm": "UserForm உடன் தரவு உள்ளீட்டு செயலி",
  "A friendly entry form with validation that stores records neatly in a database sheet.": "சரிபார்ப்புடன் கூடிய எளிய படிவம்; பதிவுகளை ஒழுங்காக டேட்டாபேஸ் ஷீட்டில் சேமிக்கும்.",
  "Business Management System": "வணிக மேலாண்மை அமைப்பு",
  "Inventory, billing or attendance system: pick the one closest to your work.": "இருப்பு, பில்லிங் அல்லது வருகைப்பதிவு அமைப்பு: உங்கள் வேலைக்கு நெருக்கமானதைத் தேர்ந்தெடுங்கள்.",
  "Dashboards": "டாஷ்போர்டுகள்", "Capstone": "இறுதித் திட்டம்",
  "Your Next Big Skill Awaits": "உங்கள் அடுத்த பெரிய திறன் காத்திருக்கிறது",
  "Grab your seat in the upcoming weekend batch at the offer price.": "வரவிருக்கும் வார இறுதி பேட்சில் சலுகை விலையில் உங்கள் இடத்தை உறுதி செய்யுங்கள்.",
  "Next batch starts soon": "அடுத்த பேட்ச் விரைவில் தொடங்குகிறது",
  "10 weeks · 40 hours live · Saturday &amp; Sunday · Taught in Tamil &amp; English. Offer ₹4,999 (regular ₹14,999).": "10 வாரங்கள் · 40 மணி நேர நேரலை · சனி &amp; ஞாயிறு · தமிழ் &amp; ஆங்கிலத்தில் பயிற்சி. சலுகை ₹4,999 (வழக்கமான விலை ₹14,999).",
  "Days": "நாட்கள்", "Hours": "மணி", "Minutes": "நிமிடம்", "Seconds": "விநாடி",
  "Register Now": "இப்போதே பதிவு செய்யுங்கள்",
  "Certification": "சான்றிதழ்",
  "A certificate employers can verify": "நிறுவனங்கள் சரிபார்க்கக்கூடிய சான்றிதழ்",
  "Every Master Mindz certificate carries a unique certificate number and a QR code. Anyone you share it with can scan it to check that it's genuine.": "ஒவ்வொரு Master Mindz சான்றிதழிலும் தனிப்பட்ட சான்றிதழ் எண்ணும் QR குறியீடும் இருக்கும். நீங்கள் பகிரும் எவரும் ஸ்கேன் செய்து அது உண்மையானதா என சரிபார்க்கலாம்.",
  "Scan-to-verify QR code and unique certificate number": "ஸ்கேன் செய்து சரிபார்க்கும் QR குறியீடு மற்றும் தனிப்பட்ட சான்றிதழ் எண்",
  "Signed by the founder": "நிறுவனரின் கையொப்பம்",
  "Shareable on LinkedIn and your resume": "LinkedIn மற்றும் ரெஸ்யூமில் பகிரலாம்",
  "Proof of practical, project-based skills": "நடைமுறை, திட்ட அடிப்படையிலான திறன்களுக்கான சான்று",
  "Free bonuses": "இலவச போனஸ்",
  "Enroll today and get 3 bonuses free": "இன்றே சேருங்கள், 3 போனஸ்கள் இலவசம்",
  "Included with your seat at no extra cost.": "உங்கள் இடத்துடன் கூடுதல் கட்டணமின்றி வழங்கப்படும்.",
  "FREE": "இலவசம்",
  "50+ ready-to-use macro templates": "50+ தயார் நிலை மேக்ரோ டெம்ப்ளேட்கள்",
  "Plug-and-play VBA scripts for common office tasks. Save hours from day one.": "பொதுவான அலுவலக வேலைகளுக்கான உடனே பயன்படுத்தக்கூடிய VBA ஸ்கிரிப்ட்கள். முதல் நாளிலிருந்தே மணிக்கணக்கில் நேரம் சேமியுங்கள்.",
  "Excel &amp; VBA formula cheat sheet": "Excel &amp; VBA ஃபார்முலா சீட் ஷீட்",
  "100+ essential shortcuts, formulas, and VBA code snippets for fast reference.": "விரைவான குறிப்புக்கான 100+ அத்தியாவசிய ஷார்ட்கட்கள், ஃபார்முலாக்கள் மற்றும் VBA கோடு துணுக்குகள்.",
  "Private student community": "தனிப்பட்ட மாணவர் சமூகம்",
  "Lifetime access to the network for doubts, discussions and ongoing peer support.": "சந்தேகங்கள், விவாதங்கள் மற்றும் சக மாணவர் ஆதரவுக்கான வாழ்நாள் அணுகல்.",
  "Enroll": "சேர்க்கை",
  "Ready to automate your success?": "உங்கள் வெற்றியை தானியக்கமாக்க தயாரா?",
  "Offer price for the upcoming batch. Fill the form and our team will reach out to you.": "வரவிருக்கும் பேட்சுக்கான சலுகை விலை. படிவத்தை நிரப்புங்கள், எங்கள் குழு உங்களைத் தொடர்பு கொள்ளும்.",
  "You save ₹10,000 · 67% OFF": "நீங்கள் சேமிப்பது ₹10,000 · 67% தள்ளுபடி",
  "10 weeks (40 hours) live training": "10 வாரங்கள் (40 மணி நேரம்) நேரலை பயிற்சி",
  "Weekend batch · 2 hrs/day (Sat &amp; Sun)": "வார இறுதி பேட்ச் · தினம் 2 மணி (சனி &amp; ஞாயிறு)",
  "Taught in Tamil &amp; English (தமிழ் &amp; English)": "தமிழ் &amp; ஆங்கிலத்தில் பயிற்சி",
  "4 real-world projects": "4 நிஜ உலகத் திட்டங்கள்",
  "Lifetime session recordings": "வாழ்நாள் முழுவதும் வகுப்புப் பதிவுகள்",
  "Verifiable certificate (QR code)": "சரிபார்க்கக்கூடிய சான்றிதழ் (QR குறியீடு)",
  "Dedicated doubt support &amp; student community": "தனிப்பட்ட சந்தேக நிவர்த்தி &amp; மாணவர் சமூகம்",
  "Free consultation on WhatsApp": "WhatsApp-ல் இலவச ஆலோசனை",
  "Our team will contact you for payment after you apply. No pressure.": "நீங்கள் விண்ணப்பித்த பிறகு கட்டணம் குறித்து எங்கள் குழு தொடர்பு கொள்ளும். எந்த நிர்ப்பந்தமும் இல்லை.",
  "2 · Payment": "2 · கட்டணம்",
  "No need to pay now. After you submit the form, <b>our team will reach out to you</b> with the payment details and confirm your seat.": "இப்போது கட்டணம் செலுத்த வேண்டாம். படிவத்தைச் சமர்ப்பித்த பிறகு, <b>எங்கள் குழு உங்களைத் தொடர்பு கொண்டு</b> கட்டண விவரங்களுடன் உங்கள் இடத்தை உறுதி செய்யும்.",
  "Common questions": "பொதுவான கேள்விகள்",
  "What is the class schedule and timing?": "வகுப்பு அட்டவணை மற்றும் நேரம் என்ன?",
  "Classes are held exclusively on weekends (Saturday &amp; Sunday), 2 hours each day (4 hours a week), totaling 40 hours over 10 weeks. It is specially scheduled so working professionals and college students can attend without disrupting their weekdays.": "வகுப்புகள் வார இறுதிகளில் (சனி &amp; ஞாயிறு) மட்டுமே, தினம் 2 மணி நேரம் (வாரம் 4 மணி நேரம்), 10 வாரங்களில் மொத்தம் 40 மணி நேரம். வேலை செய்பவர்களும் கல்லூரி மாணவர்களும் வார நாட்களைப் பாதிக்காமல் கலந்துகொள்ளும்படி சிறப்பாகத் திட்டமிடப்பட்டுள்ளது.",
  "What language are the classes conducted in?": "வகுப்புகள் எந்த மொழியில் நடைபெறும்?",
  "Classes are taught in a clear bilingual mix of <b>Tamil &amp; English (தமிழ் &amp; English)</b>. Concepts, logic, and problem-solving are explained in Tamil so you understand deeply, while technical formulas, syntax, and Excel terms are kept in standard English to prepare you for any corporate environment.": "வகுப்புகள் <b>தமிழ் &amp; ஆங்கிலம்</b> கலந்த தெளிவான இருமொழியில் நடத்தப்படும். கருத்துகள், லாஜிக், சிக்கல் தீர்வு ஆகியவை தமிழில் விளக்கப்படுவதால் ஆழமாகப் புரியும்; தொழில்நுட்ப ஃபார்முலாக்கள், syntax, Excel சொற்கள் நிலையான ஆங்கிலத்திலேயே இருக்கும், எந்த நிறுவனச் சூழலுக்கும் உங்களைத் தயார் செய்ய.",
  "Do I need prior coding experience?": "முன் கோடிங் அனுபவம் தேவையா?",
  "Not at all. We start from the very basics of Excel. For VBA we assume zero programming knowledge and build your logic step by step.": "தேவையில்லை. Excel-ன் அடிப்படையிலிருந்தே தொடங்குகிறோம். VBA-க்கு நிரலாக்க அறிவு இல்லை என்று கருதி படிப்படியாக லாஜிக்கை உருவாக்குகிறோம்.",
  "What happens if I miss a live class?": "நேரலை வகுப்பைத் தவறவிட்டால் என்ன ஆகும்?",
  "Every live session is recorded and uploaded to your student portal within 24 hours. You keep lifetime access to the recordings.": "ஒவ்வொரு நேரலை வகுப்பும் பதிவு செய்யப்பட்டு 24 மணி நேரத்திற்குள் உங்கள் மாணவர் போர்ட்டலில் பதிவேற்றப்படும். பதிவுகளுக்கு வாழ்நாள் அணுகல் உண்டு.",
  "Is the certificate recognised?": "சான்றிதழ் அங்கீகரிக்கப்பட்டதா?",
  "You receive a Master Mindz IT Solutions certificate signed by the founder, with a unique certificate number and a QR code that anyone can scan to verify it. Add it to your LinkedIn profile and resume.": "நிறுவனர் கையொப்பமிட்ட Master Mindz IT Solutions சான்றிதழ் கிடைக்கும்; அதில் தனிப்பட்ட சான்றிதழ் எண்ணும், யார் வேண்டுமானாலும் ஸ்கேன் செய்து சரிபார்க்கக்கூடிய QR குறியீடும் இருக்கும். LinkedIn மற்றும் ரெஸ்யூமில் சேர்த்துக்கொள்ளலாம்.",
  "What software do I need?": "எந்த மென்பொருள் தேவை?",
  "A Windows laptop or PC with Microsoft Excel 2016, 2019, 2021 or Microsoft 365. Mac users can join, but VBA works best on Windows.": "Microsoft Excel 2016, 2019, 2021 அல்லது Microsoft 365 உள்ள Windows லேப்டாப் அல்லது PC. Mac பயனர்களும் சேரலாம்; ஆனால் VBA Windows-ல் சிறப்பாக இயங்கும்.",
  "Is ₹4,999 the final price?": "₹4,999 இறுதி விலையா?",
  "Yes. The regular price is ₹14,999 and the current offer price is ₹4,999, a one-time payment that includes all bonuses.": "ஆம். வழக்கமான விலை ₹14,999; தற்போதைய சலுகை விலை ₹4,999, ஒருமுறை கட்டணம், அனைத்து போனஸ்களும் உட்பட.",
  "How do I pay and confirm my seat?": "கட்டணம் செலுத்தி இடத்தை எப்படி உறுதி செய்வது?",
  "Fill the enrollment form. Our team will reach out to you with the payment details and confirm your seat once the payment is done.": "சேர்க்கை படிவத்தை நிரப்புங்கள். எங்கள் குழு கட்டண விவரங்களுடன் உங்களைத் தொடர்பு கொண்டு, கட்டணம் செலுத்தியவுடன் உங்கள் இடத்தை உறுதி செய்யும்.",
  "Your next promotion starts with Excel.": "உங்கள் அடுத்த பதவி உயர்வு Excel-ல் தொடங்குகிறது.",
  "Join the upcoming batch at the offer price of ₹4,999 (regular ₹14,999).": "வரவிருக்கும் பேட்சில் சலுகை விலை ₹4,999-க்கு சேருங்கள் (வழக்கமான விலை ₹14,999).",
  "We bridge the gap between education and industry demands, empowering professionals with the practical tools they need in the data-driven era.": "கல்விக்கும் தொழில்துறைத் தேவைகளுக்கும் இடையிலான இடைவெளியை நிரப்பி, தரவு சார்ந்த யுகத்தில் தேவையான நடைமுறைக் கருவிகளுடன் நிபுணர்களை மேம்படுத்துகிறோம்.",
  "Explore": "ஆராயுங்கள்", "Contact": "தொடர்புக்கு", "Pricing": "கட்டணம்",
  "Free demo class": "இலவச டெமோ வகுப்பு",
  "Get your free demo class": "உங்கள் இலவச டெமோ வகுப்பைப் பெறுங்கள்",
  "Share your details and we'll send the demo class straight to your WhatsApp.": "உங்கள் விவரங்களைப் பகிருங்கள், டெமோ வகுப்பை நேரடியாக உங்கள் WhatsApp-க்கு அனுப்புவோம்.",
  "Your name": "உங்கள் பெயர்", "WhatsApp number": "WhatsApp எண்", "Email (optional)": "மின்னஞ்சல் (விருப்பம்)",
  "Get free demo access →": "இலவச டெமோ பெறுங்கள் →",
  "We only use this to share class details. No spam.": "வகுப்பு விவரங்களைப் பகிர மட்டுமே பயன்படுத்துவோம். ஸ்பேம் இல்லை.",
  "You're in! 🎉": "நன்றி! 🎉",
  "We've opened WhatsApp so you can send us your request. Our team will reply with the demo class shortly.": "உங்கள் கோரிக்கையை அனுப்ப WhatsApp திறக்கப்பட்டுள்ளது. எங்கள் குழு விரைவில் டெமோ வகுப்புடன் பதிலளிக்கும்.",
  "We've received your details. Our team will WhatsApp you the demo class shortly.": "உங்கள் விவரங்கள் கிடைத்தன. எங்கள் குழு விரைவில் டெமோ வகுப்பை WhatsApp-ல் அனுப்பும்.",
  "1 · Student registration form": "1 · மாணவர் பதிவு படிவம்",
  "Fill in your details below. It takes about 2 minutes.": "உங்கள் விவரங்களை கீழே நிரப்புங்கள். சுமார் 2 நிமிடங்கள் ஆகும்.",
  "Name *": "பெயர் *", "Name <em class=\"req\">*</em>": "பெயர் <em class=\"req\">*</em>", "Date of birth": "பிறந்த தேதி", "Gender": "பாலினம்",
  "Male": "ஆண்", "Female": "பெண்", "Other": "மற்றவை",
  "Email *": "மின்னஞ்சல் *", "Email <em class=\"req\">*</em>": "மின்னஞ்சல் <em class=\"req\">*</em>", "Phone number *": "தொலைபேசி எண் *", "Phone number <em class=\"req\">*</em>": "தொலைபேசி எண் <em class=\"req\">*</em>",
  "Which course are you applying for? *": "எந்த பாடத்திற்கு விண்ணப்பிக்கிறீர்கள்? *", "Which course are you applying for? <em class=\"req\">*</em>": "எந்த பாடத்திற்கு விண்ணப்பிக்கிறீர்கள்? <em class=\"req\">*</em>",
  "Fill in your details below. It takes about <span class=\"hl\">2 minutes.</span>": "உங்கள் விவரங்களை கீழே நிரப்புங்கள். சுமார் <span class=\"hl\">2 நிமிடங்கள்</span> ஆகும்.",
  "Address": "முகவரி",
  "Submit Registration →": "பதிவைச் சமர்ப்பிக்கவும் →",
  "Registration received! 🎉": "பதிவு பெறப்பட்டது! 🎉",
  "Thank you. Our team will contact you with the payment details and confirm your seat.": "நன்றி. எங்கள் குழு கட்டண விவரங்களுடன் உங்களைத் தொடர்பு கொண்டு உங்கள் இடத்தை உறுதி செய்யும்.",
  "Fill in a short registration form. It takes about 2 minutes.": "ஒரு குறுகிய பதிவு படிவத்தை நிரப்புங்கள். சுமார் 2 நிமிடங்கள் ஆகும்.",
  "Fill the Registration Form →": "பதிவு படிவத்தை நிரப்புங்கள் →",
  "Registration": "பதிவு",
  "Register for Excel &amp; VBA Mastery": "Excel &amp; VBA Mastery-க்கு பதிவு செய்யுங்கள்",
  "Done": "சரி"
};

const i18nList = [];
document.body.querySelectorAll("*").forEach(el => {
  if (/^(SCRIPT|STYLE|INPUT|TEXTAREA)$/.test(el.tagName)) return;
  const k = el.innerHTML.trim();
  if (Object.prototype.hasOwnProperty.call(TA, k)) i18nList.push([el, el.innerHTML, TA[k]]);
});

function setLang(l) {
  LANG = l;
  document.documentElement.lang = l === "ta" ? "ta" : "en";
  if (l === "ta" && !$("taFont")) {
    const f = document.createElement("link");
    f.id = "taFont";
    f.rel = "stylesheet";
    f.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;500;600;700;800&display=swap";
    document.head.appendChild(f);
  }
  i18nList.forEach(([el, en, ta]) => {
    if (el.isConnected) el.innerHTML = l === "ta" ? ta : en;
  });
  document.querySelectorAll("#langBtn span").forEach(s => s.classList.toggle("on", s.dataset.l === l));
  renderSeats();
  try {
    localStorage.setItem("mm_lang", l);
  } catch (_) {}
}

if ($("langBtn")) {
  $("langBtn").addEventListener("click", () => setLang(LANG === "ta" ? "en" : "ta"));
}
renderSeats();
(function () {
  let l = "en";
  try {
    l = localStorage.getItem("mm_lang") || "en";
  } catch (_) {}
  if (/[?&]lang=ta/.test(location.search)) l = "ta";
  if (l === "ta") setLang("ta");
})();

/* ===== scroll reveal ===== */
const io = "IntersectionObserver" in window
  ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("in");
      io.unobserve(e.target);
    }
  }), { threshold: .12 })
  : null;
document.querySelectorAll(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));

/* ===== MASTER MINDZ CHATBOT (ARON) ===== */
(function () {
  const aronCanvas = $("aron3d");
  const bubble = $("mmBotBubble");
  const chat = $("mmChat");
  const msgs = $("mmChatMsgs");
  const form = $("mmChatForm");
  const input = $("mmChatInput");
  const btnMin = $("mmChatMin");
  const btnClose = $("mmChatClose");
  if (!chat || !msgs || !form || !input) return;

  let chatOpen = false;
  const BOT_CONFIG = {
    aiEndpoint: ""
  };

  const FAQ_ANSWERS = [
    {
      match: ["what is", "about", "excel & vba mastery", "course overview", "explain"],
      reply: "Excel & VBA Mastery is a 10-week (40-hour) weekend live course taught in Tamil & English. You'll learn Advanced Excel, interactive KPI dashboards, Power Query basics, and VBA automation by building 4 real-world projects."
    },
    {
      match: ["topic", "covered", "syllabus", "learn", "curriculum", "module", "week"],
      reply: "You'll master Excel foundations, logical & text functions, VLOOKUP/XLOOKUP & Power Query, PivotTables, interactive Sales Dashboards, VBA fundamentals, automated report generators, UserForms, business management systems, and custom Add-ins (.xlam)."
    },
    {
      match: ["fee", "price", "cost", "4999", "discount", "offer", "pay"],
      reply: "The current launch offer price is ₹4,999 (regular price ₹14,999 — 67% OFF). It's a one-time payment that includes live classes, lifetime recordings, 4 projects, QR-verified certificate, and 3 free bonuses."
    },
    {
      match: ["batch", "start", "when", "schedule", "timing", "weekend", "time"],
      reply: "Classes run every weekend (Saturday & Sunday), 2 hours per day (4 hours/week) for 10 weeks — 40 hours total. The next weekend batch starts this Saturday at 10:00 AM IST!"
    },
    {
      match: ["certificate", "qr", "verify", "recognized", "linkedin", "provide"],
      reply: "Yes! You'll receive a Master Mindz IT Solutions Certificate of Achievement signed by founder Mariappan V, with a unique Certificate ID and a scan-to-verify QR code you can add to your resume and LinkedIn."
    },
    {
      match: ["register", "enroll", "join", "apply", "sign up", "how"],
      reply: "Click any 'Enroll Now' or 'Register Now' button on the page to fill out the 2-minute registration form. No upfront payment needed — our team will reach out with payment details to confirm your seat!"
    },
    {
      match: ["language", "tamil", "english"],
      reply: "Classes are taught in a clear bilingual mix of Tamil & English — concepts and logic are explained in Tamil while Excel formulas and technical terms stay in standard English."
    },
    {
      match: ["coding", "beginner", "experience", "prior", "zero"],
      reply: "No prior coding experience is needed! We start from Excel basics and teach VBA logic step by step from zero."
    },
    {
      match: ["miss", "recording", "recorded", "portal"],
      reply: "Every live weekend session is recorded and uploaded within 24 hours, and you get lifetime access to all recordings."
    },
    {
      match: ["bonus", "free", "template", "community"],
      reply: "You get 3 free bonuses: 50+ ready-to-use macro templates, an Excel & VBA formula cheat sheet (100+ shortcuts & snippets), and lifetime access to our private student community."
    }
  ];

  async function getBotReply(text) {
    if (BOT_CONFIG.aiEndpoint) {
      try {
        const res = await fetch(BOT_CONFIG.aiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.reply) return data.reply;
        }
      } catch (_) {}
    }

    const q = text.toLowerCase();
    for (const item of FAQ_ANSWERS) {
      if (item.match.some(k => q.includes(k))) return item.reply;
    }
    return "Great question! Our Excel & VBA Mastery weekend batch is ₹4,999 (10 weeks / 40 hrs, Tamil & English). You can click 'Enroll Now' to register, or message us on WhatsApp at " + CONFIG.phoneDisplay + " for personal guidance.";
  }

  const SUGGESTED_QUESTIONS = [
    "What is Excel & VBA Mastery?",
    "What topics are covered?",
    "What is the course fee?",
    "When does the next batch start?",
    "Do you provide certificates?",
    "How can I register?"
  ];

  let welcomed = false;

  function appendMsg(text, who) {
    const div = document.createElement("div");
    div.className = `mm-msg mm-msg-${who}`;
    div.textContent = text;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function appendSuggestedChips() {
    msgs.querySelectorAll(".mm-chat-inline-chips").forEach(el => el.remove());
    const box = document.createElement("div");
    box.className = "mm-chat-inline-chips";
    box.setAttribute("aria-label", "Suggested questions");
    SUGGESTED_QUESTIONS.forEach(q => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = q;
      btn.addEventListener("click", () => handleQuestion(q));
      box.appendChild(btn);
    });
    msgs.appendChild(box);
    msgs.scrollTop = msgs.scrollHeight;
  }

  async function handleQuestion(text) {
    const clean = text.trim();
    if (!clean) return;
    msgs.querySelectorAll(".mm-chat-inline-chips").forEach(el => el.remove());
    appendMsg(clean, "user");
    const reply = await getBotReply(clean);
    appendMsg(reply, "bot");
    appendSuggestedChips();
  }

  function openChat() {
    chatOpen = true;
    if (bubble) {
      bubble.classList.remove("is-show");
      bubble.hidden = true;
    }
    if (aronCanvas) aronCanvas.setAttribute("aria-expanded", "true");
    chat.hidden = false;
    chat.setAttribute("aria-hidden", "false");
    if (!welcomed) {
      welcomed = true;
      appendMsg("Hi there! 👋 I'm Aron, your Master Mindz Learning Buddy. Ask me anything about the Excel & VBA Mastery course!", "bot");
      appendSuggestedChips();
    }
    setTimeout(() => input.focus(), 140);
  }

  function closeChat() {
    chatOpen = false;
    if (aronCanvas) aronCanvas.setAttribute("aria-expanded", "false");
    chat.hidden = true;
    chat.setAttribute("aria-hidden", "true");
  }

  function toggleChat() {
    if (chatOpen) closeChat();
    else openChat();
  }

  window.mmAron = {
    openChat,
    closeChat,
    toggleChat,
    isChatOpen: () => chatOpen
  };

  if (btnMin) btnMin.addEventListener("click", closeChat);
  if (btnClose) btnClose.addEventListener("click", closeChat);

  form.addEventListener("submit", e => {
    e.preventDefault();
    const val = input.value;
    input.value = "";
    handleQuestion(val);
  });
})();
