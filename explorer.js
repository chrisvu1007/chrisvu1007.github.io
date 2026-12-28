let cards = [];
const metric = document.querySelector("#metric");
const type = document.querySelector("#type");
const bars = document.querySelector("#bars");
const metrics = {
  value: {label: "usage percentage points per dollar", format: n => n.toLocaleString("en-US", {maximumFractionDigits: 1})},
  usage: {label: "share of valid decks", format: n => n.toLocaleString("en-US", {style: "percent", maximumFractionDigits: 1})},
  price: {label: "reference price in USD", format: n => n.toLocaleString("en-US", {style: "currency", currency: "USD"})}
};

function render() {
  const key = metric.value;
  const selected = cards.filter(card => type.value === "all" || card.category === type.value);
  selected.sort((a, b) => b[key] - a[key] || a.name.localeCompare(b.name) || a.printing.localeCompare(b.printing));
  if (!selected.length) {
    bars.replaceChildren();
    document.querySelector("#summary").textContent = "No priced cards in this selection.";
    return;
  }
  const maximum = key === "usage" ? 1 : selected[0][key];
  const fragment = document.createDocumentFragment();
  for (const card of selected.slice(0,10)) {
    const row = document.createElement("li");
    row.className = "row";
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = card.name;
    if (selected.some(c=>c!==card && c.name===card.name)) {
      const printing = document.createElement("small");
      printing.textContent = card.printing;
      name.append(printing);
    }
    const track = document.createElement("div");
    track.className = "track";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("div");
    fill.className = "fill";
    fill.style.width = (card[key] / maximum * 100) + "%";
    track.append(fill);
    const value = document.createElement("span");
    value.className = "number";
    value.textContent = metrics[key].format(card[key]);
    row.append(name, track, value);
    fragment.append(row);
  }
  bars.replaceChildren(fragment);
  document.querySelector("#summary").textContent = "Top " + Math.min(10,selected.length) + " of " + selected.length + " in this preview by " + metrics[key].label + ", highest first.";
}

metric.addEventListener("change", render);
type.addEventListener("change", render);

async function loadRankings() {
  const summary = document.querySelector("#summary");
  summary.textContent = "Loading tournament results…";
  metric.disabled = type.disabled = true;
  try {
    const response = await fetch("https://3-13-41-40.sslip.io/api/v1/rankings/value?sort=usage&min_support=1&limit=100",{signal:AbortSignal.timeout(18000)});
    if (!response.ok) throw Error();
    const report = await response.json();
    const decks = report.cohort.valid_decks.toLocaleString("en-US");
    const featured = report.data.find(card=>card.display_name==="Fezandipiti ex");
    if (featured) document.querySelector(".specimen figcaption").textContent =
      "Fezandipiti ex · "+featured.decks_with_card.toLocaleString("en-US")+" of "+decks+" decks";
    document.querySelector("#value-lab .kicker").textContent =
      decks+" Standard decks · "+report.filters.start+" through "+
      new Date(Date.parse(report.filters.end)-86400000).toISOString().slice(0,10);
    cards = report.data.map(c=>({name:c.display_name, printing:c.price.provider_card_id,
      category:c.category, price:Number(c.price_usd), usage:Number(c.usage_rate), value:Number(c.value_score)}));
    render();
    metric.disabled = type.disabled = false;
  } catch {
    summary.textContent = "Rankings are temporarily unavailable. Refresh to retry.";
  }
}
loadRankings();
