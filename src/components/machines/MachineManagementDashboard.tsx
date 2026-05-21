import { Calendar } from "lucide-react";
import type { TypeMachines } from "../../types/api-response/TypeApiResponse";
import { MdPrecisionManufacturing } from "react-icons/md";
import { type Dispatch, type SetStateAction } from "react";
import AddNewMachine from "./AddNewMachine";
import { BsTrash } from "react-icons/bs";

const MachineCard = ({
  machine,
  onclickMachineRemove,
}: {
  machine: TypeMachines;
  onclickMachineRemove: Dispatch<SetStateAction<string | null>>;
}) => (
  <div className="group relative bg-white backdrop-blur-md border border-gray-300 rounded-2xl p-6 transition-all hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:-translate-y-1">
    <div className="flex justify-between items-start mb-4">
      {/* Icon with a glow effect */}
      <div className="p-3 bg-blue-500/20 rounded-lg text-blue-400">
        <MdPrecisionManufacturing size={24} />
      </div>
      {/* Live Status Badge */}
      <span
        className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10
       text-emerald-400 text-xs font-medium border border-emerald-500/20"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        Operational
      </span>
    </div>

    <h3 className="text-xl font-semibold text-slate-600 mb-1 group-hover:text-blue-400 transition-colors">
      {machine.machineName}
    </h3>
    <p className="text-gray-400 text-xs font-mono uppercase tracking-widest mb-6">
      ID: {machine && machine.id.slice(0, 8)}...
    </p>

    <div className="flex items-center justify-between pt-4 border-t border-white/5">
      <div className="flex items-center gap-2 text-gray-500 text-sm">
        <Calendar size={14} />
        <span>{new Date(machine.createdAt).toLocaleDateString()}</span>
      </div>
      <button
        type="button"
        onClick={() => onclickMachineRemove(machine.id)}
        className="p-2 text-gray-600 hover:text-rose-700 transition-colors cursor-pointer"
      >
        <BsTrash size={18} />
      </button>
    </div>
  </div>
);

// Fetching Logic Section
export const MachineManagementDashboard = ({
  data,
  addNewMachine,
  setNewMachineName,
  isModalOpen,
  setIsModalOpen,
  handleRemoveMachineDetails,
}: {
  data: TypeMachines[];
  addNewMachine: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  setNewMachineName: Dispatch<SetStateAction<string>>;
  isModalOpen: boolean;
  setIsModalOpen: Dispatch<SetStateAction<boolean>>;
  handleRemoveMachineDetails: Dispatch<SetStateAction<string | null>>;
}) => {
  return (
    <>
      {isModalOpen === true ? (
        <AddNewMachine
          isOpen={isModalOpen}
          closeModal={setIsModalOpen}
          setMachineName={setNewMachineName}
          handleAddNewMachine={addNewMachine}
        />
      ) : (
        <div className="min-h-screen bg-[#f3f3f3] text-slate-700 p-8">
          <header className="mb-12">
            <h1 className="text-3xl font-bold tracking-tight">System Core</h1>
            <p className="text-gray-500">
              Managing {data.length} active units across the grid.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Placeholder for "Add New" to make the UI feel complete */}
            <button
              type="button"
              onClick={() => setIsModalOpen((prev) => !prev)}
              className="border-2 border-dashed border-gray-500 rounded-2xl p-6 flex flex-col items-center justify-center text-gray-600 hover:border-blue-500 hover:text-blue-500 transition-all cursor-pointer"
            >
              <span className="text-2xl mb-2">+</span>
              <span className="text-sm font-medium">Provision New Machine</span>
            </button>
            {data.map((machine: TypeMachines) => (
              <MachineCard
                key={machine.id}
                machine={machine}
                onclickMachineRemove={handleRemoveMachineDetails}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
};
