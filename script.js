// ETF Picker Quiz Application

// ==================== Configuration ====================
const API_KEY_STORAGE = 'finnhub_api_key';
const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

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
    // Bond ETFs (Conservative)
    'BND': {
        name: 'Vanguard Total Bond Market ETF',
        category: 'Bonds',
        fallbackPrice: 72.50,
        expenseRatio: 0.03,
        holdings: ['US Treasury Bonds', 'Agency MBS', 'Corporate Bonds', 'TIPS', 'Agency Bonds', 'CMBS', 'ABS', 'Municipal Bonds', 'Sovereign Bonds', 'Supranational Bonds'],
        returns: { y1: 2.1, y3: -2.8, y5: 0.4, y10: 1.2 }
    },
    'AGG': {
        name: 'iShares Core U.S. Aggregate Bond ETF',
        category: 'Bonds',
        fallbackPrice: 98.20,
        expenseRatio: 0.03,
        holdings: ['US Treasury Bonds', 'MBS Pass-Through', 'Industrial Corp Bonds', 'Financial Corp Bonds', 'Agency Bonds', 'CMBS', 'Utility Corp Bonds', 'Sovereign Bonds', 'ABS', 'Supranational Bonds'],
        returns: { y1: 2.0, y3: -2.9, y5: 0.3, y10: 1.1 }
    },
    'TLT': {
        name: 'iShares 20+ Year Treasury Bond ETF',
        category: 'Treasury Bonds',
        fallbackPrice: 92.15,
        expenseRatio: 0.15,
        holdings: ['US Treasury 2.25% 2046', 'US Treasury 2.5% 2045', 'US Treasury 3% 2049', 'US Treasury 2.875% 2049', 'US Treasury 2% 2051', 'US Treasury 1.875% 2051', 'US Treasury 2.375% 2051', 'US Treasury 3.625% 2053', 'US Treasury 3.875% 2052', 'US Treasury 4.125% 2053'],
        returns: { y1: -3.5, y3: -14.2, y5: -4.8, y10: 0.2 }
    },
    'SHY': {
        name: 'iShares 1-3 Year Treasury Bond ETF',
        category: 'Short-Term Bonds',
        fallbackPrice: 81.30,
        expenseRatio: 0.15,
        holdings: ['US Treasury 4.625% 2026', 'US Treasury 4.5% 2026', 'US Treasury 4.875% 2026', 'US Treasury 5% 2026', 'US Treasury 4.25% 2026', 'US Treasury 3.875% 2025', 'US Treasury 4.375% 2026', 'US Treasury 5.125% 2026', 'US Treasury 4% 2025', 'US Treasury 4.75% 2026'],
        returns: { y1: 4.2, y3: 1.8, y5: 1.5, y10: 1.1 }
    },

    // Dividend ETFs
    'VYM': {
        name: 'Vanguard High Dividend Yield ETF',
        category: 'Dividend',
        fallbackPrice: 118.40,
        expenseRatio: 0.06,
        holdings: ['Broadcom', 'JPMorgan Chase', 'ExxonMobil', 'Procter & Gamble', 'Johnson & Johnson', 'Home Depot', 'Merck', 'AbbVie', 'Chevron', 'Walmart'],
        returns: { y1: 12.5, y3: 8.2, y5: 9.8, y10: 10.1 }
    },
    'SCHD': {
        name: 'Schwab U.S. Dividend Equity ETF',
        category: 'Dividend',
        fallbackPrice: 78.90,
        expenseRatio: 0.06,
        holdings: ['Cisco', 'Bristol-Myers Squibb', 'BlackRock', 'Chevron', 'Verizon', 'Lockheed Martin', 'Home Depot', 'AbbVie', 'Coca-Cola', 'PepsiCo'],
        returns: { y1: 10.8, y3: 7.5, y5: 11.2, y10: 11.8 }
    },
    'DVY': {
        name: 'iShares Select Dividend ETF',
        category: 'Dividend',
        fallbackPrice: 125.60,
        expenseRatio: 0.38,
        holdings: ['Altria', 'AT&T', 'Verizon', 'IBM', 'Truist Financial', 'US Bancorp', 'Citizens Financial', 'KeyCorp', 'Regions Financial', 'Principal Financial'],
        returns: { y1: 8.2, y3: 5.1, y5: 7.4, y10: 8.6 }
    },

    // Total Market / Balanced
    'VTI': {
        name: 'Vanguard Total Stock Market ETF',
        category: 'Total Market',
        fallbackPrice: 245.80,
        expenseRatio: 0.03,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Berkshire Hathaway', 'Tesla', 'UnitedHealth', 'Johnson & Johnson'],
        returns: { y1: 22.4, y3: 9.2, y5: 14.8, y10: 12.1 }
    },
    'SPY': {
        name: 'SPDR S&P 500 ETF Trust',
        category: 'Large Cap',
        fallbackPrice: 485.20,
        expenseRatio: 0.0945,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Berkshire Hathaway', 'Tesla', 'UnitedHealth', 'Johnson & Johnson'],
        returns: { y1: 23.1, y3: 9.8, y5: 15.2, y10: 12.5 }
    },
    'IVV': {
        name: 'iShares Core S&P 500 ETF',
        category: 'Large Cap',
        fallbackPrice: 487.30,
        expenseRatio: 0.03,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Berkshire Hathaway', 'Tesla', 'UnitedHealth', 'Johnson & Johnson'],
        returns: { y1: 23.0, y3: 9.7, y5: 15.1, y10: 12.4 }
    },
    'AOR': {
        name: 'iShares Core Growth Allocation ETF',
        category: 'Balanced',
        fallbackPrice: 58.45,
        expenseRatio: 0.15,
        holdings: ['iShares Core S&P 500', 'iShares Core Total USD Bond', 'iShares Core MSCI Intl', 'iShares Core MSCI EM', 'iShares Core Intl Agg Bond', 'iShares TIPS Bond', 'iShares Core S&P Mid-Cap', 'iShares Core S&P Small-Cap', 'iShares 1-3 Yr Treasury', 'iShares MSCI EAFE'],
        returns: { y1: 12.8, y3: 4.2, y5: 7.6, y10: 6.4 }
    },
    'AOA': {
        name: 'iShares Core Aggressive Allocation ETF',
        category: 'Aggressive Balanced',
        fallbackPrice: 72.80,
        expenseRatio: 0.15,
        holdings: ['iShares Core S&P 500', 'iShares Core MSCI Intl', 'iShares Core MSCI EM', 'iShares Core Total USD Bond', 'iShares Core S&P Mid-Cap', 'iShares Core S&P Small-Cap', 'iShares Core Intl Agg Bond', 'iShares MSCI EAFE', 'iShares TIPS Bond', 'iShares 1-3 Yr Treasury'],
        returns: { y1: 16.5, y3: 5.8, y5: 9.8, y10: 7.9 }
    },

    // Growth ETFs
    'VUG': {
        name: 'Vanguard Growth ETF',
        category: 'Growth',
        fallbackPrice: 335.60,
        expenseRatio: 0.04,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Tesla', 'Eli Lilly', 'Visa', 'Mastercard'],
        returns: { y1: 32.5, y3: 10.2, y5: 18.4, y10: 15.2 }
    },
    'QQQ': {
        name: 'Invesco QQQ Trust',
        category: 'Tech Growth',
        fallbackPrice: 425.90,
        expenseRatio: 0.20,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Broadcom', 'Meta', 'Tesla', 'Costco', 'Alphabet', 'Netflix'],
        returns: { y1: 38.2, y3: 12.5, y5: 21.8, y10: 18.4 }
    },
    'IWF': {
        name: 'iShares Russell 1000 Growth ETF',
        category: 'Growth',
        fallbackPrice: 312.40,
        expenseRatio: 0.19,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Tesla', 'Eli Lilly', 'Visa', 'Mastercard'],
        returns: { y1: 31.8, y3: 9.8, y5: 17.9, y10: 14.8 }
    },
    'SCHG': {
        name: 'Schwab U.S. Large-Cap Growth ETF',
        category: 'Growth',
        fallbackPrice: 92.15,
        expenseRatio: 0.04,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Tesla', 'Eli Lilly', 'Visa', 'Broadcom'],
        returns: { y1: 33.1, y3: 10.5, y5: 18.6, y10: 15.4 }
    },

    // Sector ETFs
    'XLK': {
        name: 'Technology Select Sector SPDR Fund',
        category: 'Technology',
        fallbackPrice: 198.70,
        expenseRatio: 0.09,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Broadcom', 'Salesforce', 'Adobe', 'AMD', 'Accenture', 'Cisco', 'Oracle'],
        returns: { y1: 35.6, y3: 14.2, y5: 22.4, y10: 19.8 }
    },
    'XLV': {
        name: 'Health Care Select Sector SPDR Fund',
        category: 'Healthcare',
        fallbackPrice: 142.30,
        expenseRatio: 0.09,
        holdings: ['UnitedHealth', 'Eli Lilly', 'Johnson & Johnson', 'Merck', 'AbbVie', 'Thermo Fisher', 'Abbott Labs', 'Pfizer', 'Amgen', 'Danaher'],
        returns: { y1: 8.4, y3: 6.2, y5: 9.8, y10: 10.5 }
    },
    'VGT': {
        name: 'Vanguard Information Technology ETF',
        category: 'Technology',
        fallbackPrice: 520.40,
        expenseRatio: 0.10,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Broadcom', 'Salesforce', 'Adobe', 'AMD', 'Accenture', 'Cisco', 'Oracle'],
        returns: { y1: 36.2, y3: 14.8, y5: 23.1, y10: 20.2 }
    },
    'VHT': {
        name: 'Vanguard Health Care ETF',
        category: 'Healthcare',
        fallbackPrice: 265.80,
        expenseRatio: 0.10,
        holdings: ['UnitedHealth', 'Eli Lilly', 'Johnson & Johnson', 'Merck', 'AbbVie', 'Thermo Fisher', 'Abbott Labs', 'Pfizer', 'Amgen', 'Danaher'],
        returns: { y1: 8.1, y3: 5.9, y5: 9.5, y10: 10.2 }
    },

    // International ETFs
    'VXUS': {
        name: 'Vanguard Total International Stock ETF',
        category: 'International',
        fallbackPrice: 60.25,
        expenseRatio: 0.08,
        holdings: ['Taiwan Semiconductor', 'Novo Nordisk', 'ASML', 'Samsung', 'Nestlé', 'Toyota', 'Tencent', 'Shell', 'AstraZeneca', 'LVMH'],
        returns: { y1: 8.2, y3: 2.1, y5: 5.4, y10: 4.8 }
    },
    'EFA': {
        name: 'iShares MSCI EAFE ETF',
        category: 'Developed Markets',
        fallbackPrice: 78.90,
        expenseRatio: 0.32,
        holdings: ['Novo Nordisk', 'ASML', 'Nestlé', 'Shell', 'AstraZeneca', 'LVMH', 'Roche', 'Toyota', 'SAP', 'Novartis'],
        returns: { y1: 9.5, y3: 4.2, y5: 6.8, y10: 5.2 }
    },
    'VEA': {
        name: 'Vanguard FTSE Developed Markets ETF',
        category: 'Developed Markets',
        fallbackPrice: 48.60,
        expenseRatio: 0.05,
        holdings: ['Novo Nordisk', 'ASML', 'Nestlé', 'Samsung', 'Shell', 'Toyota', 'AstraZeneca', 'LVMH', 'Roche', 'SAP'],
        returns: { y1: 9.1, y3: 3.8, y5: 6.4, y10: 5.0 }
    },

    // Emerging Markets
    'VWO': {
        name: 'Vanguard FTSE Emerging Markets ETF',
        category: 'Emerging Markets',
        fallbackPrice: 43.75,
        expenseRatio: 0.08,
        holdings: ['Taiwan Semiconductor', 'Tencent', 'Alibaba', 'Samsung', 'Meituan', 'Reliance Industries', 'PDD Holdings', 'Infosys', 'China Construction Bank', 'Vale'],
        returns: { y1: 5.8, y3: -2.4, y5: 3.2, y10: 3.5 }
    },
    'EEM': {
        name: 'iShares MSCI Emerging Markets ETF',
        category: 'Emerging Markets',
        fallbackPrice: 41.20,
        expenseRatio: 0.68,
        holdings: ['Taiwan Semiconductor', 'Tencent', 'Samsung', 'Alibaba', 'Meituan', 'Reliance Industries', 'PDD Holdings', 'Infosys', 'China Construction Bank', 'JD.com'],
        returns: { y1: 5.2, y3: -3.1, y5: 2.8, y10: 3.1 }
    },
    'IEMG': {
        name: 'iShares Core MSCI Emerging Markets ETF',
        category: 'Emerging Markets',
        fallbackPrice: 52.30,
        expenseRatio: 0.09,
        holdings: ['Taiwan Semiconductor', 'Tencent', 'Samsung', 'Alibaba', 'Meituan', 'Reliance Industries', 'PDD Holdings', 'Infosys', 'China Construction Bank', 'JD.com'],
        returns: { y1: 5.5, y3: -2.8, y5: 3.0, y10: 3.3 }
    },

    // Additional S&P 500 & Large Cap ETFs
    'VOO': {
        name: 'Vanguard S&P 500 ETF',
        category: 'Large Cap',
        fallbackPrice: 445.60,
        expenseRatio: 0.03,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Berkshire Hathaway', 'Tesla', 'UnitedHealth', 'Johnson & Johnson'],
        returns: { y1: 23.2, y3: 9.9, y5: 15.3, y10: 12.6 }
    },
    'SPLG': {
        name: 'SPDR Portfolio S&P 500 ETF',
        category: 'Large Cap',
        fallbackPrice: 58.90,
        expenseRatio: 0.02,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Berkshire Hathaway', 'Tesla', 'UnitedHealth', 'Johnson & Johnson'],
        returns: { y1: 23.1, y3: 9.8, y5: 15.2, y10: 12.5 }
    },

    // Mid Cap ETFs
    'IJH': {
        name: 'iShares Core S&P Mid-Cap ETF',
        category: 'Mid Cap',
        fallbackPrice: 285.40,
        expenseRatio: 0.05,
        holdings: ['Reliance Steel', 'Carlisle Companies', 'Targa Resources', 'Jabil', 'Steel Dynamics', 'Builders FirstSource', 'Booz Allen Hamilton', 'Deckers Outdoor', 'Axon Enterprise', 'Molina Healthcare'],
        returns: { y1: 12.8, y3: 6.2, y5: 10.4, y10: 9.8 }
    },
    'VO': {
        name: 'Vanguard Mid-Cap ETF',
        category: 'Mid Cap',
        fallbackPrice: 238.70,
        expenseRatio: 0.04,
        holdings: ['Amphenol', 'Capital One', 'Motorola Solutions', 'Workday', 'Arthur J. Gallagher', 'IDEXX Laboratories', 'Microchip Technology', 'Lululemon', 'Ross Stores', 'Yum! Brands'],
        returns: { y1: 14.2, y3: 5.8, y5: 11.2, y10: 10.1 }
    },
    'MDY': {
        name: 'SPDR S&P MidCap 400 ETF',
        category: 'Mid Cap',
        fallbackPrice: 528.30,
        expenseRatio: 0.23,
        holdings: ['Reliance Steel', 'Carlisle Companies', 'Targa Resources', 'Steel Dynamics', 'Jabil', 'Builders FirstSource', 'Deckers Outdoor', 'Booz Allen Hamilton', 'Axon Enterprise', 'Curtiss-Wright'],
        returns: { y1: 12.5, y3: 6.0, y5: 10.2, y10: 9.6 }
    },

    // Small Cap ETFs
    'IJR': {
        name: 'iShares Core S&P Small-Cap ETF',
        category: 'Small Cap',
        fallbackPrice: 108.90,
        expenseRatio: 0.06,
        holdings: ['Fabrinet', 'Applied Industrial Tech', 'Mueller Industries', 'UFP Industries', 'Comfort Systems USA', 'FTAI Aviation', 'Moog Inc', 'SPS Commerce', 'Ensign Group', 'Meritage Homes'],
        returns: { y1: 10.2, y3: 3.8, y5: 8.6, y10: 8.9 }
    },
    'VB': {
        name: 'Vanguard Small-Cap ETF',
        category: 'Small Cap',
        fallbackPrice: 212.40,
        expenseRatio: 0.05,
        holdings: ['Atmos Energy', 'Curtiss-Wright', 'Boise Cascade', 'FTAI Aviation', 'Saia Inc', 'Performance Food Group', 'Grocery Outlet', 'Clearwater Analytics', 'Texas Roadhouse', 'Wingstop'],
        returns: { y1: 11.5, y3: 4.2, y5: 9.1, y10: 9.2 }
    },
    'IWM': {
        name: 'iShares Russell 2000 ETF',
        category: 'Small Cap',
        fallbackPrice: 198.60,
        expenseRatio: 0.19,
        holdings: ['FTAI Aviation', 'Sprouts Farmers', 'Vaxcyte', 'Insmed', 'Carvana', 'Fluor Corp', 'Rocket Lab', 'Kinsale Capital', 'Saia Inc', 'Stride Inc'],
        returns: { y1: 9.8, y3: 2.1, y5: 7.8, y10: 8.1 }
    },
    'SCHA': {
        name: 'Schwab U.S. Small-Cap ETF',
        category: 'Small Cap',
        fallbackPrice: 45.80,
        expenseRatio: 0.04,
        holdings: ['Atmos Energy', 'Boise Cascade', 'Saia Inc', 'Texas Roadhouse', 'Wingstop', 'UFP Industries', 'Mueller Industries', 'SPS Commerce', 'Clearwater Analytics', 'Grocery Outlet'],
        returns: { y1: 10.8, y3: 3.5, y5: 8.4, y10: 8.8 }
    },

    // Value ETFs
    'VTV': {
        name: 'Vanguard Value ETF',
        category: 'Value',
        fallbackPrice: 158.20,
        expenseRatio: 0.04,
        holdings: ['Berkshire Hathaway', 'UnitedHealth', 'Johnson & Johnson', 'ExxonMobil', 'JPMorgan Chase', 'Procter & Gamble', 'Chevron', 'Merck', 'AbbVie', 'Home Depot'],
        returns: { y1: 14.8, y3: 8.5, y5: 10.2, y10: 9.8 }
    },
    'IWD': {
        name: 'iShares Russell 1000 Value ETF',
        category: 'Value',
        fallbackPrice: 172.30,
        expenseRatio: 0.19,
        holdings: ['Berkshire Hathaway', 'JPMorgan Chase', 'ExxonMobil', 'UnitedHealth', 'Johnson & Johnson', 'Procter & Gamble', 'Bank of America', 'Chevron', 'Walmart', 'AbbVie'],
        returns: { y1: 13.9, y3: 7.8, y5: 9.6, y10: 9.2 }
    },
    'SCHV': {
        name: 'Schwab U.S. Large-Cap Value ETF',
        category: 'Value',
        fallbackPrice: 74.60,
        expenseRatio: 0.04,
        holdings: ['Berkshire Hathaway', 'UnitedHealth', 'JPMorgan Chase', 'ExxonMobil', 'Johnson & Johnson', 'Procter & Gamble', 'Chevron', 'Merck', 'AbbVie', 'Walmart'],
        returns: { y1: 14.5, y3: 8.2, y5: 10.0, y10: 9.6 }
    },

    // Sector ETFs - Financials
    'XLF': {
        name: 'Financial Select Sector SPDR Fund',
        category: 'Financials',
        fallbackPrice: 42.80,
        expenseRatio: 0.09,
        holdings: ['Berkshire Hathaway', 'JPMorgan Chase', 'Visa', 'Mastercard', 'Bank of America', 'Wells Fargo', 'Goldman Sachs', 'Morgan Stanley', 'S&P Global', 'American Express'],
        returns: { y1: 18.2, y3: 9.1, y5: 11.8, y10: 10.5 }
    },
    'VFH': {
        name: 'Vanguard Financials ETF',
        category: 'Financials',
        fallbackPrice: 98.40,
        expenseRatio: 0.10,
        holdings: ['JPMorgan Chase', 'Berkshire Hathaway', 'Visa', 'Mastercard', 'Bank of America', 'Wells Fargo', 'Goldman Sachs', 'Morgan Stanley', 'S&P Global', 'American Express'],
        returns: { y1: 17.8, y3: 8.8, y5: 11.5, y10: 10.2 }
    },

    // Sector ETFs - Energy
    'XLE': {
        name: 'Energy Select Sector SPDR Fund',
        category: 'Energy',
        fallbackPrice: 88.90,
        expenseRatio: 0.09,
        holdings: ['ExxonMobil', 'Chevron', 'ConocoPhillips', 'EOG Resources', 'Schlumberger', 'Marathon Petroleum', 'Pioneer Natural', 'Phillips 66', 'Valero Energy', 'Williams Companies'],
        returns: { y1: 8.5, y3: 22.4, y5: 12.8, y10: 5.2 }
    },
    'VDE': {
        name: 'Vanguard Energy ETF',
        category: 'Energy',
        fallbackPrice: 125.60,
        expenseRatio: 0.10,
        holdings: ['ExxonMobil', 'Chevron', 'ConocoPhillips', 'EOG Resources', 'Schlumberger', 'Marathon Petroleum', 'Pioneer Natural', 'Phillips 66', 'Valero Energy', 'Kinder Morgan'],
        returns: { y1: 8.2, y3: 21.8, y5: 12.4, y10: 4.9 }
    },

    // Sector ETFs - Consumer Discretionary
    'XLY': {
        name: 'Consumer Discretionary Select Sector SPDR',
        category: 'Consumer Discretionary',
        fallbackPrice: 185.40,
        expenseRatio: 0.09,
        holdings: ['Amazon', 'Tesla', 'Home Depot', 'McDonalds', 'Nike', 'Lowes', 'Starbucks', 'Booking Holdings', 'TJX Companies', 'Marriott'],
        returns: { y1: 25.8, y3: 8.2, y5: 14.5, y10: 13.2 }
    },

    // Sector ETFs - Consumer Staples
    'XLP': {
        name: 'Consumer Staples Select Sector SPDR',
        category: 'Consumer Staples',
        fallbackPrice: 78.60,
        expenseRatio: 0.09,
        holdings: ['Procter & Gamble', 'Costco', 'Coca-Cola', 'PepsiCo', 'Walmart', 'Philip Morris', 'Mondelez', 'Altria', 'Colgate-Palmolive', 'General Mills'],
        returns: { y1: 6.8, y3: 5.2, y5: 8.4, y10: 8.1 }
    },

    // Sector ETFs - Industrials
    'XLI': {
        name: 'Industrial Select Sector SPDR Fund',
        category: 'Industrials',
        fallbackPrice: 118.90,
        expenseRatio: 0.09,
        holdings: ['General Electric', 'Caterpillar', 'RTX Corp', 'Union Pacific', 'Honeywell', 'Boeing', 'Uber', 'Lockheed Martin', 'Deere & Company', 'United Parcel Service'],
        returns: { y1: 16.5, y3: 10.2, y5: 12.8, y10: 11.4 }
    },
    'VIS': {
        name: 'Vanguard Industrials ETF',
        category: 'Industrials',
        fallbackPrice: 228.40,
        expenseRatio: 0.10,
        holdings: ['General Electric', 'Caterpillar', 'RTX Corp', 'Union Pacific', 'Honeywell', 'Uber', 'Lockheed Martin', 'Boeing', 'Deere & Company', 'United Parcel Service'],
        returns: { y1: 16.2, y3: 9.8, y5: 12.5, y10: 11.1 }
    },

    // Sector ETFs - Utilities
    'XLU': {
        name: 'Utilities Select Sector SPDR Fund',
        category: 'Utilities',
        fallbackPrice: 72.40,
        expenseRatio: 0.09,
        holdings: ['NextEra Energy', 'Southern Company', 'Duke Energy', 'Sempra Energy', 'Dominion Energy', 'American Electric', 'Exelon', 'Xcel Energy', 'PG&E Corp', 'WEC Energy'],
        returns: { y1: 4.2, y3: 2.8, y5: 6.5, y10: 7.8 }
    },

    // Sector ETFs - Real Estate
    'VNQ': {
        name: 'Vanguard Real Estate ETF',
        category: 'Real Estate',
        fallbackPrice: 92.30,
        expenseRatio: 0.12,
        holdings: ['Prologis', 'American Tower', 'Equinix', 'Welltower', 'Simon Property', 'Public Storage', 'Realty Income', 'Digital Realty', 'Crown Castle', 'AvalonBay'],
        returns: { y1: 8.5, y3: 2.1, y5: 5.8, y10: 7.2 }
    },
    'XLRE': {
        name: 'Real Estate Select Sector SPDR',
        category: 'Real Estate',
        fallbackPrice: 42.60,
        expenseRatio: 0.09,
        holdings: ['Prologis', 'American Tower', 'Equinix', 'Welltower', 'Simon Property', 'Public Storage', 'Realty Income', 'Digital Realty', 'Crown Castle', 'CBRE Group'],
        returns: { y1: 8.2, y3: 1.8, y5: 5.5, y10: 6.9 }
    },

    // Sector ETFs - Materials
    'XLB': {
        name: 'Materials Select Sector SPDR Fund',
        category: 'Materials',
        fallbackPrice: 88.20,
        expenseRatio: 0.09,
        holdings: ['Linde', 'Sherwin-Williams', 'Air Products', 'Freeport-McMoRan', 'Ecolab', 'Newmont', 'Nucor', 'Dow Inc', 'PPG Industries', 'DuPont'],
        returns: { y1: 10.8, y3: 7.2, y5: 11.4, y10: 9.5 }
    },

    // Sector ETFs - Communication Services
    'XLC': {
        name: 'Communication Services Select Sector SPDR',
        category: 'Communication',
        fallbackPrice: 82.40,
        expenseRatio: 0.09,
        holdings: ['Meta', 'Alphabet', 'Netflix', 'Comcast', 'Walt Disney', 'T-Mobile', 'Verizon', 'AT&T', 'Electronic Arts', 'Activision'],
        returns: { y1: 32.5, y3: 8.4, y5: 12.8, y10: 8.2 }
    },

    // Thematic ETFs - Clean Energy
    'ICLN': {
        name: 'iShares Global Clean Energy ETF',
        category: 'Clean Energy',
        fallbackPrice: 14.80,
        expenseRatio: 0.40,
        holdings: ['First Solar', 'Enphase Energy', 'Consolidated Edison', 'Iberdrola', 'Vestas Wind', 'Orsted', 'SolarEdge', 'Plug Power', 'Sunrun', 'NextEra Energy Partners'],
        returns: { y1: -15.2, y3: -18.5, y5: 8.2, y10: 5.8 }
    },
    'QCLN': {
        name: 'First Trust NASDAQ Clean Edge Green Energy',
        category: 'Clean Energy',
        fallbackPrice: 38.60,
        expenseRatio: 0.58,
        holdings: ['Tesla', 'ON Semiconductor', 'First Solar', 'Enphase Energy', 'Albemarle', 'Rivian', 'Lucid Group', 'ChargePoint', 'SolarEdge', 'Plug Power'],
        returns: { y1: -8.5, y3: -12.2, y5: 15.4, y10: 12.8 }
    },

    // Thematic ETFs - Semiconductors
    'SMH': {
        name: 'VanEck Semiconductor ETF',
        category: 'Semiconductors',
        fallbackPrice: 245.80,
        expenseRatio: 0.35,
        holdings: ['Nvidia', 'Taiwan Semiconductor', 'Broadcom', 'ASML', 'AMD', 'Qualcomm', 'Texas Instruments', 'Applied Materials', 'Intel', 'Lam Research'],
        returns: { y1: 52.4, y3: 24.8, y5: 32.1, y10: 25.6 }
    },
    'SOXX': {
        name: 'iShares Semiconductor ETF',
        category: 'Semiconductors',
        fallbackPrice: 228.40,
        expenseRatio: 0.35,
        holdings: ['Nvidia', 'Broadcom', 'AMD', 'Qualcomm', 'Texas Instruments', 'Applied Materials', 'Intel', 'Lam Research', 'Micron', 'KLA Corp'],
        returns: { y1: 48.6, y3: 22.4, y5: 30.8, y10: 24.2 }
    },

    // Thematic ETFs - Cybersecurity
    'CIBR': {
        name: 'First Trust NASDAQ Cybersecurity ETF',
        category: 'Cybersecurity',
        fallbackPrice: 52.80,
        expenseRatio: 0.60,
        holdings: ['CrowdStrike', 'Palo Alto Networks', 'Fortinet', 'Zscaler', 'Okta', 'Cloudflare', 'SentinelOne', 'CyberArk', 'Tenable', 'Qualys'],
        returns: { y1: 28.4, y3: 8.2, y5: 16.8, y10: 14.5 }
    },
    'HACK': {
        name: 'ETFMG Prime Cyber Security ETF',
        category: 'Cybersecurity',
        fallbackPrice: 58.40,
        expenseRatio: 0.60,
        holdings: ['CrowdStrike', 'Palo Alto Networks', 'Cisco', 'Fortinet', 'Gen Digital', 'Check Point', 'Qualys', 'Rapid7', 'Tenable', 'SentinelOne'],
        returns: { y1: 24.8, y3: 6.5, y5: 14.2, y10: 12.8 }
    },

    // Thematic ETFs - AI & Robotics
    'BOTZ': {
        name: 'Global X Robotics & AI ETF',
        category: 'AI & Robotics',
        fallbackPrice: 32.40,
        expenseRatio: 0.68,
        holdings: ['Nvidia', 'Intuitive Surgical', 'Keyence', 'ABB Ltd', 'Fanuc', 'Rockwell Automation', 'Cognex', 'Zebra Technologies', 'Teradyne', 'Brooks Automation'],
        returns: { y1: 35.2, y3: 8.5, y5: 14.8, y10: 12.4 }
    },
    'ARKK': {
        name: 'ARK Innovation ETF',
        category: 'Disruptive Innovation',
        fallbackPrice: 48.60,
        expenseRatio: 0.75,
        holdings: ['Tesla', 'Roku', 'Coinbase', 'Block Inc', 'UiPath', 'Zoom Video', 'Exact Sciences', 'CRISPR Therapeutics', 'Shopify', 'Roblox'],
        returns: { y1: 18.5, y3: -22.4, y5: 2.8, y10: 8.5 }
    },

    // Thematic ETFs - Biotech
    'IBB': {
        name: 'iShares Biotechnology ETF',
        category: 'Biotechnology',
        fallbackPrice: 132.80,
        expenseRatio: 0.44,
        holdings: ['Vertex Pharmaceuticals', 'Amgen', 'Gilead Sciences', 'Regeneron', 'Moderna', 'Biogen', 'Illumina', 'Seagen', 'BioMarin', 'Alnylam'],
        returns: { y1: 6.2, y3: -2.8, y5: 4.5, y10: 6.8 }
    },
    'XBI': {
        name: 'SPDR S&P Biotech ETF',
        category: 'Biotechnology',
        fallbackPrice: 88.40,
        expenseRatio: 0.35,
        holdings: ['Exact Sciences', 'Natera', 'Intellia Therapeutics', 'Karuna Therapeutics', 'Blueprint Medicines', 'Halozyme', 'Sarepta', 'Arrowhead Research', 'Krystal Biotech', 'Vaxcyte'],
        returns: { y1: 8.5, y3: -8.2, y5: 2.1, y10: 5.4 }
    },

    // Additional Bond ETFs
    'VCIT': {
        name: 'Vanguard Intermediate-Term Corporate Bond ETF',
        category: 'Corporate Bonds',
        fallbackPrice: 82.40,
        expenseRatio: 0.04,
        holdings: ['Bank of America Corp', 'JPMorgan Chase', 'Goldman Sachs', 'Morgan Stanley', 'Verizon', 'AT&T', 'Apple', 'Microsoft', 'Comcast', 'Wells Fargo'],
        returns: { y1: 4.8, y3: -1.2, y5: 2.4, y10: 3.1 }
    },
    'LQD': {
        name: 'iShares iBoxx Investment Grade Corporate Bond',
        category: 'Corporate Bonds',
        fallbackPrice: 108.60,
        expenseRatio: 0.14,
        holdings: ['Bank of America', 'JPMorgan Chase', 'Goldman Sachs', 'Morgan Stanley', 'Verizon', 'AT&T', 'Apple', 'Microsoft', 'CVS Health', 'Comcast'],
        returns: { y1: 4.5, y3: -1.8, y5: 2.1, y10: 2.8 }
    },
    'HYG': {
        name: 'iShares iBoxx High Yield Corporate Bond',
        category: 'High Yield Bonds',
        fallbackPrice: 76.80,
        expenseRatio: 0.48,
        holdings: ['TransDigm', 'Tenet Healthcare', 'CCO Holdings', 'Ford Motor', 'Occidental Petroleum', 'Carnival Corp', 'American Airlines', 'United Airlines', 'Dish Network', 'Sprint'],
        returns: { y1: 8.2, y3: 1.5, y5: 3.8, y10: 4.2 }
    },
    'JNK': {
        name: 'SPDR Bloomberg High Yield Bond ETF',
        category: 'High Yield Bonds',
        fallbackPrice: 94.20,
        expenseRatio: 0.40,
        holdings: ['TransDigm', 'CCO Holdings', 'Tenet Healthcare', 'Ford Motor', 'Carnival Corp', 'Occidental Petroleum', 'American Airlines', 'Dish Network', 'Sprint', 'Delta Air Lines'],
        returns: { y1: 7.8, y3: 1.2, y5: 3.5, y10: 4.0 }
    },
    'VCSH': {
        name: 'Vanguard Short-Term Corporate Bond ETF',
        category: 'Short-Term Corporate',
        fallbackPrice: 77.80,
        expenseRatio: 0.04,
        holdings: ['Bank of America', 'JPMorgan Chase', 'Goldman Sachs', 'Citigroup', 'Morgan Stanley', 'Wells Fargo', 'Apple', 'Microsoft', 'Toyota Motor', 'Verizon'],
        returns: { y1: 4.5, y3: 1.2, y5: 2.1, y10: 2.0 }
    },
    'BNDX': {
        name: 'Vanguard Total International Bond ETF',
        category: 'International Bonds',
        fallbackPrice: 48.60,
        expenseRatio: 0.07,
        holdings: ['Japan Govt Bonds', 'German Govt Bonds', 'French Govt Bonds', 'UK Govt Bonds', 'Italian Govt Bonds', 'Spanish Govt Bonds', 'Canadian Govt Bonds', 'Australian Govt Bonds', 'Netherlands Govt Bonds', 'Belgium Govt Bonds'],
        returns: { y1: 2.8, y3: -4.2, y5: -0.8, y10: 1.2 }
    },
    'EMB': {
        name: 'iShares JP Morgan USD Emerging Markets Bond',
        category: 'Emerging Market Bonds',
        fallbackPrice: 88.40,
        expenseRatio: 0.39,
        holdings: ['Mexico Govt Bonds', 'Indonesia Govt Bonds', 'Saudi Arabia Bonds', 'Turkey Govt Bonds', 'Brazil Govt Bonds', 'Qatar Govt Bonds', 'South Africa Bonds', 'Colombia Govt Bonds', 'Chile Govt Bonds', 'Peru Govt Bonds'],
        returns: { y1: 5.2, y3: -2.8, y5: 0.8, y10: 2.5 }
    },
    'MUB': {
        name: 'iShares National Muni Bond ETF',
        category: 'Municipal Bonds',
        fallbackPrice: 108.20,
        expenseRatio: 0.07,
        holdings: ['California State GO', 'New York City GO', 'Texas State GO', 'New York State GO', 'Florida State GO', 'Illinois State GO', 'Pennsylvania State GO', 'New Jersey State GO', 'Massachusetts State GO', 'Georgia State GO'],
        returns: { y1: 2.4, y3: -1.5, y5: 1.2, y10: 2.1 }
    },

    // Additional Dividend ETFs
    'HDV': {
        name: 'iShares Core High Dividend ETF',
        category: 'Dividend',
        fallbackPrice: 108.40,
        expenseRatio: 0.08,
        holdings: ['ExxonMobil', 'Johnson & Johnson', 'Verizon', 'AbbVie', 'Chevron', 'Philip Morris', 'Merck', 'Coca-Cola', 'PepsiCo', 'Broadcom'],
        returns: { y1: 10.2, y3: 7.8, y5: 8.5, y10: 9.2 }
    },
    'DGRO': {
        name: 'iShares Core Dividend Growth ETF',
        category: 'Dividend Growth',
        fallbackPrice: 56.80,
        expenseRatio: 0.08,
        holdings: ['Microsoft', 'Apple', 'Johnson & Johnson', 'JPMorgan Chase', 'Procter & Gamble', 'UnitedHealth', 'Visa', 'Mastercard', 'Coca-Cola', 'PepsiCo'],
        returns: { y1: 14.5, y3: 8.2, y5: 11.8, y10: 11.2 }
    },
    'VIG': {
        name: 'Vanguard Dividend Appreciation ETF',
        category: 'Dividend Growth',
        fallbackPrice: 178.60,
        expenseRatio: 0.06,
        holdings: ['Microsoft', 'Apple', 'Visa', 'UnitedHealth', 'Johnson & Johnson', 'JPMorgan Chase', 'Procter & Gamble', 'Mastercard', 'Home Depot', 'Coca-Cola'],
        returns: { y1: 15.8, y3: 9.5, y5: 12.4, y10: 11.8 }
    },
    'NOBL': {
        name: 'ProShares S&P 500 Dividend Aristocrats ETF',
        category: 'Dividend Aristocrats',
        fallbackPrice: 98.40,
        expenseRatio: 0.35,
        holdings: ['Chevron', 'ExxonMobil', 'AbbVie', 'Johnson & Johnson', 'Coca-Cola', 'PepsiCo', 'Procter & Gamble', 'Walmart', '3M Company', 'Target'],
        returns: { y1: 8.5, y3: 6.2, y5: 9.4, y10: 10.1 }
    },

    // Country/Region Specific ETFs
    'EWJ': {
        name: 'iShares MSCI Japan ETF',
        category: 'Japan',
        fallbackPrice: 68.40,
        expenseRatio: 0.50,
        holdings: ['Toyota', 'Sony', 'Keyence', 'Mitsubishi UFJ', 'Tokyo Electron', 'Hitachi', 'Recruit Holdings', 'Shin-Etsu Chemical', 'Sumitomo Mitsui', 'SoftBank'],
        returns: { y1: 12.5, y3: 5.8, y5: 6.2, y10: 6.8 }
    },
    'FXI': {
        name: 'iShares China Large-Cap ETF',
        category: 'China',
        fallbackPrice: 28.60,
        expenseRatio: 0.74,
        holdings: ['Alibaba', 'Tencent', 'Meituan', 'China Construction Bank', 'JD.com', 'Ping An Insurance', 'Baidu', 'NetEase', 'PDD Holdings', 'Industrial & Commercial Bank'],
        returns: { y1: -2.8, y3: -12.5, y5: -4.2, y10: 1.5 }
    },
    'EWZ': {
        name: 'iShares MSCI Brazil ETF',
        category: 'Brazil',
        fallbackPrice: 32.40,
        expenseRatio: 0.58,
        holdings: ['Vale', 'Petrobras', 'Itau Unibanco', 'Banco Bradesco', 'B3 SA', 'Ambev', 'WEG SA', 'BTG Pactual', 'Suzano', 'Banco do Brasil'],
        returns: { y1: 8.2, y3: 2.5, y5: 4.8, y10: 2.1 }
    },
    'INDA': {
        name: 'iShares MSCI India ETF',
        category: 'India',
        fallbackPrice: 52.80,
        expenseRatio: 0.64,
        holdings: ['Reliance Industries', 'Infosys', 'HDFC Bank', 'ICICI Bank', 'Tata Consultancy', 'Bharti Airtel', 'Hindustan Unilever', 'ITC Ltd', 'Axis Bank', 'Kotak Mahindra Bank'],
        returns: { y1: 18.5, y3: 12.4, y5: 10.8, y10: 9.2 }
    },
    'EWT': {
        name: 'iShares MSCI Taiwan ETF',
        category: 'Taiwan',
        fallbackPrice: 58.20,
        expenseRatio: 0.57,
        holdings: ['Taiwan Semiconductor', 'Hon Hai Precision', 'MediaTek', 'Delta Electronics', 'Chunghwa Telecom', 'Cathay Financial', 'Fubon Financial', 'CTBC Financial', 'Nan Ya Plastics', 'United Microelectronics'],
        returns: { y1: 22.4, y3: 8.5, y5: 14.2, y10: 12.5 }
    },
    'EWY': {
        name: 'iShares MSCI South Korea ETF',
        category: 'South Korea',
        fallbackPrice: 62.80,
        expenseRatio: 0.57,
        holdings: ['Samsung Electronics', 'SK Hynix', 'Samsung SDI', 'LG Chem', 'Hyundai Motor', 'Naver Corp', 'Kakao Corp', 'Kia Corp', 'Samsung Biologics', 'Celltrion'],
        returns: { y1: 8.2, y3: -2.5, y5: 5.8, y10: 4.2 }
    },
    'EWG': {
        name: 'iShares MSCI Germany ETF',
        category: 'Germany',
        fallbackPrice: 32.40,
        expenseRatio: 0.50,
        holdings: ['SAP', 'Siemens', 'Allianz', 'Deutsche Telekom', 'Mercedes-Benz', 'Munich Re', 'BASF', 'BMW', 'Infineon', 'Bayer'],
        returns: { y1: 14.8, y3: 4.2, y5: 5.8, y10: 4.5 }
    },
    'EWU': {
        name: 'iShares MSCI United Kingdom ETF',
        category: 'United Kingdom',
        fallbackPrice: 35.60,
        expenseRatio: 0.50,
        holdings: ['Shell', 'AstraZeneca', 'HSBC', 'Unilever', 'BP', 'Rio Tinto', 'Diageo', 'British American Tobacco', 'Glencore', 'GSK'],
        returns: { y1: 10.5, y3: 6.8, y5: 4.2, y10: 3.8 }
    },
    'EWC': {
        name: 'iShares MSCI Canada ETF',
        category: 'Canada',
        fallbackPrice: 38.40,
        expenseRatio: 0.50,
        holdings: ['Royal Bank of Canada', 'Toronto-Dominion Bank', 'Shopify', 'Canadian National Railway', 'Enbridge', 'Bank of Nova Scotia', 'Brookfield Asset Management', 'Canadian Pacific Railway', 'Bank of Montreal', 'TC Energy'],
        returns: { y1: 12.8, y3: 8.5, y5: 9.2, y10: 7.4 }
    },
    'EWA': {
        name: 'iShares MSCI Australia ETF',
        category: 'Australia',
        fallbackPrice: 24.80,
        expenseRatio: 0.50,
        holdings: ['BHP Group', 'Commonwealth Bank', 'CSL Ltd', 'National Australia Bank', 'Westpac Banking', 'ANZ Group', 'Macquarie Group', 'Wesfarmers', 'Woodside Energy', 'Telstra'],
        returns: { y1: 8.2, y3: 5.4, y5: 6.8, y10: 5.2 }
    },

    // Commodity ETFs
    'GLD': {
        name: 'SPDR Gold Shares',
        category: 'Gold',
        fallbackPrice: 185.40,
        expenseRatio: 0.40,
        holdings: ['Physical Gold Bullion', 'Gold stored in London vaults', 'HSBC Bank custody', 'Allocated gold bars', 'London Good Delivery bars', 'Gold bar inventory', 'Vault holdings UK', 'Physical metal holdings', 'Precious metals custody', 'Bullion reserves'],
        returns: { y1: 12.8, y3: 8.2, y5: 10.5, y10: 6.4 }
    },
    'IAU': {
        name: 'iShares Gold Trust',
        category: 'Gold',
        fallbackPrice: 38.60,
        expenseRatio: 0.25,
        holdings: ['Physical Gold Bullion', 'Allocated gold bars', 'JPMorgan custody', 'London gold vaults', 'Good Delivery bars', 'Precious metals', 'Vault holdings', 'Gold reserves', 'Metal inventory', 'Bullion storage'],
        returns: { y1: 12.9, y3: 8.4, y5: 10.6, y10: 6.5 }
    },
    'SLV': {
        name: 'iShares Silver Trust',
        category: 'Silver',
        fallbackPrice: 22.40,
        expenseRatio: 0.50,
        holdings: ['Physical Silver Bullion', 'Allocated silver bars', 'JPMorgan custody', 'London silver vaults', 'Good Delivery bars', 'Precious metals', 'Silver reserves', 'Metal inventory', 'Vault holdings', 'Bullion storage'],
        returns: { y1: 8.5, y3: 2.4, y5: 6.8, y10: 4.2 }
    },
    'USO': {
        name: 'United States Oil Fund',
        category: 'Oil',
        fallbackPrice: 72.80,
        expenseRatio: 0.79,
        holdings: ['WTI Crude Futures', 'Near-month contracts', 'ICE Futures', 'NYMEX contracts', 'Light sweet crude', 'Crude oil derivatives', 'Energy futures', 'Commodity contracts', 'Oil forwards', 'Petroleum futures'],
        returns: { y1: -5.2, y3: 15.8, y5: 8.2, y10: -8.5 }
    },
    'DBA': {
        name: 'Invesco DB Agriculture Fund',
        category: 'Agriculture',
        fallbackPrice: 22.60,
        expenseRatio: 0.93,
        holdings: ['Corn Futures', 'Soybeans Futures', 'Wheat Futures', 'Sugar Futures', 'Cocoa Futures', 'Coffee Futures', 'Cotton Futures', 'Live Cattle Futures', 'Lean Hogs Futures', 'Feeder Cattle Futures'],
        returns: { y1: 4.2, y3: 8.5, y5: 6.8, y10: 1.5 }
    },

    // Leveraged & Inverse ETFs
    'TQQQ': {
        name: 'ProShares UltraPro QQQ',
        category: '3x Leveraged Nasdaq',
        fallbackPrice: 52.80,
        expenseRatio: 0.86,
        holdings: ['Nasdaq-100 Swaps', 'Nasdaq-100 Futures', 'Index derivatives', 'Total return swaps', 'Equity swaps', 'Index options', 'Futures contracts', 'Forward agreements', 'Cash equivalents', 'Treasury bills'],
        returns: { y1: 95.4, y3: 18.2, y5: 42.5, y10: 38.2 }
    },
    'SQQQ': {
        name: 'ProShares UltraPro Short QQQ',
        category: '3x Inverse Nasdaq',
        fallbackPrice: 18.40,
        expenseRatio: 0.95,
        holdings: ['Nasdaq-100 Short Swaps', 'Inverse futures', 'Short derivatives', 'Total return swaps', 'Put options', 'Short index exposure', 'Inverse futures', 'Cash equivalents', 'Treasury bills', 'Money market'],
        returns: { y1: -62.5, y3: -45.2, y5: -52.8, y10: -42.5 }
    },
    'SPXL': {
        name: 'Direxion Daily S&P 500 Bull 3X',
        category: '3x Leveraged S&P',
        fallbackPrice: 128.40,
        expenseRatio: 0.97,
        holdings: ['S&P 500 Swaps', 'Index futures', 'Total return swaps', 'Equity derivatives', 'Index options', 'Futures contracts', 'Forward agreements', 'Cash equivalents', 'Treasury securities', 'Money market funds'],
        returns: { y1: 58.2, y3: 12.5, y5: 28.4, y10: 25.8 }
    },
    'SPXS': {
        name: 'Direxion Daily S&P 500 Bear 3X',
        category: '3x Inverse S&P',
        fallbackPrice: 12.60,
        expenseRatio: 1.01,
        holdings: ['S&P 500 Short Swaps', 'Inverse futures', 'Short derivatives', 'Put options', 'Short index exposure', 'Total return swaps', 'Cash equivalents', 'Treasury bills', 'Money market funds', 'Short-term securities'],
        returns: { y1: -52.4, y3: -38.5, y5: -45.2, y10: -38.8 }
    },

    // ESG ETFs
    'ESGU': {
        name: 'iShares ESG Aware MSCI USA ETF',
        category: 'ESG Large Cap',
        fallbackPrice: 108.40,
        expenseRatio: 0.15,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Tesla', 'UnitedHealth', 'Visa', 'Mastercard'],
        returns: { y1: 22.8, y3: 9.5, y5: 14.8, y10: 12.2 }
    },
    'ESGV': {
        name: 'Vanguard ESG U.S. Stock ETF',
        category: 'ESG Total Market',
        fallbackPrice: 82.60,
        expenseRatio: 0.09,
        holdings: ['Apple', 'Microsoft', 'Nvidia', 'Amazon', 'Alphabet', 'Meta', 'Tesla', 'Visa', 'Mastercard', 'Costco'],
        returns: { y1: 24.2, y3: 10.2, y5: 15.4, y10: 12.8 }
    },
    'SUSA': {
        name: 'iShares MSCI USA ESG Select ETF',
        category: 'ESG Select',
        fallbackPrice: 98.20,
        expenseRatio: 0.25,
        holdings: ['Microsoft', 'Nvidia', 'Tesla', 'Home Depot', 'Adobe', 'Salesforce', 'Accenture', 'Intuit', 'AMD', 'ServiceNow'],
        returns: { y1: 26.5, y3: 8.8, y5: 14.2, y10: 11.8 }
    }
};

