"use client";

import { useParams } from "next/navigation";
import MutasiDetailScreen from "../screens/MutasiDetailScreen";

export default function DetailMutasiPage() {
  const params = useParams<{ id: string }>();
  return <MutasiDetailScreen id={params.id} />;
}
