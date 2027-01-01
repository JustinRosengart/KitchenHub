import type { InventoryItemWithProduct } from "../types";
import { DEMO_PRODUCTS } from "./demoData";

interface Props {
  mode: "add" | "consume";
  inventoryItems: InventoryItemWithProduct[];
  onPick: (barcode: string) => void;
}

/** Klickbare Beispielprodukte, weil Besucher der Demo keinen Scanner haben. */
export default function DemoBarcodes({ mode, inventoryItems, onPick }: Props) {
  const inStock = new Set(inventoryItems.map((i) => i.product.barcode));
  // Beim Einlagern zuerst zeigen, was noch fehlt.
  const products =
    mode === "consume"
      ? DEMO_PRODUCTS.filter((p) => inStock.has(p.barcode))
      : [...DEMO_PRODUCTS].sort(
          (a, b) => Number(inStock.has(a.barcode)) - Number(inStock.has(b.barcode)),
        );

  if (products.length === 0) return null;

  return (
    <div className="w-full mt-6 pt-6 border-t border-slate-100">
      <p className="text-xs font-bold text-slate-500 mb-3">Kein Scanner da? Beispiel antippen:</p>
      <div className="flex flex-wrap justify-center gap-2">
        {products.slice(0, 4).map((p) => (
          <button
            key={p.barcode}
            type="button"
            onClick={() => onPick(p.barcode)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-colors"
          >
            <img src={p.image_url} alt="" className="w-4 h-4" />
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}
