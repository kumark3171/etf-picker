// ETF Picker Quiz Application - Major Upgrade

// ==================== Configuration ====================
const API_KEY_STORAGE = 'finnhub_api_key';
const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';
const WATCHLIST_STORAGE = 'etf_picker_watchlist';
const PORTFOLIO_STORAGE = 'etf_picker_portfolio';
const THEME_STORAGE = 'etf_picker_theme';

// API price cache: { ticker: { data, timestamp } }
const priceCache = {};
const CACHE_TTL = 60000; // 60 seconds

// ==================== Quiz Data ====================
const questions = [
    {
        id: 'goal',
        title: 'What is your primary investment goal?',
        options: [
            { value: 'growth', label: 'Capital Growth', desc: 'Maximize long-term value appreciation' },
            { value: 'income', label: 'Regular Income', desc: 'Generate consistent dividend payments' },
            { value: 'balanced', label: 'Balanced Approach', desc: 'Mix of growth and income' },
            { value: 'preservation', label: 'Capital Preservation', desc: 'Protect principal with minimal risk' }
        ]
    },
    {
        id: 'risk',
        title: 'How would you describe your risk tolerance?',
        options: [
            { value: 'conservative', label: 'Conservative', desc: 'Prefer stability over high returns' },
            { value: 'moderate', label: 'Moderate', desc: 'Accept some volatility for better returns' },
            { value: 'aggressive', label: 'Aggressive', desc: 'Comfortable with high volatility for maximum growth' }
        ]
    },
    {
        id: 'horizon',
        title: 'What is your investment time horizon?',
        options: [
            { value: 'short', label: 'Short-term (1-3 years)', desc: 'Need access to funds relatively soon' },
            { value: 'medium', label: 'Medium-term (3-7 years)', desc: 'Planning for mid-range goals' },
            { value: 'long', label: 'Long-term (7+ years)', desc: 'Building wealth for the distant future' }
        ]
    },
    {
        id: 'sector',
        title: 'Do you have any sector preferences?',
        options: [
            { value: 'broad', label: 'Broad Market', desc: 'Diversified across all sectors' },
            { value: 'tech', label: 'Technology', desc: 'Focus on tech and innovation' },
            { value: 'healthcare', label: 'Healthcare', desc: 'Focus on healthcare and biotech' },
            { value: 'dividend', label: 'High Dividend', desc: 'Focus on dividend-paying companies' }
        ]
    },
    {
        id: 'geography',
        title: 'What geographic exposure do you prefer?',
        options: [
            { value: 'us', label: 'US Only', desc: 'Focus on American markets' },
            { value: 'international', label: 'International', desc: 'Focus on non-US developed markets' },
            { value: 'emerging', label: 'Emerging Markets', desc: 'Focus on developing economies' },
            { value: 'global', label: 'Global Mix', desc: 'Diversified worldwide exposure' }
        ]
    }
];

