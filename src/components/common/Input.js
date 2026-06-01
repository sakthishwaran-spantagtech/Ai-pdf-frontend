import React, { forwardRef } from 'react';

/**
 * Styled input field with optional label, error, and helper text.
 */
const Input = forwardRef(function Input(
  { label, error, helper, className = '', icon, ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-gray-400 text-sm font-medium mb-1.5">
          {label}
          {props.required && <span className="text-red-400 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          className={`
            w-full bg-dark-700 border rounded-xl text-gray-200 placeholder-gray-500
            focus:outline-none focus:ring-1 transition-all duration-150 px-4 py-2.5 text-sm
            ${icon ? 'pl-10' : ''}
            ${error
              ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/30'
              : 'border-dark-600 focus:border-accent-500 focus:ring-accent-500/30'
            }
            disabled:opacity-50 disabled:cursor-not-allowed
            ${className}
          `}
          {...props}
        />
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
      {helper && !error && <p className="text-gray-600 text-xs mt-1">{helper}</p>}
    </div>
  );
});

export default Input;
