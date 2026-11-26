// ===== DriveEasy - Vehicle Rental Platform =====

// ---------- 1. DATA ----------
const icons = { Car: "🚗", Bike: "🏍️", Scooter: "🛵" };

// Starting list of vehicles (an array of objects)
const defaultVehicles = [
  { id: 1, name: "Maruti Swift",          type: "Car",     price: 1500, available: true,  icon: icons.Car },
  { id: 2, name: "Hyundai Creta",         type: "Car",     price: 2500, available: true,  icon: icons.Car },
  { id: 3, name: "Royal Enfield Classic", type: "Bike",    price: 900,  available: true,  icon: icons.Bike },
  { id: 4, name: "Yamaha R15",            type: "Bike",    price: 800,  available: false, icon: icons.Bike },
  { id: 5, name: "Honda Activa",          type: "Scooter", price: 500,  available: true,  icon: icons.Scooter },
  { id: 6, name: "TVS Jupiter",           type: "Scooter", price: 450,  available: true,  icon: icons.Scooter }
];

// Read saved data from Local Storage (use the fallback if nothing is saved)
function load(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error("Could not read " + key, error);
    return fallback;
  }
}

// Save data into Local Storage so it stays after the page is refreshed
function save() {
  localStorage.setItem("vehicles", JSON.stringify(vehicles));
  localStorage.setItem("bookings", JSON.stringify(bookings));
}

let vehicles = load("vehicles", defaultVehicles);
let bookings = load("bookings", []);

// ---------- 2. PAGE ELEMENTS ----------
const filterBox     = document.getElementById("filter");
const vehicleList   = document.getElementById("vehicleList");
const vehicleSelect = document.getElementById("vehicleSelect");
const bookingForm   = document.getElementById("bookingForm");
const startInput    = document.getElementById("startDate");
const endInput      = document.getElementById("endDate");
const estimate      = document.getElementById("estimate");
const message       = document.getElementById("message");
const bookingRows   = document.getElementById("bookingRows");
const fleetRows     = document.getElementById("fleetRows");
const stats         = document.getElementById("stats");
const addForm       = document.getElementById("addForm");

// ---------- 3. HELPER FUNCTIONS ----------

// Today's date as YYYY-MM-DD (same format as the date input)
function today() {
  return new Date().toLocaleDateString("en-CA");
}

// Number of rental days (both pick-up and return day are counted)
function countDays(start, end) {
  return (new Date(end) - new Date(start)) / 86400000 + 1;
}

// A vehicle is free if no active booking overlaps the chosen dates
function isFree(vehicleId, start, end) {
  return !bookings.some(b =>
    b.vehicleId === vehicleId && !b.cancelled && start <= b.end && end >= b.start
  );
}

// Rental status is worked out from the dates
function bookingStatus(b) {
  if (b.cancelled) return "Cancelled";
  const now = today();
  if (now < b.start) return "Upcoming";
  if (now <= b.end) return "Ongoing";
  return "Completed";
}

// Show a notification message (green = good, red = error)
function say(text, good) {
  message.textContent = text;
  message.className = good ? "ok" : "bad";
}

// ---------- 4. SHOW DATA ON THE PAGE ----------

// Vehicle cards (filter + map)
function showVehicles() {
  const type = filterBox.value;
  const list = vehicles.filter(v => type === "all" || v.type === type);

  vehicleList.innerHTML = list.map(v => `
    <article class="card ${v.available ? "" : "off"}">
      <div class="icon">${v.icon}</div>
      <h3>${v.name}</h3>
      <p>${v.type}</p>
      <p class="price">₹${v.price}</p>
      <p>${v.available ? "Available" : "Under maintenance"}</p>
      <button class="btn" data-id="${v.id}" ${v.available ? "" : "disabled"}>Book now</button>
    </article>`).join("");

  // Session Storage remembers the filter only until the tab is closed
  sessionStorage.setItem("filter", type);
}

// Dropdown in the booking form (only available vehicles)
function fillSelect() {
  vehicleSelect.innerHTML = vehicles
    .filter(v => v.available)
    .map(v => `<option value="${v.id}">${v.name} - ₹${v.price}/day</option>`)
    .join("");
}

// Booking history table
function showBookings() {
  if (bookings.length === 0) {
    bookingRows.innerHTML = `<tr><td colspan="7">No bookings yet. Pick a vehicle to get started.</td></tr>`;
    return;
  }
  bookingRows.innerHTML = bookings.map(b => `
    <tr>
      <td>${b.vehicleName}</td>
      <td>${b.customer}</td>
      <td>${b.start}</td>
      <td>${b.end}</td>
      <td>₹${b.total}</td>
      <td>${bookingStatus(b)}</td>
      <td>${b.cancelled ? "-" : `<button class="btn small" data-cancel="${b.id}">Cancel</button>`}</td>
    </tr>`).join("");
}