// ==================== State Management ====================
let currentQuestion = 0;
let answers = {};
let apiConfigCollapsed = true;
let selectedForComparison = new Set();
let currentETFData = [];
let currentTab = 'quiz';
let compareSelection = new Set();

// ==================== Initialization ====================
document.addEventListener('DOMContentLoaded', () => {
    loadApiKey();
    toggleApiConfig(); // Start collapsed
    renderQuestion();
    populateETFList();
});

// ==================== Tab Navigation ====================
function showTab(tab) {
    currentTab = tab;

    // Update tab buttons
    document.querySelectorAll('.nav-tab').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.nav-tab[onclick="showTab('${tab}')"]`).classList.add('active');

    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));

    if (tab === 'quiz') {
        document.getElementById('welcome-screen').classList.add('active');
    } else if (tab === 'compare') {
        document.getElementById('compare-tab').classList.add('active');
    }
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

// ==================== Screen Management ====================
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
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

    // Update progress
    const progress = ((currentQuestion + 1) / questions.length) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';
    document.getElementById('progress-text').textContent =
        `Question ${currentQuestion + 1} of ${questions.length}`;

    // Update question title
    document.getElementById('question-title').textContent = question.title;

    // Render options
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

    // Update navigation buttons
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

    // Primary recommendations based on risk tolerance and goal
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
        // Moderate risk
        recommendations.push('VTI', 'SPY');
        if (goal === 'income') {
            recommendations.push('SCHD', 'VYM');
        } else {
            recommendations.push('AOR', 'IVV');
        }
    }

    // Add dividend ETFs for income goal
    if (goal === 'income' && !recommendations.includes('VYM')) {
        recommendations.push('VYM', 'DVY');
    }

    // Add sector-specific ETFs
    if (sector === 'tech' && !recommendations.includes('XLK')) {
        recommendations.push('XLK');
    }
    if (sector === 'healthcare' && !recommendations.includes('XLV')) {
        recommendations.push('XLV');
    }
    if (sector === 'dividend') {
        recommendations.push('SCHD', 'DVY');
    }

    // Geographic exposure
    if (geography === 'international') {
        recommendations.push('VXUS', 'EFA');
    } else if (geography === 'emerging') {
        recommendations.push('VWO', 'EEM');
    } else if (geography === 'global') {
        recommendations.push('VXUS', 'VWO');
    }

    // Remove duplicates and limit to 5
    recommendations = [...new Set(recommendations)].slice(0, 5);

    return recommendations;
}

// ==================== Results Display ====================
async function showResults() {
    showScreen('loading-screen');

    // Reset comparison selection
    selectedForComparison.clear();

    const etfTickers = getRecommendedETFs();
    const etfData = await fetchETFData(etfTickers);

    // Store for comparison feature
    currentETFData = etfData;

    // Render profile summary
    renderProfileSummary();

    // Render ETF cards
    const grid = document.getElementById('results-grid');
    grid.innerHTML = '';

    etfData.forEach(etf => {
        const card = createETFCard(etf);
        grid.appendChild(card);
    });

    // Reset compare button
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

function createETFCard(etf) {
    const card = document.createElement('div');
    card.className = 'etf-card selectable';
    card.dataset.ticker = etf.ticker;
    card.onclick = () => toggleETFSelection(etf.ticker);

    let priceHtml = '';
    if (etf.price !== null) {
        const changeClass = etf.change >= 0 ? 'up' : 'down';
        const changeSymbol = etf.change >= 0 ? '+' : '';
        priceHtml = `
            <div class="etf-price">
                <span class="price-current">$${etf.price.toFixed(2)}</span>
                <span class="price-change ${changeClass}">${changeSymbol}${etf.changePercent.toFixed(2)}%</span>
            </div>
        `;
    } else if (etf.fallbackPrice) {
        priceHtml = `
            <div class="etf-price">
                <span class="price-current">$${etf.fallbackPrice.toFixed(2)}</span>
                <span class="price-unavailable">(sample price)</span>
            </div>
        `;
    } else {
        priceHtml = `<p class="price-unavailable">Price unavailable</p>`;
    }

    card.innerHTML = `
        <div class="etf-checkbox"></div>
        <div class="etf-header">
            <span class="etf-ticker">${etf.ticker}</span>
            <span class="etf-category">${etf.category}</span>
        </div>
        <p class="etf-name">${etf.name}</p>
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
    // Update card styles
    document.querySelectorAll('.etf-card').forEach(card => {
        const ticker = card.dataset.ticker;
        if (selectedForComparison.has(ticker)) {
            card.classList.add('selected');
        } else {
            card.classList.remove('selected');
        }
    });

    // Update compare button
    const btn = document.getElementById('compare-btn');
    const count = selectedForComparison.size;
    btn.textContent = `Compare Selected (${count})`;
    btn.disabled = count < 2;
}

