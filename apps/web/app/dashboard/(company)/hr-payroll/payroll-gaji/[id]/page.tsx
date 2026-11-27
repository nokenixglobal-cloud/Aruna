import { PayrollRunDetailScreen } from '../screens/PayrollRunDetailScreen';

export default async function PayrollRunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PayrollRunDetailScreen runId={id} />;
}
