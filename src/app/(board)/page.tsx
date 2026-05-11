import { getBoardData } from "@/modules/board/lib/queries";
import { getSession } from "@/modules/auth/lib/session";
import { AppLayout } from "@/shared/components/AppLayout";
import { Board } from "@/modules/board/components/Board";
import { redirect } from "next/navigation";

export default async function BoardPage() {
  const session = await getSession();
  if (!session.user) {
    redirect("/login");
  }

  const boardData = await getBoardData();

  return (
    <AppLayout user={session.user}>
      <Board initialData={boardData} />
    </AppLayout>
  );
}
