const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

async function loadData() {
  const res = await fetch("data/scbms_snapshot.json");
  if (!res.ok) throw new Error("Could not load snapshot data");
  return res.json();
}

function sum(arr) {
  return arr.reduce((a, b) => a + b, 0);
}

function byId(items, key = "customer_id") {
  return Object.fromEntries(items.map((i) => [i[key], i]));
}

function createStat(label, value) {
  const box = document.createElement("article");
  box.className = "stat";
  box.innerHTML = `<div class="label">${label}</div><div class="value">${value}</div>`;
  return box;
}

function renderStats(data) {
  const totalBalances = sum(data.accounts.map((a) => a.balance));
  const contracts =
    data.murabaha_contracts.length +
    data.mudaraba_investments.length +
    data.ijara_contracts.length;

  const stats = document.getElementById("stats");
  stats.append(
    createStat("Customers", data.customers.length),
    createStat("Accounts", data.accounts.length),
    createStat("Total Account Balances", money.format(totalBalances)),
    createStat("Active Contracts", contracts)
  );
}

function estimateZakatForCustomer(customerId, data) {
  const customer = data.customers.find((c) => c.customer_id === customerId);
  if (!customer || !customer.zakat_eligible) return 0;

  const customerBalances = sum(
    data.accounts
      .filter((a) => a.customer_id === customerId)
      .map((a) => a.balance)
  );

  return customerBalances * 0.025;
}

function renderCustomers(data) {
  const tbody = document.getElementById("customersBody");
  const input = document.getElementById("customerSearch");

  const paint = (query = "") => {
    const q = query.trim().toLowerCase();
    const rows = data.customers
      .filter((c) => {
        if (!q) return true;
        return (
          c.full_name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
        );
      })
      .map((c) => {
        const zakat = estimateZakatForCustomer(c.customer_id, data);
        return `<tr>
          <td>${c.customer_id}</td>
          <td>${c.full_name}</td>
          <td>${c.customer_type}</td>
          <td>${c.risk_profile}</td>
          <td>${c.zakat_eligible ? "Yes" : "No"}</td>
          <td>${zakat ? money.format(zakat) : "-"}</td>
        </tr>`;
      })
      .join("");

    tbody.innerHTML = rows || `<tr><td colspan="6">No matching customers.</td></tr>`;
  };

  input.addEventListener("input", (e) => paint(e.target.value));
  paint();
}

function renderAccounts(data) {
  const tbody = document.getElementById("accountsBody");
  tbody.innerHTML = data.accounts
    .map(
      (a) => `<tr>
      <td>${a.account_number}</td>
      <td>${a.customer_id}</td>
      <td>${a.account_type}</td>
      <td>${money.format(a.balance)}</td>
    </tr>`
    )
    .join("");
}

function renderBalanceBars(data) {
  const customerMap = byId(data.customers);
  const totalsByCustomer = {};

  for (const a of data.accounts) {
    totalsByCustomer[a.customer_id] = (totalsByCustomer[a.customer_id] || 0) + a.balance;
  }

  const sorted = Object.entries(totalsByCustomer)
    .map(([customerId, total]) => ({
      customerId: Number(customerId),
      total,
      name: customerMap[customerId]?.full_name || `Customer ${customerId}`,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const max = sorted[0]?.total || 1;
  const target = document.getElementById("balanceBars");

  target.innerHTML = sorted
    .map(
      (r) => `<div class="bar-row">
      <span>${r.name}</span>
      <div class="bar"><span style="width:${(r.total / max) * 100}%"></span></div>
      <strong>${money.format(r.total)}</strong>
    </div>`
    )
    .join("");
}

function renderTransactionMix(data) {
  const counts = {};
  for (const t of data.transactions) {
    counts[t.transaction_type] = (counts[t.transaction_type] || 0) + 1;
  }

  const target = document.getElementById("txMix");
  target.innerHTML = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([type, count]) => `<div class="mix-row"><span>${type}</span><strong>${count}</strong></div>`)
    .join("");
}

async function init() {
  try {
    const data = await loadData();
    renderStats(data);
    renderCustomers(data);
    renderAccounts(data);
    renderBalanceBars(data);
    renderTransactionMix(data);
  } catch (err) {
    document.body.innerHTML = `<main class="wrap"><p>Failed to load data: ${err.message}</p></main>`;
  }
}

init();