function showComparison() {
    if (selectedForComparison.size < 2) return;

    const selectedETFs = currentETFData.filter(etf => selectedForComparison.has(etf.ticker));

    const table = document.getElementById('comparison-table');

    // Build table header
    let headerHtml = '<thead><tr><th>Attribute</th>';
    selectedETFs.forEach(etf => {
        headerHtml += `<th>${etf.ticker}</th>`;
    });
    headerHtml += '</tr></thead>';

    // Build table body
    let bodyHtml = '<tbody>';

    // Name row
    bodyHtml += '<tr><td>Name</td>';
    selectedETFs.forEach(etf => {
        bodyHtml += `<td>${etf.name}</td>`;
    });
    bodyHtml += '</tr>';

    // Category row
    bodyHtml += '<tr><td>Category</td>';
    selectedETFs.forEach(etf => {
        bodyHtml += `<td>${etf.category}</td>`;
    });
    bodyHtml += '</tr>';

    // Price row
    bodyHtml += '<tr><td>Price</td>';
    selectedETFs.forEach(etf => {
        const price = etf.price !== null ? etf.price : etf.fallbackPrice;
        const suffix = etf.price === null ? ' (sample)' : '';
        bodyHtml += `<td class="price-cell">$${price.toFixed(2)}${suffix}</td>`;
    });
    bodyHtml += '</tr>';

    // Change row
    bodyHtml += '<tr><td>Daily Change</td>';
    selectedETFs.forEach(etf => {
        if (etf.changePercent !== null) {
            const changeClass = etf.changePercent >= 0 ? 'change-up' : 'change-down';
            const symbol = etf.changePercent >= 0 ? '+' : '';
            bodyHtml += `<td class="${changeClass}">${symbol}${etf.changePercent.toFixed(2)}%</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Day High/Low (if available from API)
    bodyHtml += '<tr><td>Day High</td>';
    selectedETFs.forEach(etf => {
        if (etf.high !== null && etf.high !== undefined) {
            bodyHtml += `<td>$${etf.high.toFixed(2)}</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    bodyHtml += '<tr><td>Day Low</td>';
    selectedETFs.forEach(etf => {
        if (etf.low !== null && etf.low !== undefined) {
            bodyHtml += `<td>$${etf.low.toFixed(2)}</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Previous Close
    bodyHtml += '<tr><td>Prev Close</td>';
    selectedETFs.forEach(etf => {
        if (etf.prevClose !== null && etf.prevClose !== undefined) {
            bodyHtml += `<td>$${etf.prevClose.toFixed(2)}</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Expense Ratio
    bodyHtml += '<tr><td>Expense Ratio</td>';
    selectedETFs.forEach(etf => {
        if (etf.expenseRatio !== undefined) {
            bodyHtml += `<td>${etf.expenseRatio.toFixed(2)}%</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Section divider for Returns
    bodyHtml += '<tr class="section-header"><td colspan="' + (selectedETFs.length + 1) + '">Historical Returns (Annualized)</td></tr>';

    // 1 Year Return
    bodyHtml += '<tr><td>1 Year</td>';
    selectedETFs.forEach(etf => {
        if (etf.returns && etf.returns.y1 !== undefined) {
            const returnClass = etf.returns.y1 >= 0 ? 'change-up' : 'change-down';
            const symbol = etf.returns.y1 >= 0 ? '+' : '';
            bodyHtml += `<td class="${returnClass}">${symbol}${etf.returns.y1.toFixed(1)}%</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // 3 Year Return
    bodyHtml += '<tr><td>3 Year</td>';
    selectedETFs.forEach(etf => {
        if (etf.returns && etf.returns.y3 !== undefined) {
            const returnClass = etf.returns.y3 >= 0 ? 'change-up' : 'change-down';
            const symbol = etf.returns.y3 >= 0 ? '+' : '';
            bodyHtml += `<td class="${returnClass}">${symbol}${etf.returns.y3.toFixed(1)}%</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // 5 Year Return
    bodyHtml += '<tr><td>5 Year</td>';
    selectedETFs.forEach(etf => {
        if (etf.returns && etf.returns.y5 !== undefined) {
            const returnClass = etf.returns.y5 >= 0 ? 'change-up' : 'change-down';
            const symbol = etf.returns.y5 >= 0 ? '+' : '';
            bodyHtml += `<td class="${returnClass}">${symbol}${etf.returns.y5.toFixed(1)}%</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // 10 Year Return
    bodyHtml += '<tr><td>10 Year</td>';
    selectedETFs.forEach(etf => {
        if (etf.returns && etf.returns.y10 !== undefined) {
            const returnClass = etf.returns.y10 >= 0 ? 'change-up' : 'change-down';
            const symbol = etf.returns.y10 >= 0 ? '+' : '';
            bodyHtml += `<td class="${returnClass}">${symbol}${etf.returns.y10.toFixed(1)}%</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Section divider for Holdings
    bodyHtml += '<tr class="section-header"><td colspan="' + (selectedETFs.length + 1) + '">Top 10 Holdings</td></tr>';

    // Holdings rows (10 rows for top 10 holdings)
    for (let i = 0; i < 10; i++) {
        bodyHtml += `<tr><td>#${i + 1}</td>`;
        selectedETFs.forEach(etf => {
            if (etf.holdings && etf.holdings[i]) {
                bodyHtml += `<td>${etf.holdings[i]}</td>`;
            } else {
                bodyHtml += '<td>-</td>';
            }
        });
        bodyHtml += '</tr>';
    }

    bodyHtml += '</tbody>';

    table.innerHTML = headerHtml + bodyHtml;

    document.getElementById('comparison-modal').classList.add('active');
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
    const items = document.querySelectorAll('.etf-list-item');

    items.forEach(item => {
        const ticker = item.dataset.ticker.toLowerCase();
        const name = etfDatabase[item.dataset.ticker].name.toLowerCase();
        const category = etfDatabase[item.dataset.ticker].category.toLowerCase();

        if (ticker.includes(query) || name.includes(query) || category.includes(query)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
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
    // Update list item styles
    document.querySelectorAll('.etf-list-item').forEach(item => {
        if (compareSelection.has(item.dataset.ticker)) {
            item.classList.add('selected');
        } else {
            item.classList.remove('selected');
        }
    });

    // Update selected panel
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

    // Show loading
    document.getElementById('compare-tab').classList.remove('active');
    document.getElementById('loading-screen').classList.add('active');

    // Fetch data for selected ETFs
    const tickers = Array.from(compareSelection);
    const etfData = await fetchETFData(tickers);

    // Store for comparison display
    currentETFData = etfData;
    selectedForComparison = new Set(tickers);

    // Show comparison modal
    showComparisonFromData(etfData);

    document.getElementById('loading-screen').classList.remove('active');
    document.getElementById('compare-tab').classList.add('active');
}

function showComparisonFromData(etfData) {
    const selectedETFs = etfData;

    const table = document.getElementById('comparison-table');

    // Build table header
    let headerHtml = '<thead><tr><th>Attribute</th>';
    selectedETFs.forEach(etf => {
        headerHtml += `<th>${etf.ticker}</th>`;
    });
    headerHtml += '</tr></thead>';

    // Build table body
    let bodyHtml = '<tbody>';

    // Name row
    bodyHtml += '<tr><td>Name</td>';
    selectedETFs.forEach(etf => {
        bodyHtml += `<td>${etf.name}</td>`;
    });
    bodyHtml += '</tr>';

    // Category row
    bodyHtml += '<tr><td>Category</td>';
    selectedETFs.forEach(etf => {
        bodyHtml += `<td>${etf.category}</td>`;
    });
    bodyHtml += '</tr>';

    // Price row
    bodyHtml += '<tr><td>Price</td>';
    selectedETFs.forEach(etf => {
        const price = etf.price !== null ? etf.price : etf.fallbackPrice;
        const suffix = etf.price === null ? ' (sample)' : '';
        bodyHtml += `<td class="price-cell">$${price.toFixed(2)}${suffix}</td>`;
    });
    bodyHtml += '</tr>';

    // Change row
    bodyHtml += '<tr><td>Daily Change</td>';
    selectedETFs.forEach(etf => {
        if (etf.changePercent !== null) {
            const changeClass = etf.changePercent >= 0 ? 'change-up' : 'change-down';
            const symbol = etf.changePercent >= 0 ? '+' : '';
            bodyHtml += `<td class="${changeClass}">${symbol}${etf.changePercent.toFixed(2)}%</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Day High
    bodyHtml += '<tr><td>Day High</td>';
    selectedETFs.forEach(etf => {
        if (etf.high !== null && etf.high !== undefined) {
            bodyHtml += `<td>$${etf.high.toFixed(2)}</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Day Low
    bodyHtml += '<tr><td>Day Low</td>';
    selectedETFs.forEach(etf => {
        if (etf.low !== null && etf.low !== undefined) {
            bodyHtml += `<td>$${etf.low.toFixed(2)}</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Prev Close
    bodyHtml += '<tr><td>Prev Close</td>';
    selectedETFs.forEach(etf => {
        if (etf.prevClose !== null && etf.prevClose !== undefined) {
            bodyHtml += `<td>$${etf.prevClose.toFixed(2)}</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Expense Ratio
    bodyHtml += '<tr><td>Expense Ratio</td>';
    selectedETFs.forEach(etf => {
        if (etf.expenseRatio !== undefined) {
            bodyHtml += `<td>${etf.expenseRatio.toFixed(2)}%</td>`;
        } else {
            bodyHtml += '<td>N/A</td>';
        }
    });
    bodyHtml += '</tr>';

    // Section divider for Returns
    bodyHtml += '<tr class="section-header"><td colspan="' + (selectedETFs.length + 1) + '">Historical Returns (Annualized)</td></tr>';

    // Returns rows
    ['y1', 'y3', 'y5', 'y10'].forEach((key, idx) => {
        const labels = ['1 Year', '3 Year', '5 Year', '10 Year'];
        bodyHtml += `<tr><td>${labels[idx]}</td>`;
        selectedETFs.forEach(etf => {
            if (etf.returns && etf.returns[key] !== undefined) {
                const returnClass = etf.returns[key] >= 0 ? 'change-up' : 'change-down';
                const symbol = etf.returns[key] >= 0 ? '+' : '';
                bodyHtml += `<td class="${returnClass}">${symbol}${etf.returns[key].toFixed(1)}%</td>`;
            } else {
                bodyHtml += '<td>N/A</td>';
            }
        });
        bodyHtml += '</tr>';
    });

    // Section divider for Holdings
    bodyHtml += '<tr class="section-header"><td colspan="' + (selectedETFs.length + 1) + '">Top 10 Holdings</td></tr>';

    // Holdings rows
    for (let i = 0; i < 10; i++) {
        bodyHtml += `<tr><td>#${i + 1}</td>`;
        selectedETFs.forEach(etf => {
            if (etf.holdings && etf.holdings[i]) {
                bodyHtml += `<td>${etf.holdings[i]}</td>`;
            } else {
                bodyHtml += '<td>-</td>';
            }
        });
        bodyHtml += '</tr>';
    }

    bodyHtml += '</tbody>';

    table.innerHTML = headerHtml + bodyHtml;

    document.getElementById('comparison-modal').classList.add('active');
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
            try {
                const quote = await fetchQuote(ticker, apiKey);
                if (quote && quote.c) {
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

        results.push(etfData);
    }

    return results;
}

async function fetchQuote(symbol, apiKey) {
    const url = `${FINNHUB_BASE_URL}/quote?symbol=${symbol}&token=${apiKey}`;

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
