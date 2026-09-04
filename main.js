// Base API URL for currency exchange rates
const BASE_URL = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

// Selecting DOM Elements
const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button[type='submit']");
const fromCurr = document.querySelector("#fromCurrency");
const toCurr = document.querySelector("#toCurrency");
const msg = document.querySelector(".msg");
const amountInput = document.querySelector("#amount");
const rateDisplay = document.querySelector("#rate-display");
const lastUpdated = document.querySelector("#last-updated");
const fromCodeLabel = document.querySelector("#fromCodeLabel");
const historyList = document.querySelector("#history-list");

document.querySelector("#today").textContent = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date());

// 1. Populate the dropdowns dynamically using countryList from codes.js
for (let select of dropdowns) {
  // Clear hardcoded HTML options first
  select.innerHTML = "";

  for (let currCode in countryList) {
    let newOption = document.createElement("option");
    newOption.innerText = currCode;
    newOption.value = currCode;

    // Set default selections (USD for 'From', INR for 'To')
    if (select.name === "fromCurrency" && currCode === "USD") {
      newOption.selected = true;
    } else if (select.name === "toCurrency" && currCode === "INR") {
      newOption.selected = true;
    }
    select.append(newOption);
  }

  // Listen for changes to update the flags dynamically
  select.addEventListener("change", (evt) => {
    updateFlag(evt.target);
    if (evt.target === fromCurr && fromCodeLabel) fromCodeLabel.textContent = fromCurr.value;
    updateExchangeRate();
  });
}

// 2. Function to update the flag image based on selected currency
const updateFlag = (element) => {
  let currCode = element.value;
  let countryCode = countryList[currCode]; // Get country code (e.g., "US", "IN")

  // Handle edge cases where country code might be missing or incorrect
  if (!countryCode) return;

  let img = element.parentElement.querySelector("img");
  img.src = `https://flagsapi.com/${countryCode}/flat/64.png`;
};

// 3. Function to fetch and calculate exchange rates
const updateExchangeRate = async () => {
  let amtVal = amountInput.value;

  // Default to 1 if the input is empty, negative, or 0
  if (amtVal === "" || Number(amtVal) <= 0) {
    amtVal = 1;
    amountInput.value = "1";
  }

  msg.innerText = "Getting exchange rate...";

  try {
    // Fetch exchange rate for the 'from' currency (lowercase required by API)
    const from = fromCurr.value.toLowerCase();
    const to = toCurr.value.toLowerCase();
    const URL = `${BASE_URL}/${from}.json`;

    let response = await fetch(URL);
    if (!response.ok) throw new Error("Network response was not ok");

    let data = await response.json();

    // Get rate from the response object structure
    let rate = data[from]?.[to];
    if (typeof rate !== "number") throw new Error(`Rate unavailable for ${from} to ${to}`);
    let finalAmount = (amtVal * rate).toFixed(2);

    // Update message display
    msg.innerText = `${amtVal} ${fromCurr.value} = ${finalAmount} ${toCurr.value}`;
    rateDisplay.textContent = `1 ${fromCurr.value} = ${Number(rate).toFixed(4)} ${toCurr.value}`;
    lastUpdated.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    saveConversion(amtVal, fromCurr.value, finalAmount, toCurr.value);
  } catch (error) {
    msg.innerText = "Error fetching exchange rate. Please try again.";
    console.error(error);
  }
};

// 4. Conversion history (persisted in localStorage)
const saveConversion = (amount, from, result, to) => {
  const history = JSON.parse(localStorage.getItem("exchange-history") || "[]");
  history.unshift({ amount, from, result, to });
  localStorage.setItem("exchange-history", JSON.stringify(history.slice(0, 4)));
  renderHistory();
};

const renderHistory = () => {
  const history = JSON.parse(localStorage.getItem("exchange-history") || "[]");
  if (!history.length) {
    historyList.innerHTML = '<p class="empty-history">Your recent conversions will appear here.</p>';
    return;
  }
  historyList.innerHTML = history
    .map(
      (item) =>
        `<div class="history-item"><div><strong>${item.amount} ${item.from}</strong><small>Converted just now</small></div><span>${item.result} ${item.to}</span></div>`
    )
    .join("");
};

// 5. Quick amount buttons
document.querySelectorAll(".quick-amount").forEach((button) => {
  button.addEventListener("click", () => {
    amountInput.value = button.dataset.amount;
    updateExchangeRate();
  });
});

// 6. Copy result to clipboard
document.querySelector("#copy-result").addEventListener("click", async () => {
  if (!msg.textContent || msg.textContent.includes("Getting")) return;
  await navigator.clipboard.writeText(msg.textContent);
  const icon = document.querySelector("#copy-result i");
  icon.className = "fa-solid fa-check";
  setTimeout(() => {
    icon.className = "fa-regular fa-copy";
  }, 1400);
});

// 7. Clear history
document.querySelector("#clear-history").addEventListener("click", () => {
  localStorage.removeItem("exchange-history");
  renderHistory();
});

renderHistory();

// 8. Event listeners for page load and form submission
btn.addEventListener("click", (evt) => {
  evt.preventDefault(); // Stop page from refreshing on form submit
  updateExchangeRate();
});

window.addEventListener("load", () => {
  updateExchangeRate();
});

// 9. Swap currencies
const swapIcon = document.querySelector("#swap-icon");

swapIcon.addEventListener("click", () => {
  // Temporary variable to hold the 'From' value during the swap
  let tempCode = fromCurr.value;

  // Swap the dropdown selections
  fromCurr.value = toCurr.value;
  toCurr.value = tempCode;

  // Update both flags to match the new selections
  updateFlag(fromCurr);
  updateFlag(toCurr);
  if (fromCodeLabel) fromCodeLabel.textContent = fromCurr.value;

  // Automatically recalculate the rate after swapping
  updateExchangeRate();
});