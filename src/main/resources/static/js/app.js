// ==========================================
// 1. GLOBAL STATE & CONFIGURATION
// ==========================================
const chartsMap = {};
let globalChartType = 'candles';
let allAvailableStocks = [];
let userWatchlist = JSON.parse(localStorage.getItem('my_watchlist')) || ['AAPL', 'TSLA', 'NVDA', 'MSFT'];

let activeSymbol = null;
let currentTimeframe = { range: '1y', interval: '1d' };
let currentCompareTimeframe = { range: '1y', interval: '1d' };

// State for Watchlist Pagination
let watchlistPage = 0;

// All 11 Sectors of the US Economy with their Top 10 companies
const sectorStocksMap = {
    "XLK": [ {sym: "MSFT", name: "Microsoft"}, {sym: "AAPL", name: "Apple"}, {sym: "NVDA", name: "Nvidia"}, {sym: "AVGO", name: "Broadcom"}, {sym: "CRM", name: "Salesforce"}, {sym: "AMD", name: "AMD"}, {sym: "ADBE", name: "Adobe"}, {sym: "CSCO", name: "Cisco"}, {sym: "INTC", name: "Intel"}, {sym: "ORCL", name: "Oracle"} ],
    "XLV": [ {sym: "LLY", name: "Eli Lilly"}, {sym: "UNH", name: "UnitedHealth"}, {sym: "JNJ", name: "Johnson&Johnson"}, {sym: "MRK", name: "Merck"}, {sym: "ABBV", name: "AbbVie"}, {sym: "TMO", name: "Thermo Fisher"}, {sym: "AMGN", name: "Amgen"}, {sym: "PFE", name: "Pfizer"}, {sym: "ABT", name: "Abbott"}, {sym: "DHR", name: "Danaher"} ],
    "XLF": [ {sym: "BRK-B", name: "Berkshire"}, {sym: "JPM", name: "JPMorgan"}, {sym: "V", name: "Visa"}, {sym: "MA", name: "Mastercard"}, {sym: "BAC", name: "Bank of America"}, {sym: "WFC", name: "Wells Fargo"}, {sym: "SPGI", name: "S&P Global"}, {sym: "GS", name: "Goldman Sachs"}, {sym: "MS", name: "Morgan Stanley"}, {sym: "AXP", name: "Amex"} ],
    "XLY": [ {sym: "AMZN", name: "Amazon"}, {sym: "TSLA", name: "Tesla"}, {sym: "HD", name: "Home Depot"}, {sym: "MCD", name: "McDonald's"}, {sym: "LOW", name: "Lowe's"}, {sym: "BKNG", name: "Booking"}, {sym: "SBUX", name: "Starbucks"}, {sym: "TJX", name: "TJX Cos"}, {sym: "NKE", name: "Nike"}, {sym: "CMG", name: "Chipotle"} ],
    "XLC": [ {sym: "META", name: "Meta"}, {sym: "GOOGL", name: "Alphabet"}, {sym: "NFLX", name: "Netflix"}, {sym: "CMCSA", name: "Comcast"}, {sym: "DIS", name: "Disney"}, {sym: "VZ", name: "Verizon"}, {sym: "T", name: "AT&T"}, {sym: "CHTR", name: "Charter"}, {sym: "EA", name: "Electronic Arts"}, {sym: "WBD", name: "Warner Bros"} ],
    "XLI": [ {sym: "GE", name: "General Electric"}, {sym: "CAT", name: "Caterpillar"}, {sym: "UNP", name: "Union Pacific"}, {sym: "BA", name: "Boeing"}, {sym: "HON", name: "Honeywell"}, {sym: "RTX", name: "RTX Corp"}, {sym: "UPS", name: "UPS"}, {sym: "LMT", name: "Lockheed Martin"}, {sym: "DE", name: "Deere"}, {sym: "ADP", name: "ADP"} ],
    "XLP": [ {sym: "PG", name: "Procter&Gamble"}, {sym: "COST", name: "Costco"}, {sym: "WMT", name: "Walmart"}, {sym: "KO", name: "Coca-Cola"}, {sym: "PEP", name: "PepsiCo"}, {sym: "PM", name: "Philip Morris"}, {sym: "MO", name: "Altria"}, {sym: "MDLZ", name: "Mondelez"}, {sym: "TGT", name: "Target"}, {sym: "CL", name: "Colgate"} ],
    "XLE": [ {sym: "XOM", name: "Exxon Mobil"}, {sym: "CVX", name: "Chevron"}, {sym: "COP", name: "ConocoPhillips"}, {sym: "EOG", name: "EOG Resources"}, {sym: "SLB", name: "Schlumberger"}, {sym: "MPC", name: "Marathon Pete"}, {sym: "PSX", name: "Phillips 66"}, {sym: "VLO", name: "Valero"}, {sym: "OXY", name: "Occidental"}, {sym: "HES", name: "Hess"} ],
    "XLU": [ {sym: "NEE", name: "NextEra"}, {sym: "SO", name: "Southern Co"}, {sym: "DUK", name: "Duke Energy"}, {sym: "SRE", name: "Sempra"}, {sym: "AEP", name: "Am. Electric"}, {sym: "D", name: "Dominion"}, {sym: "CEG", name: "Constellation"}, {sym: "EXC", name: "Exelon"}, {sym: "PCG", name: "PG&E"}, {sym: "ED", name: "Con Edison"} ],
    "XLRE": [ {sym: "PLD", name: "Prologis"}, {sym: "AMT", name: "Am. Tower"}, {sym: "EQIX", name: "Equinix"}, {sym: "WELL", name: "Welltower"}, {sym: "SPG", name: "Simon Prop"}, {sym: "PSA", name: "Public Storage"}, {sym: "O", name: "Realty Income"}, {sym: "DLR", name: "Digital Realty"}, {sym: "CSGP", name: "CoStar"}, {sym: "VICI", name: "VICI Prop"} ],
    "XLB": [ {sym: "LIN", name: "Linde"}, {sym: "SHW", name: "Sherwin-Williams"}, {sym: "FCX", name: "Freeport-McMoRan"}, {sym: "ECL", name: "Ecolab"}, {sym: "APD", name: "Air Products"}, {sym: "NEM", name: "Newmont"}, {sym: "DOW", name: "Dow Inc"}, {sym: "CTVA", name: "Corteva"}, {sym: "NUE", name: "Nucor"}, {sym: "VMC", name: "Vulcan Mat"} ]
};