// ETF Database with categories, holdings, and returns data
const etfDatabase = {
    'BND': { name: 'Vanguard Total Bond Market ETF', category: 'Bonds', fallbackPrice: 72.50, expenseRatio: 0.03, holdings: ['US Treasury Bonds', 'Agency MBS', 'Corporate Bonds', 'TIPS', 'Agency Bonds', 'CMBS', 'ABS', 'Municipal Bonds', 'Sovereign Bonds', 'Supranational Bonds'], returns: { y1: 2.1, y3: -2.8, y5: 0.4, y10: 1.2 } },
    'AGG': { name: 'iShares Core U.S. Aggregate Bond ETF', category: 'Bonds', fallbackPrice: 98.20, expenseRatio: 0.03, holdings: ['US Treasury Bonds', 'MBS Pass-Through', 'Industrial Corp Bonds', 'Financial Corp Bonds', 'Agency Bonds', 'CMBS', 'Utility Corp Bonds', 'Sovereign Bonds', 'ABS', 'Supranational Bonds'], returns: { y1: 2.0, y3: -2.9, y5: 0.3, y10: 1.1 } },
    'TLT': { name: 'iShares 20+ Year Treasury Bond ETF', category: 'Treasury Bonds', fallbackPrice: 92.15, expenseRatio: 0.15, holdings: ['US Treasury 2.25% 2046', 'US Treasury 2.5% 2045', 'US Treasury 3% 2049', 'US Treasury 2.875% 2049', 'US Treasury 2% 2051', 'US Treasury 1.875% 2051', 'US Treasury 2.375% 2051', 'US Treasury 3.625% 2053', 'US Treasury 3.875% 2052', 'US Treasury 4.125% 2053'], returns: { y1: -3.5, y3: -14.2, y5: -4.8, y10: 0.2 } },
    'SHY': { name: 'iShares 1-3 Year Treasury Bond ETF', category: 'Short-Term Bonds', fallbackPrice: 81.30, expenseRatio: 0.15, holdings: ['US Treasury 4.625% 2026', 'US Treasury 4.5% 2026', 'US Treasury 4.875% 2026', 'US Treasury 5% 2026', 'US Treasury 4.25% 2026', 'US Treasury 3.875% 2025', 'US Treasury 4.375% 2026', 'US Treasury 5.125% 2026', 'US Treasury 4% 2025', 'US Treasury 4.75% 2026'], returns: { y1: 4.2, y3: 1.8, y5: 1.5, y10: 1.1 } },
    'VYM': { name: 'Vanguard High Dividend Yield ETF', category: 'Dividend', fallbackPrice: 118.40, expenseRatio: 0.06, holdings: ['Broadcom', 'JPMorgan Chase', 'ExxonMobil', 'Procter & Gamble', 'Johnson & Johnson', 'Home Depot', 'Merck', 'AbbVie', 'Chevron', 'Walmart'], returns: { y1: 12.5, y3: 8.2, y5: 9.8, y10: 10.1 } },
    'SCHD': { name: 'Schwab U.S. Dividend Equity ETF', category: 'Dividend', fallbackPrice: 78.90, expenseRatio: 0.06, holdings: ['Cisco', 'Bristol-Myers Squibb', 'BlackRock', 'Chevron', 'Verizon', 'Lockheed Martin', 'Home Depot', 'AbbVie', 'Coca-Cola', 'PepsiCo'], returns: { y1: 10.8, y3: 7.5, y5: 11.2, y10: 11.8 } },
    'DVY': { name: 'iShares Select Dividend ETF', category: 'Dividend', fallbackPrice: 125.60, expenseRatio: 0.38, holdings: ['Altria', 'AT&T', 'Verizon', 'IBM', 'Truist Financial', 'US Bancorp', 'Citizens Financial', 'KeyCorp', 'Regions Financial', 'Principal Financial'], returns: { y1: 8.2, y3: 5.1, y5: 7.4, y10: 8.6 } },
    'VTI': { name: 'Vanguard Total Stock Market ETF', category: 'Total Market', fallbackPrice: 245.80, expenseRatio: 0.03, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Berkshire Hathaway', 'Tesla', 'UnitedHealth', 'Johnson & Johnson'], returns: { y1: 22.4, y3: 9.2, y5: 14.8, y10: 12.1 } },
    'SPY': { name: 'SPDR S&P 500 ETF Trust', category: 'Large Cap', fallbackPrice: 485.20, expenseRatio: 0.0945, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Berkshire Hathaway', 'Tesla', 'UnitedHealth', 'Johnson & Johnson'], returns: { y1: 23.1, y3: 9.8, y5: 15.2, y10: 12.5 } },
    'IVV': { name: 'iShares Core S&P 500 ETF', category: 'Large Cap', fallbackPrice: 487.30, expenseRatio: 0.03, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Berkshire Hathaway', 'Tesla', 'UnitedHealth', 'Johnson & Johnson'], returns: { y1: 23.0, y3: 9.7, y5: 15.1, y10: 12.4 } },
    'AOR': { name: 'iShares Core Growth Allocation ETF', category: 'Balanced', fallbackPrice: 58.45, expenseRatio: 0.15, holdings: ['iShares Core S&P 500', 'iShares Core Total USD Bond', 'iShares Core MSCI Intl', 'iShares Core MSCI EM', 'iShares Core Intl Agg Bond', 'iShares TIPS Bond', 'iShares Core S&P Mid-Cap', 'iShares Core S&P Small-Cap', 'iShares 1-3 Yr Treasury', 'iShares MSCI EAFE'], returns: { y1: 12.8, y3: 4.2, y5: 7.6, y10: 6.4 } },
    'AOA': { name: 'iShares Core Aggressive Allocation ETF', category: 'Aggressive Balanced', fallbackPrice: 72.80, expenseRatio: 0.15, holdings: ['iShares Core S&P 500', 'iShares Core MSCI Intl', 'iShares Core MSCI EM', 'iShares Core Total USD Bond', 'iShares Core S&P Mid-Cap', 'iShares Core S&P Small-Cap', 'iShares Core Intl Agg Bond', 'iShares MSCI EAFE', 'iShares TIPS Bond', 'iShares 1-3 Yr Treasury'], returns: { y1: 16.5, y3: 5.8, y5: 9.8, y10: 7.9 } },
    'VUG': { name: 'Vanguard Growth ETF', category: 'Growth', fallbackPrice: 335.60, expenseRatio: 0.04, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Tesla', 'Eli Lilly', 'Visa', 'Mastercard'], returns: { y1: 32.5, y3: 10.2, y5: 18.4, y10: 15.2 } },
    'QQQ': { name: 'Invesco QQQ Trust', category: 'Tech Growth', fallbackPrice: 425.90, expenseRatio: 0.20, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Broadcom', 'Meta', 'Tesla', 'Costco', 'Alphabet', 'Netflix'], returns: { y1: 38.2, y3: 12.5, y5: 21.8, y10: 18.4 } },
    'IWF': { name: 'iShares Russell 1000 Growth ETF', category: 'Growth', fallbackPrice: 312.40, expenseRatio: 0.19, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Tesla', 'Eli Lilly', 'Visa', 'Mastercard'], returns: { y1: 31.8, y3: 9.8, y5: 17.9, y10: 14.8 } },
    'SCHG': { name: 'Schwab U.S. Large-Cap Growth ETF', category: 'Growth', fallbackPrice: 92.15, expenseRatio: 0.04, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Tesla', 'Eli Lilly', 'Visa', 'Broadcom'], returns: { y1: 33.1, y3: 10.5, y5: 18.6, y10: 15.4 } },
    'XLK': { name: 'Technology Select Sector SPDR Fund', category: 'Technology', fallbackPrice: 198.70, expenseRatio: 0.09, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Broadcom', 'Salesforce', 'Adobe', 'AMD', 'Accenture', 'Cisco', 'Oracle'], returns: { y1: 35.6, y3: 14.2, y5: 22.4, y10: 19.8 } },
    'XLV': { name: 'Health Care Select Sector SPDR Fund', category: 'Healthcare', fallbackPrice: 142.30, expenseRatio: 0.09, holdings: ['UnitedHealth', 'Eli Lilly', 'Johnson & Johnson', 'Merck', 'AbbVie', 'Thermo Fisher', 'Abbott Labs', 'Pfizer', 'Amgen', 'Danaher'], returns: { y1: 8.4, y3: 6.2, y5: 9.8, y10: 10.5 } },
    'VGT': { name: 'Vanguard Information Technology ETF', category: 'Technology', fallbackPrice: 520.40, expenseRatio: 0.10, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Broadcom', 'Salesforce', 'Adobe', 'AMD', 'Accenture', 'Cisco', 'Oracle'], returns: { y1: 36.2, y3: 14.8, y5: 23.1, y10: 20.2 } },
    'VHT': { name: 'Vanguard Health Care ETF', category: 'Healthcare', fallbackPrice: 265.80, expenseRatio: 0.10, holdings: ['UnitedHealth', 'Eli Lilly', 'Johnson & Johnson', 'Merck', 'AbbVie', 'Thermo Fisher', 'Abbott Labs', 'Pfizer', 'Amgen', 'Danaher'], returns: { y1: 8.1, y3: 5.9, y5: 9.5, y10: 10.2 } },
    'VXUS': { name: 'Vanguard Total International Stock ETF', category: 'International', fallbackPrice: 60.25, expenseRatio: 0.08, holdings: ['Taiwan Semiconductor', 'Novo Nordisk', 'ASML', 'Samsung', 'Nestle', 'Toyota', 'Tencent', 'Shell', 'AstraZeneca', 'LVMH'], returns: { y1: 8.2, y3: 2.1, y5: 5.4, y10: 4.8 } },
    'EFA': { name: 'iShares MSCI EAFE ETF', category: 'Developed Markets', fallbackPrice: 78.90, expenseRatio: 0.32, holdings: ['Novo Nordisk', 'ASML', 'Nestle', 'Shell', 'AstraZeneca', 'LVMH', 'Roche', 'Toyota', 'SAP', 'Novartis'], returns: { y1: 9.5, y3: 4.2, y5: 6.8, y10: 5.2 } },
    'VEA': { name: 'Vanguard FTSE Developed Markets ETF', category: 'Developed Markets', fallbackPrice: 48.60, expenseRatio: 0.05, holdings: ['Novo Nordisk', 'ASML', 'Nestle', 'Samsung', 'Shell', 'Toyota', 'AstraZeneca', 'LVMH', 'Roche', 'SAP'], returns: { y1: 9.1, y3: 3.8, y5: 6.4, y10: 5.0 } },
    'VWO': { name: 'Vanguard FTSE Emerging Markets ETF', category: 'Emerging Markets', fallbackPrice: 43.75, expenseRatio: 0.08, holdings: ['Taiwan Semiconductor', 'Tencent', 'Alibaba', 'Samsung', 'Meituan', 'Reliance Industries', 'PDD Holdings', 'Infosys', 'China Construction Bank', 'Vale'], returns: { y1: 5.8, y3: -2.4, y5: 3.2, y10: 3.5 } },
    'EEM': { name: 'iShares MSCI Emerging Markets ETF', category: 'Emerging Markets', fallbackPrice: 41.20, expenseRatio: 0.68, holdings: ['Taiwan Semiconductor', 'Tencent', 'Samsung', 'Alibaba', 'Meituan', 'Reliance Industries', 'PDD Holdings', 'Infosys', 'China Construction Bank', 'JD.com'], returns: { y1: 5.2, y3: -3.1, y5: 2.8, y10: 3.1 } },
    'IEMG': { name: 'iShares Core MSCI Emerging Markets ETF', category: 'Emerging Markets', fallbackPrice: 52.30, expenseRatio: 0.09, holdings: ['Taiwan Semiconductor', 'Tencent', 'Samsung', 'Alibaba', 'Meituan', 'Reliance Industries', 'PDD Holdings', 'Infosys', 'China Construction Bank', 'JD.com'], returns: { y1: 5.5, y3: -2.8, y5: 3.0, y10: 3.3 } },
    'VOO': { name: 'Vanguard S&P 500 ETF', category: 'Large Cap', fallbackPrice: 445.60, expenseRatio: 0.03, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Berkshire Hathaway', 'Tesla', 'UnitedHealth', 'Johnson & Johnson'], returns: { y1: 23.2, y3: 9.9, y5: 15.3, y10: 12.6 } },
    'SPLG': { name: 'SPDR Portfolio S&P 500 ETF', category: 'Large Cap', fallbackPrice: 58.90, expenseRatio: 0.02, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Berkshire Hathaway', 'Tesla', 'UnitedHealth', 'Johnson & Johnson'], returns: { y1: 23.1, y3: 9.8, y5: 15.2, y10: 12.5 } },
    'IJH': { name: 'iShares Core S&P Mid-Cap ETF', category: 'Mid Cap', fallbackPrice: 285.40, expenseRatio: 0.05, holdings: ['Reliance Steel', 'Carlisle Companies', 'Targa Resources', 'Jabil', 'Steel Dynamics', 'Builders FirstSource', 'Booz Allen Hamilton', 'Deckers Outdoor', 'Axon Enterprise', 'Molina Healthcare'], returns: { y1: 12.8, y3: 6.2, y5: 10.4, y10: 9.8 } },
    'VO': { name: 'Vanguard Mid-Cap ETF', category: 'Mid Cap', fallbackPrice: 238.70, expenseRatio: 0.04, holdings: ['Amphenol', 'Capital One', 'Motorola Solutions', 'Workday', 'Arthur J. Gallagher', 'IDEXX Laboratories', 'Microchip Technology', 'Lululemon', 'Ross Stores', 'Yum! Brands'], returns: { y1: 14.2, y3: 5.8, y5: 11.2, y10: 10.1 } },
    'MDY': { name: 'SPDR S&P MidCap 400 ETF', category: 'Mid Cap', fallbackPrice: 528.30, expenseRatio: 0.23, holdings: ['Reliance Steel', 'Carlisle Companies', 'Targa Resources', 'Steel Dynamics', 'Jabil', 'Builders FirstSource', 'Deckers Outdoor', 'Booz Allen Hamilton', 'Axon Enterprise', 'Curtiss-Wright'], returns: { y1: 12.5, y3: 6.0, y5: 10.2, y10: 9.6 } },
    'IJR': { name: 'iShares Core S&P Small-Cap ETF', category: 'Small Cap', fallbackPrice: 108.90, expenseRatio: 0.06, holdings: ['Fabrinet', 'Applied Industrial Tech', 'Mueller Industries', 'UFP Industries', 'Comfort Systems USA', 'FTAI Aviation', 'Moog Inc', 'SPS Commerce', 'Ensign Group', 'Meritage Homes'], returns: { y1: 10.2, y3: 3.8, y5: 8.6, y10: 8.9 } },
    'VB': { name: 'Vanguard Small-Cap ETF', category: 'Small Cap', fallbackPrice: 212.40, expenseRatio: 0.05, holdings: ['Atmos Energy', 'Curtiss-Wright', 'Boise Cascade', 'FTAI Aviation', 'Saia Inc', 'Performance Food Group', 'Grocery Outlet', 'Clearwater Analytics', 'Texas Roadhouse', 'Wingstop'], returns: { y1: 11.5, y3: 4.2, y5: 9.1, y10: 9.2 } },
    'IWM': { name: 'iShares Russell 2000 ETF', category: 'Small Cap', fallbackPrice: 198.60, expenseRatio: 0.19, holdings: ['FTAI Aviation', 'Sprouts Farmers', 'Vaxcyte', 'Insmed', 'Carvana', 'Fluor Corp', 'Rocket Lab', 'Kinsale Capital', 'Saia Inc', 'Stride Inc'], returns: { y1: 9.8, y3: 2.1, y5: 7.8, y10: 8.1 } },
    'SCHA': { name: 'Schwab U.S. Small-Cap ETF', category: 'Small Cap', fallbackPrice: 45.80, expenseRatio: 0.04, holdings: ['Atmos Energy', 'Boise Cascade', 'Saia Inc', 'Texas Roadhouse', 'Wingstop', 'UFP Industries', 'Mueller Industries', 'SPS Commerce', 'Clearwater Analytics', 'Grocery Outlet'], returns: { y1: 10.8, y3: 3.5, y5: 8.4, y10: 8.8 } },
    'VTV': { name: 'Vanguard Value ETF', category: 'Value', fallbackPrice: 158.20, expenseRatio: 0.04, holdings: ['Berkshire Hathaway', 'UnitedHealth', 'Johnson & Johnson', 'ExxonMobil', 'JPMorgan Chase', 'Procter & Gamble', 'Chevron', 'Merck', 'AbbVie', 'Home Depot'], returns: { y1: 14.8, y3: 8.5, y5: 10.2, y10: 9.8 } },
    'IWD': { name: 'iShares Russell 1000 Value ETF', category: 'Value', fallbackPrice: 172.30, expenseRatio: 0.19, holdings: ['Berkshire Hathaway', 'JPMorgan Chase', 'ExxonMobil', 'UnitedHealth', 'Johnson & Johnson', 'Procter & Gamble', 'Bank of America', 'Chevron', 'Walmart', 'AbbVie'], returns: { y1: 13.9, y3: 7.8, y5: 9.6, y10: 9.2 } },
    'SCHV': { name: 'Schwab U.S. Large-Cap Value ETF', category: 'Value', fallbackPrice: 74.60, expenseRatio: 0.04, holdings: ['Berkshire Hathaway', 'UnitedHealth', 'JPMorgan Chase', 'ExxonMobil', 'Johnson & Johnson', 'Procter & Gamble', 'Chevron', 'Merck', 'AbbVie', 'Walmart'], returns: { y1: 14.5, y3: 8.2, y5: 10.0, y10: 9.6 } },
    'XLF': { name: 'Financial Select Sector SPDR Fund', category: 'Financials', fallbackPrice: 42.80, expenseRatio: 0.09, holdings: ['Berkshire Hathaway', 'JPMorgan Chase', 'Visa', 'Mastercard', 'Bank of America', 'Wells Fargo', 'Goldman Sachs', 'Morgan Stanley', 'S&P Global', 'American Express'], returns: { y1: 18.2, y3: 9.1, y5: 11.8, y10: 10.5 } },
    'VFH': { name: 'Vanguard Financials ETF', category: 'Financials', fallbackPrice: 98.40, expenseRatio: 0.10, holdings: ['JPMorgan Chase', 'Berkshire Hathaway', 'Visa', 'Mastercard', 'Bank of America', 'Wells Fargo', 'Goldman Sachs', 'Morgan Stanley', 'S&P Global', 'American Express'], returns: { y1: 17.8, y3: 8.8, y5: 11.5, y10: 10.2 } },
    'XLE': { name: 'Energy Select Sector SPDR Fund', category: 'Energy', fallbackPrice: 88.90, expenseRatio: 0.09, holdings: ['ExxonMobil', 'Chevron', 'ConocoPhillips', 'EOG Resources', 'Schlumberger', 'Marathon Petroleum', 'Pioneer Natural', 'Phillips 66', 'Valero Energy', 'Williams Companies'], returns: { y1: 8.5, y3: 22.4, y5: 12.8, y10: 5.2 } },
    'VDE': { name: 'Vanguard Energy ETF', category: 'Energy', fallbackPrice: 125.60, expenseRatio: 0.10, holdings: ['ExxonMobil', 'Chevron', 'ConocoPhillips', 'EOG Resources', 'Schlumberger', 'Marathon Petroleum', 'Pioneer Natural', 'Phillips 66', 'Valero Energy', 'Kinder Morgan'], returns: { y1: 8.2, y3: 21.8, y5: 12.4, y10: 4.9 } },
    'XLY': { name: 'Consumer Discretionary Select Sector SPDR', category: 'Consumer Discretionary', fallbackPrice: 185.40, expenseRatio: 0.09, holdings: ['Amazon', 'Tesla', 'Home Depot', 'McDonalds', 'Nike', 'Lowes', 'Starbucks', 'Booking Holdings', 'TJX Companies', 'Marriott'], returns: { y1: 25.8, y3: 8.2, y5: 14.5, y10: 13.2 } },
    'XLP': { name: 'Consumer Staples Select Sector SPDR', category: 'Consumer Staples', fallbackPrice: 78.60, expenseRatio: 0.09, holdings: ['Procter & Gamble', 'Costco', 'Coca-Cola', 'PepsiCo', 'Walmart', 'Philip Morris', 'Mondelez', 'Altria', 'Colgate-Palmolive', 'General Mills'], returns: { y1: 6.8, y3: 5.2, y5: 8.4, y10: 8.1 } },
    'XLI': { name: 'Industrial Select Sector SPDR Fund', category: 'Industrials', fallbackPrice: 118.90, expenseRatio: 0.09, holdings: ['General Electric', 'Caterpillar', 'RTX Corp', 'Union Pacific', 'Honeywell', 'Boeing', 'Uber', 'Lockheed Martin', 'Deere & Company', 'United Parcel Service'], returns: { y1: 16.5, y3: 10.2, y5: 12.8, y10: 11.4 } },
    'VIS': { name: 'Vanguard Industrials ETF', category: 'Industrials', fallbackPrice: 228.40, expenseRatio: 0.10, holdings: ['General Electric', 'Caterpillar', 'RTX Corp', 'Union Pacific', 'Honeywell', 'Uber', 'Lockheed Martin', 'Boeing', 'Deere & Company', 'United Parcel Service'], returns: { y1: 16.2, y3: 9.8, y5: 12.5, y10: 11.1 } },
    'XLU': { name: 'Utilities Select Sector SPDR Fund', category: 'Utilities', fallbackPrice: 72.40, expenseRatio: 0.09, holdings: ['NextEra Energy', 'Southern Company', 'Duke Energy', 'Sempra Energy', 'Dominion Energy', 'American Electric', 'Exelon', 'Xcel Energy', 'PG&E Corp', 'WEC Energy'], returns: { y1: 4.2, y3: 2.8, y5: 6.5, y10: 7.8 } },
    'VNQ': { name: 'Vanguard Real Estate ETF', category: 'Real Estate', fallbackPrice: 92.30, expenseRatio: 0.12, holdings: ['Prologis', 'American Tower', 'Equinix', 'Welltower', 'Simon Property', 'Public Storage', 'Realty Income', 'Digital Realty', 'Crown Castle', 'AvalonBay'], returns: { y1: 8.5, y3: 2.1, y5: 5.8, y10: 7.2 } },
    'XLRE': { name: 'Real Estate Select Sector SPDR', category: 'Real Estate', fallbackPrice: 42.60, expenseRatio: 0.09, holdings: ['Prologis', 'American Tower', 'Equinix', 'Welltower', 'Simon Property', 'Public Storage', 'Realty Income', 'Digital Realty', 'Crown Castle', 'CBRE Group'], returns: { y1: 8.2, y3: 1.8, y5: 5.5, y10: 6.9 } },
    'XLB': { name: 'Materials Select Sector SPDR Fund', category: 'Materials', fallbackPrice: 88.20, expenseRatio: 0.09, holdings: ['Linde', 'Sherwin-Williams', 'Air Products', 'Freeport-McMoRan', 'Ecolab', 'Newmont', 'Nucor', 'Dow Inc', 'PPG Industries', 'DuPont'], returns: { y1: 10.8, y3: 7.2, y5: 11.4, y10: 9.5 } },
    'XLC': { name: 'Communication Services Select Sector SPDR', category: 'Communication', fallbackPrice: 82.40, expenseRatio: 0.09, holdings: ['Meta', 'Alphabet', 'Netflix', 'Comcast', 'Walt Disney', 'T-Mobile', 'Verizon', 'AT&T', 'Electronic Arts', 'Activision'], returns: { y1: 32.5, y3: 8.4, y5: 12.8, y10: 8.2 } },
    'ICLN': { name: 'iShares Global Clean Energy ETF', category: 'Clean Energy', fallbackPrice: 14.80, expenseRatio: 0.40, holdings: ['First Solar', 'Enphase Energy', 'Consolidated Edison', 'Iberdrola', 'Vestas Wind', 'Orsted', 'SolarEdge', 'Plug Power', 'Sunrun', 'NextEra Energy Partners'], returns: { y1: -15.2, y3: -18.5, y5: 8.2, y10: 5.8 } },
    'QCLN': { name: 'First Trust NASDAQ Clean Edge Green Energy', category: 'Clean Energy', fallbackPrice: 38.60, expenseRatio: 0.58, holdings: ['Tesla', 'ON Semiconductor', 'First Solar', 'Enphase Energy', 'Albemarle', 'Rivian', 'Lucid Group', 'ChargePoint', 'SolarEdge', 'Plug Power'], returns: { y1: -8.5, y3: -12.2, y5: 15.4, y10: 12.8 } },
    'SMH': { name: 'VanEck Semiconductor ETF', category: 'Semiconductors', fallbackPrice: 245.80, expenseRatio: 0.35, holdings: ['Nvidia', 'Taiwan Semiconductor', 'Broadcom', 'ASML', 'AMD', 'Qualcomm', 'Texas Instruments', 'Applied Materials', 'Intel', 'Lam Research'], returns: { y1: 52.4, y3: 24.8, y5: 32.1, y10: 25.6 } },
    'SOXX': { name: 'iShares Semiconductor ETF', category: 'Semiconductors', fallbackPrice: 228.40, expenseRatio: 0.35, holdings: ['Nvidia', 'Broadcom', 'AMD', 'Qualcomm', 'Texas Instruments', 'Applied Materials', 'Intel', 'Lam Research', 'Micron', 'KLA Corp'], returns: { y1: 48.6, y3: 22.4, y5: 30.8, y10: 24.2 } },
    'CIBR': { name: 'First Trust NASDAQ Cybersecurity ETF', category: 'Cybersecurity', fallbackPrice: 52.80, expenseRatio: 0.60, holdings: ['CrowdStrike', 'Palo Alto Networks', 'Fortinet', 'Zscaler', 'Okta', 'Cloudflare', 'SentinelOne', 'CyberArk', 'Tenable', 'Qualys'], returns: { y1: 28.4, y3: 8.2, y5: 16.8, y10: 14.5 } },
    'HACK': { name: 'ETFMG Prime Cyber Security ETF', category: 'Cybersecurity', fallbackPrice: 58.40, expenseRatio: 0.60, holdings: ['CrowdStrike', 'Palo Alto Networks', 'Cisco', 'Fortinet', 'Gen Digital', 'Check Point', 'Qualys', 'Rapid7', 'Tenable', 'SentinelOne'], returns: { y1: 24.8, y3: 6.5, y5: 14.2, y10: 12.8 } },
    'BOTZ': { name: 'Global X Robotics & AI ETF', category: 'AI & Robotics', fallbackPrice: 32.40, expenseRatio: 0.68, holdings: ['Nvidia', 'Intuitive Surgical', 'Keyence', 'ABB Ltd', 'Fanuc', 'Rockwell Automation', 'Cognex', 'Zebra Technologies', 'Teradyne', 'Brooks Automation'], returns: { y1: 35.2, y3: 8.5, y5: 14.8, y10: 12.4 } },
    'ARKK': { name: 'ARK Innovation ETF', category: 'Disruptive Innovation', fallbackPrice: 48.60, expenseRatio: 0.75, holdings: ['Tesla', 'Roku', 'Coinbase', 'Block Inc', 'UiPath', 'Zoom Video', 'Exact Sciences', 'CRISPR Therapeutics', 'Shopify', 'Roblox'], returns: { y1: 18.5, y3: -22.4, y5: 2.8, y10: 8.5 } },
    'IBB': { name: 'iShares Biotechnology ETF', category: 'Biotechnology', fallbackPrice: 132.80, expenseRatio: 0.44, holdings: ['Vertex Pharmaceuticals', 'Amgen', 'Gilead Sciences', 'Regeneron', 'Moderna', 'Biogen', 'Illumina', 'Seagen', 'BioMarin', 'Alnylam'], returns: { y1: 6.2, y3: -2.8, y5: 4.5, y10: 6.8 } },
    'XBI': { name: 'SPDR S&P Biotech ETF', category: 'Biotechnology', fallbackPrice: 88.40, expenseRatio: 0.35, holdings: ['Exact Sciences', 'Natera', 'Intellia Therapeutics', 'Karuna Therapeutics', 'Blueprint Medicines', 'Halozyme', 'Sarepta', 'Arrowhead Research', 'Krystal Biotech', 'Vaxcyte'], returns: { y1: 8.5, y3: -8.2, y5: 2.1, y10: 5.4 } },
    'VCIT': { name: 'Vanguard Intermediate-Term Corporate Bond ETF', category: 'Corporate Bonds', fallbackPrice: 82.40, expenseRatio: 0.04, holdings: ['Bank of America Corp', 'JPMorgan Chase', 'Goldman Sachs', 'Morgan Stanley', 'Verizon', 'AT&T', 'Apple', 'Microsoft', 'Comcast', 'Wells Fargo'], returns: { y1: 4.8, y3: -1.2, y5: 2.4, y10: 3.1 } },
    'LQD': { name: 'iShares iBoxx Investment Grade Corporate Bond', category: 'Corporate Bonds', fallbackPrice: 108.60, expenseRatio: 0.14, holdings: ['Bank of America', 'JPMorgan Chase', 'Goldman Sachs', 'Morgan Stanley', 'Verizon', 'AT&T', 'Apple', 'Microsoft', 'CVS Health', 'Comcast'], returns: { y1: 4.5, y3: -1.8, y5: 2.1, y10: 2.8 } },
    'HYG': { name: 'iShares iBoxx High Yield Corporate Bond', category: 'High Yield Bonds', fallbackPrice: 76.80, expenseRatio: 0.48, holdings: ['TransDigm', 'Tenet Healthcare', 'CCO Holdings', 'Ford Motor', 'Occidental Petroleum', 'Carnival Corp', 'American Airlines', 'United Airlines', 'Dish Network', 'Sprint'], returns: { y1: 8.2, y3: 1.5, y5: 3.8, y10: 4.2 } },
    'JNK': { name: 'SPDR Bloomberg High Yield Bond ETF', category: 'High Yield Bonds', fallbackPrice: 94.20, expenseRatio: 0.40, holdings: ['TransDigm', 'CCO Holdings', 'Tenet Healthcare', 'Ford Motor', 'Carnival Corp', 'Occidental Petroleum', 'American Airlines', 'Dish Network', 'Sprint', 'Delta Air Lines'], returns: { y1: 7.8, y3: 1.2, y5: 3.5, y10: 4.0 } },
    'VCSH': { name: 'Vanguard Short-Term Corporate Bond ETF', category: 'Short-Term Corporate', fallbackPrice: 77.80, expenseRatio: 0.04, holdings: ['Bank of America', 'JPMorgan Chase', 'Goldman Sachs', 'Citigroup', 'Morgan Stanley', 'Wells Fargo', 'Apple', 'Microsoft', 'Toyota Motor', 'Verizon'], returns: { y1: 4.5, y3: 1.2, y5: 2.1, y10: 2.0 } },
    'BNDX': { name: 'Vanguard Total International Bond ETF', category: 'International Bonds', fallbackPrice: 48.60, expenseRatio: 0.07, holdings: ['Japan Govt Bonds', 'German Govt Bonds', 'French Govt Bonds', 'UK Govt Bonds', 'Italian Govt Bonds', 'Spanish Govt Bonds', 'Canadian Govt Bonds', 'Australian Govt Bonds', 'Netherlands Govt Bonds', 'Belgium Govt Bonds'], returns: { y1: 2.8, y3: -4.2, y5: -0.8, y10: 1.2 } },
    'EMB': { name: 'iShares JP Morgan USD Emerging Markets Bond', category: 'Emerging Market Bonds', fallbackPrice: 88.40, expenseRatio: 0.39, holdings: ['Mexico Govt Bonds', 'Indonesia Govt Bonds', 'Saudi Arabia Bonds', 'Turkey Govt Bonds', 'Brazil Govt Bonds', 'Qatar Govt Bonds', 'South Africa Bonds', 'Colombia Govt Bonds', 'Chile Govt Bonds', 'Peru Govt Bonds'], returns: { y1: 5.2, y3: -2.8, y5: 0.8, y10: 2.5 } },
    'MUB': { name: 'iShares National Muni Bond ETF', category: 'Municipal Bonds', fallbackPrice: 108.20, expenseRatio: 0.07, holdings: ['California State GO', 'New York City GO', 'Texas State GO', 'New York State GO', 'Florida State GO', 'Illinois State GO', 'Pennsylvania State GO', 'New Jersey State GO', 'Massachusetts State GO', 'Georgia State GO'], returns: { y1: 2.4, y3: -1.5, y5: 1.2, y10: 2.1 } },
    'HDV': { name: 'iShares Core High Dividend ETF', category: 'Dividend', fallbackPrice: 108.40, expenseRatio: 0.08, holdings: ['ExxonMobil', 'Johnson & Johnson', 'Verizon', 'AbbVie', 'Chevron', 'Philip Morris', 'Merck', 'Coca-Cola', 'PepsiCo', 'Broadcom'], returns: { y1: 10.2, y3: 7.8, y5: 8.5, y10: 9.2 } },
    'DGRO': { name: 'iShares Core Dividend Growth ETF', category: 'Dividend Growth', fallbackPrice: 56.80, expenseRatio: 0.08, holdings: ['Microsoft', 'Apple', 'Johnson & Johnson', 'JPMorgan Chase', 'Procter & Gamble', 'UnitedHealth', 'Visa', 'Mastercard', 'Coca-Cola', 'PepsiCo'], returns: { y1: 14.5, y3: 8.2, y5: 11.8, y10: 11.2 } },
    'VIG': { name: 'Vanguard Dividend Appreciation ETF', category: 'Dividend Growth', fallbackPrice: 178.60, expenseRatio: 0.06, holdings: ['Microsoft', 'Apple', 'Visa', 'UnitedHealth', 'Johnson & Johnson', 'JPMorgan Chase', 'Procter & Gamble', 'Mastercard', 'Home Depot', 'Coca-Cola'], returns: { y1: 15.8, y3: 9.5, y5: 12.4, y10: 11.8 } },
    'NOBL': { name: 'ProShares S&P 500 Dividend Aristocrats ETF', category: 'Dividend Aristocrats', fallbackPrice: 98.40, expenseRatio: 0.35, holdings: ['Chevron', 'ExxonMobil', 'AbbVie', 'Johnson & Johnson', 'Coca-Cola', 'PepsiCo', 'Procter & Gamble', 'Walmart', '3M Company', 'Target'], returns: { y1: 8.5, y3: 6.2, y5: 9.4, y10: 10.1 } },
    'EWJ': { name: 'iShares MSCI Japan ETF', category: 'Japan', fallbackPrice: 68.40, expenseRatio: 0.50, holdings: ['Toyota', 'Sony', 'Keyence', 'Mitsubishi UFJ', 'Tokyo Electron', 'Hitachi', 'Recruit Holdings', 'Shin-Etsu Chemical', 'Sumitomo Mitsui', 'SoftBank'], returns: { y1: 12.5, y3: 5.8, y5: 6.2, y10: 6.8 } },
    'FXI': { name: 'iShares China Large-Cap ETF', category: 'China', fallbackPrice: 28.60, expenseRatio: 0.74, holdings: ['Alibaba', 'Tencent', 'Meituan', 'China Construction Bank', 'JD.com', 'Ping An Insurance', 'Baidu', 'NetEase', 'PDD Holdings', 'Industrial & Commercial Bank'], returns: { y1: -2.8, y3: -12.5, y5: -4.2, y10: 1.5 } },
    'EWZ': { name: 'iShares MSCI Brazil ETF', category: 'Brazil', fallbackPrice: 32.40, expenseRatio: 0.58, holdings: ['Vale', 'Petrobras', 'Itau Unibanco', 'Banco Bradesco', 'B3 SA', 'Ambev', 'WEG SA', 'BTG Pactual', 'Suzano', 'Banco do Brasil'], returns: { y1: 8.2, y3: 2.5, y5: 4.8, y10: 2.1 } },
    'INDA': { name: 'iShares MSCI India ETF', category: 'India', fallbackPrice: 52.80, expenseRatio: 0.64, holdings: ['Reliance Industries', 'Infosys', 'HDFC Bank', 'ICICI Bank', 'Tata Consultancy', 'Bharti Airtel', 'Hindustan Unilever', 'ITC Ltd', 'Axis Bank', 'Kotak Mahindra Bank'], returns: { y1: 18.5, y3: 12.4, y5: 10.8, y10: 9.2 } },
    'EWT': { name: 'iShares MSCI Taiwan ETF', category: 'Taiwan', fallbackPrice: 58.20, expenseRatio: 0.57, holdings: ['Taiwan Semiconductor', 'Hon Hai Precision', 'MediaTek', 'Delta Electronics', 'Chunghwa Telecom', 'Cathay Financial', 'Fubon Financial', 'CTBC Financial', 'Nan Ya Plastics', 'United Microelectronics'], returns: { y1: 22.4, y3: 8.5, y5: 14.2, y10: 12.5 } },
    'EWY': { name: 'iShares MSCI South Korea ETF', category: 'South Korea', fallbackPrice: 62.80, expenseRatio: 0.57, holdings: ['Samsung Electronics', 'SK Hynix', 'Samsung SDI', 'LG Chem', 'Hyundai Motor', 'Naver Corp', 'Kakao Corp', 'Kia Corp', 'Samsung Biologics', 'Celltrion'], returns: { y1: 8.2, y3: -2.5, y5: 5.8, y10: 4.2 } },
    'EWG': { name: 'iShares MSCI Germany ETF', category: 'Germany', fallbackPrice: 32.40, expenseRatio: 0.50, holdings: ['SAP', 'Siemens', 'Allianz', 'Deutsche Telekom', 'Mercedes-Benz', 'Munich Re', 'BASF', 'BMW', 'Infineon', 'Bayer'], returns: { y1: 14.8, y3: 4.2, y5: 5.8, y10: 4.5 } },
    'EWU': { name: 'iShares MSCI United Kingdom ETF', category: 'United Kingdom', fallbackPrice: 35.60, expenseRatio: 0.50, holdings: ['Shell', 'AstraZeneca', 'HSBC', 'Unilever', 'BP', 'Rio Tinto', 'Diageo', 'British American Tobacco', 'Glencore', 'GSK'], returns: { y1: 10.5, y3: 6.8, y5: 4.2, y10: 3.8 } },
    'EWC': { name: 'iShares MSCI Canada ETF', category: 'Canada', fallbackPrice: 38.40, expenseRatio: 0.50, holdings: ['Royal Bank of Canada', 'Toronto-Dominion Bank', 'Shopify', 'Canadian National Railway', 'Enbridge', 'Bank of Nova Scotia', 'Brookfield Asset Management', 'Canadian Pacific Railway', 'Bank of Montreal', 'TC Energy'], returns: { y1: 12.8, y3: 8.5, y5: 9.2, y10: 7.4 } },
    'EWA': { name: 'iShares MSCI Australia ETF', category: 'Australia', fallbackPrice: 24.80, expenseRatio: 0.50, holdings: ['BHP Group', 'Commonwealth Bank', 'CSL Ltd', 'National Australia Bank', 'Westpac Banking', 'ANZ Group', 'Macquarie Group', 'Wesfarmers', 'Woodside Energy', 'Telstra'], returns: { y1: 8.2, y3: 5.4, y5: 6.8, y10: 5.2 } },
    'GLD': { name: 'SPDR Gold Shares', category: 'Gold', fallbackPrice: 185.40, expenseRatio: 0.40, holdings: ['Physical Gold Bullion', 'Gold stored in London vaults', 'HSBC Bank custody', 'Allocated gold bars', 'London Good Delivery bars', 'Gold bar inventory', 'Vault holdings UK', 'Physical metal holdings', 'Precious metals custody', 'Bullion reserves'], returns: { y1: 12.8, y3: 8.2, y5: 10.5, y10: 6.4 } },
    'IAU': { name: 'iShares Gold Trust', category: 'Gold', fallbackPrice: 38.60, expenseRatio: 0.25, holdings: ['Physical Gold Bullion', 'Allocated gold bars', 'JPMorgan custody', 'London gold vaults', 'Good Delivery bars', 'Precious metals', 'Vault holdings', 'Gold reserves', 'Metal inventory', 'Bullion storage'], returns: { y1: 12.9, y3: 8.4, y5: 10.6, y10: 6.5 } },
    'SLV': { name: 'iShares Silver Trust', category: 'Silver', fallbackPrice: 22.40, expenseRatio: 0.50, holdings: ['Physical Silver Bullion', 'Allocated silver bars', 'JPMorgan custody', 'London silver vaults', 'Good Delivery bars', 'Precious metals', 'Silver reserves', 'Metal inventory', 'Vault holdings', 'Bullion storage'], returns: { y1: 8.5, y3: 2.4, y5: 6.8, y10: 4.2 } },
    'USO': { name: 'United States Oil Fund', category: 'Oil', fallbackPrice: 72.80, expenseRatio: 0.79, holdings: ['WTI Crude Futures', 'Near-month contracts', 'ICE Futures', 'NYMEX contracts', 'Light sweet crude', 'Crude oil derivatives', 'Energy futures', 'Commodity contracts', 'Oil forwards', 'Petroleum futures'], returns: { y1: -5.2, y3: 15.8, y5: 8.2, y10: -8.5 } },
    'DBA': { name: 'Invesco DB Agriculture Fund', category: 'Agriculture', fallbackPrice: 22.60, expenseRatio: 0.93, holdings: ['Corn Futures', 'Soybeans Futures', 'Wheat Futures', 'Sugar Futures', 'Cocoa Futures', 'Coffee Futures', 'Cotton Futures', 'Live Cattle Futures', 'Lean Hogs Futures', 'Feeder Cattle Futures'], returns: { y1: 4.2, y3: 8.5, y5: 6.8, y10: 1.5 } },
    'TQQQ': { name: 'ProShares UltraPro QQQ', category: '3x Leveraged Nasdaq', fallbackPrice: 52.80, expenseRatio: 0.86, holdings: ['Nasdaq-100 Swaps', 'Nasdaq-100 Futures', 'Index derivatives', 'Total return swaps', 'Equity swaps', 'Index options', 'Futures contracts', 'Forward agreements', 'Cash equivalents', 'Treasury bills'], returns: { y1: 95.4, y3: 18.2, y5: 42.5, y10: 38.2 } },
    'SQQQ': { name: 'ProShares UltraPro Short QQQ', category: '3x Inverse Nasdaq', fallbackPrice: 18.40, expenseRatio: 0.95, holdings: ['Nasdaq-100 Short Swaps', 'Inverse futures', 'Short derivatives', 'Total return swaps', 'Put options', 'Short index exposure', 'Inverse futures', 'Cash equivalents', 'Treasury bills', 'Money market'], returns: { y1: -62.5, y3: -45.2, y5: -52.8, y10: -42.5 } },
    'SPXL': { name: 'Direxion Daily S&P 500 Bull 3X', category: '3x Leveraged S&P', fallbackPrice: 128.40, expenseRatio: 0.97, holdings: ['S&P 500 Swaps', 'Index futures', 'Total return swaps', 'Equity derivatives', 'Index options', 'Futures contracts', 'Forward agreements', 'Cash equivalents', 'Treasury securities', 'Money market funds'], returns: { y1: 58.2, y3: 12.5, y5: 28.4, y10: 25.8 } },
    'SPXS': { name: 'Direxion Daily S&P 500 Bear 3X', category: '3x Inverse S&P', fallbackPrice: 12.60, expenseRatio: 1.01, holdings: ['S&P 500 Short Swaps', 'Inverse futures', 'Short derivatives', 'Put options', 'Short index exposure', 'Total return swaps', 'Cash equivalents', 'Treasury bills', 'Money market funds', 'Short-term securities'], returns: { y1: -52.4, y3: -38.5, y5: -45.2, y10: -38.8 } },
    'ESGU': { name: 'iShares ESG Aware MSCI USA ETF', category: 'ESG Large Cap', fallbackPrice: 108.40, expenseRatio: 0.15, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Tesla', 'UnitedHealth', 'Visa', 'Mastercard'], returns: { y1: 22.8, y3: 9.5, y5: 14.8, y10: 12.2 } },
    'ESGV': { name: 'Vanguard ESG U.S. Stock ETF', category: 'ESG Total Market', fallbackPrice: 82.60, expenseRatio: 0.09, holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Tesla', 'Visa', 'Mastercard', 'Costco'], returns: { y1: 24.2, y3: 10.2, y5: 15.4, y10: 12.8 } },
    'SUSA': { name: 'iShares MSCI USA ESG Select ETF', category: 'ESG Select', fallbackPrice: 98.20, expenseRatio: 0.25, holdings: ['Microsoft', 'Nvidia', 'Tesla', 'Home Depot', 'Adobe', 'Salesforce', 'Accenture', 'Intuit', 'AMD', 'ServiceNow'], returns: { y1: 26.5, y3: 8.8, y5: 14.2, y10: 11.8 } }
};

// ==================== Category Metadata ====================
const categoryMeta = {
    'Bonds': { icon: '\uD83C\uDFE6', color: '#6366f1' },
    'Treasury Bonds': { icon: '\uD83C\uDFDB\uFE0F', color: '#6366f1' },
    'Short-Term Bonds': { icon: '\u23F1\uFE0F', color: '#8b5cf6' },
    'Corporate Bonds': { icon: '\uD83C\uDFE2', color: '#7c3aed' },
    'High Yield Bonds': { icon: '\uD83D\uDCB0', color: '#f59e0b' },
    'Short-Term Corporate': { icon: '\u23F0', color: '#8b5cf6' },
    'International Bonds': { icon: '\uD83C\uDF10', color: '#06b6d4' },
    'Emerging Market Bonds': { icon: '\uD83C\uDF0D', color: '#14b8a6' },
    'Municipal Bonds': { icon: '\uD83C\uDFD8\uFE0F', color: '#0ea5e9' },
    'Dividend': { icon: '\uD83D\uDCB5', color: '#10b981' },
    'Dividend Growth': { icon: '\uD83C\uDF31', color: '#059669' },
    'Dividend Aristocrats': { icon: '\uD83D\uDC51', color: '#047857' },
    'Total Market': { icon: '\uD83C\uDF0E', color: '#3b82f6' },
    'Large Cap': { icon: '\uD83C\uDFE0', color: '#2563eb' },
    'Mid Cap': { icon: '\uD83C\uDFE1', color: '#3b82f6' },
    'Small Cap': { icon: '\uD83C\uDFEA', color: '#60a5fa' },
    'Value': { icon: '\uD83D\uDD0D', color: '#8b5cf6' },
    'Growth': { icon: '\uD83D\uDE80', color: '#ec4899' },
    'Tech Growth': { icon: '\u26A1', color: '#f43f5e' },
    'Balanced': { icon: '\u2696\uFE0F', color: '#6366f1' },
    'Aggressive Balanced': { icon: '\uD83D\uDD25', color: '#ef4444' },
    'Technology': { icon: '\uD83D\uDCBB', color: '#6366f1' },
    'Healthcare': { icon: '\uD83C\uDFE5', color: '#10b981' },
    'Financials': { icon: '\uD83C\uDFE6', color: '#0ea5e9' },
    'Energy': { icon: '\u26FD', color: '#f97316' },
    'Consumer Discretionary': { icon: '\uD83D\uDED2', color: '#ec4899' },
    'Consumer Staples': { icon: '\uD83C\uDF6E', color: '#f59e0b' },
    'Industrials': { icon: '\uD83C\uDFED', color: '#64748b' },
    'Utilities': { icon: '\uD83D\uDCA1', color: '#eab308' },
    'Real Estate': { icon: '\uD83C\uDFE0', color: '#14b8a6' },
    'Materials': { icon: '\u26CF\uFE0F', color: '#78716c' },
    'Communication': { icon: '\uD83D\uDCE1', color: '#8b5cf6' },
    'International': { icon: '\uD83C\uDF0D', color: '#06b6d4' },
    'Developed Markets': { icon: '\uD83C\uDDEA\uD83C\uDDFA', color: '#0284c7' },
    'Emerging Markets': { icon: '\uD83C\uDF0F', color: '#14b8a6' },
    'Clean Energy': { icon: '\u2600\uFE0F', color: '#22c55e' },
    'Semiconductors': { icon: '\uD83D\uDD2C', color: '#6366f1' },
    'Cybersecurity': { icon: '\uD83D\uDD12', color: '#ef4444' },
    'AI & Robotics': { icon: '\uD83E\uDD16', color: '#8b5cf6' },
    'Disruptive Innovation': { icon: '\uD83D\uDCA5', color: '#f43f5e' },
    'Biotechnology': { icon: '\uD83E\uDDEC', color: '#10b981' },
    'Gold': { icon: '\uD83E\uDD47', color: '#eab308' },
    'Silver': { icon: '\uD83E\uDD48', color: '#94a3b8' },
    'Oil': { icon: '\uD83D\uDEE2\uFE0F', color: '#78716c' },
    'Agriculture': { icon: '\uD83C\uDF3E', color: '#84cc16' },
    '3x Leveraged Nasdaq': { icon: '\uD83D\uDCC8', color: '#ef4444' },
    '3x Inverse Nasdaq': { icon: '\uD83D\uDCC9', color: '#dc2626' },
    '3x Leveraged S&P': { icon: '\uD83D\uDCC8', color: '#ef4444' },
    '3x Inverse S&P': { icon: '\uD83D\uDCC9', color: '#dc2626' },
    'ESG Large Cap': { icon: '\uD83C\uDF3F', color: '#22c55e' },
    'ESG Total Market': { icon: '\uD83C\uDF31', color: '#16a34a' },
    'ESG Select': { icon: '\u2705', color: '#059669' },
    'Japan': { icon: '\uD83C\uDDEF\uD83C\uDDF5', color: '#dc2626' },
    'China': { icon: '\uD83C\uDDE8\uD83C\uDDF3', color: '#ef4444' },
    'Brazil': { icon: '\uD83C\uDDE7\uD83C\uDDF7', color: '#22c55e' },
    'India': { icon: '\uD83C\uDDEE\uD83C\uDDF3', color: '#f97316' },
    'Taiwan': { icon: '\uD83C\uDDF9\uD83C\uDDFC', color: '#3b82f6' },
    'South Korea': { icon: '\uD83C\uDDF0\uD83C\uDDF7', color: '#1d4ed8' },
    'Germany': { icon: '\uD83C\uDDE9\uD83C\uDDEA', color: '#eab308' },
    'United Kingdom': { icon: '\uD83C\uDDEC\uD83C\uDDE7', color: '#dc2626' },
    'Canada': { icon: '\uD83C\uDDE8\uD83C\uDDE6', color: '#ef4444' },
    'Australia': { icon: '\uD83C\uDDE6\uD83C\uDDFA', color: '#1d4ed8' }
};

// ==================== State Management ====================
let currentQuestion = 0;
let answers = {};
let apiConfigCollapsed = true;
let selectedForComparison = new Set();
let currentETFData = [];
let currentTab = 'quiz';
let compareSelection = new Set();
let detailReturnScreen = 'welcome-screen';

// ==================== Initialization ====================
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadApiKey();
    toggleApiConfig();
    renderQuestion();
    populateETFList();
    initNavTabs();
});

function initNavTabs() {
    document.querySelectorAll('.nav-tab[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => showTab(btn.dataset.tab));
    });
}

// ==================== Theme ====================
function initTheme() {
    const saved = localStorage.getItem(THEME_STORAGE);
    if (saved) {
        document.documentElement.setAttribute('data-theme', saved);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
    updateThemeIcon();
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_STORAGE, next);
    updateThemeIcon();
}

function updateThemeIcon() {
    const icon = document.querySelector('.theme-icon');
    if (!icon) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    icon.innerHTML = isDark ? '&#9728;' : '&#9789;';
}

// ==================== Tab Navigation ====================
const screenMap = {
    quiz: 'welcome-screen',
    browse: 'browse-screen',
    compare: 'compare-tab',
    watchlist: 'watchlist-screen',
    portfolio: 'portfolio-screen'
};

function showTab(tab) {
    currentTab = tab;

    document.querySelectorAll('.nav-tab').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.querySelector(`.nav-tab[data-tab="${tab}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));

    const screenId = screenMap[tab];
    if (screenId) {
        document.getElementById(screenId).classList.add('active');
    }

    // Render dynamic content for certain tabs
    if (tab === 'browse') renderBrowseCategories();
    if (tab === 'watchlist') renderWatchlist();
    if (tab === 'portfolio') renderPortfolio();
}

// ==================== Screen Management ====================
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// ==================== API Key Management ====================
function loadApiKey() {
    const savedKey = localStorage.getItem(API_KEY_STORAGE);
    if (savedKey) {
        document.getElementById('api-key-input').value = savedKey;
        updateApiStatus('API key loaded', 'success');
    }
}

function saveApiKey() {
    const key = document.getElementById('api-key-input').value.trim();
    if (key) {
        localStorage.setItem(API_KEY_STORAGE, key);
        updateApiStatus('API key saved successfully!', 'success');
    } else {
        localStorage.removeItem(API_KEY_STORAGE);
        updateApiStatus('API key removed', 'error');
    }
}

function getApiKey() {
    return localStorage.getItem(API_KEY_STORAGE);
}

function updateApiStatus(message, type) {
    const status = document.getElementById('api-status');
    status.textContent = message;
    status.className = 'api-status ' + type;
}

function toggleApiConfig() {
    const config = document.getElementById('api-config');
    apiConfigCollapsed = !apiConfigCollapsed;
    if (apiConfigCollapsed) {
        config.classList.add('collapsed');
    } else {
        config.classList.remove('collapsed');
    }
}

// ==================== Quiz Logic ====================
function startQuiz() {
    currentQuestion = 0;
    answers = {};
    showScreen('quiz-screen');
    renderQuestion();
}

function restartQuiz() {
    showScreen('welcome-screen');
}

function renderQuestion() {
    const question = questions[currentQuestion];

    const progress = ((currentQuestion + 1) / questions.length) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';
    document.getElementById('progress-text').textContent =
        `Question ${currentQuestion + 1} of ${questions.length}`;

    document.getElementById('question-title').textContent = question.title;

    const container = document.getElementById('options-container');
    container.innerHTML = '';

    question.options.forEach(option => {
        const div = document.createElement('div');
        div.className = 'option' + (answers[question.id] === option.value ? ' selected' : '');
        div.onclick = () => selectOption(question.id, option.value);
        div.innerHTML = `
            <div class="option-radio"></div>
            <div class="option-content">
                <div class="option-label">${option.label}</div>
                <div class="option-desc">${option.desc}</div>
            </div>
        `;
        container.appendChild(div);
    });

    document.getElementById('prev-btn').disabled = currentQuestion === 0;
    document.getElementById('next-btn').disabled = !answers[question.id];
    document.getElementById('next-btn').textContent =
        currentQuestion === questions.length - 1 ? 'See Results' : 'Next';
}

function selectOption(questionId, value) {
    answers[questionId] = value;
    renderQuestion();
}

function nextQuestion() {
    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        renderQuestion();
    } else {
        showResults();
    }
}

function prevQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        renderQuestion();
    }
}

// ==================== ETF Matching Algorithm ====================
function getRecommendedETFs() {
    const { goal, risk, horizon, sector, geography } = answers;
    let recommendations = [];

    if (risk === 'conservative' || goal === 'preservation') {
        recommendations.push('BND', 'AGG', 'SHY');
        if (goal === 'income') {
            recommendations.push('VYM', 'SCHD');
        }
    } else if (risk === 'aggressive' || goal === 'growth') {
        if (sector === 'tech') {
            recommendations.push('QQQ', 'XLK', 'VGT');
        } else if (sector === 'healthcare') {
            recommendations.push('XLV', 'VHT');
        } else {
            recommendations.push('VUG', 'QQQ', 'SCHG');
        }
    } else {
        recommendations.push('VTI', 'SPY');
        if (goal === 'income') {
            recommendations.push('SCHD', 'VYM');
        } else {
            recommendations.push('AOR', 'IVV');
        }
    }

    if (goal === 'income' && !recommendations.includes('VYM')) {
        recommendations.push('VYM', 'DVY');
    }

    if (sector === 'tech' && !recommendations.includes('XLK')) {
        recommendations.push('XLK');
    }
    if (sector === 'healthcare' && !recommendations.includes('XLV')) {
        recommendations.push('XLV');
    }
    if (sector === 'dividend') {
        recommendations.push('SCHD', 'DVY');
    }

    if (geography === 'international') {
        recommendations.push('VXUS', 'EFA');
    } else if (geography === 'emerging') {
        recommendations.push('VWO', 'EEM');
    } else if (geography === 'global') {
        recommendations.push('VXUS', 'VWO');
    }

    recommendations = [...new Set(recommendations)].slice(0, 5);
    return recommendations;
}

// ==================== Results Display ====================
async function showResults() {
    showScreen('loading-screen');
    selectedForComparison.clear();

    const etfTickers = getRecommendedETFs();
    const etfData = await fetchETFData(etfTickers);
    currentETFData = etfData;

    renderProfileSummary();

    const grid = document.getElementById('results-grid');
    grid.innerHTML = '';
    etfData.forEach(etf => {
        grid.appendChild(renderETFCardMini(etf.ticker, { selectable: true, showStar: true, showInfo: true }));
    });

    updateSelectionUI();
    showScreen('results-screen');
}

function renderProfileSummary() {
    const summary = document.getElementById('profile-summary');
    const labels = {
        goal: { growth: 'Growth Focused', income: 'Income Focused', balanced: 'Balanced', preservation: 'Conservative' },
        risk: { conservative: 'Low Risk', moderate: 'Moderate Risk', aggressive: 'High Risk' },
        horizon: { short: 'Short-term', medium: 'Medium-term', long: 'Long-term' },
        sector: { broad: 'Broad Market', tech: 'Tech Focus', healthcare: 'Healthcare Focus', dividend: 'Dividend Focus' },
        geography: { us: 'US Markets', international: 'International', emerging: 'Emerging Markets', global: 'Global' }
    };

    const tags = Object.entries(answers).map(([key, value]) => {
        return `<span class="profile-tag">${labels[key][value]}</span>`;
    }).join('');

    summary.innerHTML = tags;
}

// ==================== Shared ETF Card Helper ====================
function renderETFCardMini(ticker, options = {}) {
    const etfInfo = etfDatabase[ticker];
    if (!etfInfo) return document.createElement('div');

    const { selectable = false, showStar = false, showInfo = false, showRemove = false } = options;

    const card = document.createElement('div');
    card.className = 'etf-card' + (selectable ? ' selectable' : '');
    card.dataset.ticker = ticker;

    if (selectable) {
        card.onclick = () => toggleETFSelection(ticker);
    }

    // Get cached price data
    const cached = priceCache[ticker];
    let priceHtml = '';
    if (cached && cached.data && cached.data.c) {
        const d = cached.data;
        const changeClass = d.dp >= 0 ? 'up' : 'down';
        const symbol = d.dp >= 0 ? '+' : '';
        priceHtml = `
            <div class="etf-price">
                <span class="price-current">$${d.c.toFixed(2)}</span>
                <span class="price-change ${changeClass}">${symbol}${d.dp.toFixed(2)}%</span>
            </div>`;
    } else {
        priceHtml = `
            <div class="etf-price">
                <span class="price-current">$${etfInfo.fallbackPrice.toFixed(2)}</span>
                <span class="price-unavailable">(sample price)</span>
            </div>`;
    }

    const isWatchlisted = getWatchlist().includes(ticker);

    card.innerHTML = `
        ${selectable ? '<div class="etf-checkbox"></div>' : ''}
        ${showStar ? `<button class="etf-star ${isWatchlisted ? 'active' : ''}" onclick="event.stopPropagation(); toggleWatchlist('${ticker}', this)" title="Watchlist">\u2605</button>` : ''}
        ${showInfo ? `<button class="etf-info-btn" onclick="event.stopPropagation(); showETFDetail('${ticker}', '${detailReturnScreen || 'results-screen'}')" title="Details">i</button>` : ''}
        ${showRemove ? `<button class="etf-star active" onclick="event.stopPropagation(); removeFromWatchlist('${ticker}'); renderWatchlist();" title="Remove">\u2715</button>` : ''}
        <div class="etf-header">
            <span class="etf-ticker">${ticker}</span>
            <span class="etf-category">${etfInfo.category}</span>
        </div>
        <p class="etf-name">${etfInfo.name}</p>
        ${priceHtml}
    `;

    return card;
}

// ==================== Comparison Feature ====================
function toggleETFSelection(ticker) {
    if (selectedForComparison.has(ticker)) {
        selectedForComparison.delete(ticker);
    } else {
        selectedForComparison.add(ticker);
    }
    updateSelectionUI();
}

function updateSelectionUI() {
    document.querySelectorAll('#results-grid .etf-card').forEach(card => {
        const ticker = card.dataset.ticker;
        if (selectedForComparison.has(ticker)) {
            card.classList.add('selected');
        } else {
            card.classList.remove('selected');
        }
    });

    const btn = document.getElementById('compare-btn');
    const count = selectedForComparison.size;
    btn.textContent = `Compare Selected (${count})`;
    btn.disabled = count < 2;
}

// Consolidated comparison table builder
function buildComparisonTable(etfDataArray) {
    const table = document.getElementById('comparison-table');

    let headerHtml = '<thead><tr><th>Attribute</th>';
    etfDataArray.forEach(etf => {
        headerHtml += `<th>${etf.ticker}</th>`;
    });
    headerHtml += '</tr></thead>';

    let bodyHtml = '<tbody>';

    // Name
    bodyHtml += '<tr><td>Name</td>';
    etfDataArray.forEach(etf => bodyHtml += `<td>${etf.name}</td>`);
    bodyHtml += '</tr>';

    // Category
    bodyHtml += '<tr><td>Category</td>';
    etfDataArray.forEach(etf => bodyHtml += `<td>${etf.category}</td>`);
    bodyHtml += '</tr>';

    // Price
    bodyHtml += '<tr><td>Price</td>';
    etfDataArray.forEach(etf => {
        const price = etf.price !== null ? etf.price : etf.fallbackPrice;
        const suffix = etf.price === null ? ' (sample)' : '';
        bodyHtml += `<td class="price-cell">$${price.toFixed(2)}${suffix}</td>`;
    });
    bodyHtml += '</tr>';

    // Daily Change
    bodyHtml += '<tr><td>Daily Change</td>';
    etfDataArray.forEach(etf => {
        if (etf.changePercent !== null) {
            const cls = etf.changePercent >= 0 ? 'change-up' : 'change-down';
            const sym = etf.changePercent >= 0 ? '+' : '';
            bodyHtml += `<td class="${cls}">${sym}${etf.changePercent.toFixed(2)}%</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Day High
    bodyHtml += '<tr><td>Day High</td>';
    etfDataArray.forEach(etf => {
        bodyHtml += etf.high != null ? `<td>$${etf.high.toFixed(2)}</td>` : '<td>N/A</td>';
    });
    bodyHtml += '</tr>';

    // Day Low
    bodyHtml += '<tr><td>Day Low</td>';
    etfDataArray.forEach(etf => {
        bodyHtml += etf.low != null ? `<td>$${etf.low.toFixed(2)}</td>` : '<td>N/A</td>';
    });
    bodyHtml += '</tr>';

    // Prev Close
    bodyHtml += '<tr><td>Prev Close</td>';
    etfDataArray.forEach(etf => {
        bodyHtml += etf.prevClose != null ? `<td>$${etf.prevClose.toFixed(2)}</td>` : '<td>N/A</td>';
    });
    bodyHtml += '</tr>';

    // Expense Ratio
    bodyHtml += '<tr><td>Expense Ratio</td>';
    etfDataArray.forEach(etf => {
        bodyHtml += etf.expenseRatio !== undefined ? `<td>${etf.expenseRatio.toFixed(2)}%</td>` : '<td>N/A</td>';
    });
    bodyHtml += '</tr>';

    // Returns section
    bodyHtml += `<tr class="section-header"><td colspan="${etfDataArray.length + 1}">Historical Returns (Annualized)</td></tr>`;
    ['y1', 'y3', 'y5', 'y10'].forEach((key, idx) => {
        const labels = ['1 Year', '3 Year', '5 Year', '10 Year'];
        bodyHtml += `<tr><td>${labels[idx]}</td>`;
        etfDataArray.forEach(etf => {
            if (etf.returns && etf.returns[key] !== undefined) {
                const cls = etf.returns[key] >= 0 ? 'change-up' : 'change-down';
                const sym = etf.returns[key] >= 0 ? '+' : '';
                bodyHtml += `<td class="${cls}">${sym}${etf.returns[key].toFixed(1)}%</td>`;
            } else {
                bodyHtml += '<td>N/A</td>';
            }
        });
        bodyHtml += '</tr>';
    });

    // Holdings section
    bodyHtml += `<tr class="section-header"><td colspan="${etfDataArray.length + 1}">Top 10 Holdings</td></tr>`;
    for (let i = 0; i < 10; i++) {
        bodyHtml += `<tr><td>#${i + 1}</td>`;
        etfDataArray.forEach(etf => {
            bodyHtml += etf.holdings && etf.holdings[i] ? `<td>${etf.holdings[i]}</td>` : '<td>-</td>';
        });
        bodyHtml += '</tr>';
    }

    bodyHtml += '</tbody>';
    table.innerHTML = headerHtml + bodyHtml;
    document.getElementById('comparison-modal').classList.add('active');
}

function showComparison() {
    if (selectedForComparison.size < 2) return;
    const selectedETFs = currentETFData.filter(etf => selectedForComparison.has(etf.ticker));
    buildComparisonTable(selectedETFs);
}

function closeComparison() {
    document.getElementById('comparison-modal').classList.remove('active');
}

// ==================== Compare Tab Functions ====================
function populateETFList() {
    const list = document.getElementById('etf-list');
    const etfs = Object.entries(etfDatabase).sort((a, b) => a[0].localeCompare(b[0]));
    document.getElementById('etf-count').textContent = `(${etfs.length})`;

    list.innerHTML = '';
    etfs.forEach(([ticker, info]) => {
        const item = document.createElement('div');
        item.className = 'etf-list-item';
        item.dataset.ticker = ticker;
        item.onclick = () => toggleCompareSelection(ticker);
        item.innerHTML = `
            <span class="ticker">${ticker}</span>
            <span class="name">${info.name}</span>
            <span class="category-tag">${info.category}</span>
        `;
        list.appendChild(item);
    });
}

function filterETFList() {
    const query = document.getElementById('etf-search').value.toLowerCase();
    document.querySelectorAll('#etf-list .etf-list-item').forEach(item => {
        const ticker = item.dataset.ticker.toLowerCase();
        const name = etfDatabase[item.dataset.ticker].name.toLowerCase();
        const category = etfDatabase[item.dataset.ticker].category.toLowerCase();
        item.style.display = (ticker.includes(query) || name.includes(query) || category.includes(query)) ? 'flex' : 'none';
    });
}

function toggleCompareSelection(ticker) {
    if (compareSelection.has(ticker)) {
        compareSelection.delete(ticker);
    } else {
        compareSelection.add(ticker);
    }
    updateCompareSelectionUI();
}

function updateCompareSelectionUI() {
    document.querySelectorAll('#etf-list .etf-list-item').forEach(item => {
        item.classList.toggle('selected', compareSelection.has(item.dataset.ticker));
    });

    const selectedList = document.getElementById('selected-list');
    const count = compareSelection.size;
    document.getElementById('selected-count').textContent = `(${count})`;
    document.getElementById('run-compare-btn').disabled = count < 2;

    if (count === 0) {
        selectedList.innerHTML = '<p class="empty-message">Click ETFs to add them here</p>';
    } else {
        selectedList.innerHTML = '';
        compareSelection.forEach(ticker => {
            const item = document.createElement('div');
            item.className = 'selected-item';
            item.innerHTML = `
                <span class="ticker">${ticker}</span>
                <span>${etfDatabase[ticker].name}</span>
                <button class="remove-btn" onclick="event.stopPropagation(); removeFromComparison('${ticker}')">&times;</button>
            `;
            selectedList.appendChild(item);
        });
    }
}

function removeFromComparison(ticker) {
    compareSelection.delete(ticker);
    updateCompareSelectionUI();
}

function clearSelection() {
    compareSelection.clear();
    updateCompareSelectionUI();
}

async function runComparison() {
    if (compareSelection.size < 2) return;

    document.getElementById('compare-tab').classList.remove('active');
    document.getElementById('loading-screen').classList.add('active');

    const tickers = Array.from(compareSelection);
    const etfData = await fetchETFData(tickers);

    currentETFData = etfData;
    selectedForComparison = new Set(tickers);

    buildComparisonTable(etfData);

    document.getElementById('loading-screen').classList.remove('active');
    document.getElementById('compare-tab').classList.add('active');
}

// ==================== Category Browsing ====================
function getCategoriesWithCounts() {
    const cats = {};
    Object.values(etfDatabase).forEach(etf => {
        cats[etf.category] = (cats[etf.category] || 0) + 1;
    });
    return cats;
}

function renderBrowseCategories() {
    const grid = document.getElementById('category-grid');
    const cats = getCategoriesWithCounts();
    const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1]);

    grid.innerHTML = '';
    sorted.forEach(([cat, count], i) => {
        const meta = categoryMeta[cat] || { icon: '\uD83D\uDCC1', color: '#6366f1' };
        const card = document.createElement('div');
        card.className = 'category-card';
        card.style.setProperty('--cat-color', meta.color);
        card.style.animationDelay = `${i * 0.04}s`;
        card.onclick = () => showCategoryETFs(cat);
        card.innerHTML = `
            <div class="category-card-icon">${meta.icon}</div>
            <div class="category-card-name">${cat}</div>
            <div class="category-card-count">${count} ETF${count > 1 ? 's' : ''}</div>
        `;
        grid.appendChild(card);
    });
}

function showCategoryETFs(category) {
    document.getElementById('browse-category-title').textContent = category;
    const meta = categoryMeta[category] || {};
    document.getElementById('browse-category-desc').textContent = `${getCategoriesWithCounts()[category]} ETFs in this category`;

    const grid = document.getElementById('browse-etf-grid');
    grid.innerHTML = '';

    Object.entries(etfDatabase)
        .filter(([, info]) => info.category === category)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .forEach(([ticker]) => {
            detailReturnScreen = 'browse-category-screen';
            grid.appendChild(renderETFCardMini(ticker, { showStar: true, showInfo: true }));
        });

    showScreen('browse-category-screen');
}

// ==================== ETF Detail Page ====================
async function showETFDetail(ticker, returnScreen) {
    detailReturnScreen = returnScreen || 'welcome-screen';
    const etfInfo = etfDatabase[ticker];
    if (!etfInfo) return;

    // Back button
    const backBtn = document.getElementById('detail-back-btn');
    backBtn.onclick = () => showScreen(detailReturnScreen);

    // Fetch price if needed
    let priceData = null;
    const cached = priceCache[ticker];
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        priceData = cached.data;
    } else {
        const apiKey = getApiKey();
        if (apiKey) {
            priceData = await fetchQuote(ticker, apiKey);
            if (priceData) {
                priceCache[ticker] = { data: priceData, timestamp: Date.now() };
            }
        }
    }

    // Hero
    const price = priceData && priceData.c ? priceData.c : etfInfo.fallbackPrice;
    const isSample = !priceData || !priceData.c;
    let changeHtml = '';
    if (!isSample && priceData.dp != null) {
        const cls = priceData.dp >= 0 ? 'up' : 'down';
        const sym = priceData.dp >= 0 ? '+' : '';
        changeHtml = `<span class="detail-change ${cls}">${sym}${priceData.dp.toFixed(2)}%</span>`;
    } else {
        changeHtml = '<span class="detail-change" style="color:var(--warning)">(sample)</span>';
    }

    document.getElementById('detail-hero').innerHTML = `
        <div class="detail-ticker">${ticker}</div>
        <div class="detail-name">${etfInfo.name}</div>
        <div class="detail-price-row">
            <span class="detail-price">$${price.toFixed(2)}</span>
            ${changeHtml}
        </div>
    `;

    // Actions
    const isWatchlisted = getWatchlist().includes(ticker);
    const portfolio = getPortfolio();
    const inPortfolio = portfolio.allocations && portfolio.allocations[ticker] !== undefined;

    document.getElementById('detail-actions').innerHTML = `
        <button class="${isWatchlisted ? 'active' : ''}" onclick="toggleWatchlist('${ticker}'); showETFDetail('${ticker}', '${detailReturnScreen}');">
            ${isWatchlisted ? '\u2605 In Watchlist' : '\u2606 Add to Watchlist'}
        </button>
        <button class="${inPortfolio ? 'active' : ''}" onclick="${inPortfolio ? '' : `addToPortfolio('${ticker}'); showETFDetail('${ticker}', '${detailReturnScreen}');`}">
            ${inPortfolio ? '\u2713 In Portfolio' : '\uD83D\uDCBC Add to Portfolio'}
        </button>
    `;

    // Metrics grid
    document.getElementById('detail-metrics').innerHTML = `
        <div class="metric-card">
            <div class="metric-label">Category</div>
            <div class="metric-value">${etfInfo.category}</div>
        </div>
        <div class="metric-card">
            <div class="metric-label">Expense Ratio</div>
            <div class="metric-value">${etfInfo.expenseRatio.toFixed(2)}%</div>
        </div>
        <div class="metric-card">
            <div class="metric-label">1Y Return</div>
            <div class="metric-value ${etfInfo.returns.y1 >= 0 ? 'up' : 'down'}">${etfInfo.returns.y1 >= 0 ? '+' : ''}${etfInfo.returns.y1.toFixed(1)}%</div>
        </div>
        <div class="metric-card">
            <div class="metric-label">5Y Return</div>
            <div class="metric-value ${etfInfo.returns.y5 >= 0 ? 'up' : 'down'}">${etfInfo.returns.y5 >= 0 ? '+' : ''}${etfInfo.returns.y5.toFixed(1)}%</div>
        </div>
    `;

    // Returns visualization
    const maxAbsReturn = Math.max(
        ...Object.values(etfInfo.returns).map(v => Math.abs(v)),
        1
    );
    let returnsHtml = '<h3>Annualized Returns</h3>';
    const returnLabels = { y1: '1 Year', y3: '3 Year', y5: '5 Year', y10: '10 Year' };
    Object.entries(returnLabels).forEach(([key, label]) => {
        const val = etfInfo.returns[key];
        if (val === undefined) return;
        const barWidth = Math.min((Math.abs(val) / maxAbsReturn) * 80, 80);
        const barClass = val >= 0 ? 'positive' : 'negative';
        const valClass = val >= 0 ? 'up' : 'down';
        returnsHtml += `
            <div class="return-row">
                <span class="return-label">${label}</span>
                <div class="return-bar-bg">
                    <div class="return-bar ${barClass}" style="width: ${barWidth}%"></div>
                </div>
                <span class="return-value ${valClass}">${val >= 0 ? '+' : ''}${val.toFixed(1)}%</span>
            </div>
        `;
    });
    document.getElementById('detail-returns').innerHTML = returnsHtml;

    // Holdings
    let holdingsHtml = '<h3>Top 10 Holdings</h3>';
    (etfInfo.holdings || []).forEach((h, i) => {
        holdingsHtml += `
            <div class="holding-item">
                <span class="holding-rank">#${i + 1}</span>
                <span class="holding-name">${h}</span>
            </div>
        `;
    });
    document.getElementById('detail-holdings').innerHTML = holdingsHtml;

    showScreen('detail-screen');
}

// ==================== Watchlist ====================
function getWatchlist() {
    try {
        return JSON.parse(localStorage.getItem(WATCHLIST_STORAGE)) || [];
    } catch {
        return [];
    }
}

function saveWatchlist(list) {
    localStorage.setItem(WATCHLIST_STORAGE, JSON.stringify(list));
}

function addToWatchlist(ticker) {
    const list = getWatchlist();
    if (!list.includes(ticker)) {
        list.push(ticker);
        saveWatchlist(list);
    }
}

function removeFromWatchlist(ticker) {
    const list = getWatchlist().filter(t => t !== ticker);
    saveWatchlist(list);
}

function toggleWatchlist(ticker, btnEl) {
    const list = getWatchlist();
    if (list.includes(ticker)) {
        removeFromWatchlist(ticker);
        if (btnEl) btnEl.classList.remove('active');
    } else {
        addToWatchlist(ticker);
        if (btnEl) btnEl.classList.add('active');
    }
}

function renderWatchlist() {
    const container = document.getElementById('watchlist-content');
    const list = getWatchlist();

    if (list.length === 0) {
        container.innerHTML = `
            <div class="watchlist-empty">
                <div class="watchlist-empty-icon">\u2B50</div>
                <p>Your watchlist is empty</p>
                <p>Star ETFs from the quiz results or browse to add them here</p>
            </div>
        `;
        return;
    }

    let html = '<div class="watchlist-grid">';
    list.forEach(ticker => {
        if (!etfDatabase[ticker]) return;
        // We build cards differently here since renderETFCardMini returns DOM elements
    });

    container.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'watchlist-grid';

    list.forEach(ticker => {
        if (!etfDatabase[ticker]) return;
        detailReturnScreen = 'watchlist-screen';
        grid.appendChild(renderETFCardMini(ticker, { showRemove: true, showInfo: true }));
    });

    container.appendChild(grid);

    if (list.length >= 2) {
        const actions = document.createElement('div');
        actions.className = 'watchlist-actions';
        const btn = document.createElement('button');
        btn.className = 'btn-primary';
        btn.textContent = `Compare All (${list.length})`;
        btn.onclick = async () => {
            showScreen('loading-screen');
            const data = await fetchETFData(list);
            buildComparisonTable(data);
            showScreen('watchlist-screen');
        };
        actions.appendChild(btn);
        container.appendChild(actions);
    }
}

// ==================== Portfolio Builder ====================
function getPortfolio() {
    try {
        return JSON.parse(localStorage.getItem(PORTFOLIO_STORAGE)) || { allocations: {} };
    } catch {
        return { allocations: {} };
    }
}

function savePortfolio(portfolio) {
    localStorage.setItem(PORTFOLIO_STORAGE, JSON.stringify(portfolio));
}

function addToPortfolio(ticker) {
    const portfolio = getPortfolio();
    if (!portfolio.allocations[ticker]) {
        portfolio.allocations[ticker] = 10;
        savePortfolio(portfolio);
    }
}

function removeFromPortfolio(ticker) {
    const portfolio = getPortfolio();
    delete portfolio.allocations[ticker];
    savePortfolio(portfolio);
    renderPortfolio();
}

function updateAllocation(ticker, value) {
    const portfolio = getPortfolio();
    const num = parseFloat(value);
    if (!isNaN(num) && num >= 0 && num <= 100) {
        portfolio.allocations[ticker] = num;
        savePortfolio(portfolio);
        renderPortfolioSummary(portfolio);
    }
}

function filterPortfolioSearch() {
    const query = document.getElementById('portfolio-search').value.toLowerCase().trim();
    const dropdown = document.getElementById('portfolio-search-dropdown');
    const portfolio = getPortfolio();

    if (query.length < 1) {
        dropdown.classList.remove('show');
        return;
    }

    const matches = Object.entries(etfDatabase)
        .filter(([ticker, info]) => {
            if (portfolio.allocations[ticker] !== undefined) return false;
            return ticker.toLowerCase().includes(query) ||
                   info.name.toLowerCase().includes(query) ||
                   info.category.toLowerCase().includes(query);
        })
        .slice(0, 8);

    if (matches.length === 0) {
        dropdown.classList.remove('show');
        return;
    }

    dropdown.innerHTML = '';
    matches.forEach(([ticker, info]) => {
        const item = document.createElement('div');
        item.className = 'portfolio-dropdown-item';
        item.innerHTML = `
            <span class="ticker">${ticker}</span>
            <span class="name">${info.name}</span>
        `;
        item.onclick = () => {
            addToPortfolio(ticker);
            document.getElementById('portfolio-search').value = '';
            dropdown.classList.remove('show');
            renderPortfolio();
        };
        dropdown.appendChild(item);
    });

    dropdown.classList.add('show');
}

// Close dropdown on outside click
document.addEventListener('click', (e) => {
    const box = document.querySelector('.portfolio-search-box');
    const dropdown = document.getElementById('portfolio-search-dropdown');
    if (box && dropdown && !box.contains(e.target)) {
        dropdown.classList.remove('show');
    }
});

function renderPortfolio() {
    const container = document.getElementById('portfolio-content');
    const portfolio = getPortfolio();
    const tickers = Object.keys(portfolio.allocations);

    if (tickers.length === 0) {
        container.innerHTML = `
            <div class="portfolio-empty">
                <div class="portfolio-empty-icon">\uD83D\uDCBC</div>
                <p>Your portfolio is empty</p>
                <p>Search for ETFs above to add them to your portfolio</p>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    // Allocation bar
    const allocColors = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6'];
    const totalAlloc = Object.values(portfolio.allocations).reduce((a, b) => a + b, 0);

    const bar = document.createElement('div');
    bar.className = 'portfolio-alloc-bar';
    tickers.forEach((ticker, i) => {
        const pct = portfolio.allocations[ticker];
        const seg = document.createElement('div');
        seg.className = 'portfolio-alloc-segment';
        seg.style.width = totalAlloc > 0 ? `${(pct / Math.max(totalAlloc, 100)) * 100}%` : '0%';
        seg.style.background = allocColors[i % allocColors.length];
        seg.title = `${ticker}: ${pct}%`;
        bar.appendChild(seg);
    });
    container.appendChild(bar);

    // Table
    const wrapper = document.createElement('div');
    wrapper.className = 'portfolio-table-wrapper';
    let tableHtml = `
        <table class="portfolio-table">
            <thead>
                <tr>
                    <th>ETF</th>
                    <th>Category</th>
                    <th>Allocation %</th>
                    <th>Expense</th>
                    <th>1Y Return</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
    `;

    tickers.forEach(ticker => {
        const info = etfDatabase[ticker];
        if (!info) return;
        const alloc = portfolio.allocations[ticker];
        const retClass = info.returns.y1 >= 0 ? 'change-up' : 'change-down';
        const retSym = info.returns.y1 >= 0 ? '+' : '';
        tableHtml += `
            <tr>
                <td class="ticker-cell">${ticker}</td>
                <td>${info.category}</td>
                <td><input type="number" value="${alloc}" min="0" max="100" step="1" onchange="updateAllocation('${ticker}', this.value)"></td>
                <td>${info.expenseRatio.toFixed(2)}%</td>
                <td class="${retClass}">${retSym}${info.returns.y1.toFixed(1)}%</td>
                <td><button class="remove-btn" onclick="removeFromPortfolio('${ticker}')">&times;</button></td>
            </tr>
        `;
    });

    tableHtml += '</tbody></table>';
    wrapper.innerHTML = tableHtml;
    container.appendChild(wrapper);

    // Summary
    renderPortfolioSummary(portfolio);
}

function renderPortfolioSummary(portfolio) {
    const tickers = Object.keys(portfolio.allocations);
    const totalAlloc = Object.values(portfolio.allocations).reduce((a, b) => a + b, 0);

    let weightedExpense = 0, weighted1Y = 0, weighted5Y = 0;
    tickers.forEach(ticker => {
        const info = etfDatabase[ticker];
        if (!info) return;
        const weight = totalAlloc > 0 ? portfolio.allocations[ticker] / totalAlloc : 0;
        weightedExpense += info.expenseRatio * weight;
        weighted1Y += info.returns.y1 * weight;
        weighted5Y += info.returns.y5 * weight;
    });

    const allocClass = totalAlloc === 100 ? 'good' : totalAlloc > 100 ? 'bad' : 'warn';

    // Find or create summary container
    let summaryEl = document.querySelector('#portfolio-content .portfolio-summary');
    if (!summaryEl) {
        summaryEl = document.createElement('div');
        summaryEl.className = 'portfolio-summary';
        document.getElementById('portfolio-content').appendChild(summaryEl);
    }

    summaryEl.innerHTML = `
        <div class="summary-card">
            <div class="summary-label">Total Allocation</div>
            <div class="summary-value ${allocClass}">${totalAlloc.toFixed(0)}%</div>
        </div>
        <div class="summary-card">
            <div class="summary-label">Weighted Expense</div>
            <div class="summary-value">${weightedExpense.toFixed(3)}%</div>
        </div>
        <div class="summary-card">
            <div class="summary-label">Weighted 1Y Return</div>
            <div class="summary-value ${weighted1Y >= 0 ? 'good' : 'bad'}">${weighted1Y >= 0 ? '+' : ''}${weighted1Y.toFixed(1)}%</div>
        </div>
        <div class="summary-card">
            <div class="summary-label">Weighted 5Y Return</div>
            <div class="summary-value ${weighted5Y >= 0 ? 'good' : 'bad'}">${weighted5Y >= 0 ? '+' : ''}${weighted5Y.toFixed(1)}%</div>
        </div>
    `;
}

// ==================== API Integration ====================
async function fetchETFData(tickers) {
    const apiKey = getApiKey();
    const results = [];

    for (const ticker of tickers) {
        const etfInfo = etfDatabase[ticker];
        if (!etfInfo) continue;

        const etfData = {
            ticker,
            name: etfInfo.name,
            category: etfInfo.category,
            price: null,
            change: null,
            changePercent: null,
            high: null,
            low: null,
            prevClose: null,
            fallbackPrice: etfInfo.fallbackPrice,
            expenseRatio: etfInfo.expenseRatio,
            holdings: etfInfo.holdings || [],
            returns: etfInfo.returns || {}
        };

        if (apiKey) {
            // Check cache
            const cached = priceCache[ticker];
            if (cached && Date.now() - cached.timestamp < CACHE_TTL && cached.data && cached.data.c) {
                const q = cached.data;
                etfData.price = q.c;
                etfData.change = q.d;
                etfData.changePercent = q.dp;
                etfData.high = q.h;
                etfData.low = q.l;
                etfData.prevClose = q.pc;
            } else {
                try {
                    const quote = await fetchQuote(ticker, apiKey);
                    if (quote && quote.c) {
                        priceCache[ticker] = { data: quote, timestamp: Date.now() };
                        etfData.price = quote.c;
                        etfData.change = quote.d;
                        etfData.changePercent = quote.dp;
                        etfData.high = quote.h;
                        etfData.low = quote.l;
                        etfData.prevClose = quote.pc;
                    }
                } catch (error) {
                    console.error(`Failed to fetch quote for ${ticker}:`, error);
                }
            }
        }

        results.push(etfData);
    }

    return results;
}

async function fetchQuote(symbol, apiKey) {
    const url = `${FINNHUB_BASE_URL}/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(apiKey)}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Fetch error:', error);
        return null;
    }
}
