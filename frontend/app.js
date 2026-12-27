const API = "http://localhost:5000/api";
const $ = (id) => document.getElementById(id);

function setStatus(element, text, type = "neutral") {
  if (!element) return;
  element.textContent = text;
  element.className = `status ${type}`;
}

function displayNumber(value, digits = 1) {
  if (value === null || value === undefined || value === "") return "--";
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(digits) : "--";
}

function fillType(value) {
  if (value >= 90) return ["FULL", "bad"];
  if (value >= 70) return ["ALMOST FULL", "warn"];
  if (value >= 40) return ["MEDIUM", "warn"];
  return ["LOW", "good"];
}

function updateActionAlert(data) {
  const alertCard = $("actionAlert");
  const fill = Number(data.fillPercentage);
  const hasFill = data.fillPercentage !== null && data.fillPercentage !== undefined &&
    data.fillPercentage !== "" && Number.isFinite(fill);
  const fillHigh = hasFill && fill >= 80;
  const odorHigh = String(data.odorStatus || "").toUpperCase() === "HIGH";

  alertCard.className = "action-alert";
  if (fillHigh && odorHigh) {
    alertCard.classList.add("critical");
    $("actionIcon").textContent = "!";
    $("actionTitle").textContent = "Pickup + cleaning required";
    $("actionMessage").textContent = "The bin is highly filled and odor is high. Collect the garbage and take the bin for cleaning.";
    $("actionMeta").textContent = `Fill level: ${Math.round(fill)}% · Odor: HIGH`;
  } else if (fillHigh) {
    alertCard.classList.add("warning");
    $("actionIcon").textContent = "↑";
    $("actionTitle").textContent = "Garbage pickup required";
    $("actionMessage").textContent = "The dustbin has reached the 80% fill threshold. Arrange garbage collection.";
    $("actionMeta").textContent = `Fill level: ${Math.round(fill)}% · Odor: ${data.odorStatus || "Unknown"}`;
  } else if (odorHigh) {
    alertCard.classList.add("warning");
    $("actionIcon").textContent = "♨";
    $("actionTitle").textContent = "Cleaning required";
    $("actionMessage").textContent = "Odor level is high. Take the dustbin for cleaning even if it is not full.";
    $("actionMeta").textContent = `Fill level: ${hasFill ? `${Math.round(fill)}%` : "--"} · Odor: HIGH`;
  } else {
    alertCard.classList.add("normal");
    $("actionIcon").textContent = "✓";
    $("actionTitle").textContent = "All systems normal";
    $("actionMessage").textContent = "No pickup or cleaning action is required right now. EcoGrid is monitoring the bin.";
    $("actionMeta").textContent = `Fill level: ${hasFill ? `${Math.round(fill)}%` : "--"} · Odor: ${data.odorStatus || "Unknown"}`;
  }
}

