let goal = 0;
let consumed = 0;
let foods = [];

// Food data per 100g OR per piece
const mealFoods = {
  Breakfast: [
    { name: "Idli", cal: 68, unit: "piece" },
    { name: "Dosa", cal: 150, unit: "piece" },
    { name: "Upma", cal: 120, unit: "gram" },
    { name: "Poha", cal: 130, unit: "gram" },
    { name: "Pongal", cal: 160, unit: "gram" }
  ],

  Lunch: [
    { name: "Rice", cal: 89, unit: "gram" },
    { name: "Dal", cal: 116, unit: "gram" },
    { name: "Roti", cal: 120, unit: "piece" },
    { name: "Paneer Curry", cal: 265, unit: "gram" },
    { name: "Curd Rice", cal: 140, unit: "gram" }
  ],

  Dinner: [
    { name: "Chapati", cal: 120, unit: "piece" },
    { name: "Veg Curry", cal: 180, unit: "gram" },
    { name: "Soup", cal: 75, unit: "gram" },
    { name: "Salad", cal: 50, unit: "gram" },
    { name: "Khichdi", cal: 110, unit: "gram" }
  ],

  Snacks: [
    { name: "Banana", cal: 89, unit: "piece" },
    { name: "Peanuts", cal: 567, unit: "gram" },
    { name: "Corn", cal: 96, unit: "gram" },
    { name: "Sprouts", cal: 120, unit: "gram" },
    { name: "Apple", cal: 52, unit: "piece" }
  ]
};

const mealSelect = document.getElementById("meal-type");
const foodSelect = document.getElementById("food-select");
const quantityInput = document.getElementById("quantity");
const goalInput = document.getElementById("goal-input");

const goalText = document.getElementById("goal");
const consumedText = document.getElementById("consumed");
const remainingText = document.getElementById("remaining");
const progressBar = document.getElementById("progress");
const foodList = document.getElementById("food-list");

// Load foods
function loadFoods() {
  const selectedMeal = mealSelect.value;
  const foodArray = mealFoods[selectedMeal];

  foodSelect.innerHTML = "";

  foodArray.forEach((food) => {
    const option = document.createElement("option");

    option.value = JSON.stringify(food);

    option.textContent =
      food.unit === "piece"
        ? `${food.name} (${food.cal} cal / piece)`
        : `${food.name} (${food.cal} cal / 100g)`;

    foodSelect.appendChild(option);
  });

  updateQuantityPlaceholder();
}

// Update quantity placeholder
function updateQuantityPlaceholder() {
  const selectedFood = JSON.parse(foodSelect.value);

  if (selectedFood.unit === "piece") {
    quantityInput.placeholder = "Quantity (pieces)";
  } else {
    quantityInput.placeholder = "Quantity (grams)";
  }
}

// Update summary
function updateSummary() {
  goalText.textContent = Math.round(goal);
  consumedText.textContent = Math.round(consumed);
  remainingText.textContent = Math.round(goal - consumed);

  let percent = 0;
  if (goal > 0) {
    percent = (consumed / goal) * 100;
  }

  if (percent > 100) percent = 100;

  progressBar.style.width = percent + "%";
  progressBar.textContent = Math.round(percent) + "%";
}

// Display foods
function displayFoods() {
  foodList.innerHTML = "";

  if (foods.length === 0) {
    foodList.innerHTML = `<p class="empty-text">No food items added yet.</p>`;
    return;
  }

  foods.forEach((food) => {
    const div = document.createElement("div");
    div.className = "food-item";

 div.innerHTML = `
  <strong>${food.meal}</strong> - ${food.name}<br>
  Quantity: ${food.grams} ${food.unit === "piece" ? "pcs" : "g"} | Calories: ${food.cal} cal
`;

    foodList.appendChild(div);
  });
}

// Set goal
document.getElementById("set-goal-btn").addEventListener("click", () => {
  const enteredGoal = Number(goalInput.value);

  if (enteredGoal <= 0) {
    alert("Please enter a valid calorie goal.");
    return;
  }

goal = enteredGoal;
updateSummary();
saveUserData();   // ✅ ADD HERE
goalInput.value = "";
});

// Add food
document.getElementById("add-food-btn").addEventListener("click", () => {
  const meal = mealSelect.value;
  const foodData = JSON.parse(foodSelect.value);
  const grams = Number(quantityInput.value);

  if (grams <= 0) {
    alert("Please enter a valid quantity.");
    return;
  }

  let calories = 0;

  if (foodData.unit === "piece") {
    calories = foodData.cal * grams;
  } else {
    calories = (foodData.cal * grams) / 100;
  }

  foods.push({
    meal: meal,
    name: foodData.name,
    grams: grams,
    unit: foodData.unit,
    cal: Math.round(calories)
  });

  consumed += calories;

  displayFoods();
  updateSummary();
  saveUserData();

  quantityInput.value = "";

  if (goal > 0 && consumed > goal) {
    alert("You have exceeded your calorie goal!");
  }
});

