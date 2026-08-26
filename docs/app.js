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

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ---------- minimal SQL syntax highlighting ----------
const SQL_KEYWORDS = new Set([
  "CREATE", "OR", "REPLACE", "PROCEDURE", "FUNCTION", "TRIGGER", "VIEW", "LANGUAGE", "PLPGSQL",
  "AS", "DECLARE", "BEGIN", "END", "RETURNS", "RETURN", "SELECT", "INTO", "FROM", "WHERE", "AND",
  "JOIN", "LEFT", "ON", "GROUP", "BY", "ORDER", "DESC", "ASC", "LIMIT", "INSERT", "VALUES",
  "UPDATE", "SET", "WHILE", "LOOP", "IF", "THEN", "ELSE", "ELSIF", "NOT", "IN", "COALESCE",
  "SUM", "ROUND", "DATE_PART", "AGE", "INTERVAL", "FOR", "EACH", "ROW", "EXECUTE", "AFTER",
  "PERFORM", "FOUND", "NULL", "IS", "LIKE",
]);

function highlightSql(code) {
  const escaped = escapeHtml(code);
  const tokenPattern = /(--[^\n]*)|('[^']*')|(\$\$)|(\b\d+(\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)/g;

  return escaped.replace(tokenPattern, (match, comment, str, dollar, num) => {
    if (comment) return `<span class="sql-com">${comment}</span>`;
    if (str) return `<span class="sql-str">${str}</span>`;
    if (dollar) return `<span class="sql-com">${dollar}</span>`;
    if (num) return `<span class="sql-num">${match}</span>`;
    if (SQL_KEYWORDS.has(match.toUpperCase())) {
      return `<span class="sql-kw">${match}</span>`;
    }
    return match;
  });
}

function renderCode(elId, code) {
  const el = document.getElementById(elId);
  if (el) el.innerHTML = highlightSql(code.trim());
}

function outputCard(label, value, tone = "") {
  return `<div class="output-card ${tone}"><div class="label">${label}</div><div class="value">${value}</div></div>`;
}

