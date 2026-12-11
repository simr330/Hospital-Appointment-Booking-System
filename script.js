(function(){
  "use strict";

  /* =====================================================
     HELPERS
  ===================================================== */
  function escapeHTML(str){
    return String(str ?? "")
      .replace(/&/g,"&amp;")
      .replace(/</g,"&lt;")
      .replace(/>/g,"&gt;")
      .replace(/"/g,"&quot;")
      .replace(/'/g,"&#39;");
  }

  function getInitials(name){
    return name.replace(/^Dr\.\s*/i,"").trim().split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();
  }

  /* =====================================================
     DATA
  ===================================================== */
  const ICONS = {
    general: '<path d="M6 20v-3a4 4 0 014-4h4a4 4 0 014 4v3M12 4a4 4 0 100 8 4 4 0 000-8Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    heart: '<path d="M12 20s-7-4.35-9.3-8.9C1.2 7.8 3 4.5 6.4 4.2c1.9-.2 3.6.9 4.6 2.5 1-1.6 2.7-2.7 4.6-2.5 3.4.3 5.2 3.6 3.7 6.9C19 15.65 12 20 12 20Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    skin: '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M9 12h.01M12 9.5h.01M15 12h.01M10.5 15h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    bone: '<path d="M7 17 17 7M6.2 6.2a1.8 1.8 0 112.6 2.6L7.6 10a1.8 1.8 0 11-2.6-2.6l1.2-1.2ZM15.2 15.2a1.8 1.8 0 112.6 2.6l-1.2 1.2a1.8 1.8 0 11-2.6-2.6l1.2-1.2Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    child: '<circle cx="12" cy="7" r="3" stroke="currentColor" stroke-width="1.7"/><path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    tooth: '<path d="M12 3c-2.5 0-4.5 1.4-4.5 3.7 0 1-.3 1.7-.6 2.6-.4 1.2-.9 2.7-.5 5.4.3 2 1 4.3 2.1 4.3.9 0 1-1.7 1.2-3 .2-1.1.5-2 1.3-2s1.1.9 1.3 2c.2 1.3.3 3 1.2 3 1.1 0 1.8-2.3 2.1-4.3.4-2.7-.1-4.2-.5-5.4-.3-.9-.6-1.6-.6-2.6C16.5 4.4 14.5 3 12 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'
  };

  const DEPARTMENTS = [
    { id:"general", name:"General Medicine", blurb:"Everyday health concerns, check-ups and referrals.", icon:ICONS.general,
      doctors:[
        {id:"d-kapoor", name:"Dr. Meera Kapoor", title:"Family Medicine · 12 yrs exp", tone:"tone-1"},
        {id:"d-ford", name:"Dr. Alan Ford", title:"Internal Medicine · 9 yrs exp", tone:"tone-3"}
      ]},
    { id:"cardiology", name:"Cardiology", blurb:"Heart health, blood pressure and cardiac screening.", icon:ICONS.heart,
      doctors:[
        {id:"d-nair", name:"Dr. Priya Nair", title:"Cardiologist · 14 yrs exp", tone:"tone-2"},
        {id:"d-reyes", name:"Dr. Thomas Reyes", title:"Interventional Cardiology · 11 yrs exp", tone:"tone-1"}
      ]},
    { id:"dermatology", name:"Dermatology", blurb:"Skin, hair and nail conditions.", icon:ICONS.skin,
      doctors:[
        {id:"d-iqbal", name:"Dr. Sana Iqbal", title:"Dermatologist · 8 yrs exp", tone:"tone-4"}
      ]},
    { id:"orthopedics", name:"Orthopedics", blurb:"Bones, joints and sports injuries.", icon:ICONS.bone,
      doctors:[
        {id:"d-osei", name:"Dr. Kevin Osei", title:"Orthopedic Surgeon · 15 yrs exp", tone:"tone-3"},
        {id:"d-hartmann", name:"Dr. Lena Hartmann", title:"Sports Medicine · 10 yrs exp", tone:"tone-2"}
      ]},
    { id:"pediatrics", name:"Pediatrics", blurb:"Care for infants, children and teens.", icon:ICONS.child,
      doctors:[
        {id:"d-sharma", name:"Dr. Ravi Sharma", title:"Pediatrician · 13 yrs exp", tone:"tone-1"}
      ]},
    { id:"dental", name:"Dental Care", blurb:"Check-ups, cleaning and orthodontics.", icon:ICONS.tooth,
      doctors:[
        {id:"d-chen", name:"Dr. Wei Chen", title:"Dentist · 9 yrs exp", tone:"tone-4"},
        {id:"d-bello", name:"Dr. Aisha Bello", title:"Orthodontist · 11 yrs exp", tone:"tone-2"}
      ]}
  ];

  const REASON_SUGGESTIONS = [
    "Routine check-up",
    "Follow-up visit",
    "New symptoms",
    "Prescription review"
  ];

  const DEPT_BY_ID = Object.fromEntries(DEPARTMENTS.map(d=>[d.id,d]));
  function findDoctor(id){
    for(const dept of DEPARTMENTS){
      const doc = dept.doctors.find(d=>d.id===id);
      if(doc) return {doctor:doc, dept};
    }
    return null;
  }

  const WORK_START = 9, WORK_END = 17;
  const LUNCH_START = 13, LUNCH_END = 14;
  const SLOT_MIN = 30;

  /* =====================================================
     DATE HELPERS
  ===================================================== */
  const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  function toDateStr(d){
    return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  }
  function fromDateStr(s){
    const [y,m,d] = s.split("-").map(Number);
    return new Date(y, m-1, d);
  }
  function isWeekend(d){ const day = d.getDay(); return day===0 || day===6; }

  function nextAvailableDates(count){
    const out = [];
    let d = new Date();
    d.setDate(d.getDate()+1);
    while(out.length < count){
      if(!isWeekend(d)) out.push(new Date(d));
      d.setDate(d.getDate()+1);
    }
    return out;
  }

  function generateTimes(){
    const times = [];
    for(let h=WORK_START; h<WORK_END; h++){
      if(h>=LUNCH_START && h<LUNCH_END) continue;
      for(let m=0; m<60; m+=SLOT_MIN){
        times.push(String(h).padStart(2,"0")+":"+String(m).padStart(2,"0"));
      }
    }
    return times;
  }
  const ALL_TIMES = generateTimes();

  function formatTime(t){
    const [h,m] = t.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return h12+":"+String(m).padStart(2,"0")+" "+period;
  }
  function formatDateLong(d){
    return DAY_NAMES[d.getDay()]+", "+MONTH_NAMES[d.getMonth()]+" "+d.getDate();
  }

  function hash(str){
    let h = 0;
    for(let i=0;i<str.length;i++){ h = (h<<5)-h+str.charCodeAt(i); h|=0; }
    return Math.abs(h);
  }
  function isSeedBusy(doctorId, dateStr, time){
    return hash(doctorId+dateStr+time) % 5 === 0;
  }

  /* =====================================================
     STORAGE
  ===================================================== */
  const LS_APPTS = "wm_appointments";
  const LS_TAKEN = "wm_taken_slots";
  const LS_THEME = "wm_theme";

  function loadAppointments(){
    try{ return JSON.parse(localStorage.getItem(LS_APPTS)) || []; }
    catch(e){ return []; }
  }
  function saveAppointments(list){
    try{ localStorage.setItem(LS_APPTS, JSON.stringify(list)); }catch(e){}
  }
  function loadTaken(){
    try{ return new Set(JSON.parse(localStorage.getItem(LS_TAKEN)) || []); }
    catch(e){ return new Set(); }
  }
  function saveTaken(set){
    try{ localStorage.setItem(LS_TAKEN, JSON.stringify([...set])); }catch(e){}
  }

  function slotKey(doctorId, dateStr, time){ return doctorId+"|"+dateStr+"|"+time; }

  function isSlotTaken(doctorId, dateStr, time){
    const key = slotKey(doctorId, dateStr, time);
    if(state.takenSlots.has(key)) return true;
    return isSeedBusy(doctorId, dateStr, time);
  }

  function countOpenSlots(doctorId, dateStr){
    let open = 0;
    for(const t of ALL_TIMES){
      if(!isSlotTaken(doctorId, dateStr, t)) open++;
    }
    return open;
  }

  /* =====================================================
     STATE
  ===================================================== */
  const state = {
    step: 1,
    maxReached: 1,
    deptId: null,
    doctorId: null,
    dateStr: null,
    time: null,
    patient: { name:"", phone:"", email:"", age:"", reason:"", consent:false },
    takenSlots: loadTaken(),
    appointments: loadAppointments(),
    activeTab: "book",
    apptFilter: "all",
    bookingComplete: false,
    lastBooked: null
  };

  /* =====================================================
     THEME TOGGLE
  ===================================================== */
  function initTheme(){
    let saved = null;
    try{ saved = localStorage.getItem(LS_THEME); }catch(e){}
    if(saved==="light" || saved==="dark"){
      document.documentElement.setAttribute("data-theme", saved);
    }
  }
  function toggleTheme(){
    const currentAttr = document.documentElement.getAttribute("data-theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = currentAttr ? currentAttr==="dark" : prefersDark;
    const next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try{ localStorage.setItem(LS_THEME, next); }catch(e){}
    showToast(next==="dark" ? "Dark mode enabled" : "Light mode enabled");
  }
  initTheme();
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);

  /* =====================================================
     TOAST
  ===================================================== */
  let toastTimer = null;
  function showToast(msg){
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>el.classList.remove("show"), 2600);
  }

  /* =====================================================
     UPCOMING BADGE & TABS
  ===================================================== */
  function cutoffPassed(appt){
    const d = fromDateStr(appt.dateStr);
    const [h,m] = appt.time.split(":").map(Number);
    d.setHours(h,m,0,0);
    return d.getTime() < Date.now();
  }

  function updateUpcomingBadge(){
    const count = state.appointments.filter(a=>a.status==="upcoming" && !cutoffPassed(a)).length;
    const badge = document.getElementById("upcomingBadge");
    if(count > 0){
      badge.textContent = String(count);
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
  }

  function setTab(tab){
    state.activeTab = tab;
    document.querySelectorAll(".tab").forEach(b=>{
      const on = b.dataset.tab===tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true":"false");
    });
    document.getElementById("panel-book").classList.toggle("active", tab==="book");
    document.getElementById("panel-appointments").classList.toggle("active", tab==="appointments");
    if(tab==="appointments") renderAppointments();
  }
  document.querySelectorAll(".tab").forEach(b=>{
    b.addEventListener("click", ()=>setTab(b.dataset.tab));
  });
  document.getElementById("brandHome").addEventListener("click", (e)=>{
    e.preventDefault();
    setTab("book");
    if(state.bookingComplete) resetBookingFlow();
  });

  /* =====================================================
     STEPPER & NAVIGATION
  ===================================================== */
  function renderStepper(){
    const wrap = document.getElementById("stepperWrap");
    wrap.classList.toggle("hidden", state.bookingComplete);
    document.querySelectorAll(".step").forEach(btn=>{
      const n = Number(btn.dataset.step);
      btn.classList.toggle("current", n===state.step);
      btn.classList.toggle("done", n<state.step);
      btn.classList.toggle("reachable", n<=state.maxReached && n!==state.step);
    });
  }

  function goToStep(n){
    if(n < 1 || n > 4) return;
    if(n > state.step && !canAdvanceFrom(state.step)){
      if(state.step===3) applyPatientErrors();
      return;
    }
    state.step = n;
    if(n > state.maxReached) state.maxReached = n;
    renderStep();
    document.querySelector(".booking-main").scrollIntoView({ behavior:"smooth", block:"nearest" });
  }

  document.getElementById("stepper").addEventListener("click", (e)=>{
    const btn = e.target.closest(".step");
    if(!btn) return;
    const n = Number(btn.dataset.step);
    if(n<=state.maxReached) goToStep(n);
  });

  /* =====================================================
     VALIDATION per step
  ===================================================== */
  function getPatientErrors(){
    const p = state.patient;
    const errors = {};
    if(!p.name.trim()) errors.name = "Enter the patient's full name.";
    if(!/^[0-9+\-\s()]{7,}$/.test(p.phone.trim())) errors.phone = "Enter a valid phone number.";
    if(p.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) errors.email = "Enter a valid email, or leave it blank.";
    if(!p.age || Number(p.age) <= 0 || Number(p.age) > 120) errors.age = "Enter a valid age.";
    if(!p.reason.trim()) errors.reason = "Tell us the reason for the visit.";
    if(!p.consent) errors.consent = "Please confirm the details are correct.";
    return errors;
  }

  function canAdvanceFrom(step){
    if(step===1) return !!state.doctorId;
    if(step===2) return !!(state.dateStr && state.time);
    if(step===3) return Object.keys(getPatientErrors()).length === 0;
    return true;
  }

  function applyPatientErrors(){
    const errors = getPatientErrors();
    ["name","phone","email","age","reason","consent"].forEach(f=>{
      const errEl = document.querySelector(`[data-error-for="${f}"]`);
      if(errEl) errEl.textContent = errors[f] || "";
      const inputEl = document.getElementById(`f-${f}`);
      const fieldWrap = inputEl ? inputEl.closest(".field") : null;
      if(fieldWrap) fieldWrap.classList.toggle("has-error", !!errors[f]);
    });
    return Object.keys(errors).length === 0;
  }

  /* =====================================================
     LIVE ASIDE PREVIEW
  ===================================================== */
  function renderAside(){
    const aside = document.getElementById("bookingAside");
    const layout = document.getElementById("bookingLayout");
    const hero = document.getElementById("heroBanner");

    if(state.bookingComplete){
      aside.classList.add("hidden");
      layout.classList.add("full-width");
      hero.classList.add("compact");
      return;
    }

    aside.classList.remove("hidden");
    layout.classList.remove("full-width");
    hero.classList.toggle("compact", state.step > 1);

    const dept = state.deptId ? DEPT_BY_ID[state.deptId] : null;
    const docInfo = state.doctorId ? findDoctor(state.doctorId) : null;
    const dateVal = state.dateStr ? formatDateLong(fromDateStr(state.dateStr)) : null;
    const timeVal = state.time ? formatTime(state.time) : null;
    const patientName = state.patient.name.trim();

    aside.innerHTML = `
      <div class="aside-eyebrow">Live preview</div>
      <h3 class="aside-title">Your visit summary</h3>
      <div class="aside-items">
        <div class="aside-item ${dept?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 21V7a2 2 0 012-2h12a2 2 0 012 2v14M9 12h6M12 9v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Department</div>
            <div class="aside-v">${dept ? escapeHTML(dept.name) : "Not selected yet"}</div>
          </div>
        </div>

        <div class="aside-item ${docInfo?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M5 20a7 7 0 0114 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Clinician</div>
            <div class="aside-v">${docInfo ? escapeHTML(docInfo.doctor.name) : "Choose a clinician"}</div>
          </div>
        </div>

        <div class="aside-item ${dateVal && timeVal?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Date &amp; time</div>
            <div class="aside-v">${dateVal && timeVal ? `${dateVal} · ${timeVal}` : (dateVal ? `${dateVal} · Pick a time` : "Choose a slot")}</div>
          </div>
        </div>

        <div class="aside-item ${patientName?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 13h6M9 17h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Patient</div>
            <div class="aside-v">${patientName ? escapeHTML(patientName) : "Pending details"}</div>
          </div>
        </div>
      </div>
      <div class="aside-note">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.6"/><path d="M10 6v4l2.5 1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        <span>Free cancellation anytime from My appointments.</span>
      </div>`;
  }

  /* =====================================================
     STEP RENDERERS
  ===================================================== */
  function renderStep(){
    renderStepper();
    renderAside();
    const c = document.getElementById("stepContent");
    let inner = "";
    if(state.bookingComplete) inner = receiptHTML();
    else if(state.step===1) inner = stepDeptDoctorHTML();
    else if(state.step===2) inner = stepDateTimeHTML();
    else if(state.step===3) inner = stepDetailsHTML();
    else if(state.step===4) inner = stepConfirmHTML();
    c.innerHTML = `<div class="step-animate">${inner}</div>`;
    bindStepEvents();
    updateFooter();
  }

  function stepDeptDoctorHTML(){
    let html = `
      <h2 class="step-heading">Choose a department</h2>
      <p class="step-sub">Pick the area of care you need, then select a clinician.</p>
      <div class="dept-grid">`;
    for(const dept of DEPARTMENTS){
      const docCount = dept.doctors.length;
      html += `
        <button type="button" class="dept-card ${dept.id===state.deptId?'selected':''}" data-dept="${dept.id}">
          <div class="dept-top">
            <span class="dept-icon-wrap">
              <svg class="dept-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${dept.icon}</svg>
            </span>
            <span class="dept-count">${docCount} clinician${docCount===1?'':'s'}</span>
          </div>
          <div class="dept-name">${dept.name}</div>
          <div class="dept-blurb">${dept.blurb}</div>
        </button>`;
    }
    html += `</div>`;

    if(state.deptId){
      const dept = DEPT_BY_ID[state.deptId];
      const tomorrow = toDateStr(nextAvailableDates(1)[0]);
      html += `
        <div class="section-label">
          <span>Available clinicians &middot; ${dept.name}</span>
          <span class="sub-hint">Select one to continue</span>
        </div>
        <div class="doctor-list">`;
      for(const doc of dept.doctors){
        const initials = getInitials(doc.name);
        const openTomorrow = countOpenSlots(doc.id, tomorrow);
        const selected = doc.id===state.doctorId;
        html += `
          <button type="button" class="doctor-card ${selected?'selected':''}" data-doctor="${doc.id}">
            <div class="doctor-left">
              <span class="avatar ${doc.tone || 'tone-1'}">${initials}</span>
              <div class="doctor-info">
                <div class="doctor-name">${doc.name}</div>
                <div class="doctor-title">${doc.title}</div>
              </div>
            </div>
            <div class="doctor-meta">
              <span class="doc-tag">${openTomorrow} open tomorrow</span>
              <span class="radio-ring" aria-hidden="true">
                ${selected ? '<svg width="11" height="11" viewBox="0 0 16 16" fill="none"><path d="M3.5 8.5l3 3 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}
              </span>
            </div>
          </button>`;
      }
      html += `</div>`;
    }
    return html;
  }

  function stepDateTimeHTML(){
    const found = state.doctorId ? findDoctor(state.doctorId) : null;
    if(!found) return `<p class="empty-note">Choose a clinician in Step 1 first.</p>`;
    const {doctor, dept} = found;

    const dates = nextAvailableDates(10);
    if(!state.dateStr || !dates.some(d=>toDateStr(d)===state.dateStr)){
      const firstOpen = dates.find(d=>countOpenSlots(doctor.id, toDateStr(d)) > 0) || dates[0];
      state.dateStr = toDateStr(firstOpen);
    }

    let dateChipsHTML = "";
    for(const d of dates){
      const ds = toDateStr(d);
      const open = countOpenSlots(doctor.id, ds);
      const sel = ds===state.dateStr;
      dateChipsHTML += `
        <button type="button" class="date-chip ${sel?'selected':''}" data-date="${ds}" ${open===0?'disabled':''}>
          <span class="d-month">${MONTH_NAMES[d.getMonth()]}</span>
          <span class="d1">${DAY_NAMES[d.getDay()]}</span>
          <span class="d2">${d.getDate()}</span>
          <span class="d-open">${open===0 ? 'Full' : `${open} open`}</span>
        </button>`;
    }

    const morning = ALL_TIMES.filter(t=>Number(t.split(":")[0]) < 12);
    const afternoon = ALL_TIMES.filter(t=>Number(t.split(":")[0]) >= 12);

    const renderSlots = (list) => list.map(t=>{
      const busy = isSlotTaken(doctor.id, state.dateStr, t);
      const sel = !busy && state.time===t;
      return `<button type="button" class="time-slot ${sel?'selected':''}" data-time="${t}" ${busy?'disabled':''}>${formatTime(t)}</button>`;
    }).join("");

    return `
      <h2 class="step-heading">Select date &amp; time</h2>
      <p class="step-sub">All consultations are 30 minutes. Clinic hours are 9:00 AM to 5:00 PM.</p>

      <div class="clinician-banner">
        <div class="clinician-banner-left">
          <span class="avatar ${doctor.tone || 'tone-1'}">${getInitials(doctor.name)}</span>
          <div>
            <div class="clinician-banner-title">${escapeHTML(doctor.name)}</div>
            <div class="clinician-banner-sub">${escapeHTML(dept.name)} &middot; ${escapeHTML(doctor.title)}</div>
          </div>
        </div>
        <button type="button" class="edit-link" data-goto-step="1">Change</button>
      </div>

      <div class="date-row" role="listbox" aria-label="Available dates">${dateChipsHTML}</div>

      <div class="time-period-label">Morning</div>
      <div class="time-grid">${renderSlots(morning)}</div>

      <div class="time-period-label">Afternoon</div>
      <div class="time-grid">${renderSlots(afternoon)}</div>
    `;
  }

  function stepDetailsHTML(){
    const p = state.patient;
    const chips = REASON_SUGGESTIONS.map(r=>{
      const active = p.reason.trim().toLowerCase() === r.toLowerCase();
      return `<button type="button" class="reason-chip ${active?'active':''}" data-reason-chip="${escapeHTML(r)}">${escapeHTML(r)}</button>`;
    }).join("");

    return `
      <h2 class="step-heading">Patient details</h2>
      <p class="step-sub">Enter the details of the person attending the appointment.</p>

      <div class="form-grid">
        <div class="field">
          <label for="f-name">Full name</label>
          <input id="f-name" type="text" autocomplete="name" placeholder="e.g. Ananya Sen" value="${escapeHTML(p.name)}">
          <span class="error-msg" data-error-for="name"></span>
        </div>

        <div class="field">
          <label for="f-phone">Phone number</label>
          <input id="f-phone" type="tel" autocomplete="tel" placeholder="e.g. +91 98765 43210" value="${escapeHTML(p.phone)}">
          <span class="error-msg" data-error-for="phone"></span>
        </div>

        <div class="field">
          <label for="f-email">Email <span class="opt">(optional)</span></label>
          <input id="f-email" type="email" autocomplete="email" placeholder="you@example.com" value="${escapeHTML(p.email)}">
          <span class="error-msg" data-error-for="email"></span>
        </div>

        <div class="field">
          <label for="f-age">Age</label>
          <input id="f-age" type="number" min="1" max="120" inputmode="numeric" placeholder="e.g. 29" value="${escapeHTML(p.age)}">
          <span class="error-msg" data-error-for="age"></span>
        </div>

        <div class="field full">
          <label for="f-reason">Reason for visit</label>
          <div class="reason-chips">${chips}</div>
          <textarea id="f-reason" placeholder="Briefly describe symptoms or the purpose of your visit">${escapeHTML(p.reason)}</textarea>
          <span class="error-msg" data-error-for="reason"></span>
        </div>

        <div class="field full">
          <label class="checkbox-row" for="f-consent">
            <input id="f-consent" type="checkbox" ${p.consent?'checked':''}>
            <span>I confirm the patient details above are accurate and agree to arrive 10 minutes before the scheduled time.</span>
          </label>
          <span class="error-msg" data-error-for="consent"></span>
        </div>
      </div>
    `;
  }

  function stepConfirmHTML(){
    const found = findDoctor(state.doctorId);
    if(!found) return `<p class="empty-note">Missing booking details.</p>`;
    const {doctor, dept} = found;
    const p = state.patient;

    return `
      <h2 class="step-heading">Review &amp; confirm</h2>
      <p class="step-sub">Double-check your appointment details before reserving your slot.</p>

      <div class="confirm-card">
        <div class="confirm-section">
          <div>
            <div class="confirm-k">Department &amp; Clinician</div>
            <div class="confirm-v">${escapeHTML(doctor.name)}</div>
            <div class="confirm-sub">${escapeHTML(dept.name)} &middot; ${escapeHTML(doctor.title)}</div>
          </div>
          <button type="button" class="edit-link" data-goto-step="1">Edit</button>
        </div>

        <div class="confirm-section">
          <div>
            <div class="confirm-k">Date &amp; Time</div>
            <div class="confirm-v">${formatDateLong(fromDateStr(state.dateStr))} at ${formatTime(state.time)}</div>
            <div class="confirm-sub">30-minute in-clinic consultation</div>
          </div>
          <button type="button" class="edit-link" data-goto-step="2">Edit</button>
        </div>

        <div class="confirm-section">
          <div>
            <div class="confirm-k">Patient</div>
            <div class="confirm-v">${escapeHTML(p.name.trim())}, ${escapeHTML(String(p.age))} yrs</div>
            <div class="confirm-sub">${escapeHTML(p.phone.trim())}${p.email.trim() ? ` &middot; ${escapeHTML(p.email.trim())}` : ""}</div>
            <div class="confirm-sub" style="margin-top:0.35rem;"><strong>Reason:</strong> ${escapeHTML(p.reason.trim())}</div>
          </div>
          <button type="button" class="edit-link" data-goto-step="3">Edit</button>
        </div>
      </div>
    `;
  }

  function receiptHTML(){
    const a = state.lastBooked;
    if(!a) return "";
    return `
      <div class="receipt-card">
        <div class="receipt-check" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
        <h2 class="step-heading">Appointment confirmed</h2>
        <p class="step-sub" style="margin-bottom:0.25rem;">Your consultation slot has been reserved.</p>
        <div class="receipt-id">Booking ID: ${escapeHTML(a.id)}</div>

        <div class="receipt-box">
          <div class="receipt-row"><span>Clinician</span><strong>${escapeHTML(a.doctorName)}</strong></div>
          <div class="receipt-row"><span>Department</span><strong>${escapeHTML(a.deptName)}</strong></div>
          <div class="receipt-row"><span>Date &amp; Time</span><strong>${formatDateLong(fromDateStr(a.dateStr))} &middot; ${formatTime(a.time)}</strong></div>
          <div class="receipt-row"><span>Patient</span><strong>${escapeHTML(a.patientName)} (${escapeHTML(String(a.age))} yrs)</strong></div>
          <div class="receipt-row"><span>Contact</span><strong>${escapeHTML(a.phone)}</strong></div>
        </div>

        <div class="receipt-actions">
          <button type="button" class="btn btn-primary" id="btnViewAppts">View in My appointments</button>
          <button type="button" class="btn btn-ghost" id="btnDownloadIcs">Add to calendar (.ics)</button>
          <button type="button" class="btn btn-ghost" id="btnBookAnother">Book another</button>
        </div>
      </div>
    `;
  }

  /* =====================================================
     STEP EVENT BINDING & FOOTER
  ===================================================== */
  function bindStepEvents(){
    const c = document.getElementById("stepContent");

    c.querySelectorAll("[data-goto-step]").forEach(btn=>{
      btn.addEventListener("click", ()=>goToStep(Number(btn.dataset.gotoStep)));
    });

    if(state.step===1 && !state.bookingComplete){
      c.querySelectorAll("[data-dept]").forEach(btn=>{
        btn.addEventListener("click", ()=>{
          const nextDept = btn.dataset.dept;
          if(state.deptId !== nextDept){
            state.deptId = nextDept;
            const dept = DEPT_BY_ID[nextDept];
            state.doctorId = dept.doctors.length===1 ? dept.doctors[0].id : null;
            state.time = null;
          }
          renderStep();
        });
      });
      c.querySelectorAll("[data-doctor]").forEach(btn=>{
        btn.addEventListener("click", ()=>{
          if(state.doctorId !== btn.dataset.doctor){
            state.doctorId = btn.dataset.doctor;
            state.time = null;
          }
          renderStep();
        });
      });
    }

    if(state.step===2 && !state.bookingComplete){
      c.querySelectorAll("[data-date]").forEach(btn=>{
        btn.addEventListener("click", ()=>{
          state.dateStr = btn.dataset.date;
          if(state.time && isSlotTaken(state.doctorId, state.dateStr, state.time)){
            state.time = null;
          }
          renderStep();
        });
      });
      c.querySelectorAll("[data-time]").forEach(btn=>{
        btn.addEventListener("click", ()=>{
          state.time = btn.dataset.time;
          renderStep();
        });
      });
    }

    if(state.step===3 && !state.bookingComplete){
      const bindInput = (id, key, isCheck=false) => {
        const el = document.getElementById(id);
        if(!el) return;
        el.addEventListener(isCheck ? "change" : "input", ()=>{
          state.patient[key] = isCheck ? el.checked : el.value;
          if(el.closest(".field")?.classList.contains("has-error")){
            applyPatientErrors();
          }
          renderAside();
          updateFooter();
        });
      };
      bindInput("f-name","name");
      bindInput("f-phone","phone");
      bindInput("f-email","email");
      bindInput("f-age","age");
      bindInput("f-reason","reason");
      bindInput("f-consent","consent",true);

      c.querySelectorAll("[data-reason-chip]").forEach(chip=>{
        chip.addEventListener("click", ()=>{
          state.patient.reason = chip.dataset.reasonChip;
          const ta = document.getElementById("f-reason");
          if(ta) ta.value = state.patient.reason;
          c.querySelectorAll("[data-reason-chip]").forEach(x=>x.classList.toggle("active", x===chip));
          applyPatientErrors();
          updateFooter();
        });
      });
    }

    if(state.bookingComplete){
      document.getElementById("btnViewAppts")?.addEventListener("click", ()=>{
        resetBookingFlow();
        setTab("appointments");
      });
      document.getElementById("btnBookAnother")?.addEventListener("click", resetBookingFlow);
      document.getElementById("btnDownloadIcs")?.addEventListener("click", ()=>downloadICS(state.lastBooked));
    }
  }

  function updateFooter(){
    const footer = document.getElementById("stepFooter");
    const backBtn = document.getElementById("btnBack");
    const nextBtn = document.getElementById("btnNext");

    if(state.bookingComplete){
      footer.classList.add("hidden");
      return;
    }
    footer.classList.remove("hidden");
    backBtn.style.visibility = state.step===1 ? "hidden" : "visible";

    const label = nextBtn.querySelector(".btn-label");
    label.textContent = state.step===4 ? "Confirm appointment" : "Continue";
    nextBtn.disabled = state.step===3 ? false : !canAdvanceFrom(state.step);
  }

  document.getElementById("btnBack").addEventListener("click", ()=>{
    if(state.step > 1) goToStep(state.step - 1);
  });

  document.getElementById("btnNext").addEventListener("click", ()=>{
    if(state.step===3 && !applyPatientErrors()){
      const firstErr = document.querySelector(".field.has-error input, .field.has-error textarea");
      firstErr?.focus();
      return;
    }
    if(state.step < 4){
      goToStep(state.step + 1);
    } else {
      confirmBooking();
    }
  });

  function confirmBooking(){
    if(isSlotTaken(state.doctorId, state.dateStr, state.time)){
      showToast("That slot was just taken. Please pick another time.");
      state.time = null;
      goToStep(2);
      return;
    }
    const {doctor, dept} = findDoctor(state.doctorId);
    const id = "CC-" + Math.random().toString(36).slice(2,6).toUpperCase() + String(Date.now()).slice(-2);

    const appt = {
      id,
      deptId: dept.id,
      deptName: dept.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      dateStr: state.dateStr,
      time: state.time,
      patientName: state.patient.name.trim(),
      phone: state.patient.phone.trim(),
      email: state.patient.email.trim(),
      age: Number(state.patient.age),
      reason: state.patient.reason.trim(),
      status: "upcoming",
      createdAt: new Date().toISOString()
    };

    state.takenSlots.add(slotKey(doctor.id, state.dateStr, state.time));
    saveTaken(state.takenSlots);

    state.appointments.unshift(appt);
    saveAppointments(state.appointments);

    state.lastBooked = appt;
    state.bookingComplete = true;
    updateUpcomingBadge();
    renderStep();
    showToast("Appointment confirmed");
  }

  function resetBookingFlow(){
    state.step = 1;
    state.maxReached = 1;
    state.deptId = null;
    state.doctorId = null;
    state.dateStr = null;
    state.time = null;
    state.patient = { name:"", phone:"", email:"", age:"", reason:"", consent:false };
    state.bookingComplete = false;
    state.lastBooked = null;
    renderStep();
  }

  function downloadICS(appt){
    if(!appt) return;
    const [y,m,d] = appt.dateStr.split("-");
    const [hh,mm] = appt.time.split(":");
    const start = `${y}${m}${d}T${hh}${mm}00`;
    const endDate = new Date(Number(y), Number(m)-1, Number(d), Number(hh), Number(mm)+30);
    const end = `${endDate.getFullYear()}${String(endDate.getMonth()+1).padStart(2,"0")}${String(endDate.getDate()).padStart(2,"0")}T${String(endDate.getHours()).padStart(2,"0")}${String(endDate.getMinutes()).padStart(2,"0")}00`;

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CityCare Clinic//Booking//EN",
      "BEGIN:VEVENT",
      `UID:${appt.id}@citycare.local`,
      `DTSTAMP:${start}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:CityCare Clinic — ${appt.doctorName} (${appt.deptName})`,
      `DESCRIPTION:Booking ID: ${appt.id}\nPatient: ${appt.patientName}\nReason: ${appt.reason}`,
      "LOCATION:CityCare Clinic",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type:"text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `citycare-${appt.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /* =====================================================
     MY APPOINTMENTS RENDER & ACTIONS
  ===================================================== */
  function renderAppointments(){
    const q = (document.getElementById("apptSearch").value || "").trim().toLowerCase();
    const filter = state.apptFilter;

    const matches = state.appointments.filter(a=>{
      if(!q) return true;
      return [a.id, a.patientName, a.phone, a.doctorName, a.deptName, a.reason]
        .some(v => String(v || "").toLowerCase().includes(q));
    });

    const upcoming = [];
    const past = [];
    for(const a of matches){
      if(a.status==="upcoming" && !cutoffPassed(a)) upcoming.push(a);
      else past.push(a);
    }

    upcoming.sort((a,b)=>(a.dateStr+a.time).localeCompare(b.dateStr+b.time));
    past.sort((a,b)=>(b.dateStr+b.time).localeCompare(a.dateStr+a.time));

    const total = state.appointments.length;
    document.getElementById("apptStat").textContent = total===0
      ? "No appointments booked yet."
      : `${upcoming.length} upcoming · ${past.length} past or cancelled`;

    const upWrap = document.getElementById("apptUpcomingWrap");
    const pastWrap = document.getElementById("apptPastWrap");
    upWrap.style.display = (filter==="all" || filter==="upcoming") ? "block" : "none";
    pastWrap.style.display = (filter==="all" || filter==="past") ? "block" : "none";

    document.getElementById("apptUpcoming").innerHTML = upcoming.length
      ? upcoming.map(a=>apptCardHTML(a, "upcoming")).join("")
      : `<div class="empty-note">No upcoming appointments${q ? " matching your search" : ""}.</div>`;

    document.getElementById("apptPast").innerHTML = past.length
      ? past.map(a=>apptCardHTML(a, a.status==="cancelled" ? "cancelled" : "past")).join("")
      : `<div class="empty-note">No past or cancelled appointments${q ? " matching your search" : ""}.</div>`;

    document.querySelectorAll("[data-cancel-appt]").forEach(btn=>{
      btn.addEventListener("click", ()=>cancelAppointment(btn.dataset.cancelAppt));
    });
  }

  function apptCardHTML(a, kind){
    const statusText = kind==="upcoming" ? "Upcoming" : (kind==="cancelled" ? "Cancelled" : "Completed");
    return `
      <article class="appt-card ${kind}">
        <div class="appt-card-top">
          <div>
            <div class="appt-doc">${escapeHTML(a.doctorName)}</div>
            <div class="appt-dept">${escapeHTML(a.deptName)}</div>
          </div>
          <span class="appt-status ${kind}">${statusText}</span>
        </div>
        <div class="appt-meta">
          <div><strong>When:</strong> ${formatDateLong(fromDateStr(a.dateStr))} at ${formatTime(a.time)}</div>
          <div><strong>Patient:</strong> ${escapeHTML(a.patientName)} (${escapeHTML(String(a.age))} yrs) &middot; ${escapeHTML(a.phone)}</div>
          <div><strong>Reason:</strong> ${escapeHTML(a.reason)}</div>
        </div>
        <div class="appt-card-foot">
          <span class="appt-ref">${escapeHTML(a.id)}</span>
          ${kind==="upcoming" ? `<button type="button" class="btn btn-danger btn-sm" data-cancel-appt="${escapeHTML(a.id)}">Cancel</button>` : ""}
        </div>
      </article>
    `;
  }

  function cancelAppointment(id){
    const appt = state.appointments.find(a=>a.id===id);
    if(!appt || appt.status!=="upcoming") return;
    appt.status = "cancelled";
    state.takenSlots.delete(slotKey(appt.doctorId, appt.dateStr, appt.time));
    saveTaken(state.takenSlots);
    saveAppointments(state.appointments);
    updateUpcomingBadge();
    renderAppointments();
    showToast("Appointment cancelled");
  }

  document.getElementById("apptFilters").addEventListener("click", (e)=>{
    const btn = e.target.closest(".filter-pill");
    if(!btn) return;
    state.apptFilter = btn.dataset.filter;
    document.querySelectorAll(".filter-pill").forEach(p=>p.classList.toggle("active", p===btn));
    renderAppointments();
  });

  document.getElementById("apptSearch").addEventListener("input", renderAppointments);

  /* =====================================================
     INIT
  ===================================================== */
  updateUpcomingBadge();
  renderStep();
})();
