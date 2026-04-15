import { ClientAccountManagement } from "@/components/client-account";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ClientAccountPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <div className="container mx-auto py-6">
      <ClientAccountManagement clientId={id} />
    </div>
  );
}
