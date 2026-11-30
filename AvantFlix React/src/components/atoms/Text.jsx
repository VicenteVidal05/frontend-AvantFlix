function Text({ variant = "p", children, className = "" }) {
  const Component = variant;

  return <Component className={className}>{children}</Component>;
}

export default Text;
