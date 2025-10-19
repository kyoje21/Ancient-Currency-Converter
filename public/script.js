const overlay = document.getElementById("overlay");
const civGrid = document.getElementById("civGrid");
let mode = "modern-to-historical";
let latestData = [];

const modeBtn = document.getElementById("modeBtn");

modeBtn.addEventListener("click", () => {
  mode = mode === "modern-to-historical" ? "historical-to-modern" : "modern-to-historical";

  if (mode === "modern-to-historical") {
    modeBtn.textContent = "Modern → Historical";
    modeBtn.style.backgroundColor = "#1e3a8a"; // blue
    modeBtn.style.color = "#e2f0ff";
    modeBtn.style.borderColor = "#395ab3";
  } else {
    modeBtn.textContent = "Historical → Modern";
    modeBtn.style.backgroundColor = "#b88a2a"; // gold
    modeBtn.style.color = "#1b1f2f";
    modeBtn.style.borderColor = "#d7b56d";
  }
});


async function convert() {
  const currency = document.getElementById("currency").value;
  const amount = Number(document.getElementById("amount").value);
  const status = document.getElementById("status");

  // status.textContent = "Fetching…";
  overlay.classList.remove("hidden");
  civGrid.innerHTML = "";

  try {
    const res = await fetch(`/api/convert?currency=${currency}&amount=${amount}&mode=${mode}`);
    const data = await res.json();
    latestData = data.results || [];

    if (latestData.length === 0) {
      civGrid.innerHTML = "<p class='text-gray-600 col-span-full'>No results found.</p>";
    } else {
      latestData.forEach((r) => {
        const card = document.createElement("div");
        card.className = "flip-card w-full h-48 cursor-pointer";
      
        // fallback image if missing
        const imageSrc = r.image || `images/leaders/default.webp`;
      
        card.innerHTML = `
          <div class="flip-inner">
            <div class="flip-front bg-white border rounded-lg shadow flex flex-col items-center justify-center p-3">
            <div class="w-16 h-16 rounded-full mb-2 flex items-center justify-center bg-transparent">
            <img src="${imageSrc}" 
                 alt="${r.leader || r.name}" 
                 class="w-20 h-20 object-cover rounded-full">
          </div>
          
       
       
              <h3 class="font-semibold text-center text-sm">${r.name}</h3>
              <p class="text-xs text-indigo-300 mt-3">${r.year_range || ""}</p>
            </div>
      
            <div class="flip-back bg-indigo-600 text-white rounded-lg shadow flex flex-col items-center justify-between p-4 text-center">
              <div>
                <h3 class="text-sm font-medium mb-2 text-indigo-200">${r.name}</h3>
                <p class="text-lg font-bold mb-1">${getResultText(r)}</p>
                <p class="italic text-indigo-100 text-sm">${r.note || ""}</p>
              </div>
            </div>
          </div>
        `;
      
        card.addEventListener("click", () => card.classList.toggle("flipped"));
        civGrid.appendChild(card);
      });
      
    }
    // status.textContent = `Fetched ${latestData.length} civilizations.`;
  } catch (err) {
    console.error(err);
    status.textContent = "Error: " + err.message;
  } finally {
    overlay.classList.add("hidden");
  }
}

function getResultText(r) {
  let value = null;

  if (r.units_equivalent !== null && r.units_equivalent !== undefined) {
    value = r.units_equivalent;
    if (value < 1) value = Number(value.toFixed(2));        // <1 → 2 decimals
    else if (value >= 100) value = Math.round(value);       // >100 → whole
    else value = Number(value.toFixed(2));                  // 1–99 → up to 2 decimals
    return `${r.input_amount} ${r.input_currency} ≈ ${value} ${r.unit}`;
  } 
  else if (r.amount_in_target_currency !== null && r.amount_in_target_currency !== undefined) {
    value = r.amount_in_target_currency;
    if (value < 1) value = Number(value.toFixed(2));
    else if (value >= 100) value = Math.round(value);
    else value = Number(value.toFixed(2));
    return `${r.input_historical_amount} ${r.unit} ≈ ${value} ${r.target_currency}`;
  } 
  else {
    return "No data available";
  }
}


document.getElementById("convertBtn").addEventListener("click", convert);