// Admin: fleet table
function showFleet() {
  fleetRows.innerHTML = vehicles.map(v => `
    <tr>
      <td>${v.name}</td>
      <td>${v.type}</td>
      <td>₹${v.price}</td>
      <td>${v.available ? "Available" : "Under maintenance"}</td>
      <td><button class="btn small" data-toggle="${v.id}">
        ${v.available ? "Send for maintenance" : "Mark available"}</button></td>
    </tr>`).join("");
}

// Admin: summary numbers (filter + reduce)
function showStats() {
  const active = bookings.filter(b => !b.cancelled);
  const revenue = active.reduce((sum, b) => sum + b.total, 0);
  const freeCount = vehicles.filter(v => v.available).length;

  stats.innerHTML = `
    <div><strong>${active.length}</strong>Active bookings</div>
    <div><strong>₹${revenue}</strong>Total revenue</div>
    <div><strong>${freeCount} / ${vehicles.length}</strong>Vehicles available</div>`;
}

// Update everything on the page
function refresh() {
  showVehicles();
  fillSelect();
  showBookings();
  showFleet();
  showStats();
  updateEstimate();
}

// Live price shown before booking
function updateEstimate() {
  const vehicle = vehicles.find(item => item.id === Number(vehicleSelect.value));
  if (vehicle && startInput.value && endInput.value && endInput.value >= startInput.value) {
    estimate.textContent = "Estimated cost: ₹" + countDays(startInput.value, endInput.value) * vehicle.price;
  } else {
    estimate.textContent = "";
  }
}

// ---------- 5. EVENTS ----------

filterBox.addEventListener("change", showVehicles);
vehicleSelect.addEventListener("change", updateEstimate);
startInput.addEventListener("change", updateEstimate);
endInput.addEventListener("change", updateEstimate);

// "Book now" button on a card: choose that vehicle in the form
vehicleList.addEventListener("click", function (e) {
  if (e.target.dataset.id) {
    vehicleSelect.value = e.target.dataset.id;
    updateEstimate();
    document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
  }
});

// Booking form with validation
bookingForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name  = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const start = startInput.value;
  const end   = endInput.value;
  const id    = Number(vehicleSelect.value);
  const vehicle = vehicles.find(item => item.id === id);

  // Regular expressions: name = letters and spaces, phone = 10 digits starting with 6-9
  if (!/^[A-Za-z ]{3,}$/.test(name))  return say("Name must have at least 3 letters (no numbers or symbols).", false);
  if (!/^[6-9]\d{9}$/.test(phone))    return say("Enter a valid 10-digit phone number.", false);
  if (!vehicle)                       return say("No vehicle is available right now.", false);
  if (start < today())                return say("Pick-up date cannot be in the past.", false);
  if (end < start)                    return say("Return date must be on or after the pick-up date.", false);
  if (!isFree(id, start, end))        return say("This vehicle is already booked for those dates. Try other dates.", false);

  const total = countDays(start, end) * vehicle.price;

  bookings.push({
    id: Date.now(),
    vehicleId: id,
    vehicleName: vehicle.name,
    customer: name,
    start: start,
    end: end,
    total: total,
    cancelled: false
  });

  save();
  bookingForm.reset();
  refresh();
  say("Booking confirmed for " + vehicle.name + ". Total: ₹" + total, true);
});

// Cancel a booking
bookingRows.addEventListener("click", function (e) {
  const id = Number(e.target.dataset.cancel);
  if (id && confirm("Cancel this booking?")) {
    bookings.find(b => b.id === id).cancelled = true;
    save();
    refresh();
  }
});

// Admin: switch a vehicle between available and maintenance
fleetRows.addEventListener("click", function (e) {
  const id = Number(e.target.dataset.toggle);
  if (id) {
    const vehicle = vehicles.find(v => v.id === id);
    vehicle.available = !vehicle.available;
    save();
    refresh();
  }
});

// Admin: add a new vehicle
addForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name  = document.getElementById("newName").value.trim();
  const type  = document.getElementById("newType").value;
  const price = Number(document.getElementById("newPrice").value);

  if (!/^[A-Za-z0-9 ]{3,30}$/.test(name)) {
    alert("Vehicle name must be 3-30 letters or numbers.");
    return;
  }

  vehicles.push({ id: Date.now(), name: name, type: type, price: price, available: true, icon: icons[type] });
  save();
  addForm.reset();
  refresh();
});

// ---------- 6. START ----------
filterBox.value = sessionStorage.getItem("filter") || "all";
startInput.min = today();
endInput.min = today();
document.getElementById("year").textContent = new Date().getFullYear();
refresh();