// BMI
const bmiBtn = document.getElementById("bmi-btn");
const bmiResult = document.getElementById("bmi-result");
const bmiStatus = document.getElementById("bmi-status");
const bmiAdvice = document.getElementById("bmi-advice");

bmiBtn.addEventListener("click", () => {
  const height = Number(document.getElementById("height").value);
  const weight = Number(document.getElementById("weight").value);

  if (height <= 0 || weight <= 0) {
    alert("Please enter valid height and weight.");
    return;
  }

  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);

  bmiResult.textContent = bmi.toFixed(1);

  let status = "";
  let advice = "";
  let mealPlan = {};

  bmiStatus.className = "fw-semibold";

  // 💪 UNDERWEIGHT → WEIGHT GAIN PLAN
  if (bmi < 18.5) {
    status = "Underweight";
    bmiStatus.classList.add("bmi-underweight");

    advice = "You need a weight gain diet (high calorie + high protein). Eat frequently.";

    mealPlan = {
      breakfast: "🥞 2 Dosa / 3 Idli + Peanut chutney + 🥛 Milk + 🍌 Banana",
      lunch: "🍚 Rice + Dal + Paneer Curry + Curd + 🧈 Ghee",
      dinner: "🍲 2–3 Chapati + Veg Curry + Paneer / Eggs",
      snacks: "🥜 Peanuts + Banana Shake / Dry fruits / Boiled eggs"
    };

    // Optional: auto set higher calorie goal
    if (goal === 0) {
      goal = 2500;
      updateSummary();
    }
  }

  // ⚖️ NORMAL
  else if (bmi < 24.9) {
    status = "Normal weight";
    bmiStatus.classList.add("bmi-normal");

    advice = "Maintain your diet and stay active.";

    mealPlan = {
      breakfast: "🥗 Idli + Sambar + Fruit",
      lunch: "🍚 Rice + Dal + Veg Curry + Curd",
      dinner: "🍲 Chapati + Veg Curry",
      snacks: "🍎 Apple + Sprouts"
    };
  }

  // 🔻 OVERWEIGHT
  else if (bmi < 29.9) {
    status = "Overweight";
    bmiStatus.classList.add("bmi-overweight");

    advice = "Reduce calories and exercise regularly.";

    mealPlan = {
      breakfast: "🥗 Upma (less oil) + Green Tea",
      lunch: "🍚 Small portion Rice + Dal + Salad",
      dinner: "🥣 Soup + Salad",
      snacks: "🌽 Corn / Sprouts"
    };
  }

  // 🚨 OBESE
  else {
    status = "Obese";
    bmiStatus.classList.add("bmi-obese");

    advice = "Follow strict diet control and regular exercise.";

    mealPlan = {
      breakfast: "🥣 Oats / Light Upma",
      lunch: "🥗 Salad + Dal (low rice)",
      dinner: "🍲 Soup only",
      snacks: "🥒 Fruits / Sprouts"
    };
  }

  // ===== DISPLAY RESULT =====
  bmiStatus.textContent = status;
  bmiAdvice.textContent = advice;

  // ===== DISPLAY MEAL PLAN =====
  const dietBox = document.getElementById("diet-plan-box");
  const dietPlanDiv = document.getElementById("diet-plan");

  dietPlanDiv.innerHTML = `
    <p><strong>Breakfast:</strong> ${mealPlan.breakfast}</p>
    <p><strong>Lunch:</strong> ${mealPlan.lunch}</p>
    <p><strong>Dinner:</strong> ${mealPlan.dinner}</p>
    <p><strong>Snacks:</strong> ${mealPlan.snacks}</p>
  `;

  dietBox.style.display = "block";
});

// Feature click interaction
const featureCards = document.querySelectorAll(".feature-card");

featureCards.forEach((card) => {
  card.style.cursor = "pointer";

  card.addEventListener("click", () => {
    featureCards.forEach(c => c.classList.remove("feature-active"));
    card.classList.add("feature-active");

    const heightInput = document.getElementById("height");

    if (card.id === "feature-bmi") {
      document.getElementById("bmi").scrollIntoView({ behavior: "smooth" });
      heightInput.focus();
    } else {
      document.getElementById("tracker").scrollIntoView({ behavior: "smooth" });

      if (card.id === "feature-goal") {
        goalInput.focus();
      } else if (card.id === "feature-meals") {
        foodSelect.focus();
      } else if (card.id === "feature-progress") {
        quantityInput.focus();
      }
    }
  });
});

