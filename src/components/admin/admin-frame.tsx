import { WorkspaceFrame } from "@/components/workspace-frame";

export function AdminFrame({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <WorkspaceFrame mode="admin" title={title}>
      {children}
    </WorkspaceFrame>
  );
}
