import { WorkspaceFrame } from "@/components/workspace-frame";

export function DashboardFrame({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <WorkspaceFrame mode="user" title={title}>
      {children}
    </WorkspaceFrame>
  );
}
