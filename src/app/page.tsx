import prisma from "@/lib/prisma";
import { Suspense } from "react";

async function Users() {
  // for testing purposes. data working fine
  const users = await prisma.item.findMany();

  console.log({ users });
  return <div>page</div>;
}

export default async function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Users />
    </Suspense>
  );
}
