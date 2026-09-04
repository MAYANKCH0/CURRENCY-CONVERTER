// Base API URL for currency exchange rates
const BASE_URL = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

// Selecting DOM Elements
const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector("#fromCurrency");
const toCurr = document.querySelector("#toCurrency");
const msg = document.querySelector(".msg");
const amountInput = document.querySelector("#amount");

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
  if (amtVal === "" || amtVal < 1) {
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
    let rate = data[from][to];
    let finalAmount = (amtVal * rate).toFixed(2);

    // Update message display
    msg.innerText = `${amtVal} ${fromCurr.value} = ${finalAmount} ${toCurr.value}`;
  } catch (error) {
    msg.innerText = "Error fetching exchange rate. Please try again.";
    console.error(error);
  }
};

// 4. Event Listeners for Page Load and Form Submission
btn.addEventListener("click", (evt) => {
  evt.preventDefault(); // Stop page from refreshing on form submit
  updateExchangeRate();
});

window.addEventListener("load", () => {
  updateExchangeRate();
});

// Select the swap icon
const swapIcon = document.querySelector("#swap-icon");

// Add click event listener for swapping
swapIcon.addEventListener("click", () => {
  // Temporary variable to hold the 'From' value during the swap
  let tempCode = fromCurr.value;
  
  // Swap the dropdown selections
  fromCurr.value = toCurr.value;
  toCurr.value = tempCode;

  // Update both flags to match the new selections
  updateFlag(fromCurr);
  updateFlag(toCurr);

  // Automatically recalculate the rate after swapping
  updateExchangeRate();
});