// Inisialisasi Data
let transactions = JSON.parse(localStorage.getItem('sefc_data')) || [];
const form = document.getElementById('transaction-form');
const list = document.getElementById('transaction-list');
const expenseChartCanvas = document.getElementById('expenseChart');

let myChart;

// Format Rupiah
const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(number);
};

// Update Dashboard & Chart
function updateUI() {
    const income = transactions
        .filter(t => t.category === 'Income')
        .reduce((acc, t) => acc + t.amount, 0);
    
    const expense = transactions
        .filter(t => t.category !== 'Income')
        .reduce((acc, t) => acc + t.amount, 0);

    document.getElementById('total-income').innerText = formatRupiah(income);
    document.getElementById('total-expense').innerText = formatRupiah(expense);
    document.getElementById('balance').innerText = formatRupiah(income - expense);

    renderList();
    renderChart();
    localStorage.setItem('sefc_data', JSON.stringify(transactions));
}

// Render List Transaksi
function renderList() {
    if (transactions.length === 0) {
        list.innerHTML = `<p class="text-slate-500 text-center italic">Belum ada transaksi.</p>`;
        return;
    }

    list.innerHTML = transactions.map((t, index) => `
        <div class="transaction-item flex justify-between items-center p-3 bg-slate-700/30 rounded-lg border-l-4 ${t.category === 'Income' ? 'border-emerald-500' : 'border-rose-500'}">
            <div>
                <p class="font-medium">${t.title}</p>
                <p class="text-xs text-slate-400">${t.category} • ${t.date}</p>
            </div>
            <div class="flex items-center gap-4">
                <span class="font-bold ${t.category === 'Income' ? 'text-emerald-400' : 'text-rose-400'}">
                    ${t.category === 'Income' ? '+' : '-'}${formatRupiah(t.amount)}
                </span>
                <button onclick="deleteTransaction(${index})" class="text-slate-500 hover:text-rose-500 text-sm">✕</button>
            </div>
        </div>
    `).reverse().join('');
}

// Render Chart.js
function renderChart() {
    const categories = ['Food', 'Transport', 'Bills', 'Entertainment'];
    const dataValues = categories.map(cat => {
        return transactions
            .filter(t => t.category === cat)
            .reduce((acc, t) => acc + t.amount, 0);
    });

    if (myChart) myChart.destroy();

    myChart = new Chart(expenseChartCanvas, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: dataValues,
                backgroundColor: ['#fbbf24', '#38bdf8', '#f87171', '#a78bfa'],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: '#94a3b8' } }
            }
        }
    });
}

// Event Listeners
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const newTransaction = {
        title: document.getElementById('title').value,
        amount: parseInt(document.getElementById('amount').value),
        category: document.getElementById('category').value,
        date: new Date().toLocaleDateString('id-ID')
    };
    transactions.push(newTransaction);
    form.reset();
    updateUI();
});

function deleteTransaction(index) {
    // Karena list direverse saat render, kita sesuaikan indexnya
    const actualIndex = transactions.length - 1 - index;
    transactions.splice(actualIndex, 1);
    updateUI();
}

// Set Tanggal Hari Ini
document.getElementById('date-now').innerText = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

// Load Data Awal
updateUI();