// ---------- SQL source snippets (mirrors files in /Procedures, /Views, /Triggers) ----------
const SQL_SOURCES = {
  murabaha: `CREATE OR REPLACE PROCEDURE generate_murabaha_payment_plan(
    p_contract_id INT,
    p_months INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_cost NUMERIC(18,2);
    v_selling NUMERIC(18,2);
    v_installment NUMERIC(18,2);
    v_remaining NUMERIC(18,2);
    v_start DATE;
    v_counter INT := 1;
    v_date DATE;
BEGIN
    SELECT cost_price, selling_price, contract_date
    INTO v_cost, v_selling, v_start
    FROM MurabahaContracts
    WHERE contract_id = p_contract_id;

    v_installment := ROUND(v_selling / p_months, 2);
    v_remaining := v_selling;
    v_date := v_start;

    WHILE v_counter <= p_months LOOP
        INSERT INTO MurabahaPaymentPlan (
            contract_id, payment_number, payment_date,
            installment_amount, remaining_balance
        )
        VALUES (
            p_contract_id, v_counter, v_date,
            v_installment, v_remaining - v_installment
        );

        v_remaining := v_remaining - v_installment;
        v_date := v_date + INTERVAL '1 month';
        v_counter := v_counter + 1;
    END LOOP;
END;
$$;`,
  mudaraba: `CREATE OR REPLACE PROCEDURE calculate_mudaraba_profit(p_investment_id INT, p_total_profit NUMERIC)
LANGUAGE plpgsql
AS $$
DECLARE
    v_rabb_share NUMERIC;
    v_mudarib_share NUMERIC;
    v_rabb_percentage NUMERIC;
    v_mudarib_percentage NUMERIC;
BEGIN
    SELECT rabb_al_mal_share, mudarib_share
    INTO v_rabb_percentage, v_mudarib_percentage
    FROM MudarabaInvestments
    WHERE investment_id = p_investment_id;

    v_rabb_share := p_total_profit * (v_rabb_percentage / 100);
    v_mudarib_share := p_total_profit * (v_mudarib_percentage / 100);

    INSERT INTO Transactions (account_id, transaction_type, amount, description)
    VALUES ( -- Rabb al-mal profit share
        (SELECT account_id FROM Accounts WHERE customer_id =
            (SELECT customer_id FROM MudarabaInvestments WHERE investment_id = p_investment_id)
         LIMIT 1),
        'profit_distribution', v_rabb_share, 'Rabb al-mal profit share');

    INSERT INTO Transactions (account_id, transaction_type, amount, description)
    VALUES ( -- Mudarib profit share
        (SELECT account_id FROM Accounts WHERE customer_id =
            (SELECT customer_id FROM MudarabaInvestments WHERE investment_id = p_investment_id)
         LIMIT 1),
        'profit_distribution', v_mudarib_share, 'Mudarib profit share');
END;
$$;`,
  ijara: `CREATE OR REPLACE PROCEDURE generate_ijara_schedule(p_ijara_id INT)
LANGUAGE plpgsql
AS $$
DECLARE
    v_start DATE;
    v_end DATE;
    v_rental NUMERIC(18,2);
    v_months INT;
    v_counter INT := 1;
    v_date DATE;
BEGIN
    SELECT lease_start, lease_end, rental_amount
    INTO v_start, v_end, v_rental
    FROM IjaraContracts
    WHERE ijara_id = p_ijara_id;

    v_months := DATE_PART('year', AGE(v_end, v_start)) * 12 +
                DATE_PART('month', AGE(v_end, v_start)) + 1;

    v_date := v_start;

    WHILE v_counter <= v_months LOOP
        INSERT INTO IjaraSchedule (ijara_id, payment_number, payment_date, rental_amount)
        VALUES (p_ijara_id, v_counter, v_date, v_rental);

        v_date := v_date + INTERVAL '1 month';
        v_counter := v_counter + 1;
    END LOOP;
END;
$$;`,
  zakat: `CREATE OR REPLACE PROCEDURE calculate_zakat(p_customer_id INT, p_year INT)
LANGUAGE plpgsql
AS $$
DECLARE
    v_total_balance NUMERIC(18,2);
    v_zakat_due NUMERIC(18,2);
BEGIN
    -- Sum zakatable balances (wadiah + mudaraba savings only)
    SELECT COALESCE(SUM(balance), 0)
    INTO v_total_balance
    FROM Accounts
    WHERE customer_id = p_customer_id
      AND account_type IN ('wadiah', 'mudaraba_savings');

    -- Calculate zakat (2.5%)
    v_zakat_due := ROUND(v_total_balance * 0.025, 2);

    INSERT INTO ZakatCalculations (customer_id, calculation_year, zakatable_amount, zakat_due)
    VALUES (p_customer_id, p_year, v_total_balance, v_zakat_due);
END;
$$;`,
  zakatView: `CREATE OR REPLACE VIEW ZakatSummaryView AS
SELECT
    z.zakat_id,
    c.customer_id,
    c.full_name,
    z.calculation_year,
    z.zakatable_amount,
    z.zakat_due,
    z.calculated_at
FROM ZakatCalculations z
JOIN Customers c ON z.customer_id = c.customer_id
ORDER BY z.calculation_year DESC, c.full_name;`,
  audit: `CREATE OR REPLACE FUNCTION shariah_audit_function()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_violation TEXT;
BEGIN
    -- 1. Negative transaction amounts
    IF NEW.amount < 0 THEN
        v_violation := 'Negative transaction amount (not allowed in Shariah)';
        INSERT INTO ShariahAuditLogs (table_name, record_id, violation_type, details)
        VALUES ('Transactions', NEW.transaction_id, 'Negative Amount', v_violation);
    END IF;

    -- 2. Prohibited transaction types
    IF NEW.transaction_type NOT IN
        ('deposit', 'withdrawal', 'profit_distribution', 'murabaha_payment', 'ijara_rental') THEN
        v_violation := 'Prohibited transaction type: ' || NEW.transaction_type;
        INSERT INTO ShariahAuditLogs (table_name, record_id, violation_type, details)
        VALUES ('Transactions', NEW.transaction_id, 'Invalid Transaction Type', v_violation);
    END IF;

    -- 3. Murabaha payment exceeding selling price
    IF NEW.transaction_type = 'murabaha_payment' THEN
        PERFORM 1 FROM MurabahaContracts
        WHERE contract_id = (
            SELECT contract_id FROM MurabahaPaymentPlan WHERE plan_id = NEW.transaction_id
        )
        AND selling_price < NEW.amount;

        IF FOUND THEN
            v_violation := 'Murabaha payment exceeds selling price';
            INSERT INTO ShariahAuditLogs (table_name, record_id, violation_type, details)
            VALUES ('Transactions', NEW.transaction_id, 'Murabaha Overpayment', v_violation);
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER shariah_audit_trigger
AFTER INSERT OR UPDATE ON Transactions
FOR EACH ROW
EXECUTE FUNCTION shariah_audit_function();`,
};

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
  if (!customer || !customer.zakat_eligible) return { zakatable: 0, due: 0 };

  const zakatable = sum(
    data.accounts
      .filter(
        (a) =>
          a.customer_id === customerId &&
          (a.account_type === "wadiah" || a.account_type === "mudaraba_savings")
      )
      .map((a) => a.balance)
  );

  return { zakatable, due: Math.round(zakatable * 0.025 * 100) / 100 };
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
        const { due } = estimateZakatForCustomer(c.customer_id, data);
        return `<tr>
          <td>${c.customer_id}</td>
          <td>${c.full_name}</td>
          <td>${c.customer_type}</td>
          <td>${c.risk_profile}</td>
          <td>${c.zakat_eligible ? "Yes" : "No"}</td>
          <td>${due ? money.format(due) : "-"}</td>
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

// ---------- Murabaha engine ----------
function renderMurabaha(data) {
  const select = document.getElementById("murabahaSelect");
  const monthsInput = document.getElementById("murabahaMonths");
  const customerMap = byId(data.customers);

  select.innerHTML = data.murabaha_contracts
    .map(
      (c) =>
        `<option value="${c.contract_id}">#${c.contract_id} · ${c.asset_name} (${
          customerMap[c.customer_id]?.full_name || "customer " + c.customer_id
        })</option>`
    )
    .join("");

  const paint = () => {
    const contract = data.murabaha_contracts.find(
      (c) => c.contract_id === Number(select.value)
    );
    const months = Math.max(1, Number(monthsInput.value) || 1);
    if (!contract) return;

    const installment = Math.round((contract.selling_price / months) * 100) / 100;
    let remaining = contract.selling_price;
    const today = new Date();
    const rows = [];

    for (let i = 1; i <= months; i++) {
      remaining = Math.round((remaining - installment) * 100) / 100;
      const d = new Date(today.getFullYear(), today.getMonth() + i - 1, today.getDate());
      rows.push(
        `<tr><td>${i}</td><td>${d.toISOString().slice(0, 10)}</td><td>${money.format(
          installment
        )}</td><td>${money.format(Math.max(remaining, 0))}</td></tr>`
      );
    }

    document.getElementById("murabahaOutput").innerHTML =
      outputCard("Cost Price", money.format(contract.cost_price)) +
      outputCard("Selling Price", money.format(contract.selling_price)) +
      outputCard("Profit Margin", money.format(contract.profit_margin), "ok") +
      outputCard("Installment", money.format(installment));

    document.getElementById("murabahaScheduleBody").innerHTML = rows.join("");
  };

  select.addEventListener("change", paint);
  monthsInput.addEventListener("input", paint);
  paint();
  renderCode("murabahaCode", SQL_SOURCES.murabaha);
}

// ---------- Mudaraba engine ----------
function renderMudaraba(data) {
  const select = document.getElementById("mudarabaSelect");
  const profitInput = document.getElementById("mudarabaProfit");
  const customerMap = byId(data.customers);

  select.innerHTML = data.mudaraba_investments
    .map(
      (m) =>
        `<option value="${m.investment_id}">#${m.investment_id} · ${
          customerMap[m.customer_id]?.full_name || "customer " + m.customer_id
        } (${money.format(m.capital_contributed)})</option>`
    )
    .join("");

  const paint = () => {
    const inv = data.mudaraba_investments.find(
      (m) => m.investment_id === Number(select.value)
    );
    const totalProfit = Number(profitInput.value) || 0;
    if (!inv) return;

    const rabbShare = Math.round(totalProfit * (inv.rabb_al_mal_share / 100) * 100) / 100;
    const mudaribShare = Math.round(totalProfit * (inv.mudarib_share / 100) * 100) / 100;

    document.getElementById("mudarabaOutput").innerHTML =
      outputCard("Capital Contributed", money.format(inv.capital_contributed)) +
      outputCard(`Rabb al-Mal (${inv.rabb_al_mal_share}%)`, money.format(rabbShare), "ok") +
      outputCard(`Mudarib (${inv.mudarib_share}%)`, money.format(mudaribShare), "ok") +
      outputCard("Total Distributed", money.format(rabbShare + mudaribShare));
  };

  select.addEventListener("change", paint);
  profitInput.addEventListener("input", paint);
  paint();
  renderCode("mudarabaCode", SQL_SOURCES.mudaraba);
}

// ---------- Ijara engine ----------
function renderIjara(data) {
  const select = document.getElementById("ijaraSelect");
  const monthsInput = document.getElementById("ijaraMonths");
  const customerMap = byId(data.customers);

  select.innerHTML = data.ijara_contracts
    .map(
      (i) =>
        `<option value="${i.ijara_id}">#${i.ijara_id} · ${i.asset_name} (${
          customerMap[i.customer_id]?.full_name || "customer " + i.customer_id
        })</option>`
    )
    .join("");

  const paint = () => {
    const lease = data.ijara_contracts.find((i) => i.ijara_id === Number(select.value));
    const months = Math.max(1, Number(monthsInput.value) || 1);
    if (!lease) return;

    const today = new Date();
    const rows = [];
    for (let i = 1; i <= months; i++) {
      const d = new Date(today.getFullYear(), today.getMonth() + i - 1, today.getDate());
      rows.push(
        `<tr><td>${i}</td><td>${d.toISOString().slice(0, 10)}</td><td>${money.format(
          lease.rental_amount
        )}</td></tr>`
      );
    }

    document.getElementById("ijaraOutput").innerHTML =
      outputCard("Monthly Rental", money.format(lease.rental_amount)) +
      outputCard("Lease Duration", `${months} months`) +
      outputCard("Total Lease Value", money.format(lease.rental_amount * months), "ok");

    document.getElementById("ijaraScheduleBody").innerHTML = rows.join("");
  };

  select.addEventListener("change", paint);
  monthsInput.addEventListener("input", paint);
  paint();
  renderCode("ijaraCode", SQL_SOURCES.ijara);
}

// ---------- Zakat engine ----------
function renderZakatEngine(data) {
  const select = document.getElementById("zakatSelect");

  select.innerHTML = data.customers
    .map((c) => `<option value="${c.customer_id}">${c.full_name}</option>`)
    .join("");

  const paint = () => {
    const customerId = Number(select.value);
    const customer = data.customers.find((c) => c.customer_id === customerId);
    const { zakatable, due } = estimateZakatForCustomer(customerId, data);

    document.getElementById("zakatOutput").innerHTML = !customer?.zakat_eligible
      ? outputCard("Status", "Not zakat-eligible", "warn")
      : outputCard("Zakatable Amount", money.format(zakatable)) +
        outputCard("Zakat Due (2.5%)", money.format(due), "ok");
  };

  select.addEventListener("change", paint);
  paint();

  const summaryBody = document.getElementById("zakatSummaryBody");
  summaryBody.innerHTML = data.customers
    .filter((c) => c.zakat_eligible)
    .map((c) => {
      const { zakatable, due } = estimateZakatForCustomer(c.customer_id, data);
      return `<tr><td>${c.full_name}</td><td>${money.format(zakatable)}</td><td>${money.format(
        due
      )}</td></tr>`;
    })
    .join("");

  renderCode("zakatCode", SQL_SOURCES.zakat);
  renderCode("zakatViewCode", SQL_SOURCES.zakatView);
}

// ---------- Shariah audit engine (client-side mirror of the trigger) ----------
function runShariahAudit(type, amount) {
  const allowed = [
    "deposit",
    "withdrawal",
    "profit_distribution",
    "murabaha_payment",
    "ijara_rental",
  ];
  const violations = [];

  if (amount < 0) {
    violations.push({ code: "Negative Amount", detail: "Negative transaction amount (not allowed in Shariah)" });
  }
  if (!allowed.includes(type)) {
    violations.push({ code: "Invalid Transaction Type", detail: `Prohibited transaction type: ${type}` });
  }

  return violations;
}

function renderAudit() {
  const typeSelect = document.getElementById("auditType");
  const amountInput = document.getElementById("auditAmount");
  const runBtn = document.getElementById("auditRun");
  const output = document.getElementById("auditOutput");

  const paint = () => {
    const violations = runShariahAudit(typeSelect.value, Number(amountInput.value));

    if (violations.length === 0) {
      output.innerHTML = outputCard("Result", "PASS — compliant", "ok");
    } else {
      output.innerHTML = violations
        .map((v) => outputCard(v.code, v.detail, "bad"))
        .join("");
    }
  };

  runBtn.addEventListener("click", paint);
  paint();
  renderCode("auditCode", SQL_SOURCES.audit);
}

// ---------- side nav active-section tracking ----------
function initNav() {
  const links = Array.from(document.querySelectorAll(".nav-link"));
  const sections = links
    .map((l) => document.getElementById(l.dataset.target))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.classList.remove("active"));
        const active = links.find((l) => l.dataset.target === entry.target.id);
        if (active) active.classList.add("active");
      });
    },
    { rootMargin: "-20% 0px -70% 0px" }
  );

  sections.forEach((s) => observer.observe(s));
}

async function init() {
  try {
    const data = await loadData();
    renderStats(data);
    renderCustomers(data);
    renderAccounts(data);
    renderBalanceBars(data);
    renderTransactionMix(data);
    renderMurabaha(data);
    renderMudaraba(data);
    renderIjara(data);
    renderZakatEngine(data);
    renderAudit();
    initNav();
  } catch (err) {
    document.body.innerHTML = `<main class="wrap"><p>Failed to load data: ${err.message}</p></main>`;
  }
}

init();
