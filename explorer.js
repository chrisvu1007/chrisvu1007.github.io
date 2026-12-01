const cards = JSON.parse(document.querySelector("#fixture").textContent);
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
  const maximum = key === "usage" ? 1 : selected[0][key];
  const fragment = document.createDocumentFragment();
  for (const card of selected) {
    const row = document.createElement("li");
    row.className = "row";
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = card.name;
    if (card.name === "Prism Courier") {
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
  document.querySelector("#summary").textContent = selected.length + " cards ranked by " + metrics[key].label + ", highest first.";
}

metric.addEventListener("change", render);
type.addEventListener("change", render);
render();
