import type { Metadata } from "next";
import { Desk } from "@/components/Desk";

export const metadata: Metadata = { title: "Check readings · Coursepack" };

export default function ReadingsPage() {
  return <Desk />;
}
