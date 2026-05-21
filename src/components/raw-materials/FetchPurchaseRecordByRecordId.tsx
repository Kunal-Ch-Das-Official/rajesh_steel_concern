import { type Dispatch, type SetStateAction } from "react";

export interface SelectedItem {
  id: string;
  quantity: number;
}

interface Props {
  data: any[];
  selectedItems: SelectedItem[];
  setSelectedItems: Dispatch<SetStateAction<SelectedItem[]>>;
}

const FetchPurchaseRecordByRecordId = ({
  data,
  selectedItems,
  setSelectedItems,
}: Props) => {
  console.log("datadata", data)
  // Toggle the item in or out of the selection array
  const handleToggle = (id: string, maxQty: number) => {
    const exists = selectedItems.find((i) => i.id === id);
    if (exists) {
      setSelectedItems(selectedItems.filter((i) => i.id !== id));
    } else {
      // Default to 1 or maxQty when first selected
      setSelectedItems([...selectedItems, { id, quantity: maxQty }]);
    }
  };

  // Update the specific quantity for a selected item
  const handleQuantityChange = (id: string, val: number, maxQty: number) => {
    // Ensure user doesn't exceed stock
    const safeVal = Math.min(Math.max(0, val), maxQty);

    setSelectedItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: safeVal } : item,
      ),
    );
  };

  if (!data || data.length === 0)
    return (
      <p className="p-4 text-slate-400 italic text-sm">
        No stock at site. Assign from Global Inventory above.
      </p>
    );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="text-[10px] uppercase text-slate-400 font-bold border-b">
            <th className="p-4 w-16">Select</th>
            <th>Item Name</th>
            <th>Stock (Nos)</th>
            <th className="w-40">Allocating Qty</th>
            <th>Weight (Kgs)</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item: any) => {
            const isSelected = selectedItems.find((i) => i.id === item.id);

            return (
              <tr
                key={item.id}
                className={`border-b last:border-0 transition-colors ${
                  isSelected ? "bg-indigo-50/30" : "hover:bg-slate-50"
                }`}
              >
                <td className="p-4">
                  <input
                    type="checkbox"
                    checked={!!isSelected}
                    onChange={() => handleToggle(item.id, item.availableQtyNos)}
                    className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                </td>
                <td className="font-bold text-slate-700">
                  {item.rawMaterial?.itemName || "Unknown Material"}
                </td>
                <td className="font-medium text-slate-600">
                  {item.availableQtyNos}
                </td>
                <td className="p-2">
                  {isSelected ? (
                    <div className="flex flex-col gap-1 animate-in fade-in zoom-in duration-200">
                      <input
                        type="number"
                        value={isSelected.quantity}
                        onChange={(e) =>
                          handleQuantityChange(
                            item.id,
                            Number(e.target.value),
                            item.availableQtyNos,
                          )
                        }
                        className="w-full px-3 py-1.5 border border-indigo-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        min={1}
                        max={item.availableQtyNos}
                      />
                      <span className="text-[9px] text-indigo-400 font-semibold uppercase">
                        Max: {item.availableQtyNos}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-300 italic">
                      Select to edit
                    </span>
                  )}
                </td>
                <td className="text-slate-500 text-sm">
                  {item.availableQtyKgs}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default FetchPurchaseRecordByRecordId;
