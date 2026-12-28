document.addEventListener('DOMContentLoaded', function () {
    const ctx = document.getElementById('quicChart').getContext('2d');

    // --- Data ---
    const ipv4Data = {
        labels: ['Jan 2025', 'Oct 2025', 'Feb 2026', 'Apr 2026', 'Jun 2026', 'Aug 2026', 'Dec 2026'],
        bar: {
            label: 'QUIC-enabled IPv4 Addresses',
            data: [8337, 10279, 10595, 11498, 11332, 9267, 13676],
        },
        line: {
            label: 'Percentage of Total IPv4 enabled QUIC (%)',
            data: [0.051, 0.062, 0.064, 0.070, 0.069, 0.056, 0.083], // IPv4 address frame: 16,486,912
        },
        yAxisLabel: 'Number of Addresses',
        chartTitle: 'QUIC-enabled IPv4 Addresses in Vietnam by Round',
    };

    // IPv6: Jan 2025 & Oct 2025 = no stats (null), first measured in Feb 2026
    const ipv6Data = {
        labels: ['Jan 2025', 'Oct 2025', 'Feb 2026', 'Apr 2026', 'Jun 2026', 'Aug 2026', 'Dec 2026'],
        bar: {
            label: 'QUIC-enabled IPv6 Addresses (hitlist)',
            data: [null, null, 3377, 3488, 3368, 3357, 3301],
        },
        line: {
            label: 'Percentage of Total IPv6 enabled QUIC (%)',
            data: [null, null, 0.378, 0.391, 0.377, 0.376, 0.370], // share of the 892,643-address IPv6 hitlist
        },
        yAxisLabel: 'Number of Addresses',
        chartTitle: 'QUIC-enabled IPv6 Addresses in Vietnam by Round',
    };

    let currentMode = 'ipv4'; // 'ipv4' | 'ipv6'

    // --- Custom plugin: draws sample-size badge inside chart area ---
    const sampleSizeBadgePlugin = {
        id: 'sampleSizeBadge',
        afterDraw(chart) {
            const opts = chart.options.plugins.sampleSizeBadge;
            if (!opts || !opts.display) return;

            const { ctx, chartArea: { left, top, right } } = chart;
            const text1 = 'Total IPv6 (hitlist)';
            const text2 = opts.total;

            const pad = { x: 12, y: 8 };
            const lineGap = 4;

            ctx.save();

            // Measure text
            ctx.font = 'bold 11px "Helvetica Neue", Helvetica, Arial, sans-serif';
            const w1 = ctx.measureText(text1).width;
            ctx.font = 'bold 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
            const w2 = ctx.measureText(text2).width;

            const boxW = Math.max(w1, w2) + pad.x * 2;
            const boxH = 11 + lineGap + 15 + pad.y * 2;
            const bx = left + 12;
            const by = top + 12;
            const radius = 6;

            // Draw rounded rect background
            ctx.beginPath();
            ctx.moveTo(bx + radius, by);
            ctx.lineTo(bx + boxW - radius, by);
            ctx.quadraticCurveTo(bx + boxW, by, bx + boxW, by + radius);
            ctx.lineTo(bx + boxW, by + boxH - radius);
            ctx.quadraticCurveTo(bx + boxW, by + boxH, bx + boxW - radius, by + boxH);
            ctx.lineTo(bx + radius, by + boxH);
            ctx.quadraticCurveTo(bx, by + boxH, bx, by + boxH - radius);
            ctx.lineTo(bx, by + radius);
            ctx.quadraticCurveTo(bx, by, bx + radius, by);
            ctx.closePath();
            ctx.fillStyle = 'rgba(72, 199, 142, 0.15)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(72, 199, 142, 0.6)';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            const cx = bx + boxW / 2;

            // Label row
            ctx.fillStyle = '#555';
            ctx.font = '11px "Helvetica Neue", Helvetica, Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText(text1, cx, by + pad.y);

            // Value row
            ctx.fillStyle = '#2d6a4f';
            ctx.font = 'bold 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
            ctx.fillText(text2, cx, by + pad.y + 11 + lineGap);

            ctx.restore();
        }
    };

    Chart.register(sampleSizeBadgePlugin);

    // --- Scale sync helper ---
    // Makes the dot sit exactly on the bar top by ensuring:
    //   lineMax / y1.max  ===  barMax / y.max
    // i.e. both values occupy the same fraction of their axes.
    function computeSyncedScales(d) {
        const barVals = d.bar.data.filter(v => v != null && v > 0);
        const lineVals = d.line.data.filter(v => v != null && v > 0);
        if (!barVals.length || !lineVals.length) return { yMax: undefined, y1Max: undefined, ticksCount: undefined };

        const barMax = Math.max(...barVals);
        const lineMax = Math.max(...lineVals);
        const PADDING = 2; // 100% headroom above the tallest bar
        
        // Find a "nice" step size for the Y axis
        const targetRange = barMax * PADDING;
        const roughStep = targetRange / 6; 
        const mag = Math.floor(Math.log10(roughStep || 1));
        const magPow = Math.pow(10, mag);
        const roughMsd = roughStep / magPow;
        let stepMsd;

        if (roughMsd <= 1.5) stepMsd = 1;
        else if (roughMsd <= 3.5) stepMsd = 2;
        else if (roughMsd <= 7.5) stepMsd = 5;
        else stepMsd = 10;

        const yStep = stepMsd * magPow;
        const yMax = Math.ceil(targetRange / yStep) * yStep;
        const ticksCount = Math.round(yMax / yStep) + 1; // Number of ticks including 0

        // Synchronize y1 scales exactly proportionally
        const y1Max = lineMax * (yMax / barMax);

        return { yMax, y1Max, ticksCount };
    }

    const initScales = computeSyncedScales(ipv4Data);

    function buildChartData(d) {
        return {
            labels: d.labels,
            datasets: [
                {
                    type: 'bar',
                    label: d.bar.label,
                    data: d.bar.data,
                    backgroundColor: currentMode === 'ipv4'
                        ? 'rgba(54, 162, 235, 0.8)'
                        : 'rgba(72, 199, 142, 0.8)',
                    borderColor: currentMode === 'ipv4'
                        ? 'rgba(54, 162, 235, 1)'
                        : 'rgba(72, 199, 142, 1)',
                    borderWidth: 1,
                    yAxisID: 'y',
                    order: 2,
                    spanGaps: false,
                },
                {
                    type: 'line',
                    label: d.line.label,
                    data: d.line.data,
                    borderColor: '#FF6384',
                    backgroundColor: '#FF6384',
                    borderWidth: 2,
                    tension: 0,
                    fill: false,
                    pointBackgroundColor: '#FF6384',
                    yAxisID: 'y1',
                    order: 1,
                    spanGaps: false,
                }
            ]
        };
    }

    const config = {
        data: buildChartData(ipv4Data),
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        font: {
                            family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                            size: 12,
                            weight: 'bold'
                        },
                    }
                },
                title: {
                    display: true,
                    text: ipv4Data.chartTitle,
                    font: {
                        size: 16,
                        family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                        weight: 'bold'
                    },
                    padding: {
                        top: 10,
                        bottom: 30
                    }
                },
                sampleSizeBadge: {
                    display: false,
                    total: ''
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function (context) {
                            const val = context.parsed.y;
                            if (val === null || val === undefined) {
                                return context.dataset.label + ': No statistics available';
                            }
                            return context.dataset.label + ': ' + val.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    beginAtZero: true,
                    max: initScales.yMax,
                    ticks: {
                        count: initScales.ticksCount
                    },
                    title: {
                        display: true,
                        text: 'Number of Addresses'
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    beginAtZero: true,
                    max: initScales.y1Max,
                    ticks: {
                        count: initScales.ticksCount,
                        callback: function(value) {
                            return Number(value.toFixed(3));
                        }
                    },
                    title: {
                        display: true,
                        text: 'Percentage (%)'
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        },
    };

    const chart = new Chart(ctx, config);

    // --- Switch Logic ---
    const btnIPv4 = document.getElementById('switchIPv4');
    const btnIPv6 = document.getElementById('switchIPv6');
    const chartDescription = document.getElementById('chartDescription');

    function switchChart(mode) {
        currentMode = mode;
        const d = mode === 'ipv4' ? ipv4Data : ipv6Data;

        // Update data
        chart.data = buildChartData(d);

        // Update title & in-chart badge
        chart.options.plugins.title.text = d.chartTitle;
        if (mode === 'ipv6') {
            chart.options.plugins.sampleSizeBadge.display = true;
            chart.options.plugins.sampleSizeBadge.total = '892,643';
        } else {
            chart.options.plugins.sampleSizeBadge.display = false;
        }

        // Sync scales so dot lands exactly on bar top, and grids perfectly align
        const scales = computeSyncedScales(d);
        chart.options.scales.y.max = scales.yMax;
        chart.options.scales.y.ticks.count = scales.ticksCount;
        
        chart.options.scales.y1.max = scales.y1Max;
        chart.options.scales.y1.ticks.count = scales.ticksCount;
        chart.options.scales.y1.display = true;

        chart.update();

        // Update button states
        if (btnIPv4 && btnIPv6) {
            if (mode === 'ipv4') {
                btnIPv4.classList.add('active');
                btnIPv6.classList.remove('active');
            } else {
                btnIPv6.classList.add('active');
                btnIPv4.classList.remove('active');
            }
        }

        // Update description text
        if (chartDescription) {
            if (mode === 'ipv4') {
                chartDescription.textContent = 'The chart below shows QUIC-enabled IPv4 addresses in Vietnam by measurement round. Totals also depend on which addresses were attempted in each round. The December 2026 round used a different vantage point and scanner settings, so differences from earlier rounds may partly reflect the measurement setup.';
            } else {
                chartDescription.textContent = 'The chart below shows QUIC-enabled IPv6 addresses in Vietnam by measurement round. Totals also depend on which addresses were attempted in each round. The December 2026 round used a different vantage point and scanner settings, so differences from earlier rounds may partly reflect the measurement setup.';
            }
        }

        // Re-populate export selects with current dataset labels
        populateExportSelects(d);
    }

    if (btnIPv4) btnIPv4.addEventListener('click', () => switchChart('ipv4'));
    if (btnIPv6) btnIPv6.addEventListener('click', () => switchChart('ipv6'));

    // --- Export Functionality ---
    const singleDateSelect = document.getElementById('singleDateSelect');
    const startDateSelect = document.getElementById('startDateSelect');
    const endDateSelect = document.getElementById('endDateSelect');

    function populateExportSelects(d) {
        if (!singleDateSelect || !startDateSelect || !endDateSelect) return;
        [singleDateSelect, startDateSelect, endDateSelect].forEach(sel => {
            sel.innerHTML = '';
        });
        d.labels.forEach((label, index) => {
            const option = new Option(label, index);
            singleDateSelect.add(option.cloneNode(true));
            startDateSelect.add(option.cloneNode(true));
            endDateSelect.add(option.cloneNode(true));
        });
        endDateSelect.value = d.labels.length - 1;
    }

    // Initial population
    populateExportSelects(ipv4Data);

    function downloadCSV(filename, rows) {
        const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function getCSVData(indices) {
        const datasets = chart.data.datasets || [];
        const currentData = currentMode === 'ipv4' ? ipv4Data : ipv6Data;
        const header = ['Date', ...datasets.map(ds => ds.label || 'Series')];
        const rows = [header.join(',')];

        indices.forEach(i => {
            const label = currentData.labels[i];
            const row = [label, ...datasets.map(ds => {
                const v = Array.isArray(ds.data) ? ds.data[i] : '';
                if (v === null || v === undefined) return 'N/A';
                return typeof v === 'number' ? v : (v ?? '');
            })];
            rows.push(row.join(','));
        });
        return rows;
    }

    // Export Single Date
    const exportSingleBtn = document.getElementById('exportSingleBtn');
    if (exportSingleBtn) {
        exportSingleBtn.addEventListener('click', function () {
            const index = parseInt(singleDateSelect.value);
            const rows = getCSVData([index]);
            const currentData = currentMode === 'ipv4' ? ipv4Data : ipv6Data;
            const label = currentData.labels[index].replace(/\s+/g, '_');
            downloadCSV(`quic_${currentMode}_data_${label}.csv`, rows);
        });
    }

    // Export Range
    const exportRangeBtn = document.getElementById('exportRangeBtn');
    if (exportRangeBtn) {
        exportRangeBtn.addEventListener('click', function () {
            const start = parseInt(startDateSelect.value);
            const end = parseInt(endDateSelect.value);

            if (start > end) {
                alert('Start date must be before or equal to end date.');
                return;
            }

            const indices = [];
            for (let i = start; i <= end; i++) {
                indices.push(i);
            }

            const rows = getCSVData(indices);
            downloadCSV(`quic_${currentMode}_data_range.csv`, rows);
        });
    }
});