const chartResizeObserver = new ResizeObserver(entries => {
    for (let entry of entries) {
        const containerId = entry.target.id;
        if (chartsMap[containerId] && entry.contentRect.width > 0) {
            chartsMap[containerId].chart.resize(entry.contentRect.width, entry.target.clientHeight);
        }
    }
});

// ==========================================
// 2. TIMEFRAME HANDLERS & TERMINAL LOGIC
// ==========================================
function showStockDetails(symbol) {
    activeSymbol = symbol;
    document.querySelectorAll('.sidebar-item').forEach(el => el.classList.toggle('active', el.dataset.symbol === symbol));
    document.getElementById('active-symbol-name').innerText = symbol;
    fetchAndDrawTerminal('active-chart-container', symbol, currentTimeframe.range, currentTimeframe.interval);
}

function changeTimeframe(range, interval) {
    currentTimeframe = { range, interval };
    const btnMap = { '1d': '1D', '5d': '1W', '1mo': '1M', '6mo': '6M', '1y': '1Y', '3y': '3Y', '5y': '5Y' };
    document.querySelectorAll('#filters-active-chart button').forEach(btn => {
        btn.classList.toggle('active', btn.innerText === btnMap[range]);
    });
    if (activeSymbol) showStockDetails(activeSymbol);
}

function changeCompareTimeframe(range, interval) {
    currentCompareTimeframe = { range, interval };
    const btnMap = { '1d': '1D', '5d': '1W', '1mo': '1M', '6mo': '6M', '1y': '1Y', '3y': '3Y', '5y': '5Y' };

    document.querySelectorAll('#filters-compare-board button').forEach(btn => {
        btn.classList.toggle('active', btn.innerText === btnMap[range]);
    });

    const dropZone = document.getElementById('compare-drop-zone');
    const cards = dropZone.querySelectorAll('.chart-container');
    cards.forEach(card => {
        const symbol = chartsMap[card.id]?.symbol;
        if (symbol) fetchAndDrawTerminal(card.id, symbol, range, interval);
    });
}