async function loadLatest() {
  try {
    const response = await fetch(`${API}/sensors/latest`);
    if (!response.ok) throw new Error("Could not get sensor data");
    const result = await response.json();
    const d = result.data ?? result;
    updateActionAlert(d);

    if (d.fillPercentage !== null && d.fillPercentage !== undefined && d.fillPercentage !== "") {
      const fill = Math.max(0, Math.min(100, Number(d.fillPercentage)));
      $("fillValue").textContent = Number.isFinite(fill) ? Math.round(fill) : "--";
      $("fillBar").style.width = `${Number.isFinite(fill) ? fill : 0}%`;
      const [label, type] = fillType(fill);
      $("fillStatus").textContent = d.garbageStatus || label;
      $("fillStatus").style.color = type === "bad" ? "#ff9ca2" : type === "warn" ? "#ffdc9c" : "#8de4ad";
    } else {
      $("fillValue").textContent = "--";
      $("fillBar").style.width = "0%";
      $("fillStatus").textContent = "Waiting for valid reading";
    }

    $("gasValue").textContent = d.gasValue ?? "--";
    const odor = String(d.odorStatus || "Unknown").toUpperCase();
    setStatus($("odorStatus"), odor, odor === "HIGH" ? "bad" : odor === "NORMAL" ? "good" : "neutral");

    $("lidStatus").textContent = d.lidStatus || "--";
    setStatus($("lidBadge"), d.lidStatus || "Unknown",
      d.lidStatus === "OPEN" ? "warn" : d.lidStatus === "CLOSED" ? "good" : "neutral");

    $("personDistance").textContent = displayNumber(d.personDistance);
    $("garbageDistance").textContent = displayNumber(d.garbageDistance);

    const gpsAvailable = d.gpsValid === true &&
      Number.isFinite(Number(d.latitude)) && Number.isFinite(Number(d.longitude)) &&
      d.latitude !== null && d.latitude !== undefined && d.longitude !== null && d.longitude !== undefined;
    $("latitude").textContent = gpsAvailable ? displayNumber(d.latitude, 6) : "--";
    $("longitude").textContent = gpsAvailable ? displayNumber(d.longitude, 6) : "--";
    $("satellites").textContent = d.satellites ?? "--";
    $("altitude").textContent = displayNumber(d.altitude);
    setStatus($("gpsBadge"), gpsAvailable ? "GPS FIX" : "Searching", gpsAvailable ? "good" : "neutral");

    const map = $("mapLink");
    if (gpsAvailable) {
      map.href = `https://www.google.com/maps?q=${d.latitude},${d.longitude}`;
      map.classList.remove("disabled");
    } else {
      map.href = "#";
      map.classList.add("disabled");
    }

    $("updatedAt").textContent = d.receivedAt ? new Date(d.receivedAt).toLocaleString() : "Just received";
    $("connectionText").textContent = "Live data received";
    $("connectionDot").className = "dot live";
  } catch (error) {
    $("connectionText").textContent = "Backend disconnected";
    $("connectionDot").className = "dot gray";
    $("fillStatus").textContent = error.message;
    $("actionAlert").className = "action-alert warning";
    $("actionIcon").textContent = "…";
    $("actionTitle").textContent = "Waiting for sensor connection";
    $("actionMessage").textContent = "The dashboard will show pickup and cleaning recommendations when sensor data is available.";
    $("actionMeta").textContent = "No live sensor reading";
  }
}

async function loadHistory() {
  const tbody = $("historyBody");
  try {
    const response = await fetch(`${API}/sensors/history?limit=12`);
    if (!response.ok) throw new Error("History request failed");
    const result = await response.json();
    const rows = Array.isArray(result) ? result : (result.data || []);
    tbody.replaceChildren();

    if (!rows.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.className = "empty-cell";
      td.textContent = "No readings yet.";
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    rows.forEach((d) => {
      const tr = document.createElement("tr");
      const values = [
        d.receivedAt ? new Date(d.receivedAt).toLocaleString() : "--",
        d.fillPercentage == null ? "--" : `${Math.round(Number(d.fillPercentage))}%`,
        d.gasValue ?? "--", d.odorStatus || "--", d.lidStatus || "--"
      ];
      values.forEach((value) => {
        const td = document.createElement("td");
        td.textContent = value;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  } catch (error) {
    tbody.replaceChildren();
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.className = "empty-cell";
    td.textContent = "Could not load history. Check your backend connection.";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }
}

$("pickupForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const message = $("formMessage");
  const payload = Object.fromEntries(new FormData(form).entries());
  message.textContent = "Submitting request...";
  button.disabled = true;

  try {
    const response = await fetch(`${API}/pickups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Request failed");
    message.textContent = "✓ " + (result.message || "Pickup request submitted!");
    form.reset();
  } catch (error) {
    message.textContent = error.message || "Could not submit request. Please try again.";
  } finally {
    button.disabled = false;
  }
});

$("refreshBtn").addEventListener("click", async () => {
  const button = $("refreshBtn");
  button.disabled = true;
  await Promise.all([loadHistory(), loadLatest()]);
  button.disabled = false;
});

const menuToggle = $("menuToggle");
menuToggle?.addEventListener("click", () => {
  const isOpen = $("sidebar").classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    $("sidebar").classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });
document.querySelectorAll(".reveal").forEach((section, index) => {
  section.style.transitionDelay = `${Math.min(index * 65, 260)}ms`;
  revealObserver.observe(section);
});

loadLatest();
loadHistory();
setInterval(loadLatest, 2000);
setInterval(loadHistory, 15000);