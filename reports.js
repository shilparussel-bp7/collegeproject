export class Reports {
    constructor(eventManager, authManager) {
        this.eventManager = eventManager;
        this.authManager = authManager;
        this.charts = new Map();
    }

    initialize() {
        this.renderReports();
        this.setupCharts();
    }

    renderReports() {
        const user = this.authManager.getCurrentUser();
        if (!user || user.role !== 'organizer') return;

        const stats = this.eventManager.getEventStatistics(user.id);
        this.updateReportStats(stats);
    }

    updateReportStats(stats) {
        document.getElementById('report-total-events').textContent = stats.totalEvents;
        document.getElementById('report-total-participants').textContent = stats.totalParticipants;
        document.getElementById('report-avg-participation').textContent = `${stats.avgParticipation}%`;
        
        if (stats.mostPopularEvent) {
            document.getElementById('report-popular-category').textContent = 
                stats.mostPopularEvent.name;
        } else {
            document.getElementById('report-popular-category').textContent = '-';
        }
    }

    setupCharts() {
        this.setupCategoryChart();
        this.setupParticipationChart();
        this.setupMonthlyChart();
    }

    setupCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;

        const user = this.authManager.getCurrentUser();
        const stats = this.eventManager.getEventStatistics(user.id);
        
        const categoryData = Object.entries(stats.categoryDistribution).map(([category, count]) => ({
            category,
            count
        }));

        this.createPieChart(ctx, categoryData, 'Events by Category');
    }

    setupParticipationChart() {
        const ctx = document.getElementById('participationChart');
        if (!ctx) return;

        const user = this.authManager.getCurrentUser();
        const events = this.eventManager.getEventsByOrganizer(user.id)
            .slice(0, 5)
            .map(event => ({
                name: event.name,
                participation: Math.round((event.registered / event.capacity) * 100)
            }));

        this.createBarChart(ctx, events, 'Participation Rate');
    }

    setupMonthlyChart() {
        const ctx = document.getElementById('monthlyChart');
        if (!ctx) return;

        // Generate sample monthly data
        const monthlyData = this.generateMonthlyData();
        this.createLineChart(ctx, monthlyData, 'Events by Month');
    }

    createPieChart(ctx, data, title) {
        if (window.Chart) {
            const chart = new Chart(ctx, {
                type: 'pie',
                data: {
                    labels: data.map(d => d.category),
                    datasets: [{
                        data: data.map(d => d.count),
                        backgroundColor: ['#7E57C2', '#26A69A', '#FF7043', '#FFA726'],
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: title
                        }
                    }
                }
            });
            this.charts.set('category', chart);
        }
    }

    createBarChart(ctx, data, title) {
        if (window.Chart) {
            const chart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: data.map(d => d.name),
                    datasets: [{
                        label: 'Participation %',
                        data: data.map(d => d.participation),
                        backgroundColor: '#7E57C2'
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100
                        }
                    },
                    plugins: {
                        title: {
                            display: true,
                            text: title
                        }
                    }
                }
            });
            this.charts.set('participation', chart);
        }
    }

    createLineChart(ctx, data, title) {
        if (window.Chart) {
            const chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.map(d => d.month),
                    datasets: [{
                        label: 'Events',
                        data: data.map(d => d.count),
                        borderColor: '#7E57C2',
                        tension: 0.1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: title
                        }
                    }
                }
            });
            this.charts.set('monthly', chart);
        }
    }

    generateMonthlyData() {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        return months.map(month => ({
            month,
            count: Math.floor(Math.random() * 10) + 1
        }));
    }

    destroyCharts() {
        this.charts.forEach(chart => {
            chart.destroy();
        });
        this.charts.clear();
    }

    refresh() {
        this.destroyCharts();
        this.renderReports();
        this.setupCharts();
    }
}