import React from "react";
import { BRAND_COLORS } from "./BrandConfig";
import { LucideIcon } from "lucide-react";

export function MobileHeader({
  title,
  onBack,
  rightActions,
  icon: Icon,
}: {
  title: string;
  onBack?: () => void;
  rightActions?: React.ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex items-center justify-between p-4">
      {onBack ? (
        <button
          onClick={onBack}
          className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      ) : (
        <div className="w-12" />
      )}

      <div className="flex items-center gap-3 text-white font-bold text-xl">
        {Icon && <Icon className="w-7 h-7" />}
        {title}
      </div>

      <div className="flex gap-2">{rightActions || <div className="w-12" />}</div>
    </div>
  );
}

export function MobileCard({
  children,
  className = "",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-3xl shadow-xl overflow-hidden ${
        onClick ? "hover:scale-[1.02] cursor-pointer" : ""
      } transition-transform ${className}`}
    >
      {children}
    </div>
  );
}

export function MobileButton({
  children,
  onClick,
  variant = "primary",
  size = "medium",
  icon: Icon,
  className = "",
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "small" | "medium" | "large";
  icon?: LucideIcon;
  className?: string;
  disabled?: boolean;
}) {
  const sizeClasses = {
    small: "px-4 py-2 text-sm",
    medium: "px-6 py-3 text-base",
    large: "px-8 py-4 text-lg",
  };

  const variantClasses = {
    primary: `${BRAND_COLORS.primary.gradient} text-white shadow-xl hover:shadow-2xl`,
    secondary: "bg-white text-gray-900 shadow-lg hover:shadow-xl",
    outline: "bg-transparent border-2 border-white text-white",
    ghost: "bg-white/10 text-white backdrop-blur-sm",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full font-bold flex items-center justify-center gap-2 transition-all ${
        sizeClasses[size]
      } ${variantClasses[variant]} ${
        disabled ? "opacity-50 cursor-not-allowed" : "hover:scale-105"
      } ${className}`}
    >
      {Icon && <Icon className="w-5 h-5" />}
      {children}
    </button>
  );
}

export function MobileInput({
  value,
  onChange,
  placeholder,
  type = "text",
  label,
  icon: Icon,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  label?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="space-y-2">
      {label && <label className="text-sm font-semibold text-gray-700 block">{label}</label>}
      <div className="relative">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full ${
            Icon ? "pl-12" : "pl-4"
          } pr-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none transition-colors`}
        />
      </div>
    </div>
  );
}

export function MobileSelect({
  value,
  onChange,
  options,
  label,
  placeholder = "Sélectionner",
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  label?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      {label && <label className="text-sm font-semibold text-gray-700 block">{label}</label>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none transition-colors appearance-none bg-white"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function MobileBottomNav({
  items,
  activeItem,
  onItemClick,
}: {
  items: { id: string; label: string; icon: LucideIcon; badge?: number }[];
  activeItem: string;
  onItemClick: (id: string) => void;
}) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-inset-bottom">
      <div className="flex items-center justify-around px-2 py-3">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onItemClick(item.id)}
              className={`relative flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all ${
                isActive ? `${BRAND_COLORS.primary.gradient} text-white shadow-lg` : "text-gray-600"
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? "scale-110" : ""} transition-transform`} />
              <span className="text-xs font-medium">{item.label}</span>
              {item.badge && item.badge > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MobileSection({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-4">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

export function MobileBadge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: "default" | "gradient" | "outline";
}) {
  const variantClasses = {
    default: "bg-gray-100 text-gray-700",
    gradient: `${BRAND_COLORS.primary.gradient} text-white`,
    outline: "border-2 border-white text-white bg-white/10",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold ${variantClasses[variant]}`}
    >
      {children}
    </span>
  );
}

export function MobileContainer({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`min-h-screen ${BRAND_COLORS.primary.gradient} pb-20 ${className}`}>
      {children}
    </div>
  );
}
