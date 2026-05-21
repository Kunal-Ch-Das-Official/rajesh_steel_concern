import React from "react";
import { CalendarDays, Package, Ruler, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { FiEdit2, FiTrash2, FiEye } from "react-icons/fi";

type ItemPhoto = {
  publicId: string;
  accessUrl: string;
};

type ProducedItem = {
  id: string;
  itemName: string;
  itemDescription: string;
  itemMeasurement: string;
  itemPhoto: ItemPhoto;
  createdAt: string;
  updatedAt: string;
};

interface Props {
  items: ProducedItem[];
  onDelete?: (id: string) => void;
}

const ProducedItemsList: React.FC<Props> = ({ items, onDelete }) => {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-100 bg-gray-50/50 py-20">
        <div className="rounded-full bg-white p-4 shadow-sm">
          <Package className="h-10 w-10 text-gray-300" />
        </div>
        <p className="mt-4 font-medium text-gray-500">No items produced yet</p>
        <p className="text-sm text-gray-400">
          Start by adding your first production item.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {items.map((item) => (
        <div
          key={item.id}
          className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 transition-all duration-300 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 sm:p-5"
        >
          <div className="flex flex-col gap-5 sm:flex-row">
            {/* Image Container with Zoom Effect */}
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-50 sm:h-32 sm:w-32">
              <img
                src={item.itemPhoto.accessUrl}
                alt={item.itemName}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/5 transition-opacity group-hover:opacity-0" />
            </div>

            {/* Content Area */}
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-lg font-bold tracking-tight text-gray-900 group-hover:text-blue-600 transition-colors">
                      {item.itemName}
                    </h4>
                    <div className="mt-1 flex items-center gap-3">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        <Ruler className="h-3 w-3" />
                        {item.itemMeasurement}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {new Date(item.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="mt-3 line-clamp-2 text-sm leading-relaxed text-gray-500"
                  dangerouslySetInnerHTML={{ __html: item.itemDescription }}
                />
              </div>

              {/* Action Bar */}
              <div className="mt-6 flex flex-wrap items-center justify-between border-t border-gray-50 pt-4">
                <div className="flex items-center gap-1">
                  <Link
                    to={`/preview-catalogue/${item.id}`}
                    className="flex items-center gap-2 rounded-lg px-3
                     py-2 text-xs font-semibold bg-blue-500 text-white transition-colors border
                     hover:border-blue-500 hover:bg-white hover:text-blue-500 cursor-pointer"
                  >
                    <FiEye className="h-3.5 w-3.5" />
                    Preview
                  </Link>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/update-catalogue/${item.id}`}
                    className="p-2 text-gray-500 transition-colors
                     hover:text-amber-700 hover:bg-amber-50 rounded-lg cursor-pointer"
                    title="Edit this?"
                  >
                    <FiEdit2 className="h-5 w-5" />
                  </Link>


                  
                  <button
                    onClick={() => onDelete?.(item.id)}
                    className="p-2 text-gray-500 transition-colors hover:text-rose-700
                     hover:bg-rose-50 rounded-lg cursor-pointer"
                    title="Remove this?"
                  >
                    <FiTrash2 className="h-5 w-5" />
                  </button>
                  <div className="ml-2 hidden sm:block">
                    <Link  to={`/preview-catalogue/${item.id}`}>
                    <ChevronRight className="h-5 w-5 text-gray-300 group-hover:translate-x-1 transition-transform font-bold text-gray-500" />
                  </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProducedItemsList;
