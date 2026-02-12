import React, { useMemo, useState, useEffect } from "react";

// Profit from price only, black on white theme, net profit green when positive, red when negative.
// Includes Tax box with country dropdown that autofills a default rate, the rate is editable.
// No DeveloperTests UI, hidden console tests are available when URL hash includes #test.

// =============================
// Country tax rates, editable defaults
// =============================
const countryTaxRates = [
  { code: "US", label: "United States", value: 0 },
  { code: "GB", label: "United Kingdom", value: 20 },
  { code: "CA", label: "Canada", value: 5 },
  { code: "AU", label: "Australia", value: 10 },
  { code: "DE", label: "Germany", value: 19 },
  { code: "FR", label: "France", value: 20 },
  { code: "IT", label: "Italy", value: 22 },
  { code: "ES", label: "Spain", value: 21 },
  { code: "NL", label: "Netherlands", value: 21 },
  { code: "SE", label: "Sweden", value: 25 },
  { code: "BE", label: "Belgium", value: 21 },
  { code: "DK", label: "Denmark", value: 25 },
  { code: "FI", label: "Finland", value: 24 },
  { code: "IE", label: "Ireland", value: 23 },
  { code: "PT", label: "Portugal", value: 23 },
  { code: "GR", label: "Greece", value: 24 },
  { code: "AT", label: "Austria", value: 20 },
  { code: "PL", label: "Poland", value: 23 },
  { code: "CZ", label: "Czechia", value: 21 },
  { code: "HU", label: "Hungary", value: 27 },
  { code: "RO", label: "Romania", value: 19 },
  { code: "BG", label: "Bulgaria", value: 20 },
  { code: "HR", label: "Croatia", value: 25 },
  { code: "SI", label: "Slovenia", value: 22 },
  { code: "SK", label: "Slovakia", value: 20 },
  { code: "EE", label: "Estonia", value: 22 },
  { code: "LV", label: "Latvia", value: 21 },
  { code: "LT", label: "Lithuania", value: 21 },
  { code: "LU", label: "Luxembourg", value: 17 },
  { code: "MT", label: "Malta", value: 18 },
  { code: "CY", label: "Cyprus", value: 19 },
  { code: "IS", label: "Iceland", value: 24 },
  { code: "NO", label: "Norway", value: 25 },
  { code: "CH", label: "Switzerland", value: 8.1 },
  { code: "TR", label: "Türkiye", value: 20 },
  { code: "RU", label: "Russia", value: 20 },
  { code: "UA", label: "Ukraine", value: 20 },
  { code: "JP", label: "Japan", value: 10 },
  { code: "KR", label: "South Korea", value: 10 },
  { code: "CN", label: "China", value: 13 },
  { code: "HK", label: "Hong Kong", value: 0 },
  { code: "SG", label: "Singapore", value: 9 },
  { code: "NZ", label: "New Zealand", value: 15 },
  { code: "MX", label: "Mexico", value: 16 },
  { code: "BR", label: "Brazil", value: 17 },
  { code: "AR", label: "Argentina", value: 21 },
  { code: "CL", label: "Chile", value: 19 },
  { code: "CO", label: "Colombia", value: 19 },
  { code: "PE", label: "Peru", value: 18 },
  { code: "UY", label: "Uruguay", value: 22 },
  { code: "PY", label: "Paraguay", value: 10 },
  { code: "BO", label: "Bolivia", value: 13 },
  { code: "CR", label: "Costa Rica", value: 13 },
  { code: "PA", label: "Panama", value: 7 },
  { code: "DO", label: "Dominican Republic", value: 18 },
  { code: "GT", label: "Guatemala", value: 12 },
  { code: "SV", label: "El Salvador", value: 13 },
  { code: "HN", label: "Honduras", value: 15 },
  { code: "NI", label: "Nicaragua", value: 15 },
  { code: "VE", label: "Venezuela", value: 16 },
  { code: "ZA", label: "South Africa", value: 15 },
  { code: "EG", label: "Egypt", value: 14 },
  { code: "MA", label: "Morocco", value: 20 },
  { code: "NG", label: "Nigeria", value: 7.5 },
  { code: "KE", label: "Kenya", value: 16 },
  { code: "TZ", label: "Tanzania", value: 18 },
  { code: "UG", label: "Uganda", value: 18 },
  { code: "GH", label: "Ghana", value: 15 },
  { code: "ET", label: "Ethiopia", value: 15 },
  { code: "AE", label: "United Arab Emirates", value: 5 },
  { code: "SA", label: "Saudi Arabia", value: 15 },
  { code: "QA", label: "Qatar", value: 0 },
  { code: "KW", label: "Kuwait", value: 0 },
  { code: "IL", label: "Israel", value: 17 },
  { code: "JO", label: "Jordan", value: 16 },
  { code: "LB", label: "Lebanon", value: 11 },
  { code: "IN", label: "India", value: 18 },
  { code: "TH", label: "Thailand", value: 7 },
  { code: "PH", label: "Philippines", value: 12 },
  { code: "MY", label: "Malaysia", value: 0 },
  { code: "ID", label: "Indonesia", value: 11 },
  { code: "VN", label: "Vietnam", value: 10 },
  { code: "BD", label: "Bangladesh", value: 15 },
  { code: "PK", label: "Pakistan", value: 18 },
  { code: "TW", label: "Taiwan", value: 5 },
  { code: "LK", label: "Sri Lanka", value: 15 },
];

