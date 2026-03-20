import { redirect } from "next/navigation";

export default async function TodayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD UTC
  redirect(`/dashboard/${id}/diary/${today}`);
}
