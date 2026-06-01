import React from 'react';
import Button from './Button';

/**
 * Consistent empty state for lists and sections.
 */
export default function EmptyState({ icon, title, description, action, actionLabel }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-dark-700 border border-dark-600 flex items-center justify-center mb-4 text-gray-600">
          {icon}
        </div>
      )}
      <h3 className="text-gray-300 font-medium mb-1">{title}</h3>
      {description && <p className="text-gray-600 text-sm max-w-xs">{description}</p>}
      {action && actionLabel && (
        <Button variant="primary" onClick={action} className="mt-5" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
