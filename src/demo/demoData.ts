import type { InventoryItem, Product } from "../types";

const picture = (emoji: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="54" font-size="72" text-anchor="middle" dominant-baseline="middle">${emoji}</text></svg>`,
  )}`;

/** Erfundene Produkte. Barcodes mit Präfix 20 sind für interne Nutzung reserviert. */
export const DEMO_PRODUCTS: Product[] = [
  {
    id: "demo-milk", barcode: "2000000000015", name: "Vollmilch", brand: "Beispielmarke",
    category: "Milchprodukte", weight: "1 L", origin: "Deutschland", image_url: picture("🥛"),
    storage_info: "Gekühlt lagern und nach dem Öffnen innerhalb von 3 Tagen verbrauchen.",
    nutrition: { calories: 65, protein: 3.4, carbs: 4.8, fat: 3.6, sugar: 4.8, salt: 0.1 },
    default_shelf_life: 14,
  },
  {
    id: "demo-eggs", barcode: "2000000000022", name: "Eier", brand: "Beispielmarke",
    category: "Eier", weight: "10 Stück", origin: "Deutschland", image_url: picture("🥚"),
    nutrition: { calories: 137, protein: 11.9, carbs: 1.5, fat: 9.3, sugar: 1.5, salt: 0.3 },
    default_shelf_life: 21,
  },
  {
    id: "demo-spaghetti", barcode: "2000000000039", name: "Spaghetti", brand: "Beispielmarke",
    category: "Nudeln", weight: "500 g", origin: "Italien", image_url: picture("🍝"),
    storage_info: "Trocken und vor Wärme geschützt lagern.",
    nutrition: { calories: 359, protein: 13, carbs: 71, fat: 2, fiber: 3, sugar: 3.5, salt: 0 },
    default_shelf_life: 365,
  },
  {
    id: "demo-tomatoes", barcode: "2000000000046", name: "Gehackte Tomaten", brand: "Beispielmarke",
    category: "Konserven", weight: "400 g", origin: "Italien", image_url: picture("🍅"),
    nutrition: { calories: 24, protein: 1.2, carbs: 3.9, fat: 0.2, fiber: 1.3, sugar: 3.8, salt: 0.1 },
    default_shelf_life: 730,
  },
  {
    id: "demo-cheese", barcode: "2000000000053", name: "Bergkäse", brand: "Beispielmarke",
    category: "Käse", weight: "200 g", origin: "Österreich", image_url: picture("🧀"),
    storage_info: "Gekühlt lagern.",
    nutrition: { calories: 405, protein: 28, carbs: 0.1, fat: 32.5, sugar: 0.1, salt: 1.5 },
    default_shelf_life: 30,
  },
  {
    id: "demo-bread", barcode: "2000000000060", name: "Vollkornbrot", brand: "Beispielmarke",
    category: "Brot", weight: "750 g", origin: "Deutschland", image_url: picture("🍞"),
    nutrition: { calories: 212, protein: 7, carbs: 38, fat: 1.5, fiber: 8, sugar: 3, salt: 1.1 },
    default_shelf_life: 7,
  },
  {
    id: "demo-rice", barcode: "2000000000077", name: "Basmatireis", brand: "Beispielmarke",
    category: "Reis", weight: "1 kg", origin: "Indien", image_url: picture("🍚"),
    nutrition: { calories: 352, protein: 8.5, carbs: 77, fat: 0.9, fiber: 1.4, sugar: 0.3, salt: 0 },
    default_shelf_life: 365,
  },
  {
    id: "demo-chickpeas", barcode: "2000000000084", name: "Kichererbsen", brand: "Beispielmarke",
    category: "Konserven", weight: "400 g", origin: "Italien", image_url: picture("🫘"),
    nutrition: { calories: 120, protein: 6.5, carbs: 16, fat: 2.2, fiber: 5.5, sugar: 0.6, salt: 0.5 },
    default_shelf_life: 730,
  },
];

const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Startbestand. Basmatireis und Kichererbsen fehlen, damit man sie selbst einlagern kann. */
export const createDemoInventory = (): InventoryItem[] =>
  (
    [
      ["demo-bread", -3, -10, 1],
      ["demo-milk", 3, -9, 1],
      ["demo-milk", 11, -1, 2],
      ["demo-eggs", 6, -12, 1],
      ["demo-cheese", 19, -5, 1],
      ["demo-spaghetti", 240, -30, 3],
      ["demo-tomatoes", 510, -30, 4],
    ] as const
  ).map(([product_id, mhd, added, quantity], i) => ({
    id: `demo-item-${i + 1}`,
    product_id,
    mhd: day(mhd),
    added_at: day(added),
    quantity,
  }));

export const findDemoProduct = (barcode: string): Product | undefined =>
  DEMO_PRODUCTS.find((p) => p.barcode === barcode);

interface DemoRecipe {
  /** Produktnamen, die alle im Vorrat sein müssen. */
  needs: string[];
  text: string;
}

export const DEMO_RECIPES: DemoRecipe[] = [
  {
    needs: ["Spaghetti", "Gehackte Tomaten", "Bergkäse"],
    text: `## Spaghetti mit Tomatensauce und Bergkäse

### Zutaten für 2 Personen
- 250 g Spaghetti
- 1 Dose gehackte Tomaten
- 60 g Bergkäse
- 1 Zwiebel, Olivenöl, Salz und Pfeffer

### Zubereitung
- **Zwiebel würfeln** und in Olivenöl glasig dünsten.
- **Tomaten zugeben** und 15 Minuten offen köcheln lassen, dann würzen.
- **Spaghetti** in Salzwasser bissfest kochen und mit etwas Kochwasser unter die Sauce heben.
- **Bergkäse** darüberreiben und sofort servieren.`,
  },
  {
    needs: ["Eier", "Gehackte Tomaten"],
    text: `## Shakshuka

### Zutaten für 2 Personen
- 4 Eier
- 1 Dose gehackte Tomaten
- 1 Zwiebel, 1 Knoblauchzehe
- Kreuzkümmel, Paprikapulver, Salz

### Zubereitung
- **Zwiebel und Knoblauch** anbraten, Gewürze kurz mitrösten.
- **Tomaten zugeben** und 10 Minuten einkochen.
- **Vier Mulden** formen, Eier hineinschlagen und zugedeckt 6 bis 8 Minuten stocken lassen.`,
  },
  {
    needs: ["Eier", "Vollmilch", "Bergkäse"],
    text: `## Käse-Omelett

### Zutaten für 2 Personen
- 5 Eier
- 50 ml Vollmilch
- 50 g Bergkäse
- Butter, Salz, Pfeffer und Schnittlauch

### Zubereitung
- **Eier und Milch verquirlen**, salzen und pfeffern.
- **Butter** in der Pfanne schmelzen und die Masse bei mittlerer Hitze stocken lassen.
- **Käse** auf eine Hälfte streuen, Omelett zuklappen und eine Minute ziehen lassen.`,
  },
  {
    needs: ["Basmatireis", "Kichererbsen", "Gehackte Tomaten"],
    text: `## Kichererbsen-Curry mit Basmatireis

### Zutaten für 2 Personen
- 150 g Basmatireis
- 1 Dose Kichererbsen
- 1 Dose gehackte Tomaten
- 1 Zwiebel, Currypulver, Öl und Salz

### Zubereitung
- **Reis waschen** und nach Packungsangabe garen.
- **Zwiebel anbraten**, Currypulver kurz mitrösten.
- **Tomaten und Kichererbsen** zugeben, 15 Minuten köcheln lassen und salzen.
- **Mit dem Reis** servieren.`,
  },
  {
    needs: ["Basmatireis", "Vollmilch"],
    text: `## Cremiger Milchreis aus Basmati

### Zutaten für 2 Personen
- 125 g Basmatireis
- 600 ml Vollmilch
- 2 EL Zucker, 1 Prise Salz, Zimt

### Zubereitung
- **Milch** mit Zucker und Salz aufkochen.
- **Reis einrühren** und bei kleiner Hitze 25 Minuten quellen lassen, dabei oft umrühren.
- **Mit Zimt** bestreuen und warm servieren.`,
  },
  {
    needs: ["Spaghetti", "Eier", "Bergkäse"],
    text: `## Spaghetti mit Ei und Bergkäse

### Zutaten für 2 Personen
- 250 g Spaghetti
- 2 Eier
- 70 g Bergkäse
- Viel schwarzer Pfeffer, Salz

### Zubereitung
- **Eier und geriebenen Käse** verrühren und kräftig pfeffern.
- **Spaghetti** bissfest kochen und etwas Kochwasser aufheben.
- **Topf vom Herd nehmen**, Eimasse und Kochwasser unterrühren, bis die Sauce cremig ist.`,
  },
];
