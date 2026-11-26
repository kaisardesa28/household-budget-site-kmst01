// Budget Rumah Tangga - Application Logic

const STORAGE_KEY = 'budget_transactions';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadTransactions();
  updateUI();
  setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
  document.getElementById('add-btn').addEventListener('click', addTransaction);
  document.getElementById('type').addEventListener('change', updateCategoryOptions);
}

// Update category options based on type
function updateCategoryOptions() {
  const type = document.getElementById('type').value;
  const categorySelect = document.getElementById('category');
  const currentCategory = categorySelect.value;

  if (type === 'income') {
    categorySelect.innerHTML = `
      <optgroup label="Pemasukan">
        <option value="gaji" ${currentCategory === 'gaji' ? 'selected' : ''}>Gaji / Upah</option>
        <option value="bisnis" ${currentCategory === 'bisnis' ? 'selected' : ''}>Bisnis / Freelance</option>
        <option value="investasi" ${currentCategory === 'investasi' ? 'selected' : ''}>Investasi</option>
        <option value="lainnya" ${currentCategory === 'lainnya' ? 'selected' : ''}>Lainnya</option>
      </optgroup>
    `;
  } else {
    categorySelect.innerHTML = `
      <optgroup label="Pengeluaran">
        <option value="makan" ${currentCategory === 'makan' ? 'selected' : ''}>Makan & Minum</option>
        <option value="transport" ${currentCategory === 'transport' ? 'selected' : ''}>Transport</option>
        <option value="tagihan" ${currentCategory === 'tagihan' ? 'selected' : ''}>Tagihan (Listrik, Air, DLL)</option>
        <option value="belanja" ${currentCategory === 'belanja' ? 'selected' : ''}>Belanja</option>
        <option value="hiburan" ${currentCategory === 'hiburan' ? 'selected' : ''}>Hiburan</option>
        <option value="kesehatan" ${currentCategory === 'kesehatan' ? 'selected' : ''}>Kesehatan</option>
        <option value="lainnya" ${currentCategory === 'lainnya' ? 'selected' : ''}>Lainnya</option>
      </optgroup>
    `;
  }
}

// Get transactions from localStorage
function getTransactions() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

// Save transactions to localStorage
function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// Load and display transactions
function loadTransactions() {
  const transactions = getTransactions();
  renderTransactions(transactions);
  renderChart(transactions);
}

// Add new transaction
function addTransaction() {
  const type = document.getElementById('type').value;
  const category = document.getElementById('category').value;
  const amount = parseInt(document.getElementById('amount').value);
  const note = document.getElementById('note').value.trim();

  if (!amount || amount <= 0) {
    alert('Mohon masukkan jumlah yang valid!');
    return;
  }

  const transaction = {
    id: Date.now(),
    type,
    category,
    amount,
    note: note || getDefaultNote(type, category),
    date: new Date().toISOString()
  };

  const transactions = getTransactions();
  transactions.unshift(transaction);
  saveTransactions(transactions);

  // Clear form
  document.getElementById('amount').value = '';
  document.getElementById('note').value = '';

  updateUI();
}

// Get default note based on type and category
function getDefaultNote(type, category) {
  const notes = {
    income: {
      gaji: 'Gaji bulanan',
      bisnis: 'Pendapatan bisnis',
      investasi: 'Pendapatan investasi',
      lainnya: 'Pemasukan lain'
    },
    expense: {
      makan: 'Makan sehari-hari',
      transport: 'Transportasi',
      tagihan: 'Tagihan rutin',
      belanja: 'Belanja barang',
      hiburan: 'Hiburan',
      kesehatan: 'Kebutuhan kesehatan',
      lainnya: 'Pengeluaran lain'
    }
  };
  return notes[type]?.[category] || '';
}

// Delete transaction
function deleteTransaction(id) {
  const transactions = getTransactions().filter(t => t.id !== id);
  saveTransactions(transactions);
  updateUI();
}

// Render transaction list
function renderTransactions(transactions) {
  const listEl = document.getElementById('transactions-list');

  if (transactions.length === 0) {
    listEl.innerHTML = '<p class="empty-state">Belum ada transaksi. Mulai catat sekarang!</p>';
    return;
  }

  listEl.innerHTML = transactions.map(t => `
    <div class="transaction-item">
      <div class="transaction-info">
        <span class="transaction-type ${t.type}">
          ${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
        </span>
        <div class="transaction-category">${getCategoryLabel(t.category)}</div>
        ${t.note ? `<div class="transaction-note">${t.note}</div>` : ''}
      </div>
      <div style="display: flex; align-items: center;">
        <span class="transaction-amount ${t.type}">
          ${t.type === 'income' ? '+' : '-'}Rp ${formatCurrency(t.amount)}
        </span>
        <button class="delete-btn" onclick="deleteTransaction(${t.id})" title="Hapus">×</button>
      </div>
    </div>
  `).join('');
}

// Render expense chart
function renderChart(transactions) {
  const expenseTransactions = transactions.filter(t => t.type === 'expense');
  const categories = {};

  expenseTransactions.forEach(t => {
    categories[t.category] = (categories[t.category] || 0) + t.amount;
  });

  const listEl = document.getElementById('transactions-list');
  const chartCanvas = document.getElementById('expenseChart');

  // Simple text-based chart representation
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);

  if (totalExpense === 0 || Object.keys(categories).length === 0) {
    listEl.innerHTML += `
      <div style="text-align: center; padding: 20px; color: #999;">
        Belum ada pengeluaran untuk ditampilkan
      </div>
    `;
    return;
  }

  const maxCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
  const chartHTML = Object.entries(categories)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, amount]) => {
      const percentage = ((amount / totalExpense) * 100).toFixed(1);
      const barWidth = (amount / maxCategory[1]) * 100;
      return `
        <div style="margin-bottom: 8px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span style="font-weight: 500;">${getCategoryLabel(cat)}</span>
            <span style="color: #666;">Rp ${formatCurrency(amount)} (${percentage}%)</span>
          </div>
          <div style="background: #e0e0e0; border-radius: 4px; height: 8px; width: 100%;">
            <div style="background: linear-gradient(90deg, #667eea, #764ba2); height: 100%; width: ${barWidth}%; border-radius: 4px; transition: width 0.3s;"></div>
          </div>
        </div>
      `;
    }).join('');

  listEl.innerHTML += `
    <div style="margin-top: 20px; padding-top: 16px; border-top: 2px solid #e0e0e0;">
      <h3 style="font-size: 1rem; color: #333; margin-bottom: 12px;">Pengeluaran per Kategori</h3>
      ${chartHTML}
    </div>
  `;
}

// Format currency
function formatCurrency(amount) {
  return amount.toLocaleString('id-ID');
}

// Get category label
function getCategoryLabel(category) {
  const labels = {
    gaji: 'Gaji / Upah',
    bisnis: 'Bisnis / Freelance',
    investasi: 'Investasi',
    makan: 'Makan & Minum',
    transport: 'Transport',
    tagihan: 'Tagihan',
    belanja: 'Belanja',
    hiburan: 'Hiburan',
    kesehatan: 'Kesehatan',
    lainnya: 'Lainnya'
  };
  return labels[category] || category;
}

// Update balance and summary
function updateUI() {
  const transactions = getTransactions();
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  document.getElementById('balance').textContent = `Rp ${formatCurrency(balance)}`;
  document.getElementById('total-income').textContent = `Rp ${formatCurrency(totalIncome)}`;
  document.getElementById('total-expense').textContent = `Rp ${formatCurrency(totalExpense)}`;

  renderTransactions(transactions);
}
