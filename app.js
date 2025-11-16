const API_SUMMARY = "https://qjw5uvq118.execute-api.us-east-1.amazonaws.com/prod/getSalesSummary";
const API_TOP = "https://i222j4ciw9.execute-api.us-east-1.amazonaws.com/prod/getTopProducts";

// Fetch Sales Summary
async function loadSalesSummary() {
    const resp = await fetch(API_SUMMARY);
    return resp.json();
}

// Load charts for summary data
async function renderCharts() {
    const data = await loadSalesSummary();

    // Group by category
    const categories = {};
    const regions = {};

    data.forEach(item => {
        // category totals
        if (!categories[item.category]) {
            categories[item.category] = {
                total_sales: 0,
                avg_profit_margin: 0,
                count: 0
            };
        }
        categories[item.category].total_sales += item.total_sales;
        categories[item.category].avg_profit_margin += item.avg_profit_margin;
        categories[item.category].count++;

        // region totals
        if (!regions[item.region]) regions[item.region] = 0;
        regions[item.region] += item.total_quantity;
    });

    // Chart 1: Total sales by category
    new Chart(document.getElementById("chartSales"), {
        type: "bar",
        data: {
            labels: Object.keys(categories),
            datasets: [{
                label: "Total Sales",
                data: Object.values(categories).map(c => c.total_sales),
                backgroundColor: "#4A90E2"
            }]
        }
    });

    // Chart 2: Average profit margin
    new Chart(document.getElementById("chartProfit"), {
        type: "bar",
        data: {
            labels: Object.keys(categories),
            datasets: [{
                label: "Avg Profit Margin (%)",
                data: Object.values(categories).map(c => c.avg_profit_margin / c.count),
                backgroundColor: "#50C878"
            }]
        }
    });

    // Chart 3: Total quantity by region
    new Chart(document.getElementById("chartQuantity"), {
        type: "bar",
        data: {
            labels: Object.keys(regions),
            datasets: [{
                label: "Total Quantity",
                data: Object.values(regions),
                backgroundColor: "#F5A623"
            }]
        }
    });
}

// Top Products by Region
let topProductsChart = null;

async function loadTopProducts(region) {
    const resp = await fetch(API_TOP + `?region=${region}`);
    return resp.json();
}

document.getElementById("regionSelect").addEventListener("change", async (e) => {
    const region = e.target.value;
    if (!region) return;

    const data = await loadTopProducts(region);
    console.log("TOP DATA:", data);   // 👈 AQUI

    const labels = data.map(i => i.product_name);
    const values = data.map(i => i.total_sales);


    if (topProductsChart) {
        topProductsChart.destroy();
    }

    topProductsChart = new Chart(document.getElementById("chartTopProducts"), {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: `Top Products - ${region}`,
                data: values,
                backgroundColor: "#9B59B6"
            }]
        }
    });
});


renderCharts();
