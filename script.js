// Load data from localStorage or use default
let data = JSON.parse(localStorage.getItem("transactions")) || transactions;

// ---------------- SUMMARY ----------------
function updateSummary(data) {
  let income = 0, expense = 0;

  data.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  document.getElementById("income").innerText = "Income: ₹" + income;
  document.getElementById("expense").innerText = "Expense: ₹" + expense;
  document.getElementById("balance").innerText = "Balance: ₹" + (income - expense);
}

// ---------------- TABLE ----------------
function renderTable(data) {
  const table = document.getElementById("tableBody");
  table.innerHTML = "";

  if (data.length === 0) {
    table.innerHTML = "<tr><td colspan='6'>No Transactions</td></tr>";
    return;
  }

  data.forEach(t => {
    table.innerHTML += `
      <tr>
        <td>${t.date}</td>
        <td>₹${t.amount}</td>
        <td>${t.category}</td>
        <td>${t.type}</td>
        <td>
          <button onclick="editTransaction(${t.id})">✏️</button>
          <button onclick="deleteTransaction(${t.id})">🗑️</button>
        </td>
      </tr>
    `;
  });
}

function deleteTransaction(id) {
  data = data.filter(t => t.id !== id);
  localStorage.setItem("transactions", JSON.stringify(data));
  refreshUI();
}

function editTransaction(id) {
  const t = data.find(t => t.id === id);

  document.getElementById("date").value = t.date;
  document.getElementById("amount").value = t.amount;
  document.getElementById("category").value = t.category;
  document.getElementById("type").value = t.type;

  modal.style.display = "block";

  // remove old transaction
  deleteTransaction(id);
}

// ---------------- INSIGHTS ----------------
function showInsights(data) {
  const expenses = data.filter(t => t.type === "expense");

  if (expenses.length === 0) {
    document.getElementById("insights").innerText = "No expense data";
    return;
  }

  let max = expenses[0];

  expenses.forEach(t => {
    if (t.amount > max.amount) max = t;
  });

  document.getElementById("insights").innerText =
    "💡 Highest Spending: " + max.category + " ₹" + max.amount;
}

// ---------------- CHARTS ----------------
let pieChart, lineChart;

function loadCharts(data) {
  const categories = data.map(t => t.category);
  const amounts = data.map(t => t.amount);

  if (pieChart) pieChart.destroy();
  if (lineChart) lineChart.destroy();

  pieChart = new Chart(document.getElementById("pieChart"), {
    type: "pie",
    data: {
      labels: categories,
      datasets: [{
        data: amounts
      }]
    },
    options: {
      animation: {
        animateScale: true,
        duration: 1500
      },
      plugins: {
        legend: {
          position: "top"
        }
      }
    }
  });

  lineChart = new Chart(document.getElementById("lineChart"), {
    type: "line",
    data: {
      labels: data.map(t => t.date),
      datasets: [{
        label: "Amount",
        data: amounts,
        tension: 0.4,   // smooth curve
        fill: true
      }]
    },
    options: {
      animation: {
        duration: 1500
      }
    }
  });
}

// ---------------- REFRESH UI ----------------
function refreshUI(filtered = data) {
  updateSummary(filtered);
  renderTable(filtered);
  showInsights(filtered);
  loadCharts(filtered);
}

// ---------------- SEARCH ----------------
document.getElementById("search").addEventListener("input", function() {
  const value = this.value.toLowerCase();

  const filtered = data.filter(t =>
    t.category.toLowerCase().includes(value)
  );

  refreshUI(filtered);
});

// ---------------- ROLE BASED UI ----------------
const roleSelect = document.getElementById("role");
const addBtn = document.getElementById("addBtn");
const modal = document.getElementById("modal");

roleSelect.addEventListener("change", function() {
  addBtn.style.display = this.value === "admin" ? "block" : "none";
});

// Open modal
addBtn.onclick = () => {
  modal.style.display = "block";
};

// Close modal when clicking outside
window.onclick = function(e) {
  if (e.target === modal) {
    modal.style.display = "none";
  }
};

// ---------------- ADD TRANSACTION ----------------
function addTransaction() {
  const date = document.getElementById("date").value;
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("category").value;
  const type = document.getElementById("type").value;

  if (!date || !amount || !category) {
    alert("Please fill all fields");
    return;
  }

  const newTransaction = {
    id: Date.now(),
    date,
    amount: Number(amount),
    category,
    type
  };

  data.push(newTransaction);

  // Save to localStorage
  localStorage.setItem("transactions", JSON.stringify(data));

  // Close modal
  modal.style.display = "none";

  // Clear inputs
  document.getElementById("date").value = "";
  document.getElementById("amount").value = "";
  document.getElementById("category").value = "";

  // Refresh UI
  refreshUI();
}

// ---------------- INITIAL LOAD ----------------
refreshUI();

const darkBtn = document.getElementById("darkModeBtn");

darkBtn.onclick = () => {
  document.body.classList.toggle("dark");
};

function exportCSV() {
  let csv = "Date,Amount,Category,Type\n";

  data.forEach(t => {
    csv += `${t.date},${t.amount},${t.category},${t.type}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "transactions.csv";
  a.click();
}