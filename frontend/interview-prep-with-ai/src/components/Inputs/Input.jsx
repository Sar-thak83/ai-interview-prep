import { useId, useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";

export default function Input({ value, onChange, label, placeholder, type, min }) {
  const [showPassword, setShowPassword] = useState(false);
  const id = useId();

  return (
    <div>
      <label className="text-sm font-medium" htmlFor={id}>{label}</label>
      <div className="input-box">
        <input id={id} type={showPassword ? "text" : type} placeholder={placeholder} min={min}
          className="w-full min-w-0 bg-transparent outline-none" value={value} onChange={onChange} />
        {type === "password" && (
          <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}>
            {showPassword ? <LuEyeOff aria-hidden="true" /> : <LuEye aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  );
}