function changeSingleChartTimeframe(containerId, range, interval, btnElement) {
    const mainIndices = ['chart-1', 'chart-2', 'chart-3'];
    const sectorGroup = ['chart-4', 'chart-5']; // Τα δύο γραφήματα του Sector Rotation

    // 1. Συγχρονισμός για Main Indices (1, 2, 3)
    if (mainIndices.includes(containerId)) {
        const targetText = btnElement.innerText;
        mainIndices.forEach(id => {
            let sym = chartsMap[id]?.symbol || document.querySelector(`#${id}`).parentElement.querySelector('.controls').innerText.split(' ')[0].trim();
            if (!sym) return;
            document.querySelectorAll(`#filters-${id} button`).forEach(btn => btn.classList.toggle('active', btn.innerText === targetText));
            fetchAndDrawTerminal(id, sym, range, interval);
        });
    }
    // 2. ΣΥΓΧΡΟΝΙΣΜΟΣ ΓΙΑ SECTOR ROTATION (4 & 5)
    else if (sectorGroup.includes(containerId)) {
        const targetText = btnElement.innerText;
        sectorGroup.forEach(id => {
            // Παίρνουμε το σύμβολο από το αντίστοιχο Select (το 4 από το sector, το 5 από το stock)
            let sym = (id === 'chart-4')
                ? document.getElementById('select-sector-4').value
                : document.getElementById('select-stock-5').value;

            // Ενημερώνουμε οπτικά τα κουμπιά και για τα δύο charts
            const buttons = document.querySelectorAll(`#filters-${id} button`);
            buttons.forEach(btn => btn.classList.toggle('active', btn.innerText === targetText));

            fetchAndDrawTerminal(id, sym, range, interval);
        });
    }
    // 3. Κανονική λειτουργία για μεμονωμένα γραφήματα (π.χ. στο Terminal)
    else {
        let symbol = chartsMap[containerId]?.symbol;
        if (!symbol) {
            const controlsText = btnElement.closest('.header-top').querySelector('.controls').innerText;
            symbol = controlsText.split(' ')[0].trim();
        }
        if (!symbol) return;
        document.querySelectorAll(`#filters-${containerId} button`).forEach(btn => btn.classList.remove('active'));
        btnElement.classList.add('active');
        fetchAndDrawTerminal(containerId, symbol, range, interval);
    }
}