// Init
mealSelect.addEventListener("change", loadFoods);
foodSelect.addEventListener("change", updateQuantityPlaceholder);

loadFoods();
updateSummary();
displayFoods();

// Footer email
const footerBtn = document.getElementById("footer-send-btn");
const footerEmail = document.getElementById("footer-email");

footerBtn.addEventListener("click", () => {
  const emailValue = footerEmail.value.trim();

  if (emailValue === "") {
    alert("Please enter your email.");
    return;
  }

  if (!emailValue.includes("@") || !emailValue.includes(".")) {
    alert("Please enter a valid email address.");
    return;
  }

  alert("Thank you! We'll get in touch with you soon.");
  footerEmail.value = "";
});
// AUTH SYSTEM
const authSection = document.getElementById("auth-section");
const mainSite = document.getElementById("main-site");

const authBtn = document.getElementById("auth-btn");
const toggleLink = document.getElementById("toggle-link");
const toggleText = document.getElementById("toggle-text");
const authTitle = document.getElementById("auth-title");
const nameField = document.getElementById("auth-name");

let isSignup = false;

// Check login on page load
/*if (localStorage.getItem("isLoggedIn") === "true") {
  const user = localStorage.getItem("currentUser");

  if (user) {
    authSection.style.display = "none";
    mainSite.style.display = "block";

    loadUserData();
    showYesterdaySummary();
  }
}*/

// Always show login page when website opens
authSection.style.display = "flex";
mainSite.style.display = "none";

// Toggle Login / Signup
toggleLink.addEventListener("click", () => {
  isSignup = !isSignup;

  if (isSignup) {
    authTitle.textContent = "Sign Up";
    authBtn.textContent = "Sign Up";
    nameField.style.display = "block";
    toggleText.textContent = "Already have account?";
    toggleLink.textContent = "Login";
  } else {
    authTitle.textContent = "Login";
    authBtn.textContent = "Login";
    nameField.style.display = "none";
    toggleText.textContent = "Don't have account?";
    toggleLink.textContent = "Sign Up";
  }
});

//lobin
authBtn.addEventListener("click", () => {
  const name = document.getElementById("auth-name").value;
  const email = document.getElementById("auth-email").value;
  const password = document.getElementById("auth-password").value;

  if (!email || !password || (isSignup && !name)) {
    alert("Please fill all fields");
    return;
  }

  // ===== SIGNUP =====
  if (isSignup) {
    let users = JSON.parse(localStorage.getItem("caloriexUsers")) || [];

    const exists = users.find(u => u.email === email);

    if (exists) {
      alert("User already exists. Please login.");
      return;
    }

    const newUser = { name, email, password };
    users.push(newUser);

    localStorage.setItem("caloriexUsers", JSON.stringify(users));

    alert("Signup successful! Please login.");
    toggleLink.click();
  }

  // ===== LOGIN =====
  else {
    const users = JSON.parse(localStorage.getItem("caloriexUsers")) || [];

    const foundUser = users.find(
      u => u.email === email && u.password === password
    );

    if (!foundUser) {
      alert("Invalid credentials");
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify(foundUser));
    localStorage.setItem("isLoggedIn", "true");

    authSection.style.display = "none";
mainSite.style.display = "block";

// 🔥 CLEAR OLD USER DATA FIRST
goal = 0;
consumed = 0;
foods = [];

updateSummary();
displayFoods();

// ✅ NOW LOAD CURRENT USER DATA
loadUserData();
showYesterdaySummary();
renderCharts();
displayHistory();

    alert("Login successful!");
  }
});
function logout() {
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("currentUser"); // ✅ ADD THIS

  goal = 0;
  consumed = 0;
  foods = [];

  updateSummary();
  displayFoods();

  document.getElementById("auth-section").style.display = "flex";
  document.getElementById("main-site").style.display = "none";

  document.getElementById("auth-email").value = "";
  document.getElementById("auth-password").value = "";
}
 
// ===== USER-SPECIFIC STORAGE =====
function getCurrentUserEmail() {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  return user ? user.email : "guest";
}
// ===== SAVE DAILY DATA =====
function saveDailyData() {
  const email = getCurrentUserEmail();
  const today = new Date().toISOString().split("T")[0];

  let userData = JSON.parse(localStorage.getItem(email + "_progress")) || {};

  userData[today] = {
    consumed: Math.round(consumed),
    goal: goal
  };

  localStorage.setItem(email + "_progress", JSON.stringify(userData));
}

// Save data whenever food is added
document.getElementById("add-food-btn").addEventListener("click", saveDailyData);

