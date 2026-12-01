import type { Metadata } from "next";
import { ReviewSession } from "@/components/review/ReviewSession";

export const metadata: Metadata = {
  title: "Review",
  description: "A short-term review of the Mandarin course.",
};

export default function ReviewPage() {
  return <ReviewSession />;
}