function renderWatchlistSidebar() {
    const listCont = document.getElementById('sidebar-list');
    if (!listCont) return;

    // 1. Sorting (ETFs always at the top)
    const indexETFs = ['SPY', 'QQQ', 'DIA', 'IWM', 'XLK', 'XLV', 'XLF', 'XLY', 'XLC', 'XLI', 'XLP', 'XLE', 'XLU', 'XLRE', 'XLB'];
    userWatchlist.sort((a, b) => {
        const aIsIndex = indexETFs.includes(a);
        const bIsIndex = indexETFs.includes(b);
        if (aIsIndex && !bIsIndex) return -1;
        if (!aIsIndex && bIsIndex) return 1;
        return 0;
    });

    // 2. Pagination Logic (10 items per page)
    const itemsPerPage = 10;
    const totalPages = Math.ceil(userWatchlist.length / itemsPerPage);

    // Safety check: If items are deleted, adjust current page
    if (watchlistPage >= totalPages && totalPages > 0) watchlistPage = totalPages - 1;

    const start = watchlistPage * itemsPerPage;
    const paginatedItems = userWatchlist.slice(start, start + itemsPerPage);

    // 3. Update watchlist counter
    const countSpan = document.getElementById('watchlist-count');
    if (countSpan) countSpan.innerText = `(${userWatchlist.length})`;

    if (userWatchlist.length === 0) {
        listCont.innerHTML = '<p style="color: #888; font-size: 14px; text-align: center;">Empty.</p>';
        return;
    }

    // 4. Render the 10 items
    let html = paginatedItems.map(sym => `
        <div class="sidebar-item ${activeSymbol === sym ? 'active' : ''}" 
             data-symbol="${sym}" 
             draggable="true" 
             ondragstart="handleSidebarDragStart(event, '${sym}')" 
             onclick="showStockDetails('${sym}')"
             ondblclick="addDroppedChart('${sym}')"> <span>${sym}</span>
            <span class="remove-small" onclick="event.stopPropagation(); removeFromWatchlist('${sym}')">✕</span>
        </div>
    `).join('')

    // 5. Add Pagination Controls if multiple pages exist
    if (totalPages > 1) {
        html += `
            <div style="display:flex; justify-content:center; align-items:center; gap:12px; margin-top:15px; padding:10px 0; border-top:1px solid #eee;">
                <button onclick="changeWatchlistPage(-1)" ${watchlistPage === 0 ? 'disabled' : ''} 
                        style="cursor:pointer; padding:2px 8px; border:1px solid #ddd; background:white; border-radius:4px;">&lt;</button>
                <span style="font-size:12px; color:#666; font-weight:600;">Page ${watchlistPage + 1} of ${totalPages}</span>
                <button onclick="changeWatchlistPage(1)" ${watchlistPage >= totalPages - 1 ? 'disabled' : ''} 
                        style="cursor:pointer; padding:2px 8px; border:1px solid #ddd; background:white; border-radius:4px;">&gt;</button>
            </div>
        `;
    }

    listCont.innerHTML = html;
    if (!activeSymbol && userWatchlist.length > 0) showStockDetails(userWatchlist[0]);
}

// ==========================================
// 3. DRAG & DROP SWAPPING LOGIC (LONG PRESS)
// ==========================================
let draggedCardElement = null;

function handleSidebarDragStart(e, symbol) {
    e.dataTransfer.setData('text/plain', 'NEW:' + symbol);
}

function handleCardDragStart(e) {
    draggedCardElement = this;
    e.dataTransfer.setData('text/plain', 'SWAP');
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => this.classList.add('dragging'), 0);
}

function handleCardDragEnd(e) {
    this.classList.remove('dragging');
    draggedCardElement = null;
    document.querySelectorAll('.dropped-chart-card').forEach(c => c.classList.remove('drag-over-card'));
}

function handleCardDragOver(e) {
    e.preventDefault();
    if (draggedCardElement && draggedCardElement !== this) { this.classList.add('drag-over-card'); }
}

function handleCardDragLeave(e) {
    this.classList.remove('drag-over-card');
}

function handleCardDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    this.classList.remove('drag-over-card');

    const data = e.dataTransfer.getData('text/plain');
    if (data && data.startsWith('NEW:')) {
        addDroppedChart(data.split(':')[1]);
    } else if (data === 'SWAP' && draggedCardElement && draggedCardElement !== this) {
        swapElements(draggedCardElement, this);
        window.dispatchEvent(new Event('resize'));
    }
}

function swapElements(obj1, obj2) {
    const parent = obj1.parentNode;
    const sibling1 = obj1.nextSibling === obj2 ? obj1 : obj1.nextSibling;
    parent.insertBefore(obj1, obj2);
    parent.insertBefore(obj2, sibling1);
}

function initDragAndDrop() {
    const dropZone = document.getElementById('compare-drop-zone');
    if (!dropZone) return;

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const data = e.dataTransfer.getData('text/plain');
        if (data && data.startsWith('NEW:')) {
            addDroppedChart(data.split(':')[1]);
        }
    });
}

