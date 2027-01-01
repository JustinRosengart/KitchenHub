import type { InventoryItem, Product } from "../types";
import { createDemoInventory, DEMO_PRODUCTS, DEMO_RECIPES } from "./demoData";

/**
 * Ersetzt in der Demo Supabase und Ollama durch Daten im Arbeitsspeicher.
 * Unterstützt genau die Anfragen, die die App stellt. Alles andere schlägt fehl,
 * statt unbemerkt ins Netz zu gehen. Ein Neuladen setzt den Stand zurück.
 */
type Row = Record<string, unknown>;

const tables = {
  products: DEMO_PRODUCTS.map((p) => ({ ...p })),
  inventory: createDemoInventory(),
};

const json = (body: unknown, status = 200) =>
  new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const withProduct = (item: InventoryItem) => ({
  ...item,
  product: tables.products.find((p) => p.id === item.product_id),
});

function handleRest(table: string, url: URL, request: RequestInit): Response {
  if (table !== "products" && table !== "inventory") {
    return json({ message: `Unbekannte Demo-Tabelle: ${table}` }, 404);
  }

  const filters = [...url.searchParams].filter(([, v]) => v.startsWith("eq."));
  const matches = (row: object) =>
    filters.every(([key, v]) => String((row as Row)[key]) === v.slice(3));
  const rows: (Product | InventoryItem)[] = tables[table];
  const headers = new Headers(request.headers);
  let result: object[];

  switch (request.method ?? "GET") {
    case "GET":
      result = rows.filter(matches);
      break;
    case "POST": {
      const row = {
        ...JSON.parse(String(request.body)),
        id: crypto.randomUUID(),
        ...(table === "inventory" && { added_at: new Date().toISOString() }),
      };
      rows.push(row);
      result = [row];
      break;
    }
    case "PATCH":
      result = rows.filter(matches);
      result.forEach((row) => Object.assign(row, JSON.parse(String(request.body))));
      break;
    case "DELETE":
      result = rows.filter(matches);
      result.forEach((row) => rows.splice(rows.indexOf(row as Product | InventoryItem), 1));
      break;
    default:
      return json({ message: "Nicht unterstützt" }, 405);
  }

  const isRead = (request.method ?? "GET") === "GET";
  if (!isRead && !headers.get("Prefer")?.includes("return=representation")) {
    return json(null, 204);
  }
  if (url.searchParams.get("select")?.includes("product:products")) {
    result = (result as InventoryItem[]).map(withProduct);
  }
  const limit = url.searchParams.get("limit");
  if (limit) result = result.slice(0, Number(limit));

  if (headers.get("Accept")?.includes("vnd.pgrst.object")) {
    return result.length === 1
      ? json(result[0])
      : json({ code: "PGRST116", message: "Kein eindeutiges Ergebnis" }, 406);
  }
  return json(result);
}

let nextRecipe = 0;

function pickRecipes(prompt: string): string {
  // Nur die Produktliste auswerten, nicht die Anweisungen im restlichen Prompt.
  const stock = prompt.split("\n")[0];
  const possible = DEMO_RECIPES.filter((r) => r.needs.every((n) => stock.includes(n)));
  if (possible.length === 0) {
    return (
      "## Kein passendes Demo-Rezept\n\n" +
      "Die Demo enthält nur vorbereitete Rezepte für die Beispielprodukte. " +
      "Lagere zum Beispiel **Eier** und **Gehackte Tomaten** ein und versuche es noch einmal."
    );
  }
  const picked = [0, 1]
    .slice(0, possible.length)
    .map((i) => possible[(nextRecipe + i) % possible.length].text);
  nextRecipe += picked.length;
  return picked.join("\n\n");
}

function streamRecipe(prompt: string): Response {
  const chunks = pickRecipes(prompt).match(/\s*\S+/g) ?? [];
  const encoder = new TextEncoder();
  let i = 0;
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (i >= chunks.length) return controller.close();
      await new Promise((resolve) => setTimeout(resolve, 25));
      controller.enqueue(encoder.encode(`${JSON.stringify({ response: chunks[i++] })}\n`));
    },
  });
  return new Response(body);
}

export const demoFetch: typeof fetch = async (input, init = {}) => {
  const url = new URL(input instanceof Request ? input.url : input, "https://demo.invalid");

  if (url.pathname.startsWith("/rest/v1/")) {
    return handleRest(url.pathname.slice("/rest/v1/".length), url, init);
  }
  if (url.pathname === "/ollama/api/tags") {
    return json({ models: [{ name: "Demo: vorbereitete Rezepte", size: 0 }] });
  }
  if (url.pathname === "/ollama/api/generate") {
    return streamRecipe(JSON.parse(String(init.body)).prompt);
  }
  return json({ message: "In der Demo nicht verfügbar" }, 404);
};
