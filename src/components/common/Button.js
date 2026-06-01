import React from 'react';

/**
 * Reusable Button with variant support.
 * Variants: primary | secondary | danger | ghost
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  className = '',
  icon,
  ...props
}) {
  const base = 'inline-flex items-center gap-2 font-medium rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-dark-900 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-accent-600 hover:bg-accent-500 text-white focus:ring-accent-500',
    secondary: 'bg-dark-700 hover:bg-dark-600 text-gray-300 hover:text-white border border-dark-600 focus:ring-dark-500',
    danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/30 focus:ring-red-500',
    ghost: 'bg-transparent hover:bg-dark-700 text-gray-400 hover:text-white focus:ring-dark-600',
    success: 'bg-green-600 hover:bg-green-500 text-white focus:ring-green-500',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
      ) : icon ? (
        <span className="w-4 h-4 flex-shrink-0">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}