function addDroppedChart(symbol) {
    const dropZone = document.getElementById('compare-drop-zone');
    const placeholder = dropZone.querySelector('.drop-placeholder');
    if (placeholder) {
        placeholder.remove();
        dropZone.style.alignItems = 'stretch';
        dropZone.style.justifyContent = 'flex-start';
    }

    const containerId = `drop-chart-${symbol}-${Date.now()}`;
    const card = document.createElement('div');
    card.className = 'dropped-chart-card';

    card.addEventListener('dragstart', handleCardDragStart);
    card.addEventListener('dragend', handleCardDragEnd);
    card.addEventListener('dragover', handleCardDragOver);
    card.addEventListener('dragleave', handleCardDragLeave);
    card.addEventListener('drop', handleCardDrop);

    card.innerHTML = `
        <div class="header-top" style="margin-bottom: 10px;">
            <div style="display:flex; align-items:center;">
                <strong style="color: #2962ff; font-size: 16px;">${symbol}</strong>
                <span id="perf-${containerId}" class="perf-badge"></span>
            </div>
            <button onclick="removeDroppedChart(this, '${containerId}')" style="border:none; background:none; color:#ef5350; cursor:pointer; font-weight:bold; font-size: 16px;">✕</button>
        </div>
        <div id="${containerId}" class="chart-container" style="height: 250px; flex-grow: 1;"></div>
    `;
    dropZone.appendChild(card);

    // --- LONG PRESS LOGIC FOR DRAG & DROP ---
    let pressTimer;
    card.addEventListener('mousedown', (e) => {
        if (e.target.tagName === 'BUTTON') return;
        pressTimer = setTimeout(() => {
            card.setAttribute('draggable', 'true');
            card.style.boxShadow = '0 0 0 2px #2962ff';
        }, 100);
    });

    const resetDragState = () => {
        clearTimeout(pressTimer);
        card.setAttribute('draggable', 'false');
        card.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
    };

    card.addEventListener('mouseup', resetDragState);
    card.addEventListener('mouseleave', resetDragState);
    card.addEventListener('dragend', resetDragState);

    fetchAndDrawTerminal(containerId, symbol, currentCompareTimeframe.range, currentCompareTimeframe.interval);
}

function removeDroppedChart(btnElement, containerId) {
    btnElement.parentElement.parentElement.remove();
    if (chartsMap[containerId]) {
        chartResizeObserver.unobserve(document.getElementById(containerId));
        chartsMap[containerId].chart.remove();
        delete chartsMap[containerId];
    }
    const dropZone = document.getElementById('compare-drop-zone');
    if (dropZone.querySelectorAll('.dropped-chart-card').length === 0) {
        dropZone.style.alignItems = 'center';
        dropZone.style.justifyContent = 'center';
        dropZone.innerHTML = '<span class="drop-placeholder">Drop stocks here to compare charts</span>';
    }
}

// ==========================================
// 4. CORE CHART RENDERING ENGINE
// ==========================================
async function fetchAndDrawTerminal(containerId, symbol, range, interval) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.classList.add('chart-loading');

    if (chartsMap[containerId]) {
        chartResizeObserver.unobserve(container);
        chartsMap[containerId].chart.remove();
    }

    try {
        const response = await fetch(`/api/market-data?symbol=${symbol}&range=${range}&interval=${interval}`);
        const data = await response.json();

        if (!data || !data.chart || !data.chart.result) throw new Error("No data");
        const res = data.chart.result[0];

        let parsedData = res.timestamp.map((t, i) => ({
            time: (interval.includes('m') || interval.includes('h')) ? t : new Date(t * 1000).toISOString().split('T')[0],
            open: res.indicators.quote[0].open[i],
            high: res.indicators.quote[0].high[i],
            low: res.indicators.quote[0].low[i],
            close: res.indicators.quote[0].close[i],
            value: res.indicators.quote[0].close[i]
        })).filter(d => d.open != null);

        let pointsToShow = parsedData.length;
        if (interval === '1d') {
            const daysMap = { '1mo': 21, '6mo': 126, '1y': 252, '3y': 756, '5y': 1260 };
            if (daysMap[range]) pointsToShow = daysMap[range];
        } else {
            if (range === '1d') pointsToShow = 400;
            if (range === '5d') pointsToShow = 2000;
        }

        const displayedData = parsedData.slice(-pointsToShow);

        const chart = LightweightCharts.createChart(container, {
            width: container.clientWidth,
            height: container.clientHeight || 350,
            layout: { background: { color: '#ffffff' }, textColor: '#333' },
            timeScale: { timeVisible: true, secondsVisible: false },
            grid: { vertLines: { color: '#f0f3fa' }, horzLines: { color: '#f0f3fa' } },
        });

        const series = globalChartType === 'line'
            ? chart.addLineSeries({ color: '#2962ff', lineWidth: 2 })
            : chart.addCandlestickSeries({ upColor: '#26a69a', downColor: '#ef5350' });

        series.setData(displayedData);
        chartsMap[containerId] = { chart, symbol, data: displayedData, range, interval };

        chartResizeObserver.observe(container);
        chart.timeScale().fitContent();

        const el = document.getElementById(`perf-${containerId}`);
        if (el && displayedData.length > 1) {
            const startPrice = displayedData[0].close;
            const endPrice = displayedData[displayedData.length - 1].close;
            const diff = ((endPrice - startPrice) / startPrice * 100).toFixed(2);
            el.innerText = (diff >= 0 ? "+" : "") + diff + "%";
            el.className = "perf-badge " + (diff >= 0 ? "pos" : "neg");
        }

    } catch(e) {
        container.innerHTML = `<div class="no-results">Data unavailable for ${symbol}</div>`;
    } finally {
        container.classList.remove('chart-loading');
    }
}

