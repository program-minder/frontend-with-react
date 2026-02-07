const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-muted text-muted-foreground',
    primary: 'bg-primary/10 text-primary',
    success: 'status-active',
    warning: 'status-pending',
    danger: 'bg-destructive/10 text-destructive',
    outline: 'border border-border text-foreground',
  };

  return (
    <span className={`status-badge ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
