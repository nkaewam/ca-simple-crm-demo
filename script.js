document.addEventListener('DOMContentLoaded', () => {
    const loginScreen = document.getElementById('login-screen');
    const dashboardContainer = document.getElementById('dashboard-container');
    const loginForm = document.getElementById('login-form');
    const logoutBtn = document.getElementById('logout-btn');
    const errorMsg = document.getElementById('error-msg');

    // Check Login Status
    const checkAuth = () => {
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        if (isLoggedIn) {
            showDashboard();
        } else {
            showLogin();
        }
    };

    const showDashboard = () => {
        loginScreen.classList.add('hidden');
        dashboardContainer.classList.remove('hidden');
        initDashboard();
    };

    const showLogin = () => {
        loginScreen.classList.remove('hidden');
        dashboardContainer.classList.add('hidden');
    };

    // Login Action
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        if (username === 'admin' && password === 'admin123') {
            localStorage.setItem('isLoggedIn', 'true');
            errorMsg.classList.add('hidden');
            showDashboard();
        } else {
            errorMsg.classList.remove('hidden');
        }
    });

    // Logout Action
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('isLoggedIn');
        showLogin();
    });

    // Dashboard Initialization
    let chartInstance = null;

    const initDashboard = () => {
        // Mock Data
        const crmData = {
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

        // Populate Recent Transactions Table (clear first to avoid duplicates)
        const tableBody = document.getElementById('transactions-body');
        tableBody.innerHTML = '';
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
        
        // Destroy existing chart if any to avoid rendering issues on re-login
        if (chartInstance) {
            chartInstance.destroy();
        }

        // Gradient for Issued Line
        const gradientIssued = ctx.createLinearGradient(0, 0, 0, 400);
        gradientIssued.addColorStop(0, 'rgba(16, 185, 129, 0.5)'); // Secondary color (green)
        gradientIssued.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
        
        // Gradient for Redeemed Line
        const gradientRedeemed = ctx.createLinearGradient(0, 0, 0, 400);
        gradientRedeemed.addColorStop(0, 'rgba(79, 70, 229, 0.5)'); // Primary color (indigo)
        gradientRedeemed.addColorStop(1, 'rgba(79, 70, 229, 0.0)');

        chartInstance = new Chart(ctx, {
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
    };

    checkAuth();
});