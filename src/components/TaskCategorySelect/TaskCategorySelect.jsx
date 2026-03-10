import Select from "react-select";
import { TASK_CATEGORY_OPTIONS } from "../../constants/taskCategories";

function TaskCategorySelect({ value, onChange, placeholder = "Select category...", isDark = false }) {
  const selected = TASK_CATEGORY_OPTIONS.find(o => o.value === value) || null;

  const customStyles = {
    control: (base, state) => ({
      ...base,
      height: 48, minHeight: 48,
      background: isDark ? "#16161e" : "#f9fafb",
      border: state.isFocused
        ? "1.5px solid #e63232"
        : isDark ? "1.5px solid rgba(255,255,255,0.12)" : "1.5px solid #d1d5db",
      borderRadius: 12,
      boxShadow: state.isFocused ? "0 0 0 3px rgba(230,50,50,0.12)" : "none",
      cursor: "pointer",
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      transition: "border-color .2s, box-shadow .2s",
      "&:hover": {
        borderColor: isDark ? "rgba(255,255,255,0.25)" : "#9ca3af",
        background: isDark ? "#1c1c24" : "#fff",
      }
    }),
    singleValue: (base) => ({
      ...base,
      color: isDark ? "#f4f4f6" : "#111117",
      fontSize: 14,
      fontFamily: "'Plus Jakarta Sans', sans-serif",
    }),
    placeholder: (base) => ({
      ...base,
      color: isDark ? "#5a5a6e" : "#9ca3af",
      fontSize: 14,
    }),
    menu: (base) => ({
      ...base,
      background: isDark ? "#18181f" : "#fff",
      border: `1.5px solid ${isDark ? "rgba(255,255,255,0.08)" : "#d1d5db"}`,
      borderRadius: 16,
      boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
      zIndex: 9999,
      overflow: "hidden",
      fontFamily: "'Plus Jakarta Sans', sans-serif",
    }),
    option: (base, state) => ({
      ...base,
      fontSize: 14,
      padding: "10px 16px",
      cursor: "pointer",
      background: state.isSelected
        ? "#e63232"
        : state.isFocused
        ? isDark ? "rgba(230,50,50,0.1)" : "#fff0f0"
        : "transparent",
      color: state.isSelected ? "#fff" : isDark ? "#f4f4f6" : "#111117",
      fontFamily: "'Plus Jakarta Sans', sans-serif",
    }),
    indicatorSeparator: () => ({ display: "none" }),
    dropdownIndicator: (base) => ({
      ...base,
      color: isDark ? "#5a5a6e" : "#9ca3af",
      "&:hover": { color: "#e63232" }
    }),
  };

  return (
    <Select
      options={TASK_CATEGORY_OPTIONS}
      value={selected}
      onChange={opt => onChange(opt ? opt.value : "")}
      placeholder={placeholder}
      isClearable
      styles={customStyles}
      formatOptionLabel={opt => (
        <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <span style={{ fontWeight: 600 }}>{opt.label}</span>
          {opt.desc && <span style={{ fontSize: 11, opacity: 0.6 }}>{opt.desc}</span>}
        </div>
      )}
    />
  );
}
export default TaskCategorySelect;