// =============================
// Helpers
// =============================
const number = (v) => (isNaN(parseFloat(v)) ? 0 : parseFloat(v));
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const fmt = (n) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const currencySymbols = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  AUD: "A$",
  CAD: "C$",
};

// =============================
// Pure calculator
// =============================
function calculateProfit(inputs) {
  const {
    price,
    quantity,
    shippingCharged,
    giftWrapCharged,
    discountPct,
    costMaterialPerItem,
    costLaborPerItem,
    packagingCost,
    shippingCost,
    otherCosts,
    adsSpend,
    fee,
    taxPct,
  } = inputs;

  const q = Math.max(1, Math.floor(quantity || 1));
  const d = clamp((discountPct || 0) / 100, 0, 1);

  const itemSubtotal = (price || 0) * q * (1 - d);
  const orderTotalForFees = itemSubtotal + (shippingCharged || 0) + (giftWrapCharged || 0);

  const listingCount = fee?.includeInitialListing ? q : Math.max(0, q - 1);
  const listingFees = (fee?.listingFee || 0) * listingCount;

  const transactionFee = ((fee?.transactionPct || 0) / 100) * orderTotalForFees;
  const paymentProcessing = ((fee?.paymentPct || 0) / 100) * orderTotalForFees + (fee?.paymentFixed || 0);

  const offsiteRaw = ((fee?.offsitePct || 0) / 100) * orderTotalForFees;
  const offsiteFee = Math.min(offsiteRaw, 100);

  const regulatory = ((fee?.regulatoryPct || 0) / 100) * orderTotalForFees;
  const currencyConv = ((fee?.currencyConvPct || 0) / 100) * orderTotalForFees;
  const shareCredit = fee?.shareAndSaveCredit ? 0.04 * orderTotalForFees : 0;

  const taxAmount = ((taxPct || 0) / 100) * orderTotalForFees;

  const feesTotal =
    listingFees +
    transactionFee +
    paymentProcessing +
    offsiteFee +
    regulatory +
    currencyConv +
    taxAmount -
    shareCredit;

  const revenue = orderTotalForFees;

  const cogs =
    (costMaterialPerItem || 0) * q +
    (costLaborPerItem || 0) * q +
    (packagingCost || 0) +
    (shippingCost || 0) +
    (otherCosts || 0) +
    (adsSpend || 0);

  const profit = revenue - feesTotal - cogs;
  const margin = revenue > 0 ? profit / revenue : 0;
  const profitPerItem = profit / q;

  return {
    q,
    itemSubtotal,
    orderTotalForFees,
    listingFees,
    transactionFee,
    paymentProcessing,
    offsiteFee,
    regulatory,
    currencyConv,
    shareCredit,
    taxAmount,
    feesTotal,
    revenue,
    cogs,
    profit,
    margin,
    profitPerItem,
  };
}

// =============================
// Hook wrappers
// =============================
function useProfitCalc(inputs) {
  return useMemo(() => calculateProfit(inputs), [
    inputs.price,
    inputs.quantity,
    inputs.shippingCharged,
    inputs.giftWrapCharged,
    inputs.discountPct,
    inputs.costMaterialPerItem,
    inputs.costLaborPerItem,
    inputs.packagingCost,
    inputs.shippingCost,
    inputs.otherCosts,
    inputs.adsSpend,
    inputs.fee,
    inputs.taxPct,
  ]);
}

