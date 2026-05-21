import { BsPlusLg, BsTrash } from "react-icons/bs";
import { MdEdit } from "react-icons/md";

interface SectionProps<T> {
  title: string;
  icon: React.ReactNode;
  items: T[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onEdit?: (index: number) => void;
  renderItem: (item: T) => React.ReactNode;
}

/* =====================================================
    Generic Section Component
===================================================== */
export function GenericSection<T>({
  title,
  icon,
  items,
  onAdd,
  onRemove,
  onEdit,
  renderItem,
}: SectionProps<T>) {
  return (
    <section className="group bg-white/70 backdrop-blur-md rounded-4xl p-6 border border-white shadow-xl shadow-blue-900/5 transition-all hover:shadow-2xl hover:shadow-blue-900/10 hover:-translate-y-1">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-500 text-white rounded-2xl shadow-lg shadow-blue-200">
            {icon}
          </div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-2 bg-green-600 cursor-pointer text-white px-5 py-2.5 rounded-2xl text-sm font-bold transition-all active:scale-95 shadow-lg"
        >
          <BsPlusLg size={14} /> Add
        </button>
      </div>

      {items.length === 0 ? (
        <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 text-sm italic bg-slate-50/50">
          No entries recorded
        </div>
      ) : (
        <div className="grid gap-3">
          {items.map((item, i) => (
            <div
              key={i}
              className="group/item flex justify-between items-center bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:border-blue-400 transition-all"
            >
              <div className="flex-1">{renderItem(item)}</div>
              <div className="flex gap-1">
                {onEdit && (
                  <button
                    onClick={() => onEdit(i)}
                    className="cursor-pointer p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all"
                  >
                    <MdEdit size={18} />
                  </button>
                )}
                <button
                  onClick={() => onRemove(i)}
                  className="cursor-pointer p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                >
                  <BsTrash size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
