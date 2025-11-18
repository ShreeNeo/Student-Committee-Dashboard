import React from 'react';
import clsx from 'clsx';
import { getStatusBadgeClass } from '../../utils/helpers';

const Badge = ({ children, variant = 'gray', className = '', style = {} }) => {
  const variantClasses = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    gray: 'badge-gray',
  };

  return (
    <span
      className={clsx('badge', variantClasses[variant], className)}
      style={style}
    >
      {children}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const badgeClass = getStatusBadgeClass(status);
  return <Badge variant={badgeClass.replace('badge-', '')}>{status}</Badge>;
};

export const PriorityBadge = ({ priority, color }) => {
  return (
    <span
      className="badge"
      style={{
        backgroundColor: color ? `${color}20` : undefined,
        color: color || undefined,
        borderColor: color || undefined,
        border: color ? `1px solid ${color}` : undefined,
      }}
    >
      {priority}
    </span>
  );
};

export default Badge;
