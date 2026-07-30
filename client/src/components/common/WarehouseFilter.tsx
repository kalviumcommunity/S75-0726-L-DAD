type WarehouseFilterProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
};

const WarehouseFilter = ({
  value,
  onChange,
  label = 'Warehouse',
  placeholder = 'Filter by warehouse name...',
}: WarehouseFilterProps) => {
  return (
    <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
      {label}
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
      />
    </label>
  );
};

export default WarehouseFilter;
