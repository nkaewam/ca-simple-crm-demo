document.addEventListener('DOMContentLoaded', () => {
    // --- Authentication Logic ---
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const path = window.location.pathname;
    const isLoginPage = path.includes('login.html');

    if (!isLoggedIn && !isLoginPage) {
        window.location.href = 'login.html';
        return;
    }

    if (isLoggedIn && isLoginPage) {
        window.location.href = 'index.html';
        return;
    }

    // Handle Login
    if (isLoginPage) {
        const loginForm = document.getElementById('login-form');
        const errorMessage = document.getElementById('error-message');

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = loginForm.username.value;
            const password = loginForm.password.value;

            if (username === 'admin' && password === 'admin123') {
                localStorage.setItem('isLoggedIn', 'true');
                window.location.href = 'index.html';
            } else {
                errorMessage.style.display = 'block';
            }
        });
        return; // Don't run dashboard code on login page
    }

    // Handle Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('isLoggedIn');
            window.location.href = 'login.html';
        });
    }

    // --- Dashboard Logic (only if on index.html and logged in) ---
    if (!isLoginPage) {
        // Mock Data
        const crmData = {
...
        totalCustomers: 12450,
        pointsIssued: 2500000,
        pointsRedeemed: 1150000,
        recentTransactions: [
            { name: "John Doe", action: "Earned", points: "+500", date: "2026-04-07" },
            { name: "Jane Smith", action: "Redeemed", points: "-1200", date: "2026-04-06" },
            { name: "Alice Johnson", action: "Earned", points: "+150", date: "2026-04-06" },
            { name: "Bob Brown", action: "Redeemed", points: "-5000", date: "2026-04-05" },
            { name: "Charlie Davis", action: "Earned", points: "+300", date: "2026-04-04" }
        ],
        chartData: {
            labels: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
            issued: [300000, 350000, 500000, 400000, 450000, 500000],
            redeemed: [100000, 150000, 300000, 200000, 150000, 250000]
        }
    };

    // Calculate Utilization Rate (Redeemed / Issued) * 100
    const utilizationRate = (crmData.pointsRedeemed / crmData.pointsIssued) * 100;

    // Format numbers with commas
    const formatNumber = (num) => new Intl.NumberFormat().format(num);

    // Populate KPI Cards
    document.getElementById('kpi-customers').textContent = formatNumber(crmData.totalCustomers);
    document.getElementById('kpi-issued').textContent = formatNumber(crmData.pointsIssued);
    document.getElementById('kpi-redeemed').textContent = formatNumber(crmData.pointsRedeemed);
    document.getElementById('kpi-utilization').textContent = utilizationRate.toFixed(1) + '%';

    // Populate Recent Transactions Table
    const tableBody = document.getElementById('transactions-body');
    crmData.recentTransactions.forEach(tx => {
        const row = document.createElement('tr');
        
        const actionClass = tx.action === 'Earned' ? 'badge earned' : 'badge redeemed';
        
        row.innerHTML = `
            <td><strong>${tx.name}</strong></td>
            <td><span class="${actionClass}">${tx.action}</span></td>
            <td style="color: ${tx.action === 'Earned' ? 'var(--secondary-color)' : 'var(--danger-color)'}; font-weight: 600;">
                ${tx.points}
            </td>
            <td>${tx.date}</td>
        `;
        tableBody.appendChild(row);
    });

    // Initialize Chart.js
    const ctx = document.getElementById('pointsChart').getContext('2d');
    
    // Gradient for Issued Line
    const gradientIssued = ctx.createLinearGradient(0, 0, 0, 400);
    gradientIssued.addColorStop(0, 'rgba(16, 185, 129, 0.5)'); // Secondary color (green)
    gradientIssued.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
    
    // Gradient for Redeemed Line
    const gradientRedeemed = ctx.createLinearGradient(0, 0, 0, 400);
    gradientRedeemed.addColorStop(0, 'rgba(79, 70, 229, 0.5)'); // Primary color (indigo)
    gradientRedeemed.addColorStop(1, 'rgba(79, 70, 229, 0.0)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: crmData.chartData.labels,
            datasets: [
                {
                    label: 'Points Issued',
                    data: crmData.chartData.issued,
                    borderColor: '#10b981', // var(--secondary-color)
                    backgroundColor: gradientIssued,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4 // Smooth curves
                },
                {
                    label: 'Points Redeemed',
                    data: crmData.chartData.redeemed,
                    borderColor: '#4f46e5', // var(--primary-color)
                    backgroundColor: gradientRedeemed,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        boxWidth: 8
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
});