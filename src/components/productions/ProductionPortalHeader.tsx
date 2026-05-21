const ProductionPortalHeader: React.FC = () => {
  return (
    <div className="hidden sm:flex items-center bg-slate-50 border-b border-slate-200 px-6 py-3 w-full overflow-hidden">
      {/* SECTION 1: Product Title */}
      <div className="flex-[2.5] min-w-0 pr-4">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Product Details
        </span>
      </div>

      {/* SECTION 2: Party (Matching MD breakpoint) */}
      <div className="flex-2 hidden md:block px-4 min-w-0">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Ordering Party
        </span>
      </div>

      {/* SECTION 3: Quantity */}
      <div className="flex-1 text-center px-2">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Quantity
        </span>
      </div>

      {/* SECTION 4: Timeline */}
      <div className="flex-3 px-4 lg:px-6">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Production Timeline
        </span>
      </div>

      {/* SECTION 5: Actions Space */}
      <div className="flex-none sm:flex-[0.8] flex justify-end">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Actions
        </span>
      </div>
    </div>
  );
};

export default ProductionPortalHeader