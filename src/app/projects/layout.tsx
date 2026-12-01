import type React from "react";

interface ProjectsLayoutProps {
  children: React.ReactNode;
}

const ProjectsLayout: React.FC<ProjectsLayoutProps> = ({ children }) => (
  <main className="relative min-h-screen">{children}</main>
);

export default ProjectsLayout;