// ===== GET LAST 7 DAYS =====
function getWeeklyData() {
  const email = getCurrentUserEmail();
  const data = JSON.parse(localStorage.getItem(email + "_progress")) || {};

  let labels = [];
  let values = [];

  for (let i = 6; i >= 0; i--) {
    let d = new Date();
    d.setDate(d.getDate() - i);

    let key = d.toISOString().split("T")[0];
    labels.push(d.toLocaleDateString("en-IN", { weekday: "short" }));
    values.push(data[key]?.consumed || 0);
  }

  return { labels, values };
}

// ===== GET LAST 30 DAYS =====
function getMonthlyData() {
  const email = getCurrentUserEmail();
  const data = JSON.parse(localStorage.getItem(email + "_progress")) || {};

  let labels = [];
  let values = [];

  for (let i = 29; i >= 0; i--) {
    let d = new Date();
    d.setDate(d.getDate() - i);

    let key = d.toISOString().split("T")[0];
    labels.push(d.getDate());
    values.push(data[key]?.consumed || 0);
  }

  return { labels, values };
}

// ===== CREATE CHARTS =====
let weeklyChart, monthlyChart;

function renderCharts() {
  const weekly = getWeeklyData();
  const monthly = getMonthlyData();

  // Weekly Chart
  const ctx1 = document.getElementById("weeklyChart").getContext("2d");

  if (weeklyChart) weeklyChart.destroy();

  weeklyChart = new Chart(ctx1, {
    type: "line",
    data: {
      labels: weekly.labels,
      datasets: [{
        label: "Weekly Calories",
        data: weekly.values,
        borderWidth: 2,
        fill: false
      }]
    }
  });

  // Monthly Chart
  const ctx2 = document.getElementById("monthlyChart").getContext("2d");

  if (monthlyChart) monthlyChart.destroy();

  monthlyChart = new Chart(ctx2, {
    type: "bar",
    data: {
      labels: monthly.labels,
      datasets: [{
        label: "Monthly Calories",
        data: monthly.values,
        borderWidth: 1
      }]
    }
  });
}

// ===== AUTO LOAD CHARTS =====
// window.addEventListener("load", () => {
//   renderCharts();
// });

// Update charts whenever food is added
document.getElementById("add-food-btn").addEventListener("click", renderCharts);
// ===== DISPLAY HISTORY =====
function displayHistory() {
  const email = getCurrentUserEmail();
  const historyData = JSON.parse(localStorage.getItem(email + "_progress")) || {};

  const historyList = document.getElementById("history-list");
  historyList.innerHTML = "";

  // ✅ ADD THIS LINE
  if (email === "guest") return;

  const dates = Object.keys(historyData).sort().reverse();

  if (dates.length === 0) {
    historyList.innerHTML = `<p class="empty-text">No history available.</p>`;
    return;
  }

  dates.forEach(date => {
    const div = document.createElement("div");
    div.className = "food-item";

    div.innerHTML = `
      <strong>${date}</strong><br>
      Calories: ${historyData[date].consumed} / ${historyData[date].goal} cal
    `;

    historyList.appendChild(div);
  });
}
// Load history on page load
//window.addEventListener("load", displayHistory);

// Update history when food is added
document.getElementById("add-food-btn").addEventListener("click", displayHistory);
function loadUserData() {
  const email = getCurrentUserEmail();

  const data = JSON.parse(localStorage.getItem(email + "_tracker"));

  if (data) {
    goal = data.goal || 0;
    consumed = data.consumed || 0;
    foods = data.foods || [];
  } else {
    goal = 0;
    consumed = 0;
    foods = [];
  }

  updateSummary();
  displayFoods();
}
function saveUserData() {
  const email = getCurrentUserEmail();

  const data = {
    goal: goal,
    consumed: consumed,
    foods: foods
  };

  localStorage.setItem(email + "_tracker", JSON.stringify(data));
}
// window.addEventListener("load", () => {
//   if (localStorage.getItem("isLoggedIn") === "true") {
//     loadUserData();
//     showYesterdaySummary();
//   }
// });
function showYesterdaySummary() {
  const email = getCurrentUserEmail();
  const data = JSON.parse(localStorage.getItem(email + "_progress")) || {};

  let yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1); // ✅ FIX

  const key = yesterday.toISOString().split("T")[0];

  if (!data[key]) return;

  const yConsumed = data[key].consumed;
  const yGoal = data[key].goal;

  const messageBox = document.getElementById("yesterday-msg");

  if (yConsumed > yGoal) {
    messageBox.textContent = `⚠️ Yesterday you exceeded ${yConsumed - yGoal} calories`;
    messageBox.style.color = "red";
  } else {
    messageBox.textContent = `✅ Yesterday you were within goal (${yConsumed}/${yGoal})`;
    messageBox.style.color = "green";
  }
}