function useInputs() {
  const [currency, setCurrency] = useState("USD");
  const [price, setPrice] = useState(25);
  const [quantity, setQuantity] = useState(1);
  const [shippingCharged, setShippingCharged] = useState(0);
  const [giftWrapCharged, setGiftWrapCharged] = useState(0);
  const [discountPct, setDiscountPct] = useState(0);

  const [costMaterialPerItem, setCostMaterialPerItem] = useState(8);
  const [costLaborPerItem, setCostLaborPerItem] = useState(2);
  const [packagingCost, setPackagingCost] = useState(0);
  const [shippingCost, setShippingCost] = useState(0);
  const [otherCosts, setOtherCosts] = useState(0);
  const [adsSpend, setAdsSpend] = useState(0);

  const [fee, setFee] = useState({
    transactionPct: 6.5,
    listingFee: 0.2,
    includeInitialListing: true,
    paymentPct: 3,
    paymentFixed: 0.25,
    offsitePct: 0,
    regulatoryPct: 0,
    currencyConvPct: 0,
    shareAndSaveCredit: false,
  });

  const [selectedCountry, setSelectedCountry] = useState("US");
  const [taxPct, setTaxPct] = useState(() => countryTaxRates.find(c => c.code === "US")?.value || 0);
  const onCountryChange = (code) => {
    setSelectedCountry(code);
    const rate = countryTaxRates.find(c => c.code === code)?.value ?? 0;
    setTaxPct(rate);
  };

  return {
    // currency and price inputs
    currency, setCurrency,
    price, setPrice,
    quantity, setQuantity,
    shippingCharged, setShippingCharged,
    giftWrapCharged, setGiftWrapCharged,
    discountPct, setDiscountPct,

    // costs
    costMaterialPerItem, setCostMaterialPerItem,
    costLaborPerItem, setCostLaborPerItem,
    packagingCost, setPackagingCost,
    shippingCost, setShippingCost,
    otherCosts, setOtherCosts,
    adsSpend, setAdsSpend,

    // fees
    fee, setFee,

    // tax
    selectedCountry, onCountryChange,
    taxPct, setTaxPct,
  };
}

