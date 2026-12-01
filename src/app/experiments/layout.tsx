import type React from "react";

interface ExperimentsLayoutProps {
  children: React.ReactNode;
}

const ExperimentsLayout: React.FC<ExperimentsLayoutProps> = ({ children }) => (
  <main className="relative min-h-screen">{children}</main>
);

export default ExperimentsLayout;
