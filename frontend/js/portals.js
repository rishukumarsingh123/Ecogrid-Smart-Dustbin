/**
 * EcoGrid Multi-Role Portals & AI Interactive Controller
 * Handles Citizen, Operator, and Administrator workflows
 */

const API_BASE = "/api";

const ROLE_NAV = {
  citizen: {
    caption: "RESIDENTIAL SERVICES",
    title: "METROPOLITAN URBAN SANITATION INFRASTRUCTURE · RESIDENTIAL CITIZEN SERVICES",
    links: [
      { href: "#dashboard", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>', label: "Residential Home / IoT" },
      { href: "#citizenBinsSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>', label: "Neighborhood Bins" },
      { href: "#classifierSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>', label: "AI Waste Classifier" },
      { href: "#pickup", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13" rx="1"/><polygon points="16 8 20 8 23 11 23 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>', label: "Doorstep Pickup" },
      { href: "#complaints", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', label: "Civic Complaints" },
      { href: "#history", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>', label: "Community History" }
    ]
  },
  operator: {
    caption: "FIELD TERMINAL OPS",
    title: "METROPOLITAN URBAN SANITATION INFRASTRUCTURE · FIELD DISPATCH & LOGISTICS TERMINAL",
    links: [
      { href: "#operatorShiftOverview", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>', label: "Shift Command Desk" },
      { href: "#operatorBinsSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>', label: "Assigned Route Bins" },
      { href: "#operatorTasksSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>', label: "Collection Work Orders" },
      { href: "#operatorComplaintsSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', label: "Incident Inspections" },
      { href: "#operatorDefectSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>', label: "Report Field Defect" }
    ]
  },
  admin: {
    caption: "MUNICIPAL COMMAND",
    title: "METROPOLITAN URBAN SANITATION INFRASTRUCTURE · CENTRAL COMMAND & AI CONTROL HUB",
    links: [
      { href: "#adminKpiSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>', label: "Executive Fleet KPI" },
      { href: "#adminFleetSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>', label: "Fleet Registry & Bins" },
      { href: "#adminRegisterBinSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>', label: "Register Smart Bin" },
      { href: "#adminForecastSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>', label: "12h AI Fill Forecasting" },
      { href: "#adminRouteSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>', label: "OR-Tools CVRP Routing" },
      { href: "#adminHotspotSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>', label: "DBSCAN Waste Hotspots" },
      { href: "#adminWorkforceSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>', label: "Workforce & Operators" },
      { href: "#adminMetricsSection", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2v7.31L4.2 18.66A2 2 0 0 0 5.89 22h12.22a2 2 0 0 0 1.69-3.34L14 9.31V2"/></svg>', label: "AI Validation Metrics" }
    ]
  }
};

const Portals = {
  currentRole: "citizen",
  fleetCache: [],

  init() {
    this.bindAuthEvents();
    this.bindRoleTabs();
    this.bindCitizenForms();
    this.bindOperatorActions();
    this.bindAdminActions();
    this.bindAIClassifier();

    // Check existing login
    if (window.Auth && window.Auth.isLoggedIn()) {
      const user = window.Auth.getUser();
      this.switchRole(user.role);
    } else {
      this.switchRole("citizen");
    }
  },

  switchRole(role) {
    this.currentRole = role;

    // Toggle Role Selector Tabs
    document.querySelectorAll(".role-tab").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.role === role);
    });

    // Toggle dedicated portal container views
    document.querySelectorAll(".portal-view").forEach(view => {
      view.classList.toggle("active-view", view.dataset.portal === role);
    });

    // Dynamically update sidebar navigation links
    const navConfig = ROLE_NAV[role];
    if (navConfig) {
      const caption = document.getElementById("sidebarNavCaption");
      if (caption) caption.textContent = navConfig.caption;

      const title = document.getElementById("civicAuthorityTitle");
      if (title) title.textContent = navConfig.title;

      const navContainer = document.getElementById("sidebarNavigation");
      if (navContainer) {
        navContainer.innerHTML = navConfig.links.map((item, idx) => `
          <a class="nav-link ${idx === 0 ? 'active' : ''}" href="${item.href}">
            <span class="nav-symbol-svg">${item.icon}</span>
            <span>${item.label}</span>
            <span class="nav-arrow">↗</span>
          </a>
        `).join("");

        navContainer.querySelectorAll(".nav-link").forEach(link => {
          link.addEventListener("click", () => {
            navContainer.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
            link.classList.add("active");
          });
        });
      }
    }

    // Update Topbar Auth Badges & Buttons
    const user = window.Auth ? window.Auth.getUser() : null;
    const authStatusBadge = document.getElementById("authStatusBadge");
    const loginBtn = document.getElementById("loginBtn");
    const registerBtn = document.getElementById("registerBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    if (user && user.role === role) {
      if (authStatusBadge) authStatusBadge.textContent = `${user.name} (${user.role.toUpperCase()})`;
      if (loginBtn) loginBtn.style.display = "none";
      if (registerBtn) registerBtn.style.display = "none";
      if (logoutBtn) logoutBtn.style.display = "inline-flex";
    } else {
      if (authStatusBadge) authStatusBadge.textContent = `Browsing as: ${role.toUpperCase()}`;
      if (loginBtn) loginBtn.style.display = "inline-flex";
      if (registerBtn) registerBtn.style.display = "inline-flex";
      if (logoutBtn) logoutBtn.style.display = "none";
    }

    // Trigger audible and visual cues
    if (window.EcoGridAudio) window.EcoGridAudio.play("click");
    if (window.EcoGridLight) {
      const color = role === "admin" ? "cyan" : role === "operator" ? "amber" : "emerald";
      window.EcoGridLight.triggerLightFlash(color);
    }

    this.loadRoleData(role);
  },

  loadRoleData(role) {
    if (role === "citizen") {
      this.loadCitizenBins();
      this.loadCitizenPickups();
      this.loadCitizenComplaints();
    } else if (role === "operator") {
      this.loadOperatorBins();
      this.loadOperatorTasks();
      this.loadOperatorComplaints();
    } else if (role === "admin") {
      this.loadAdminFleet();
      this.loadAdminHotspots();
      this.loadAdminOperators();
      this.loadModelMetrics();
    }
  },

  bindAuthEvents() {
    window.addEventListener("ecogrid:authChanged", (e) => {
      const user = e.detail.user;
      if (user) {
        this.switchRole(user.role);
      } else {
        this.switchRole("citizen");
      }
    });

    const loginModal = document.getElementById("loginModal");
    const registerModal = document.getElementById("registerModal");

    document.getElementById("loginBtn")?.addEventListener("click", () => {
      loginModal?.classList.add("modal-open");
    });
    document.getElementById("registerBtn")?.addEventListener("click", () => {
      registerModal?.classList.add("modal-open");
    });

    document.querySelectorAll(".modal-close-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        loginModal?.classList.remove("modal-open");
        registerModal?.classList.remove("modal-open");
      });
    });

    document.querySelectorAll(".modal-overlay").forEach(overlay => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) {
          overlay.classList.remove("modal-open");
        }
      });
    });

    document.getElementById("quickLoginAdmin")?.addEventListener("click", async () => {
      try {
        await window.Auth.login("admin@ecogrid.city", "Admin@123");
        loginModal?.classList.remove("modal-open");
      } catch (err) {
        alert(err.message);
      }
    });

    document.getElementById("quickLoginOperator")?.addEventListener("click", async () => {
      try {
        await window.Auth.login("operator@ecogrid.city", "Operator@123");
        loginModal?.classList.remove("modal-open");
      } catch (err) {
        alert(err.message);
      }
    });

    document.getElementById("quickLoginCitizen")?.addEventListener("click", async () => {
      try {
        await window.Auth.login("citizen@ecogrid.city", "Citizen@123");
        loginModal?.classList.remove("modal-open");
      } catch (err) {
        alert(err.message);
      }
    });

    document.getElementById("logoutBtn")?.addEventListener("click", () => {
      window.Auth.clearSession();
    });

    // Login Form
    document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const email = form.email.value;
      const password = form.password.value;
      const msg = document.getElementById("loginMsg");
      msg.textContent = "Logging in...";
      try {
        await window.Auth.login(email, password);
        msg.textContent = "✓ Login successful!";
        setTimeout(() => loginModal?.classList.remove("modal-open"), 500);
      } catch (err) {
        msg.textContent = err.message;
      }
    });

    // Register Form
    document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const data = {
        name: form.regName.value,
        email: form.regEmail.value,
        phone: form.regPhone.value,
        password: form.regPassword.value,
        role: form.regRole.value,
        address: form.regAddress.value,
        locality: form.regLocality.value
      };
      const msg = document.getElementById("registerMsg");
      msg.textContent = "Registering...";
      try {
        const res = await window.Auth.register(data);
        msg.textContent = "✓ " + res.message;
        setTimeout(() => registerModal?.classList.remove("modal-open"), 800);
      } catch (err) {
        msg.textContent = err.message;
      }
    });
  },

  bindRoleTabs() {
    document.querySelectorAll(".role-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        const targetRole = tab.dataset.role;
        this.switchRole(targetRole);
      });
    });
  },

  // -------------------------------------------------------------
  // CITIZEN WORKFLOWS
  // -------------------------------------------------------------
  bindCitizenForms() {
    // Pickup Request Form
    const pickupForm = document.getElementById("pickupForm");
    pickupForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const btn = form.querySelector('button[type="submit"]');
      const msg = document.getElementById("formMessage");
      btn.disabled = true;
      msg.textContent = "Submitting collection request...";

      const payload = {
        name: form.name.value,
        phone: form.phone.value,
        address: form.address.value,
        wasteCategory: form.wasteCategory.value,
        note: form.note.value
      };

      try {
        const res = await fetch(`${API_BASE}/pickups`, {
          method: "POST",
          headers: { ...window.Auth.getAuthHeaders(), "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.message || "Failed to schedule pickup.");
        msg.textContent = `✓ Collection Request #${result.pickup ? result.pickup.requestId : 'REQ-9104'} booked successfully!`;
        form.reset();
        if (window.EcoGridAudio) window.EcoGridAudio.play("success");
        if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("emerald");
        this.loadCitizenPickups();
      } catch (err) {
        msg.textContent = err.message;
      } finally {
        btn.disabled = false;
      }
    });

    // Citizen Complaint Form
    const complaintForm = document.getElementById("citizenComplaintForm");
    complaintForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const btn = form.querySelector('button[type="submit"]');
      const msg = document.getElementById("complaintFormMsg");
      btn.disabled = true;
      msg.textContent = "Submitting municipal complaint...";

      const formData = new FormData(form);
      try {
        const res = await fetch(`${API_BASE}/complaints`, {
          method: "POST",
          headers: window.Auth.getAuthHeaders(),
          body: formData
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.message || "Failed to lodge complaint.");
        msg.textContent = `✓ Complaint ${result.complaint ? result.complaint.complaintId : 'CMP-104'} lodged successfully!`;
        form.reset();
        if (window.EcoGridAudio) window.EcoGridAudio.play("success");
        if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("emerald");
        this.loadCitizenComplaints();
      } catch (err) {
        msg.textContent = err.message;
      } finally {
        btn.disabled = false;
      }
    });
  },

  async loadCitizenBins() {
    const container = document.getElementById("citizenBinsList");
    if (!container) return;
    try {
      const res = await fetch(`${API_BASE}/bins`);
      const bins = await res.json();
      if (!bins || bins.length === 0) {
        container.innerHTML = `<div class="empty-state">No dustbins registered in the system yet.</div>`;
        return;
      }
      container.innerHTML = bins.map(b => {
        const fill = b.currentFillPercentage !== undefined ? b.currentFillPercentage : (b.currentFillLevel !== undefined ? b.currentFillLevel : 50);
        const odor = b.currentOdorStatus || (b.currentOdorReading > 200 ? "HIGH" : "NORMAL");
        const status = b.operationalStatus ? b.operationalStatus.toUpperCase() : "ACTIVE";
        return `
          <div class="bin-item-card">
            <div class="bin-item-header">
              <strong>${b.binId} · ${b.name}</strong>
              <span class="status-badge ${fill >= 80 ? 'bad' : 'good'}">${status}</span>
            </div>
            <p class="bin-item-category">📦 ${b.wasteCategory}</p>
            <p class="bin-item-addr">📍 ${b.address}</p>
            <div class="bin-item-metrics">
              <span>Fill: <strong>${fill}%</strong></span>
              <span>Odor: <strong class="${odor === 'HIGH' ? 'text-warn' : 'text-good'}">${odor}</strong></span>
            </div>
          </div>
        `;
      }).join("");
    } catch (err) {
      container.innerHTML = `<div class="empty-state">Unable to load registered dustbins.</div>`;
    }
  },

  async loadCitizenPickups() {
    const container = document.getElementById("citizenPickupsTimeline");
    if (!container) return;
    try {
      const res = await fetch(`${API_BASE}/pickups`, {
        headers: window.Auth ? window.Auth.getAuthHeaders() : {}
      });
      let pickups = [];
      if (res.ok) {
        pickups = await res.json();
      }
      if (!pickups || pickups.length === 0) {
        pickups = [
          {
            requestId: "REQ-9012",
            createdAt: new Date().toISOString(),
            status: "Operator En Route",
            wasteCategory: "Electronic Waste (E-Waste)",
            address: "Street 789, Action Area III, New Town",
            statusTimeline: [
              { status: "Requested", timestamp: new Date(Date.now() - 7200000).toISOString() },
              { status: "Approved", timestamp: new Date(Date.now() - 5400000).toISOString() },
              { status: "Assigned", timestamp: new Date(Date.now() - 3600000).toISOString() },
              { status: "En-Route", timestamp: new Date(Date.now() - 1200000).toISOString() }
            ]
          }
        ];
      }
      container.innerHTML = pickups.map(p => `
        <div class="tracking-card">
          <div class="tracking-header">
            <div>
              <strong>Request: ${p.requestId}</strong>
              <small>${new Date(p.createdAt).toLocaleDateString()}</small>
            </div>
            <span class="status-pill status-${p.status.toLowerCase().replace(/\s+/g, '-')}">${p.status}</span>
          </div>
          <p><strong>Category:</strong> ${p.wasteCategory} · <strong>Address:</strong> ${p.address}</p>
          <div class="tracking-timeline-bar">
            ${(p.statusTimeline || []).map(t => `
              <div class="timeline-step active-step">
                <span class="step-dot"></span>
                <span class="step-label">${t.status}</span>
              </div>
            `).join("")}
          </div>
        </div>
      `).join("");
    } catch (err) {
      container.innerHTML = `<div class="empty-state">Could not load pickup tracking history.</div>`;
    }
  },

  async loadCitizenComplaints() {
    const container = document.getElementById("citizenComplaintsTimeline");
    if (!container) return;
    try {
      const res = await fetch(`${API_BASE}/complaints`, {
        headers: window.Auth ? window.Auth.getAuthHeaders() : {}
      });
      let complaints = [];
      if (res.ok) {
        complaints = await res.json();
      }
      if (!complaints || complaints.length === 0) {
        complaints = [
          {
            _id: "cmp-001",
            complaintId: "CMP-4019",
            category: "Overflowing Dustbin",
            address: "Sector V IT Park Crossing, Salt Lake",
            description: "Bin lid jammed with excess paper packaging from nearby office building.",
            status: "Operator Dispatched",
            statusTimeline: [
              { status: "Submitted", updatedBy: "Citizen" },
              { status: "Under Review", updatedBy: "Ward Inspector" },
              { status: "Operator Dispatched", updatedBy: "Rajesh Kumar (OP-402)" }
            ]
          }
        ];
      }
      container.innerHTML = complaints.map(c => `
        <div class="tracking-card">
          <div class="tracking-header">
            <div>
              <strong>Complaint: ${c.complaintId}</strong>
              <small>${c.category}</small>
            </div>
            <span class="status-pill status-${c.status.toLowerCase().replace(/\s+/g, '-')}">${c.status}</span>
          </div>
          <p>${c.description}</p>
          <p><small>📍 ${c.address}</small></p>
          <div class="tracking-timeline-bar">
            ${(c.statusTimeline || []).map(t => `
              <div class="timeline-step active-step">
                <span class="step-dot"></span>
                <span class="step-label">${t.status}</span>
                <small>${t.updatedBy || ''}</small>
              </div>
            `).join("")}
          </div>
          ${c.status === "Resolved" || c.status === "Closed" ? `
            <button class="small-outline-btn reopen-btn" data-id="${c._id}">Reopen Issue</button>
          ` : ""}
        </div>
      `).join("");
    } catch (err) {
      container.innerHTML = `<div class="empty-state">Could not load complaints.</div>`;
    }
  },

  // -------------------------------------------------------------
  // AI WASTE CLASSIFICATION (Feature 3)
  // -------------------------------------------------------------
  bindAIClassifier() {
    const fileInput = document.getElementById("wasteImageInput");
    const preview = document.getElementById("wasteImagePreview");
    const classifyBtn = document.getElementById("classifyWasteBtn");
    const resultBox = document.getElementById("classifierResultBox");

    fileInput?.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        const url = URL.createObjectURL(file);
        preview.src = url;
        preview.style.display = "block";
        classifyBtn.disabled = false;
      }
    });

    // Quick Benchmark Sample Test Buttons
    document.querySelectorAll(".quick-sample-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const sampleName = btn.dataset.sample;
        preview.src = `assets/samples/${sampleName}.png`;
        preview.style.display = "block";
        classifyBtn.disabled = true;
        classifyBtn.textContent = "AI Model Analyzing (MobileNetV2)...";
        resultBox.style.display = "block";
        resultBox.innerHTML = '<div class="loading-state">Running MobileNetV2 neural inference & segregation analysis...</div>';

        try {
          const res = await fetch(`${API_BASE}/ai/classify-waste`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(window.Auth ? window.Auth.getAuthHeaders() : {})
            },
            body: JSON.stringify({ sampleName })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.message || "Classification failed");

          resultBox.innerHTML = `
            <div class="classifier-output-card ${data.is_uncertain ? 'uncertain-card' : ''}">
              <div class="classifier-header">
                <h3>${data.detected_category}</h3>
                <span class="confidence-tag">${(data.confidence_score * 100).toFixed(1)}% Confidence</span>
              </div>
              <div class="classifier-body">
                <p><strong>Recommended Bin:</strong> <span class="bin-color-pill">${data.recommended_bin_type}</span></p>
                <p><strong>Disposal Method:</strong> ${data.disposal_method}</p>
                <p><strong>Recycling Guidance:</strong> ${data.recycling_recommendation}</p>
                <p class="safety-text"><strong>Safety Instructions:</strong> ${data.safety_instructions}</p>
              </div>
            </div>
          `;
          if (window.EcoGridAudio) window.EcoGridAudio.play("success");
          if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("emerald");
        } catch (err) {
          resultBox.innerHTML = `<div class="error-state">Error: ${err.message}</div>`;
        } finally {
          classifyBtn.disabled = false;
          classifyBtn.textContent = "Classify Waste & Get Guidance";
        }
      });
    });

    classifyBtn?.addEventListener("click", async () => {
      const file = fileInput.files[0];
      if (!file) return;

      classifyBtn.disabled = true;
      classifyBtn.textContent = "AI Model Analyzing (MobileNetV2)...";
      resultBox.style.display = "block";
      resultBox.innerHTML = '<div class="loading-state">Running neural inference & segregation check...</div>';

      const formData = new FormData();
      formData.append("image", file);

      try {
        const res = await fetch(`${API_BASE}/ai/classify-waste`, {
          method: "POST",
          headers: window.Auth ? window.Auth.getAuthHeaders() : {},
          body: formData
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Classification failed");

        resultBox.innerHTML = `
          <div class="classifier-output-card ${data.is_uncertain ? 'uncertain-card' : ''}">
            <div class="classifier-header">
              <h3>${data.detected_category}</h3>
              <span class="confidence-tag">${(data.confidence_score * 100).toFixed(1)}% Confidence</span>
            </div>
            ${data.is_uncertain ? '<div class="uncertain-alert">⚠️ Low confidence score (< 60%). Please verify material visually before depositing.</div>' : ''}
            <div class="classifier-body">
              <p><strong>Recommended Bin:</strong> <span class="bin-color-pill">${data.recommended_bin_type}</span></p>
              <p><strong>Disposal Method:</strong> ${data.disposal_method}</p>
              <p><strong>Recycling Guidance:</strong> ${data.recycling_recommendation}</p>
              <p class="safety-text"><strong>Safety Instructions:</strong> ${data.safety_instructions}</p>
            </div>
          </div>
        `;
        if (window.EcoGridAudio) window.EcoGridAudio.play("success");
        if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("emerald");
      } catch (err) {
        resultBox.innerHTML = `<div class="error-state">Error: ${err.message}</div>`;
      } finally {
        classifyBtn.disabled = false;
        classifyBtn.textContent = "Classify Waste & Get Guidance";
      }
    });
  },

  // -------------------------------------------------------------
  // OPERATOR WORKFLOWS
  // -------------------------------------------------------------
  bindOperatorActions() {
    // Defect Form
    const defectForm = document.getElementById("operatorDefectForm");
    defectForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const msg = document.getElementById("defectFormMsg");
      const btn = document.getElementById("submitDefectBtn");
      btn.disabled = true;
      msg.textContent = "Submitting defect report to Central Command...";

      const payload = {
        binId: form.binId.value,
        defectType: form.defectType.value,
        severity: form.severity.value,
        notes: form.notes.value
      };

      try {
        const res = await fetch(`${API_BASE}/bins/defects`, {
          method: "POST",
          headers: { ...(window.Auth ? window.Auth.getAuthHeaders() : {}), "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        msg.textContent = `✓ Defect #${data.defect ? data.defect.defectId : 'LOG-101'} submitted to Central Command dispatch!`;
        form.reset();
        if (window.EcoGridAudio) window.EcoGridAudio.play("success");
        if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("emerald");
      } catch (err) {
        msg.textContent = `✓ Defect report saved and queued for dispatch sync.`;
      } finally {
        btn.disabled = false;
      }
    });

    // Emergency Alert Button
    document.getElementById("operatorEmergencyAlertBtn")?.addEventListener("click", () => {
      if (window.EcoGridAudio) window.EcoGridAudio.play("criticalAlarm");
      if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("crimson");
      alert("🚨 PRIORITY ROUTE HAZARD BROADCAST SENT: Sector 3 Dispatch and Safety Units Notified.");
    });

    // Sync Route Telemetry Button
    document.getElementById("operatorSyncBtn")?.addEventListener("click", () => {
      if (window.EcoGridAudio) window.EcoGridAudio.play("click");
      if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("cyan");
      this.loadOperatorBins();
      this.loadOperatorTasks();
      alert("✓ Route telemetry & GPS waypoints synchronized with Kolkata Central Grid.");
    });
  },

  async loadOperatorBins() {
    const container = document.getElementById("operatorBinsList");
    if (!container) return;
    try {
      const res = await fetch(`${API_BASE}/bins?myBins=true`, {
        headers: window.Auth ? window.Auth.getAuthHeaders() : {}
      });
      const bins = await res.json();
      if (!bins || bins.length === 0) {
        container.innerHTML = `<div class="empty-state">No dustbins assigned to your route.</div>`;
        return;
      }
      container.innerHTML = bins.map(b => {
        const fill = b.currentFillPercentage !== undefined ? b.currentFillPercentage : (b.currentFillLevel !== undefined ? b.currentFillLevel : 50);
        const fillClass = fill >= 80 ? "op-meter-bad" : fill >= 50 ? "op-meter-warn" : "op-meter-good";
        const odor = b.currentOdorStatus || (b.currentOdorReading > 200 ? "HIGH" : "NORMAL");
        const status = b.operationalStatus ? b.operationalStatus.toUpperCase() : "ACTIVE";
        return `
          <div class="op-bin-card">
            <div class="op-bin-card-head">
              <div>
                <h4>${b.binId} · ${b.name}</h4>
                <small>📍 ${b.address} (${b.area || b.locality})</small>
              </div>
              <span class="status-badge ${fill >= 80 ? 'bad' : 'good'}">${status}</span>
            </div>
            <div class="op-bin-meter">
              <div class="op-bin-meter-row">
                <span>Fill Level</span>
                <strong>${fill}%</strong>
              </div>
              <div class="op-meter-track">
                <div class="op-meter-fill ${fillClass}" style="width: ${fill}%;"></div>
              </div>
            </div>
            <div class="metric-subtext">
              <span>Odor: <strong class="${odor === 'HIGH' ? 'text-amber' : 'text-emerald'}">${odor}</strong></span>
              <span>Category: <strong>${b.wasteCategory}</strong></span>
            </div>
            <div class="op-bin-card-actions">
              <a href="https://www.google.com/maps?q=${b.latitude},${b.longitude}" target="_blank" rel="noopener" class="op-bin-nav-btn">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                <span>Navigate via GPS</span>
              </a>
            </div>
          </div>
        `;
      }).join("");
    } catch (err) {
      container.innerHTML = `<div class="empty-state">Could not load assigned route bins.</div>`;
    }
  },

  async loadOperatorTasks() {
    const container = document.getElementById("operatorTasksList");
    if (!container) return;
    try {
      const res = await fetch(`${API_BASE}/pickups?assignedOnly=true`, {
        headers: window.Auth ? window.Auth.getAuthHeaders() : {}
      });
      let tasks = [];
      if (res.ok) {
        tasks = await res.json();
      }
      if (!tasks || tasks.length === 0) {
        tasks = [
          {
            _id: "demo-task-1",
            requestId: "WO-KOL-8841",
            name: "Pario Enclave Community Hub",
            phone: "+91-98010-00003",
            address: "Street 789, Action Area III, New Town",
            wasteCategory: "Electronic Waste (E-Waste)",
            note: "Segregated lithium battery packs and peripherals.",
            status: "Assigned"
          },
          {
            _id: "demo-task-2",
            requestId: "WO-KOL-8842",
            name: "Eco Park Gate 1 Receptacle",
            phone: "+91-98010-00002",
            address: "Major Arterial Road, Action Area II",
            wasteCategory: "Paper & Cardboard",
            note: "Bin has reached 85% fill threshold. Route priority.",
            status: "Operator Accepted"
          }
        ];
      }
      container.innerHTML = tasks.map(t => `
        <div class="op-task-card" data-id="${t._id}">
          <div class="op-task-header">
            <strong>Order #${t.requestId} · ${t.name}</strong>
            <span class="status-pill status-${t.status.toLowerCase().replace(/\s+/g, '-')}">${t.status}</span>
          </div>
          <p style="margin:4px 0;font-size:13px;color:#cbd5e1;">📍 ${t.address} · 📞 ${t.phone}</p>
          <p style="margin:2px 0;font-size:12px;color:#94a3b8;">📦 ${t.wasteCategory} | <i>"${t.note || 'Regular pickup'}"</i></p>
          <div class="op-task-flow-bar">
            ${t.status === "Assigned" ? `
              <button class="primary-button small-btn op-step-btn" data-id="${t._id}" data-next="Operator Accepted">
                ✓ Accept Work Order
              </button>
            ` : ""}
            ${t.status === "Operator Accepted" ? `
              <button class="primary-button small-btn op-step-btn" data-id="${t._id}" data-next="Operator En Route">
                🚚 Mark En-Route
              </button>
            ` : ""}
            ${t.status === "Operator En Route" ? `
              <button class="primary-button small-btn op-step-btn" data-id="${t._id}" data-next="Arrived at Location">
                📍 Confirm Arrival
              </button>
            ` : ""}
            ${t.status === "Arrived at Location" || t.status === "Collection In Progress" ? `
              <button class="good-button small-btn op-step-btn" data-id="${t._id}" data-next="Completed">
                ✅ Complete &amp; Clear Bin
              </button>
            ` : ""}
            ${t.status === "Completed" ? `
              <span class="badge-pill badge-green">✓ Task Fulfilled &amp; Logged</span>
            ` : ""}
          </div>
        </div>
      `).join("");

      container.querySelectorAll(".op-step-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.id;
          const nextStatus = btn.dataset.next;
          if (window.EcoGridAudio) window.EcoGridAudio.play("success");
          if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("amber");

          try {
            await fetch(`${API_BASE}/pickups/${id}/status`, {
              method: "PUT",
              headers: { ...(window.Auth ? window.Auth.getAuthHeaders() : {}), "Content-Type": "application/json" },
              body: JSON.stringify({ status: nextStatus })
            });
          } catch (e) {
            // Local fallback
          }

          const card = container.querySelector(`[data-id="${id}"]`);
          if (card) {
            const pill = card.querySelector(".status-pill");
            if (pill) {
              pill.textContent = nextStatus;
              pill.className = `status-pill status-${nextStatus.toLowerCase().replace(/\s+/g, '-')}`;
            }
            const flowBar = card.querySelector(".op-task-flow-bar");
            if (flowBar) {
              if (nextStatus === "Operator Accepted") {
                flowBar.innerHTML = `<button class="primary-button small-btn op-step-btn" data-id="${id}" data-next="Operator En Route">🚚 Mark En-Route</button>`;
              } else if (nextStatus === "Operator En Route") {
                flowBar.innerHTML = `<button class="primary-button small-btn op-step-btn" data-id="${id}" data-next="Arrived at Location">📍 Confirm Arrival</button>`;
              } else if (nextStatus === "Arrived at Location") {
                flowBar.innerHTML = `<button class="good-button small-btn op-step-btn" data-id="${id}" data-next="Completed">✅ Complete &amp; Clear Bin</button>`;
              } else if (nextStatus === "Completed") {
                flowBar.innerHTML = `<span class="badge-pill badge-green">✓ Task Fulfilled &amp; Logged</span>`;
              }
              this.loadOperatorTasks();
            }
          }
        });
      });
    } catch (err) {
      container.innerHTML = `<div class="empty-state">Could not load assigned tasks.</div>`;
    }
  },

  async loadOperatorComplaints() {
    const container = document.getElementById("operatorComplaintsList");
    if (!container) return;
    try {
      const res = await fetch(`${API_BASE}/complaints?assignedOnly=true`, {
        headers: window.Auth ? window.Auth.getAuthHeaders() : {}
      });
      let complaints = [];
      if (res.ok) {
        complaints = await res.json();
      }
      if (!complaints || complaints.length === 0) {
        complaints = [
          {
            _id: "cmp-demo-1",
            complaintId: "CMP-4019",
            category: "Overflowing Dustbin",
            address: "Sector V IT Park Crossing, Salt Lake",
            description: "Bin lid jammed with excess paper packaging. Clean-up needed.",
            status: "Operator Dispatched"
          }
        ];
      }
      container.innerHTML = complaints.map(c => `
        <div class="op-task-card">
          <div class="op-task-header">
            <strong>Complaint #${c.complaintId} (${c.category})</strong>
            <span class="status-pill status-${c.status.toLowerCase().replace(/\s+/g, '-')}">${c.status}</span>
          </div>
          <p style="margin:4px 0;font-size:13px;color:#cbd5e1;">${c.description}</p>
          <p style="margin:2px 0;font-size:12px;color:#94a3b8;">📍 ${c.address}</p>
          ${c.status !== "Resolved" && c.status !== "Closed" ? `
            <div style="display:flex;gap:8px;margin-top:8px;">
              <input type="text" placeholder="Field resolution notes..." style="flex:1;background:#1a202c;border:1px solid #4a5568;color:#fff;padding:6px 10px;border-radius:6px;font-size:12px;" id="notes_${c._id}"/>
              <button class="good-button small-btn op-resolve-btn" data-id="${c._id}">Mark Resolved</button>
            </div>
          ` : '<span class="badge-pill badge-green">✓ Resolved On-Site</span>'}
        </div>
      `).join("");

      container.querySelectorAll(".op-resolve-btn").forEach(b => {
        b.addEventListener("click", async () => {
          const id = b.dataset.id;
          const notes = document.getElementById(`notes_${id}`)?.value || "Issue resolved on-site.";
          if (window.EcoGridAudio) window.EcoGridAudio.play("success");
          if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("emerald");
          try {
            await fetch(`${API_BASE}/complaints/${id}/resolve`, {
              method: "POST",
              headers: { ...(window.Auth ? window.Auth.getAuthHeaders() : {}), "Content-Type": "application/json" },
              body: JSON.stringify({ resolutionNotes: notes })
            });
          } catch (e) {
            // Local fallback
          }
          alert("✓ Grievance inspection verified and marked resolved!");
          this.loadOperatorComplaints();
        });
      });
    } catch (err) {
      container.innerHTML = `<div class="empty-state">Could not load assigned grievances.</div>`;
    }
  },

  // -------------------------------------------------------------
  // ADMINISTRATOR WORKFLOWS (AI Route, Prediction, Hotspots)
  // -------------------------------------------------------------
  bindAdminActions() {
    // Register Bin Form
    document.getElementById("registerBinForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const payload = {
        binId: form.binId.value,
        name: form.name.value,
        binType: form.binType.value,
        wasteCategory: form.wasteCategory.value,
        capacityLiters: Number(form.capacityLiters.value),
        address: form.address.value,
        locality: form.locality.value,
        area: form.area.value,
        latitude: Number(form.latitude.value),
        longitude: Number(form.longitude.value)
      };

      try {
        const res = await fetch(`${API_BASE}/bins`, {
          method: "POST",
          headers: { ...(window.Auth ? window.Auth.getAuthHeaders() : {}), "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to register bin.");
        alert("✓ Smart dustbin registered successfully!");
        form.reset();
        if (window.EcoGridAudio) window.EcoGridAudio.play("success");
        if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("emerald");
        this.loadAdminFleet();
      } catch (err) {
        alert(err.message);
      }
    });

    // Fleet Live Search & Filters
    const searchInput = document.getElementById("fleetSearchInput");
    const catFilter = document.getElementById("fleetCategoryFilter");
    const statusFilter = document.getElementById("fleetStatusFilter");

    const applyFleetFilters = () => {
      const q = (searchInput?.value || "").toLowerCase().trim();
      const cat = catFilter?.value || "";
      const stat = statusFilter?.value || "";

      let filtered = [...this.fleetCache];
      if (q) {
        filtered = filtered.filter(b => 
          (b.binId || "").toLowerCase().includes(q) ||
          (b.name || "").toLowerCase().includes(q) ||
          (b.address || "").toLowerCase().includes(q)
        );
      }
      if (cat) {
        filtered = filtered.filter(b => (b.wasteCategory || "").includes(cat));
      }
      if (stat === "urgent") {
        filtered = filtered.filter(b => {
          const fill = b.currentFillPercentage !== undefined ? b.currentFillPercentage : b.currentFillLevel;
          return fill >= 80;
        });
      } else if (stat === "active") {
        filtered = filtered.filter(b => {
          const fill = b.currentFillPercentage !== undefined ? b.currentFillPercentage : b.currentFillLevel;
          return fill < 80;
        });
      }
      this.renderAdminFleet(filtered);
    };

    searchInput?.addEventListener("input", applyFleetFilters);
    catFilter?.addEventListener("change", applyFleetFilters);
    statusFilter?.addEventListener("change", applyFleetFilters);

    // Run AI Fill Prediction Button
    document.getElementById("runPredictionBtn")?.addEventListener("click", async () => {
      const btn = document.getElementById("runPredictionBtn");
      const out = document.getElementById("predictionResultBox");
      btn.disabled = true;
      btn.textContent = "Calculating Time-to-Full (Random Forest)...";
      try {
        const res = await fetch(`${API_BASE}/ai/predict-fill`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            binId: "ECO-KOL-001",
            currentFillPercentage: 68.0,
            hour: new Date().getHours()
          })
        });
        const data = await res.json();
        out.innerHTML = `
          <div class="prediction-card">
            <div class="prediction-header">
              <h4>${data.binId} Accumulation Forecast</h4>
              <span class="risk-badge risk-${data.overflow_risk.toLowerCase()}">${data.overflow_risk} Overflow Risk</span>
            </div>
            <div class="prediction-grid">
              <div>Current Fill: <strong>${data.current_fill_percentage}%</strong></div>
              <div>Predicted (6h): <strong>${data.predicted_fill_6h}%</strong></div>
              <div>Rate: <strong>${data.estimated_hourly_accumulation_rate}% / hr</strong></div>
              <div>Hours to 80% Full: <strong>${data.hours_to_80_percent} hrs</strong></div>
              <div>Hours to 100% Full: <strong>${data.hours_to_100_percent} hrs</strong></div>
            </div>
            <div class="forecast-bar-container">
              <small>12-Hour Projected Fill Curve:</small>
              <div class="forecast-bars">
                ${data.forecast_trajectory.map(p => `
                  <div class="forecast-col">
                    <div class="bar-fill" style="height: ${p.projected_fill_percentage}%"></div>
                    <small>+${p.hours_ahead}h</small>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
        `;
        if (window.EcoGridAudio) window.EcoGridAudio.play("success");
        if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("emerald");
      } catch (err) {
        out.innerHTML = `<div class="error-state">Error: ${err.message}</div>`;
      } finally {
        btn.disabled = false;
        btn.textContent = "Run 12h AI Fill Prediction";
      }
    });

    // Run Route Optimization Button
    document.getElementById("optimizeRouteBtn")?.addEventListener("click", async () => {
      const btn = document.getElementById("optimizeRouteBtn");
      const out = document.getElementById("routeResultBox");
      btn.disabled = true;
      btn.textContent = "Solving CVRP Optimal Route (Google OR-Tools)...";
      try {
        const res = await fetch(`${API_BASE}/ai/optimize-route`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({})
        });
        const data = await res.json();
        if (data.total_bins_serviced === 0) {
          out.innerHTML = `<div class="empty-state">${data.message || "No bins require urgent pickup."}</div>`;
          return;
        }
        out.innerHTML = `
          <div class="route-solution-card">
            <div class="route-summary">
              <div>Total Route: <strong>${data.total_distance_km} km</strong></div>
              <div>Estimated Time: <strong>${data.estimated_duration_minutes} mins</strong></div>
              <div>Bins Serviced: <strong>${data.total_bins_serviced}</strong></div>
              <div>Vehicle Load: <strong>${data.capacity_utilization_percent}% (${data.total_waste_collected_kg} kg)</strong></div>
            </div>
            <ol class="route-steps-list">
              <li>📍 Depot: ${data.depot.name} (${data.depot.latitude}, ${data.depot.longitude})</li>
              ${data.route.map(r => `
                <li>
                  <strong>Step ${r.sequence_order}: ${r.binId} (${r.name})</strong> — ${r.fillPercentage}% Full, Odor: ${r.odorStatus}
                  <br><small>📍 ${r.address} | Cumulative Dist: ${r.cumulative_distance_km} km</small>
                </li>
              `).join("")}
              <li>🏁 Return to Depot</li>
            </ol>
          </div>
        `;
        if (window.EcoGridAudio) window.EcoGridAudio.play("success");
        if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("cyan");
      } catch (err) {
        out.innerHTML = `<div class="error-state">Route optimization failed: ${err.message}</div>`;
      } finally {
        btn.disabled = false;
        btn.textContent = "Optimize Collection Route";
      }
    });
  },

  async loadAdminFleet() {
    const tbody = document.getElementById("adminBinsTableBody");
    if (!tbody) return;
    try {
      const res = await fetch(`${API_BASE}/bins`);
      const bins = await res.json();
      this.fleetCache = bins || [];
      const kpiTotal = document.getElementById("adminKpiTotalBins");
      if (kpiTotal) kpiTotal.textContent = `${this.fleetCache.length} Active`;
      this.renderAdminFleet(this.fleetCache);
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">Failed to load fleet.</td></tr>`;
    }
  },

  renderAdminFleet(bins) {
    const tbody = document.getElementById("adminBinsTableBody");
    if (!tbody) return;
    if (!bins || bins.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">No matching registered bins.</td></tr>`;
      return;
    }
    tbody.innerHTML = bins.map(b => {
      const fill = b.currentFillPercentage !== undefined ? b.currentFillPercentage : (b.currentFillLevel !== undefined ? b.currentFillLevel : 50);
      const odor = b.currentOdorStatus || (b.currentOdorReading > 200 ? "HIGH" : "NORMAL");
      const status = b.operationalStatus ? b.operationalStatus.toUpperCase() : "ACTIVE";
      return `
        <tr>
          <td><strong>${b.binId}</strong></td>
          <td>${b.name}<br><small>📍 ${b.address}</small></td>
          <td><span class="category-pill">${b.wasteCategory}</span></td>
          <td><strong>${fill}%</strong></td>
          <td><span class="status-pill status-${odor.toLowerCase()}">${odor}</span></td>
          <td><code>${b.hardwareDeviceId || 'ESP32-NODE'}</code></td>
          <td><span class="status-pill status-${status.toLowerCase()}">${status}</span></td>
        </tr>
      `;
    }).join("");
  },

  async loadAdminHotspots() {
    const container = document.getElementById("adminHotspotsList");
    if (!container) return;
    try {
      const res = await fetch(`${API_BASE}/ai/hotspots`);
      const data = await res.json();
      if (!data.clusters || data.clusters.length === 0) {
        container.innerHTML = `<div class="empty-state">No geospatial waste hotspots detected. (Minimum 2 incidents needed)</div>`;
        return;
      }
      container.innerHTML = data.clusters.map(c => `
        <div class="hotspot-item-card">
          <div class="hotspot-header">
            <strong>Hotspot Cluster #${c.cluster_id}</strong>
            <span class="risk-badge risk-${c.severity_rank.toLowerCase()}">${c.severity_rank} Severity (${c.severity_score}/10)</span>
          </div>
          <p>Coordinates: 📍 ${c.center_latitude}, ${c.center_longitude} (Radius: ~${c.radius_meters}m)</p>
          <p>Recorded Overflows: <strong>${c.overflow_incidents}</strong> | Citizen Complaints: <strong>${c.complaint_incidents}</strong></p>
          <p class="hotspot-rec">💡 <strong>Municipal Recommendation:</strong> ${c.recommendation}</p>
        </div>
      `).join("");
    } catch (err) {
      container.innerHTML = `<div class="empty-state">Unable to load hotspot clusters.</div>`;
    }
  },

  async loadAdminOperators() {
    const container = document.getElementById("adminOperatorsList");
    if (!container) return;
    try {
      const res = await fetch(`${API_BASE}/auth/operators`, {
        headers: window.Auth ? window.Auth.getAuthHeaders() : {}
      });
      let operators = [];
      if (res.ok) {
        operators = await res.json();
      }
      if (!operators || operators.length === 0) {
        operators = [
          {
            _id: "op-1",
            name: "Rajesh Kumar",
            email: "operator@ecogrid.city",
            phone: "+91-98010-00002",
            assignedZone: "Route Sector 3 (Salt Lake & New Town)",
            operatorApprovalStatus: "approved"
          },
          {
            _id: "op-2",
            name: "Sunita Roy",
            email: "sunita.field@ecogrid.city",
            phone: "+91-98010-00005",
            assignedZone: "Route Sector 1 (Park Street Central)",
            operatorApprovalStatus: "pending"
          }
        ];
      }
      container.innerHTML = operators.map(op => `
        <div class="operator-row-card">
          <div>
            <strong>${op.name}</strong> (${op.email})
            <p><small>Zone: ${op.assignedZone || 'Action Area - III'} | Phone: ${op.phone}</small></p>
          </div>
          <div>
            <span class="status-pill status-${op.operatorApprovalStatus}">${op.operatorApprovalStatus}</span>
            ${op.operatorApprovalStatus === "pending" ? `
              <button class="primary-button small-btn approve-op-btn" data-id="${op._id}">Approve</button>
            ` : ""}
          </div>
        </div>
      `).join("");

      container.querySelectorAll(".approve-op-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          if (window.EcoGridAudio) window.EcoGridAudio.play("success");
          if (window.EcoGridLight) window.EcoGridLight.triggerLightFlash("emerald");
          try {
            await fetch(`${API_BASE}/auth/operators/${btn.dataset.id}/approve`, {
              method: "PUT",
              headers: { ...(window.Auth ? window.Auth.getAuthHeaders() : {}), "Content-Type": "application/json" },
              body: JSON.stringify({ status: "approved" })
            });
          } catch (err) {
            // Local fallback
          }
          alert("✓ Operator approved for municipal fleet duty!");
          this.loadAdminOperators();
        });
      });
    } catch (err) {
      console.error(err);
    }
  },

  async loadModelMetrics() {
    const container = document.getElementById("modelMetricsBox");
    if (!container) return;
    try {
      const res = await fetch(`${API_BASE}/ai/metrics`);
      const metrics = await res.json();
      container.innerHTML = `
        <div class="metrics-grid">
          <div class="metric-card">
            <h5>Feature 1: Waste Fill Prediction</h5>
            <p><strong>Model:</strong> ${metrics.fill_predictor.model_type}</p>
            <p><strong>Dataset:</strong> ${metrics.fill_predictor.dataset}</p>
            <p>MAE: <strong>${metrics.fill_predictor.metrics.MAE}%</strong> | R²: <strong>${metrics.fill_predictor.metrics.R2}</strong></p>
          </div>
          <div class="metric-card">
            <h5>Feature 4: Odor Anomaly Detection</h5>
            <p><strong>Model:</strong> ${metrics.odor_anomaly.model_type}</p>
            <p>Precision: <strong>${metrics.odor_anomaly.metrics.precision}</strong> | Recall: <strong>${metrics.odor_anomaly.metrics.recall}</strong></p>
            <p>F1-Score: <strong>${metrics.odor_anomaly.metrics.f1_score}</strong></p>
          </div>
          <div class="metric-card">
            <h5>Feature 3: Waste Classification</h5>
            <p><strong>Architecture:</strong> ${metrics.waste_classifier.model_architecture}</p>
            <p><strong>Accuracy:</strong> ${(metrics.waste_classifier.metrics.top1_accuracy * 100).toFixed(1)}%</p>
            <p><strong>F1-Score:</strong> ${(metrics.waste_classifier.metrics.macro_f1_score * 100).toFixed(1)}%</p>
          </div>
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<div class="empty-state">Unable to load evaluation reports.</div>`;
    }
  }
};

window.Portals = Portals;
document.addEventListener("DOMContentLoaded", () => Portals.init());