// =============================
// App
// =============================
export default function App() {
  const inputs = useInputs();
  const calc = useProfitCalc(inputs);
  const symbol = currencySymbols[inputs.currency] || "";

  // Hidden console tests, only run when URL hash contains #test
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.location.hash.includes("test")) return;
    const within = (a, b, tol) => Math.abs(a - b) <= tol;

    const base = {
      price: 25,
      quantity: 1,
      shippingCharged: 5,
      giftWrapCharged: 0,
      discountPct: 0,
      costMaterialPerItem: 8,
      costLaborPerItem: 2,
      packagingCost: 0,
      shippingCost: 4,
      otherCosts: 0,
      adsSpend: 0,
      fee: { transactionPct: 6.5, listingFee: 0.2, includeInitialListing: true, paymentPct: 3, paymentFixed: 0.25, offsitePct: 0, regulatoryPct: 0, currencyConvPct: 0, shareAndSaveCredit: false },
      taxPct: 0,
    };

    const r1 = calculateProfit(base);
    console.assert(within(r1.profit, 12.7, 0.02), "Baseline no tax failed", r1.profit);
    const r2 = calculateProfit({ ...base, taxPct: 20 });
    console.assert(within(r2.profit, 6.7, 0.02), "Tax 20 percent failed", r2.profit);
    const r3 = calculateProfit({ ...base, fee: { ...base.fee, offsitePct: 15 } });
    console.assert(within(r3.profit, 8.2, 0.02), "Offsite 15 percent failed", r3.profit);
    const r4 = calculateProfit({ ...base, fee: { ...base.fee, shareAndSaveCredit: true } });
    console.assert(within(r4.profit, 13.9, 0.02), "Share and Save credit failed", r4.profit);
    const r5 = calculateProfit({ ...base, fee: { ...base.fee, includeInitialListing: false } });
    console.assert(within(r5.profit, 12.9, 0.02), "Exclude initial listing fee failed", r5.profit);
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Etsy Fee, Profit and Pricing Calculator</h1>
            <p className="text-sm text-slate-600">Profit from price only. Includes a tax box with country dropdown and an editable percent.</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-700">Currency</label>
            <select
              value={inputs.currency}
              onChange={(e) => inputs.setCurrency(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400"
            >
              {Object.keys(currencySymbols).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left: Inputs */}
          <section className="lg:col-span-2">
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Card title="Order details">
                  <NumberField label={`Price per item (${symbol})`} value={inputs.price} onChange={inputs.setPrice} />
                  <NumberField label="Quantity" value={inputs.quantity} onChange={inputs.setQuantity} step={1} min={1} />
                  <NumberField label={`Shipping charged to buyer (${symbol})`} value={inputs.shippingCharged} onChange={inputs.setShippingCharged} />
                  <NumberField label={`Gift wrap charged (${symbol})`} value={inputs.giftWrapCharged} onChange={inputs.setGiftWrapCharged} />
                  <NumberField label="Discount percent (%)" value={inputs.discountPct} onChange={inputs.setDiscountPct} />
                </Card>

                <Card title="Your costs">
                  <NumberField label={`Materials per item (${symbol})`} value={inputs.costMaterialPerItem} onChange={inputs.setCostMaterialPerItem} />
                  <NumberField label={`Labor per item (${symbol})`} value={inputs.costLaborPerItem} onChange={inputs.setCostLaborPerItem} />
                  <NumberField label={`Packaging per order (${symbol})`} value={inputs.packagingCost} onChange={inputs.setPackagingCost} />
                  <NumberField label={`Shipping cost per order (${symbol})`} value={inputs.shippingCost} onChange={inputs.setShippingCost} />
                  <NumberField label={`Other costs per order (${symbol})`} value={inputs.otherCosts} onChange={inputs.setOtherCosts} />
                  <NumberField label={`Etsy Ads spend per order (${symbol})`} value={inputs.adsSpend} onChange={inputs.setAdsSpend} />
                </Card>

                <Card title="Tax">
                  <SelectField
                    label="Country"
                    value={inputs.selectedCountry}
                    onChange={inputs.onCountryChange}
                    options={countryTaxRates.map(c => ({ label: c.label, value: c.code }))}
                  />
                  <NumberField label="Tax percent (%)" value={inputs.taxPct} onChange={inputs.setTaxPct} />
                  <p className="text-xs text-slate-600">Tax applies to items plus shipping and gift wrap after discount. Change this rate if your rules differ.</p>
                </Card>
              </div>
            </div>
          </section>

          {/* Right: Fees and results */}
          <aside className="space-y-6">
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <h3 className="mb-3 text-sm font-semibold">Fees and programs</h3>
              <div className="grid grid-cols-2 gap-3">
                <NumberField label="Transaction fee (%)" value={inputs.fee.transactionPct} onChange={(v) => inputs.setFee({ ...inputs.fee, transactionPct: number(v) })} />
                <NumberField label={`Listing fee per item (${symbol})`} value={inputs.fee.listingFee} onChange={(v) => inputs.setFee({ ...inputs.fee, listingFee: number(v) })} />
                <ToggleField label="Include initial listing fee" checked={inputs.fee.includeInitialListing} onChange={(v) => inputs.setFee({ ...inputs.fee, includeInitialListing: v })} />
                <div className="col-span-2 grid grid-cols-2 gap-3">
                  <NumberField label="Payment processing (%)" value={inputs.fee.paymentPct} onChange={(v) => inputs.setFee({ ...inputs.fee, paymentPct: number(v) })} />
                  <NumberField label={`Payment fixed (${symbol})`} value={inputs.fee.paymentFixed} onChange={(v) => inputs.setFee({ ...inputs.fee, paymentFixed: number(v) })} />
                </div>
                <SelectField
                  label="Offsite Ads fee"
                  value={String(inputs.fee.offsitePct)}
                  onChange={(v) => inputs.setFee({ ...inputs.fee, offsitePct: number(v) })}
                  options={[
                    { label: "None", value: "0" },
                    { label: "12%", value: "12" },
                    { label: "15%", value: "15" },
                  ]}
                />
                <NumberField label="Regulatory fee (%)" value={inputs.fee.regulatoryPct} onChange={(v) => inputs.setFee({ ...inputs.fee, regulatoryPct: number(v) })} />
                <NumberField label="Currency conversion (%)" value={inputs.fee.currencyConvPct} onChange={(v) => inputs.setFee({ ...inputs.fee, currencyConvPct: number(v) })} />
                <ToggleField label="Share and Save credit (4%)" checked={inputs.fee.shareAndSaveCredit} onChange={(v) => inputs.setFee({ ...inputs.fee, shareAndSaveCredit: v })} />
              </div>
              <p className="mt-3 text-xs text-slate-600">Offsite Ads fee caps at 100 per order.</p>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <h3 className="mb-3 text-sm font-semibold">Results</h3>
              <div className="space-y-2 text-sm">
                <Row label="Items subtotal" value={`${symbol}${fmt(calc.itemSubtotal)}`} />
                <Row label="Order total for fees" value={`${symbol}${fmt(calc.orderTotalForFees)}`} />

                <Divider />
                <Row label="Listing fees" value={`${symbol}${fmt(calc.listingFees)}`} />
                <Row label="Transaction fee" value={`${symbol}${fmt(calc.transactionFee)}`} />
                <Row label="Payment processing" value={`${symbol}${fmt(calc.paymentProcessing)}`} />
                {inputs.fee.offsitePct > 0 && <Row label={`Offsite Ads fee (${inputs.fee.offsitePct}%)`} value={`${symbol}${fmt(calc.offsiteFee)}`} />}
                {inputs.fee.regulatoryPct > 0 && <Row label="Regulatory fee" value={`${symbol}${fmt(calc.regulatory)}`} />}
                {inputs.fee.currencyConvPct > 0 && <Row label="Currency conversion" value={`${symbol}${fmt(calc.currencyConv)}`} />}
                {inputs.taxPct > 0 && <Row label={`Tax (${inputs.taxPct}%)`} value={`${symbol}${fmt(calc.taxAmount)}`} />}
                {inputs.fee.shareAndSaveCredit && <Row label="Share and Save credit" value={`- ${symbol}${fmt(calc.shareCredit)}`} />}

                <Divider />
                <Row label="Revenue" value={`${symbol}${fmt(calc.revenue)}`} />
                <Row label="Total fees" value={`${symbol}${fmt(calc.feesTotal)}`} />
                <Row label="Your costs" value={`${symbol}${fmt(calc.cogs)}`} />

                <div className="mt-2 rounded-xl bg-slate-50 p-3">
                  <Row
                    strong
                    label="Net profit"
                    value={`${symbol}${fmt(calc.profit)}`}
                    valueClassName={`${calc.profit >= 0 ? "text-emerald-600" : "text-red-600"} font-semibold`}
                    labelClassName={`${calc.profit >= 0 ? "text-emerald-700" : "text-red-700"}`}
                  />
                  <Row label="Profit per item" value={`${symbol}${fmt(calc.profitPerItem)}`} />
                  <Row label="Margin" value={`${fmt(calc.margin * 100)}%`} />
                </div>
              </div>
            </div>
          </aside>
        </div>

        <footer className="mt-8 text-center text-xs text-slate-600">
          Built for accuracy and speed. If any fee rules change, tweak the numbers on the right and you are set.
        </footer>
      </div>
    </div>
  );
}

// =============================
// UI bits
// =============================
function Card({ title, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-slate-900">{title}</h3>
      <div className="grid grid-cols-1 gap-3">{children}</div>
    </div>
  );
}

function Row({ label, value, strong = false, labelClassName = "", valueClassName = "" }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className={`text-slate-700 ${strong ? "font-semibold text-slate-900" : ""} ${labelClassName}`}>{label}</span>
      <span className={`tabular-nums ${strong ? "font-semibold" : ""} ${valueClassName}`}>{value}</span>
    </div>
  );
}

function NumberField({ label, value, onChange, step = 0.01, min }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-slate-700">{label}</span>
      <input
        type="number"
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 shadow-sm focus:border-slate-400 focus:outline-none"
        value={String(value)}
        step={step}
        min={min}
        onChange={(e) => onChange(number(e.target.value))}
      />
    </label>
  );
}

function ToggleField({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
      <span className="text-slate-700">{label}</span>
      <input type="checkbox" className="h-4 w-4" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-slate-700">{label}</span>
      <select
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

function Divider() {
  return <hr className="my-4 border-t border-slate-200" />;
}
