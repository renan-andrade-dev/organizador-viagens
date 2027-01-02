import { redirect } from "next/navigation";

// O Diário agora mora em Memórias
export default function Page() {
  redirect("/memorias?aba=diario");
}