// ==========================================
// 5. SEARCH & AUTOCOMPLETE
// ==========================================
async function initSearchData() {
    try {
        // Update popular tags to include top ETFs
        renderPopularTags(['SPY', 'QQQ', 'DIA', 'IWM', 'XLK', 'XLV', 'XLF', 'XLY', 'NVDA', 'AAPL']);

        // Define Core ETFs manually to ensure they always exist in search
        const coreETFs = [
            {symbol: "SPY", companyName: "S&P 500 ETF"},
            {symbol: "QQQ", companyName: "Nasdaq 100 ETF"},
            {symbol: "DIA", companyName: "Dow Jones ETF"},
            {symbol: "IWM", companyName: "Russell 2000 ETF"},
            {symbol: "XLK", companyName: "Technology Sector"},
            {symbol: "XLV", companyName: "Health Care Sector"},
            {symbol: "XLF", companyName: "Financial Sector"},
            {symbol: "XLY", companyName: "Consumer Disc Sector"},
            {symbol: "XLC", companyName: "Communication Sector"},
            {symbol: "XLE", companyName: "Energy Sector"}
        ];

        // Fetch stocks from the server
        const [spy, qqq] = await Promise.all([
            fetch('/api/indices/sp500').then(r => r.ok ? r.json() : []),
            fetch('/api/indices/nasdaq').then(r => r.ok ? r.json() : [])
        ]);

        const combined = [...coreETFs, ...spy, ...qqq];

        // Deduplication Logic
        const uniqueMap = new Map();
        combined.forEach(item => {
            const ticker = (item.symbol || item.sym || "").toUpperCase();
            if (ticker && !uniqueMap.has(ticker)) {
                uniqueMap.set(ticker, item);
            }
        });

        allAvailableStocks = Array.from(uniqueMap.values());
        console.log("Search engine loaded with " + allAvailableStocks.length + " symbols.");

    } catch (e) {
        console.error("Search API Error:", e);
    }
}

const searchInput = document.getElementById('stock-search');
const suggestionsBox = document.getElementById('search-suggestions');

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const val = e.target.value.toUpperCase().trim();
        if (val.length < 1) { suggestionsBox.style.display = 'none'; return; }
        const matches = allAvailableStocks.filter(s => {
            const sym = (s.symbol || s.sym || "").toUpperCase();
            const name = (s.companyName || s.name || "").toUpperCase();
            return sym.includes(val) || name.includes(val);
        }).slice(0, 10);
        suggestionsBox.innerHTML = matches.map(s => `<div class="suggestion-item" onclick="selectSuggestion('${s.symbol || s.sym}')"><strong>${s.symbol || s.sym}</strong> - ${s.companyName || s.name}</div>`).join('');
        suggestionsBox.style.display = matches.length > 0 ? 'block' : 'none';
    });
}

