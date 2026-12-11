(function(){
  "use strict";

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
        {id:"d-kapoor", name:"Dr. Meera Kapoor", title:"Family Medicine"},
        {id:"d-ford", name:"Dr. Alan Ford", title:"Internal Medicine"}
      ]},
    { id:"cardiology", name:"Cardiology", blurb:"Heart health, blood pressure and cardiac screening.", icon:ICONS.heart,
      doctors:[
        {id:"d-nair", name:"Dr. Priya Nair", title:"Cardiologist"},
        {id:"d-reyes", name:"Dr. Thomas Reyes", title:"Interventional Cardiology"}
      ]},
    { id:"dermatology", name:"Dermatology", blurb:"Skin, hair and nail conditions.", icon:ICONS.skin,
      doctors:[
        {id:"d-iqbal", name:"Dr. Sana Iqbal", title:"Dermatologist"}
      ]},
    { id:"orthopedics", name:"Orthopedics", blurb:"Bones, joints and sports injuries.", icon:ICONS.bone,
      doctors:[
        {id:"d-osei", name:"Dr. Kevin Osei", title:"Orthopedic Surgeon"},
        {id:"d-hartmann", name:"Dr. Lena Hartmann", title:"Sports Medicine"}
      ]},
    { id:"pediatrics", name:"Pediatrics", blurb:"Care for infants, children and teens.", icon:ICONS.child,
      doctors:[
        {id:"d-sharma", name:"Dr. Ravi Sharma", title:"Pediatrician"}
      ]},
    { id:"dental", name:"Dental Care", blurb:"Check-ups, cleaning and orthodontics.", icon:ICONS.tooth,
      doctors:[
        {id:"d-chen", name:"Dr. Wei Chen", title:"Dentist"},
        {id:"d-bello", name:"Dr. Aisha Bello", title:"Orthodontist"}
      ]}
  ];

  const DEPT_BY_ID = Object.fromEntries(DEPARTMENTS.map(d=>[d.id,d]));
  function findDoctor(id){
    for(const dept of DEPARTMENTS){
      const doc = dept.doctors.find(d=>d.id===id);
      if(doc) return {doctor:doc, dept};
    }
    return null;
  }

  const WORK_START = 9, WORK_END = 17; // 9am - 5pm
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
    d.setDate(d.getDate()+1); // start tomorrow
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

  // Deterministic pseudo-random hash so "already busy" slots stay
  // consistent across renders without needing a backend.
  function hash(str){
    let h = 0;
    for(let i=0;i<str.length;i++){ h = (h<<5)-h+str.charCodeAt(i); h|=0; }
    return Math.abs(h);
  }
  function isSeedBusy(doctorId, dateStr, time){
    return hash(doctorId+dateStr+time) % 5 === 0; // ~20% pre-filled, simulates real clinic load
  }

  /* =====================================================
     STORAGE
  ===================================================== */
  const LS_APPTS = "wm_appointments";
  const LS_TAKEN = "wm_taken_slots";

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
    patient: { name:"", phone:"", email:"", age:"", reason:"" },
    takenSlots: loadTaken(),
    appointments: loadAppointments(),
    activeTab: "book"
  };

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
     TABS
  ===================================================== */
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

  /* =====================================================
     STEPPER RENDER
  ===================================================== */
  function renderStepper(){
    document.querySelectorAll(".step").forEach(btn=>{
      const n = Number(btn.dataset.step);
      btn.classList.toggle("current", n===state.step);
      btn.classList.toggle("done", n<state.step);
      btn.classList.toggle("reachable", n<=state.maxReached && n!==state.step);
    });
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
  function canAdvanceFrom(step){
    if(step===1) return !!state.doctorId;
    if(step===2) return !!(state.dateStr && state.time);
    if(step===3) return validatePatientFields(false);
    return true;
  }

  function validatePatientFields(showErrors){
    const p = state.patient;
    const errors = {};
    if(!p.name.trim()) errors.name = "Enter the patient's full name.";
    if(!/^[0-9+\-\s()]{7,}$/.test(p.phone.trim())) errors.phone = "Enter a valid phone number.";
    if(p.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) errors.email = "Enter a valid email, or leave it blank.";
    if(!p.age || Number(p.age) <= 0 || Number(p.age) > 120) errors.age = "Enter a valid age.";
    if(!p.reason.trim()) errors.reason = "Tell us the reason for the visit.";
    if(!p.consent) errors.consent = "Please confirm the details are correct.";

    if(showErrors){
      Object.keys(errors).forEach(field=>{
        const el = document.querySelector(`[data-error-for="${field}"]`);
        if(el) el.textContent = errors[field];
      });
      ["name","phone","email","age","reason","consent"].forEach(f=>{
        if(!errors[f]){
          const el = document.querySelector(`[data-error-for="${f}"]`);
          if(el) el.textContent = "";
        }
      });
    }
    return Object.keys(errors).length === 0;
  }

  /* =====================================================
     STEP RENDERERS
  ===================================================== */
  function renderStep(){
    renderStepper();
    const c = document.getElementById("stepContent");
    if(state.step===1) c.innerHTML = stepDeptDoctorHTML();
    else if(state.step===2) c.innerHTML = stepDateTimeHTML();
    else if(state.step===3) c.innerHTML = stepDetailsHTML();
    else if(state.step===4) c.innerHTML = stepConfirmHTML();
    bindStepEvents();
    updateFooter();
  }

  function stepDeptDoctorHTML(){
    let html = `
      <h2 class="step-heading">Choose a department</h2>
      <p class="step-sub">Pick the area of care you need, then a clinician.</p>
      <div class="dept-grid">`;
    for(const dept of DEPARTMENTS){
      html += `
        <button type="button" class="dept-card ${dept.id===state.deptId?'selected':''}" data-dept="${dept.id}">
          <svg class="dept-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${dept.icon}</svg>
          <div class="dept-name">${dept.name}</div>
          <div class="dept-blurb">${dept.blurb}</div>
        </button>`;
    }
    html += `</div>`;

    if(state.deptId){
      const dept = DEPT_BY_ID[state.deptId];
      html += `<div class="section-label">Available clinicians</div><div class="doctor-list">`;
      for(const doc of dept.doctors){
        const initials = doc.name.replace("Dr. ","").split(" ").map(w=>w[0]).join("");
        html += `
          <button type="button" class="doctor-card ${doc.id===state.doctorId?'selected':''}" data-doctor="${doc.id}">
            <span class="avatar">${initials}</span>
            <span>
              <div class="doctor-name">${doc.name}</div>
              <div class="doctor-title">${doc.title}</div>
            </span>
          </button>`;
      }
      html += `</div>`;
    }
    return html;
  }

  function stepDateTimeHTML(){
    if(!state.doctorId) return `<p class="empty-note">Choose a clinician first.</p>`;
    const info = findDoctor(state.doctorId);
    const dates = nextAvailableDates(14);
    if(!state.dateStr) state.dateStr = toDateStr(dates[0]);

    let html = `
      <h2 class="step-heading">Pick a date and time</h2>
      <p class="step-sub">With ${info.doctor.name} &middot; ${info.dept.name}</p>
      <div class="date-row">`;
    for(const d of dates){
      const ds = toDateStr(d);
      html += `
        <button type="button" class="date-chip ${ds===state.dateStr?'selected':''}" data-date="${ds}">
          <span class="d1">${DAY_NAMES[d.getDay()]}</span>
          <span class="d2">${d.getDate()}</span>
        </button>`;
    }
    html += `</div><div class="section-label">Available times &mdash; ${formatDateLong(fromDateStr(state.dateStr))}</div><div class="slot-grid">`;

    let anyOpen = false;
    for(const t of ALL_TIMES){
      const taken = isSlotTaken(state.doctorId, state.dateStr, t);
      if(!taken) anyOpen = true;
      html += `
        <button type="button" class="slot-btn ${t===state.time?'selected':''}" data-time="${t}" ${taken?'disabled':''}>
          ${formatTime(t)}
        </button>`;
    }
    html += `</div>`;
    if(!anyOpen) html += `<p class="empty-note">No open slots this day &mdash; try another date.</p>`;
    return html;
  }

  function stepDetailsHTML(){
    const p = state.patient;
    return `
      <h2 class="step-heading">Patient details</h2>
      <p class="step-sub">We'll use this to confirm and manage the appointment.</p>
      <div class="form-grid">
        <div class="field full">
          <label for="f-name">Full name</label>
          <input id="f-name" type="text" value="${p.name}" autocomplete="name">
          <span class="err" data-error-for="name"></span>
        </div>
        <div class="field">
          <label for="f-phone">Phone number</label>
          <input id="f-phone" type="tel" value="${p.phone}" autocomplete="tel">
          <span class="err" data-error-for="phone"></span>
        </div>
        <div class="field">
          <label for="f-email">Email (optional)</label>
          <input id="f-email" type="email" value="${p.email}" autocomplete="email">
          <span class="err" data-error-for="email"></span>
        </div>
        <div class="field">
          <label for="f-age">Patient age</label>
          <input id="f-age" type="number" min="0" max="120" value="${p.age}">
          <span class="err" data-error-for="age"></span>
        </div>
        <div class="field full">
          <label for="f-reason">Reason for visit</label>
          <textarea id="f-reason" rows="3">${p.reason}</textarea>
          <span class="err" data-error-for="reason"></span>
        </div>
        <label class="consent">
          <input type="checkbox" id="f-consent" ${p.consent?'checked':''}>
          I confirm these details are correct and I'll be available at the selected time.
        </label>
        <span class="err" data-error-for="consent" style="grid-column:1/-1;"></span>
      </div>`;
  }

  function stepConfirmHTML(){
    const info = findDoctor(state.doctorId);
    const p = state.patient;
    return `
      <h2 class="step-heading">Review &amp; confirm</h2>
      <p class="step-sub">Check the details below before booking.</p>
      <div class="summary-card">
        <div class="summary-row"><span class="k">Department</span><span class="v">${info.dept.name}</span></div>
        <div class="summary-row"><span class="k">Clinician</span><span class="v">${info.doctor.name}</span></div>
        <div class="summary-row"><span class="k">Date</span><span class="v">${formatDateLong(fromDateStr(state.dateStr))}</span></div>
        <div class="summary-row"><span class="k">Time</span><span class="v">${formatTime(state.time)}</span></div>
        <div class="summary-row"><span class="k">Patient</span><span class="v">${p.name} (${p.age})</span></div>
        <div class="summary-row"><span class="k">Phone</span><span class="v">${p.phone}</span></div>
        <div class="summary-row"><span class="k">Reason</span><span class="v">${p.reason}</span></div>
      </div>`;
  }

  /* =====================================================
     EVENT BINDING for dynamic step content
  ===================================================== */
  function bindStepEvents(){
    document.querySelectorAll("[data-dept]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        state.deptId = btn.dataset.dept;
        state.doctorId = null;
        renderStep();
      });
    });
    document.querySelectorAll("[data-doctor]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        state.doctorId = btn.dataset.doctor;
        state.dateStr = null; state.time = null;
        renderStep();
      });
    });
    document.querySelectorAll("[data-date]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        state.dateStr = btn.dataset.date;
        state.time = null;
        renderStep();
      });
    });
    document.querySelectorAll("[data-time]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        state.time = btn.dataset.time;
        renderStep();
      });
    });

    const nameEl = document.getElementById("f-name");
    if(nameEl){
      nameEl.addEventListener("input", e=>{ state.patient.name = e.target.value; updateFooter(); });
      document.getElementById("f-phone").addEventListener("input", e=>{ state.patient.phone = e.target.value; updateFooter(); });
      document.getElementById("f-email").addEventListener("input", e=>{ state.patient.email = e.target.value; updateFooter(); });
      document.getElementById("f-age").addEventListener("input", e=>{ state.patient.age = e.target.value; updateFooter(); });
      document.getElementById("f-reason").addEventListener("input", e=>{ state.patient.reason = e.target.value; updateFooter(); });
      document.getElementById("f-consent").addEventListener("change", e=>{ state.patient.consent = e.target.checked; updateFooter(); });
    }
  }

  /* =====================================================
     NAVIGATION
  ===================================================== */
  function updateFooter(){
    const back = document.getElementById("btnBack");
    const next = document.getElementById("btnNext");
    back.style.visibility = state.step===1 ? "hidden" : "visible";
    if(state.step===4){
      next.textContent = "Confirm booking";
    } else {
      next.textContent = "Next";
    }
    next.disabled = !canAdvanceFrom(state.step);
  }

  function goToStep(n){
    state.step = n;
    renderStep();
  }

  document.getElementById("btnBack").addEventListener("click", ()=>{
    if(state.step>1) goToStep(state.step-1);
  });

  document.getElementById("btnNext").addEventListener("click", ()=>{
    if(state.step===3 && !validatePatientFields(true)){
      renderStep();
      return;
    }
    if(state.step===4){
      confirmBooking();
      return;
    }
    if(!canAdvanceFrom(state.step)) return;
    state.step += 1;
    state.maxReached = Math.max(state.maxReached, state.step);
    renderStep();
  });

  function genReference(){
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "WM-";
    for(let i=0;i<6;i++) s += chars[Math.floor(Math.random()*chars.length)];
    return s;
  }

  function confirmBooking(){
    const info = findDoctor(state.doctorId);
    const p = state.patient;
    const appt = {
      id: genReference(),
      deptName: info.dept.name,
      doctorId: state.doctorId,
      doctorName: info.doctor.name,
      dateStr: state.dateStr,
      time: state.time,
      patientName: p.name,
      phone: p.phone,
      email: p.email,
      age: p.age,
      reason: p.reason,
      status: "upcoming",
      createdAt: Date.now()
    };
    state.appointments.push(appt);
    saveAppointments(state.appointments);
    state.takenSlots.add(slotKey(state.doctorId, state.dateStr, state.time));
    saveTaken(state.takenSlots);

    const c = document.getElementById("stepContent");
    c.innerHTML = `
      <div class="success-wrap">
        <div class="success-badge">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
        <h2 class="step-heading">Appointment booked</h2>
        <p class="step-sub">${info.doctor.name} &middot; ${formatDateLong(fromDateStr(appt.dateStr))} at ${formatTime(appt.time)}</p>
        <span class="success-code">${appt.id}</span>
        <div class="success-actions">
          <button class="btn btn-ghost" type="button" id="btnBookAnother">Book another</button>
          <button class="btn btn-primary" type="button" id="btnViewAppts">View my appointments</button>
        </div>
      </div>`;
    document.getElementById("stepper").style.display = "none";
    document.getElementById("btnBack").style.display = "none";
    document.getElementById("btnNext").style.display = "none";

    document.getElementById("btnBookAnother").addEventListener("click", resetBookingFlow);
    document.getElementById("btnViewAppts").addEventListener("click", ()=>{ resetBookingFlow(); setTab("appointments"); });

    showToast("Appointment confirmed");
  }

  function resetBookingFlow(){
    state.step = 1; state.maxReached = 1;
    state.deptId = null; state.doctorId = null; state.dateStr = null; state.time = null;
    state.patient = { name:"", phone:"", email:"", age:"", reason:"" };
    document.getElementById("stepper").style.display = "";
    document.getElementById("btnBack").style.display = "";
    document.getElementById("btnNext").style.display = "";
    renderStep();
  }

  /* =====================================================
     MY APPOINTMENTS
  ===================================================== */
  function cutoffPassed(appt){
    const d = fromDateStr(appt.dateStr);
    const [h,m] = appt.time.split(":").map(Number);
    d.setHours(h,m,0,0);
    return d.getTime() < Date.now();
  }

  function renderAppointments(){
    const query = (document.getElementById("apptSearch").value || "").trim().toLowerCase();
    const all = state.appointments.filter(a=>{
      if(!query) return true;
      return a.patientName.toLowerCase().includes(query) || a.phone.toLowerCase().includes(query);
    });

    const upcoming = all.filter(a=>a.status==="upcoming" && !cutoffPassed(a))
      .sort((a,b)=> (a.dateStr+a.time).localeCompare(b.dateStr+b.time));
    const past = all.filter(a=>a.status==="cancelled" || cutoffPassed(a))
      .sort((a,b)=> (b.dateStr+b.time).localeCompare(a.dateStr+a.time));

    const stat = document.getElementById("apptStat");
    if(state.appointments.length===0){
      stat.textContent = "No appointments yet.";
    } else {
      const n = state.appointments.filter(a=>a.status==="upcoming" && !cutoffPassed(a)).length;
      stat.textContent = n===0 ? "No upcoming appointments." : `You have ${n} upcoming appointment${n===1?'':'s'}.`;
    }

    const upWrap = document.getElementById("apptUpcomingWrap");
    const pastWrap = document.getElementById("apptPastWrap");
    const upEl = document.getElementById("apptUpcoming");
    const pastEl = document.getElementById("apptPast");

    if(state.appointments.length===0){
      upWrap.style.display = "none";
      pastWrap.style.display = "block";
      pastEl.innerHTML = `
        <div class="empty-state">
          <p>You haven't booked anything yet.</p>
          <button class="btn btn-primary" id="btnGoBook" type="button">Book your first visit</button>
        </div>`;
      document.getElementById("btnGoBook").addEventListener("click", ()=>setTab("book"));
      return;
    }

    upWrap.style.display = "block";
    upEl.innerHTML = upcoming.length ? upcoming.map(apptCardHTML).join("") : `<p class="empty-note">Nothing upcoming.</p>`;

    pastWrap.style.display = past.length ? "block" : "none";
    pastEl.innerHTML = past.map(a=>apptCardHTML(a,false)).join("");

    document.querySelectorAll("[data-cancel]").forEach(btn=>{
      btn.addEventListener("click", ()=>cancelAppointment(btn.dataset.cancel));
    });
  }

  function apptCardHTML(a, showCancel=true){
    const status = a.status==="cancelled" ? "cancelled" : (cutoffPassed(a) ? "completed" : "upcoming");
    const badgeClass = status==="cancelled" ? "badge-cancelled" : status==="completed" ? "badge-completed" : "badge-upcoming";
    const label = status.charAt(0).toUpperCase()+status.slice(1);
    return `
      <div class="appt-card">
        <div class="appt-main">
          <span class="avatar">${a.doctorName.replace('Dr. ','').split(' ').map(w=>w[0]).join('')}</span>
          <div class="appt-info">
            <div class="who">${a.doctorName} &middot; ${a.deptName}</div>
            <div class="meta">${formatDateLong(fromDateStr(a.dateStr))} at ${formatTime(a.time)} &middot; ${a.patientName} &middot; ${a.id}</div>
          </div>
        </div>
        <div class="appt-actions">
          <span class="badge ${badgeClass}">${label}</span>
          ${ (showCancel && status==="upcoming") ? `<button class="btn btn-danger" type="button" data-cancel="${a.id}">Cancel</button>` : "" }
        </div>
      </div>`;
  }

  function cancelAppointment(id){
    const appt = state.appointments.find(a=>a.id===id);
    if(!appt) return;
    appt.status = "cancelled";
    saveAppointments(state.appointments);
    state.takenSlots.delete(slotKey(appt.doctorId, appt.dateStr, appt.time));
    saveTaken(state.takenSlots);
    renderAppointments();
    showToast("Appointment cancelled");
  }

  document.getElementById("apptSearch").addEventListener("input", renderAppointments);

  /* =====================================================
     INIT
  ===================================================== */
  renderStep();
})();
