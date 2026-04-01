
import { useState, useEffect, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

// ─── Mock Data ───────────────────────────────────────────────────
const COINS = {
  BTC: {
    name: "Bitcoin", symbol: "BTC", price: "$67,420", change: "+3.2%", positive: true,
    logo: "₿", color: "#F7931A",
    fundamental: "Bitcoin is the original decentralized digital currency, operating on a Proof-of-Work consensus. It has a fixed supply cap of 21 million coins, making it inherently deflationary. As a store of value, it's often compared to digital gold. Bitcoin dominance (~50%) signals market sentiment for all of crypto.",
    technical: "buy",
    technicalReason: "BTC is trading above its 200-day MA with strong volume support. RSI at 58 — not overbought. Recent breakout above $65K resistance with a bullish engulfing candle. MACD crossed bullish on the weekly chart.",
    tokenomics: { supply: "21M max / 19.7M circulating", inflation: "~1.7% annually (post-halving)", distribution: "Miners (minted)", halving: "~April 2024 — reward cut to 3.125 BTC" },
    chartData: [44,46,45,48,52,51,54,58,56,60,63,67].map((v,i)=>({day:`D${i+1}`,price:v}))
  },
  ETH: {
    name: "Ethereum", symbol: "ETH", price: "$3,512", change: "+1.8%", positive: true,
    logo: "Ξ", color: "#627EEA",
    fundamental: "Ethereum is a programmable blockchain enabling smart contracts and dApps. It transitioned to Proof-of-Stake (The Merge), making it ~99.95% more energy efficient. ETH is used for gas fees, staking, and DeFi collateral. The EIP-1559 burn mechanism makes ETH deflationary during high activity.",
    technical: "hold",
    technicalReason: "ETH consolidating between $3,200–$3,600 support/resistance zone. Volume declining — wait for a confirmed breakout. RSI neutral at 52. Strong accumulation by institutions but short-term uncertain direction.",
    tokenomics: { supply: "~120M (deflationary via burns)", inflation: "-0.2% (net deflationary)", distribution: "Staking validators (issuance)", halving: "N/A — EIP-1559 burn replaces halving" },
    chartData: [2800,2900,2850,3000,3200,3100,3300,3400,3250,3450,3500,3512].map((v,i)=>({day:`D${i+1}`,price:v}))
  },
  SOL: {
    name: "Solana", symbol: "SOL", price: "$172", change: "-2.1%", positive: false,
    logo: "◎", color: "#9945FF",
    fundamental: "Solana is a high-throughput Layer-1 blockchain using Proof-of-History + Proof-of-Stake. It processes ~65,000 TPS at near-zero fees, making it ideal for DeFi, NFTs, and consumer apps. Its key value prop is speed and low cost, though it has faced network outage criticisms.",
    technical: "sell",
    technicalReason: "SOL broke below its ascending trendline on elevated volume. RSI trending down from 72 (was overbought). Short-term bearish divergence on MACD. Key support at $160 — if it breaks, expect move to $145.",
    tokenomics: { supply: "~440M circulating / ~570M total", inflation: "~6% annually (decreasing 15%/yr)", distribution: "Validators, Foundation, early investors", halving: "N/A — inflation decreases annually" },
    chartData: [220,210,205,215,208,195,185,190,180,175,170,172].map((v,i)=>({day:`D${i+1}`,price:v}))
  },
};

const AI_TOPICS = [
  { title: "What is Machine Learning?", icon: "🤖", color: "#6366f1", desc: "ML lets computers learn patterns from data without being explicitly programmed. Instead of rules, you feed examples and the model figures out the rules itself.", video: "30s explainer available" },
  { title: "How Models Are Trained", icon: "🏋️", color: "#8b5cf6", desc: "Training = feeding labeled data → model makes prediction → compare to truth → calculate error (loss) → adjust weights via backpropagation → repeat millions of times.", video: "30s explainer available" },
  { title: "Supervised vs Unsupervised", icon: "🗂️", color: "#a855f7", desc: "Supervised: labeled data (predict crypto price). Unsupervised: find hidden patterns (cluster similar coins). Reinforcement: learns by reward/penalty (trading bots).", video: "30s explainer available" },
  { title: "AI in Crypto Trading", icon: "📈", color: "#ec4899", desc: "AI scans thousands of signals simultaneously — on-chain data, social sentiment, price patterns — to find edges. Algorithmic bots execute in milliseconds without emotion.", video: "30s explainer available" },
  { title: "Neural Networks", icon: "🧠", color: "#f43f5e", desc: "Layers of connected nodes inspired by the brain. Input layer → hidden layers (feature extraction) → output layer (prediction). Deep learning = many hidden layers.", video: "30s explainer available" },
  { title: "LLMs & ChatGPT", icon: "💬", color: "#f97316", desc: "Large Language Models are trained on massive text datasets to predict the next word. They power chatbots, code generation, sentiment analysis, and crypto research tools.", video: "30s explainer available" },
];

const DATA_TOPICS = [
  { title: "Python for Data", icon: "🐍", color: "#3b82f6", desc: "The go-to language for data analysis. Libraries like Pandas, NumPy, Matplotlib, and Scikit-learn make everything from data cleaning to ML accessible.", hasIDE: true, lang: "python" },
  { title: "SQL Fundamentals", icon: "🗄️", color: "#10b981", desc: "Structured Query Language to query databases. SELECT, WHERE, JOIN, GROUP BY — the backbone of data retrieval in every company.", hasIDE: true, lang: "sql" },
  { title: "Power BI & BI Tools", icon: "📊", color: "#f59e0b", desc: "Business Intelligence tools transform raw data into interactive dashboards. Connect to databases, apply transformations with Power Query, and build visual stories.", hasIDE: false, lang: null },
  { title: "The ETL Process", icon: "🔄", color: "#6366f1", desc: "Extract → Transform → Load. Pull raw data from sources, clean and reshape it, then load into a data warehouse. The pipeline behind every dashboard.", hasIDE: false, lang: null },
  { title: "Exploratory Analysis", icon: "🔍", color: "#8b5cf6", desc: "EDA means understanding your data before modeling. Check distributions, spot outliers, find correlations. In crypto: analyze price history, volume, whale wallets.", hasIDE: false, lang: null },
  { title: "Data Storytelling", icon: "📖", color: "#ec4899", desc: "The art of communicating insights through charts, narratives, and context. Data without a story is noise — learn how to make insights land.", hasIDE: false, lang: null },
];

const LEARN_OF_DAY = [
  { concept: "Moving Average (MA)", category: "Crypto + Data", emoji: "📉", color: "#F7931A", definition: "A moving average smooths price data by calculating the average over N periods. A 50-day MA crossing above a 200-day MA is called a 'Golden Cross' — historically a bullish signal in crypto.", application: "In Python: df['MA50'] = df['price'].rolling(50).mean()", difficulty: "Beginner" },
  { concept: "Gradient Descent", category: "AI + Data", emoji: "⛰️", color: "#6366f1", definition: "The optimization algorithm used to train ML models. It minimizes a loss function by iteratively moving in the direction of steepest descent. Like rolling a ball downhill to find the lowest point.", application: "Used in every neural network — from crypto price prediction to fraud detection.", difficulty: "Intermediate" },
  { concept: "On-Chain Analytics", category: "Crypto + AI", emoji: "🔗", color: "#10b981", definition: "Analyzing blockchain transaction data directly. Metrics like active addresses, exchange flows, and whale movements reveal market structure that isn't visible in price alone.", application: "Use SQL to query Dune Analytics blockchain data for any coin.", difficulty: "Intermediate" },
];

// ─── Code Snippets ────────────────────────────────────────────────
const CODE_SNIPPETS = {
  python: `import pandas as pd
import numpy as np

# Simulate BTC price data
np.random.seed(42)
dates = pd.date_range('2024-01-01', periods=30)
prices = 40000 + np.cumsum(np.random.randn(30) * 500)

df = pd.DataFrame({'date': dates, 'price': prices})

# Calculate Moving Averages
df['MA7']  = df['price'].rolling(7).mean()
df['MA20'] = df['price'].rolling(20).mean()

# Simple buy signal: price above both MAs
df['signal'] = np.where(
    (df['price'] > df['MA7']) & (df['price'] > df['MA20']),
    'BUY', 'HOLD'
)

print(df[['date','price','MA7','MA20','signal']].tail(10))
print(f"\\nCurrent Signal: {df['signal'].iloc[-1]}")`,
  sql: `-- Analyze top performing coins by volume
SELECT
    coin_symbol,
    COUNT(*)           AS total_trades,
    AVG(price)         AS avg_price,
    SUM(volume)        AS total_volume,
    MAX(price)         AS all_time_high,
    MIN(price)         AS all_time_low,
    ROUND(
        (MAX(price) - MIN(price)) / MIN(price) * 100, 2
    )                  AS price_range_pct
FROM crypto_trades
WHERE trade_date >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY coin_symbol
ORDER BY total_volume DESC
LIMIT 10;

-- Find whale wallets (large holders)
SELECT wallet_address,
       SUM(amount) AS total_holdings
FROM wallet_balances
WHERE coin = 'BTC'
GROUP BY wallet_address
HAVING total_holdings > 100
ORDER BY total_holdings DESC;`
};

// ─── Components ───────────────────────────────────────────────────

function TechnicalBadge({ signal }) {
  const cfg = {
    buy:  { bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/40", label: "🟢 BUY" },
    hold: { bg: "bg-yellow-500/20", text: "text-yellow-400", border: "border-yellow-500/40", label: "🟡 HOLD" },
    sell: { bg: "bg-red-500/20", text: "text-red-400", border: "border-red-500/40", label: "🔴 SELL" },
  }[signal];
  return (
    <span className={`inline-block px-4 py-1 rounded-full border text-sm font-bold ${cfg.bg} ${cfg.text} ${cfg.border}`}>
      {cfg.label}
    </span>
  );
}

function VideoCard({ title }) {
  return (
    <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 border border-white/10 cursor-pointer group">
      <div className="aspect-video flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-white/10 group-hover:bg-white/20 transition flex items-center justify-center">
          <span className="text-3xl ml-1">▶</span>
        </div>
      </div>
      <div className="p-3">
        <p className="text-xs text-gray-400">🤖 AI Video • 30 sec</p>
        <p className="text-sm text-white font-medium mt-1">{title} — Quick Explainer</p>
      </div>
      <div className="absolute top-2 right-2 bg-purple-600 text-xs text-white px-2 py-0.5 rounded-full">AI Generated</div>
    </div>
  );
}

// ─── Sections ────────────────────────────────────────────────────

function CryptoSection() {
  const [query, setQuery] = useState("");
  const [coin, setCoin] = useState(null);
  const [tab, setTab] = useState("fundamental");

  const handleSearch = () => {
    const key = query.toUpperCase().trim();
    if (COINS[key]) { setCoin(COINS[key]); setTab("fundamental"); }
    else alert(`Coin not found. Try BTC, ETH, or SOL.`);
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
        <h2 className="text-xl font-bold text-white mb-1">🔍 Coin Lookup</h2>
        <p className="text-gray-400 text-sm mb-4">Search any coin for full fundamental + technical analysis</p>
        <div className="flex gap-2">
          <input
            className="flex-1 bg-black/40 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
            placeholder="Type ticker: BTC, ETH, SOL..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
          />
          <button onClick={handleSearch} className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl font-semibold transition">Search</button>
        </div>
        <div className="flex gap-2 mt-3">
          {Object.keys(COINS).map(k => (
            <button key={k} onClick={() => { setQuery(k); setCoin(COINS[k]); setTab("fundamental"); }}
              className="text-xs bg-white/10 hover:bg-white/20 text-gray-300 px-3 py-1 rounded-full transition">
              {k}
            </button>
          ))}
        </div>
      </div>

      {coin && (
        <div className="space-y-4">
          {/* Coin Header */}
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold" style={{ background: coin.color + "33", color: coin.color }}>
              {coin.logo}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white">{coin.name} <span className="text-gray-400 text-base font-normal">({coin.symbol})</span></h3>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-2xl font-bold text-white">{coin.price}</span>
                <span className={`text-sm font-semibold ${coin.positive ? "text-green-400" : "text-red-400"}`}>{coin.change}</span>
              </div>
            </div>
            <TechnicalBadge signal={coin.technical} />
          </div>

          {/* Chart */}
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
            <h4 className="text-white font-semibold mb-3">📊 30-Day Price Chart</h4>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={coin.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="day" tick={{ fill: "#9ca3af", fontSize: 10 }} />
                <YAxis tick={{ fill: "#9ca3af", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#1f2937", border: "none", borderRadius: 8 }} labelStyle={{ color: "#fff" }} />
                <Line type="monotone" dataKey="price" stroke={coin.color} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Analysis Tabs */}
          <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
            <div className="flex border-b border-white/10">
              {[["fundamental","📋 Fundamental"],["technical","📈 Technical"],["tokenomics","🪙 Tokenomics"],["video","🎬 Video"]].map(([id,label]) => (
                <button key={id} onClick={() => setTab(id)}
                  className={`flex-1 py-3 text-xs font-semibold transition ${tab===id ? "bg-purple-600/30 text-purple-300 border-b-2 border-purple-500" : "text-gray-400 hover:text-white"}`}>
                  {label}
                </button>
              ))}
            </div>
            <div className="p-5">
              {tab === "fundamental" && (
                <div>
                  <h4 className="text-white font-semibold mb-2">Fundamental Analysis</h4>
                  <p className="text-gray-300 text-sm leading-relaxed">{coin.fundamental}</p>
                </div>
              )}
              {tab === "technical" && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3"><span className="text-white font-semibold">Signal:</span><TechnicalBadge signal={coin.technical} /></div>
                  <p className="text-gray-300 text-sm leading-relaxed">{coin.technicalReason}</p>
                </div>
              )}
              {tab === "tokenomics" && (
                <div className="space-y-3">
                  {Object.entries(coin.tokenomics).map(([k,v]) => (
                    <div key={k} className="flex justify-between py-2 border-b border-white/5">
                      <span className="text-gray-400 text-sm capitalize">{k.replace(/_/g," ")}</span>
                      <span className="text-white text-sm font-medium text-right max-w-[60%]">{v}</span>
                    </div>
                  ))}
                </div>
              )}
              {tab === "video" && <VideoCard title={coin.name} />}
            </div>
          </div>
        </div>
      )}

      {!coin && (
        <div className="grid grid-cols-3 gap-3">
          {Object.values(COINS).map(c => (
            <button key={c.symbol} onClick={() => { setCoin(c); setTab("fundamental"); }}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 text-center transition">
              <div className="text-2xl mb-1" style={{ color: c.color }}>{c.logo}</div>
              <div className="text-white font-bold text-sm">{c.symbol}</div>
              <div className={`text-xs mt-1 ${c.positive ? "text-green-400" : "text-red-400"}`}>{c.change}</div>
              <TechnicalBadge signal={c.technical} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AISection() {
  const [selected, setSelected] = useState(null);
  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/50 rounded-2xl p-5 border border-purple-500/30">
        <h2 className="text-xl font-bold text-white mb-1">🤖 AI & Machine Learning</h2>
        <p className="text-gray-300 text-sm">How artificial intelligence powers the future of crypto & data</p>
      </div>

      {selected ? (
        <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
          <div className="p-5">
            <button onClick={() => setSelected(null)} className="text-purple-400 text-sm mb-4 hover:text-purple-300">← Back to Topics</button>
            <div className="text-4xl mb-3">{selected.icon}</div>
            <h3 className="text-xl font-bold text-white mb-2">{selected.title}</h3>
            <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">{selected.category || "AI + Crypto"}</span>
            <p className="text-gray-300 text-sm leading-relaxed mt-4">{selected.desc}</p>
            <div className="mt-6">
              <VideoCard title={selected.title} />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {AI_TOPICS.map((t, i) => (
            <button key={i} onClick={() => setSelected(t)}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 text-left transition group">
              <div className="text-3xl mb-2">{t.icon}</div>
              <h4 className="text-white font-semibold text-sm leading-tight">{t.title}</h4>
              <p className="text-gray-500 text-xs mt-2 line-clamp-2">{t.desc}</p>
              <div className="mt-3 text-xs text-purple-400 group-hover:text-purple-300">Tap to learn →</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DataSection({ onOpenIDE }) {
  const [selected, setSelected] = useState(null);
  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-r from-blue-900/50 to-teal-900/50 rounded-2xl p-5 border border-blue-500/30">
        <h2 className="text-xl font-bold text-white mb-1">📊 Data Analytics</h2>
        <p className="text-gray-300 text-sm">Python, SQL, ETL, and the tools pros use every day</p>
      </div>

      {selected ? (
        <div className="space-y-4">
          <div className="bg-white/5 rounded-2xl border border-white/10 p-5">
            <button onClick={() => setSelected(null)} className="text-blue-400 text-sm mb-4 hover:text-blue-300">← Back to Topics</button>
            <div className="text-4xl mb-3">{selected.icon}</div>
            <h3 className="text-xl font-bold text-white mb-2">{selected.title}</h3>
            <p className="text-gray-300 text-sm leading-relaxed">{selected.desc}</p>
            <div className="mt-6 space-y-3">
              <VideoCard title={selected.title} />
              {selected.hasIDE && (
                <button onClick={() => onOpenIDE(selected.lang)}
                  className="w-full py-3 rounded-xl font-semibold text-white transition"
                  style={{ background: "linear-gradient(135deg, #3b82f6, #10b981)" }}>
                  {selected.lang === "python" ? "🐍" : "🗄️"} Open {selected.lang === "python" ? "Python" : "SQL"} IDE →
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {DATA_TOPICS.map((t, i) => (
            <button key={i} onClick={() => setSelected(t)}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 text-left transition group">
              <div className="text-3xl mb-2">{t.icon}</div>
              <h4 className="text-white font-semibold text-sm leading-tight">{t.title}</h4>
              <p className="text-gray-500 text-xs mt-2 line-clamp-2">{t.desc}</p>
              {t.hasIDE && (
                <div className="mt-2 text-xs px-2 py-0.5 rounded-full inline-block bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  IDE included
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LearnOfDay() {
  const [idx, setIdx] = useState(0);
  const item = LEARN_OF_DAY[idx];
  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-r from-orange-900/50 to-pink-900/50 rounded-2xl p-5 border border-orange-500/30">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-orange-300 text-xs font-semibold tracking-widest mb-1">LEARN OF THE DAY</p>
            <h2 className="text-xl font-bold text-white">{item.emoji} {item.concept}</h2>
            <span className="text-xs px-2 py-0.5 mt-2 inline-block rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30">{item.category}</span>
          </div>
          <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-gray-400">{item.difficulty}</span>
        </div>
      </div>

      <div className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-4">
        <div>
          <h4 className="text-white font-semibold mb-2">What is it?</h4>
          <p className="text-gray-300 text-sm leading-relaxed">{item.definition}</p>
        </div>
        <div className="border-t border-white/10 pt-4">
          <h4 className="text-white font-semibold mb-2">Real-World Application</h4>
          <div className="bg-black/40 rounded-xl p-3 font-mono text-sm text-green-400">
            {item.application}
          </div>
        </div>
      </div>

      <VideoCard title={item.concept} />

      <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
        <p className="text-gray-400 text-xs mb-3 text-center">Today's lesson {idx+1} of {LEARN_OF_DAY.length}</p>
        <div className="flex gap-3">
          {LEARN_OF_DAY.map((l, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${i===idx ? "bg-orange-500 text-white" : "bg-white/10 text-gray-400 hover:bg-white/20"}`}>
              {l.emoji} {l.concept.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 rounded-2xl p-5 border border-purple-500/20">
        <h4 className="text-white font-semibold mb-1">🔥 Your Streak</h4>
        <p className="text-gray-400 text-sm mb-3">Keep learning daily to build your crypto + data skills</p>
        <div className="flex gap-1">
          {[...Array(7)].map((_, i) => (
            <div key={i} className={`flex-1 h-8 rounded-lg flex items-center justify-center text-xs ${i < 4 ? "bg-orange-500 text-white font-bold" : "bg-white/10 text-gray-500"}`}>
              {["M","T","W","T","F","S","S"][i]}
            </div>
          ))}
        </div>
        <p className="text-orange-400 text-sm font-semibold mt-2">4-day streak 🔥</p>
      </div>
    </div>
  );
}

function IDESection({ lang, setLang }) {
  const [code, setCode] = useState(CODE_SNIPPETS[lang || "python"]);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);

  useEffect(() => { setCode(CODE_SNIPPETS[lang || "python"]); setOutput(""); }, [lang]);

  const run = () => {
    setRunning(true);
    setTimeout(() => {
      setOutput(lang === "python"
        ? `         date       price        MA7       MA20 signal\n20  2024-01-21  42847.23  43012.45  42311.23   HOLD\n21  2024-01-22  43521.87  43189.12  42487.65   BUY\n22  2024-01-23  44102.45  43456.78  42631.89   BUY\n23  2024-01-24  43879.12  43712.34  42798.23   BUY\n24  2024-01-25  44521.67  43923.45  43012.11   BUY\n...\nCurrent Signal: BUY`
        : `coin_symbol | total_trades | avg_price  | total_volume | price_range_pct\n-----------+-------------+------------+--------------+----------------\nBTC        |      125,430 |  65,210.32 | 8,421,032,100|           8.42\nETH        |       98,231 |   3,412.18 | 4,231,894,200|          12.31\nSOL        |       67,891 |     178.42 | 1,876,324,100|          21.87\nBNB        |       45,123 |     412.33 |   987,231,400|          15.23\n\nQuery complete. 4 rows returned in 0.024s`
      );
      setRunning(false);
    }, 1200);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">💻 Code IDE</h2>
          <div className="flex gap-2">
            {["python","sql"].map(l => (
              <button key={l} onClick={() => setLang(l)}
                className={`px-3 py-1 rounded-lg text-sm font-semibold transition ${lang===l ? (l==="python"?"bg-blue-600 text-white":"bg-green-600 text-white") : "bg-white/10 text-gray-400"}`}>
                {l === "python" ? "🐍 Python" : "🗄️ SQL"}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-black/60 rounded-xl border border-white/10 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border-b border-white/10">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
            <span className="text-gray-500 text-xs ml-2">{lang === "python" ? "analysis.py" : "query.sql"}</span>
          </div>
          <textarea
            className="w-full bg-transparent text-green-400 font-mono text-xs p-4 resize-none focus:outline-none leading-relaxed"
            rows={14}
            value={code}
            onChange={e => setCode(e.target.value)}
            spellCheck={false}
          />
        </div>

        <button onClick={run} disabled={running}
          className="w-full mt-3 py-3 rounded-xl font-bold text-white transition"
          style={{ background: running ? "#374151" : "linear-gradient(135deg, #7c3aed, #3b82f6)" }}>
          {running ? "⏳ Running..." : "▶ Run Code"}
        </button>
      </div>

      {output && (
        <div className="bg-black/60 rounded-2xl border border-green-500/30 overflow-hidden">
          <div className="px-4 py-2 bg-green-500/10 border-b border-green-500/20">
            <span className="text-green-400 text-xs font-mono">Output</span>
          </div>
          <pre className="text-green-400 font-mono text-xs p-4 overflow-x-auto">{output}</pre>
        </div>
      )}
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState("crypto");
  const [ideLang, setIdeLang] = useState("python");

  const openIDE = (lang) => { setIdeLang(lang); setTab("ide"); };

  const tabs = [
    { id: "crypto", icon: "₿", label: "Crypto" },
    { id: "ai", icon: "🤖", label: "AI" },
    { id: "data", icon: "📊", label: "Data" },
    { id: "learn", icon: "🔥", label: "Daily" },
    { id: "ide", icon: "💻", label: "Code" },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gray-950/95 backdrop-blur border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-sm font-bold">CC</div>
          <div>
            <h1 className="text-sm font-bold text-white leading-none">CryptoCompass</h1>
            <p className="text-xs text-gray-500 leading-none">Learn. Analyze. Grow.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center text-xs font-bold">FS</div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-5 pb-24 max-w-lg mx-auto">
        {tab === "crypto" && <CryptoSection />}
        {tab === "ai" && <AISection />}
        {tab === "data" && <DataSection onOpenIDE={openIDE} />}
        {tab === "learn" && <LearnOfDay />}
        {tab === "ide" && <IDESection lang={ideLang} setLang={setIdeLang} />}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-950/95 backdrop-blur border-t border-white/10 px-2 py-2">
        <div className="flex max-w-lg mx-auto">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-xl transition ${tab===t.id ? "bg-white/10" : "hover:bg-white/5"}`}>
              <span className="text-xl leading-none">{t.icon}</span>
              <span className={`text-xs font-medium ${tab===t.id ? "text-white" : "text-gray-500"}`}>{t.label}</span>
              {tab===t.id && <div className="w-1 h-1 rounded-full bg-purple-500" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