// --- UNIFIED ADD & SAVE FUNCTION ---
function addToWatchlist(sym) {
    const symbol = sym.toUpperCase().trim();
    if (symbol && !userWatchlist.includes(symbol)) {
        userWatchlist.push(symbol);
        localStorage.setItem('my_watchlist', JSON.stringify(userWatchlist));
        renderWatchlistSidebar();
    }
    if (searchInput) searchInput.value = '';
    if (suggestionsBox) suggestionsBox.style.display = 'none';
}

function changeWatchlistPage(direction) {
    watchlistPage += direction;
    renderWatchlistSidebar();
}

function selectSuggestion(sym) {
    addToWatchlist(sym);
}

document.getElementById('add-to-watchlist-btn')?.addEventListener('click', () => {
    addToWatchlist(searchInput.value);
});

function removeFromWatchlist(sym) {
    userWatchlist = userWatchlist.filter(s => s !== sym);
    localStorage.setItem('my_watchlist', JSON.stringify(userWatchlist));
    if (activeSymbol === sym) {
        activeSymbol = null;
        if(userWatchlist.length > 0) showStockDetails(userWatchlist[0]);
    }
    renderWatchlistSidebar();
}

// ==========================================
// 6. UTILITIES & INITIALIZATION
// ==========================================
function openTab(tabId, btnElement) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    btnElement.classList.add('active');
    setTimeout(() => window.dispatchEvent(new Event('resize')), 50);
}

function setGlobalChartType(newType) {
    globalChartType = newType;
    document.getElementById('global-btn-candles').classList.toggle('active', newType === 'candles');
    document.getElementById('global-btn-line').classList.toggle('active', newType === 'line');

    ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'].forEach(id => {
        if (chartsMap[id]) fetchAndDrawTerminal(id, chartsMap[id].symbol, chartsMap[id].range || '1y', chartsMap[id].interval || '1d');
    });

    if (activeSymbol) showStockDetails(activeSymbol);

    const dropZone = document.getElementById('compare-drop-zone');
    dropZone.querySelectorAll('.chart-container').forEach(card => {
        const sym = chartsMap[card.id]?.symbol;
        if (sym) fetchAndDrawTerminal(card.id, sym, currentCompareTimeframe.range, currentCompareTimeframe.interval);
    });
}

function renderPopularTags(tags) {
    const cont = document.getElementById('popular-tags');
    if (cont) cont.innerHTML = '<span>Popular:</span>' + tags.map(t => `<span class="tag" onclick="selectSuggestion('${t}')">${t}</span>`).join("");
}

function handleSectorChange(sectorChartNum, stockChartNum, sectorSymbol) {
    fetchAndDrawTerminal(`chart-${sectorChartNum}`, sectorSymbol, '1y', '1d');
    document.querySelectorAll(`#filters-chart-${sectorChartNum} button`).forEach(b => b.classList.toggle('active', b.innerText === '1Y'));

    const select = document.getElementById(`select-stock-${stockChartNum}`);
    if(select) {
        const list = sectorStocksMap[sectorSymbol];
        select.innerHTML = list.map(s => `<option value="${s.sym}">${s.sym} (${s.name})</option>`).join("");
        fetchAndDrawTerminal(`chart-${stockChartNum}`, list[0].sym, '1y', '1d');
        document.querySelectorAll(`#filters-chart-${stockChartNum} button`).forEach(b => b.classList.toggle('active', b.innerText === '1Y'));
    }
}

function changeStock(id, sym) {
    fetchAndDrawTerminal(id, sym, '1y', '1d');
    document.querySelectorAll(`#filters-${id} button`).forEach(b => b.classList.toggle('active', b.innerText === '1Y'));
}

window.onload = async () => {
    await initSearchData();
    renderWatchlistSidebar();
    initDragAndDrop();

    fetchAndDrawTerminal('chart-1', 'SPY', '1y', '1d');
    fetchAndDrawTerminal('chart-2', 'QQQ', '1y', '1d');
    fetchAndDrawTerminal('chart-3', 'DIA', '1y', '1d');
    handleSectorChange('4', '5', 'XLK');
};