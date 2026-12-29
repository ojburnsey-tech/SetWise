import { LegalPage } from "@/components/legal-page";
import { cancellingText } from "@/lib/legal/cancelling";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/cancelling", "Cancelling and refunds", "How to cancel Setwise Pro or Tutor online, your 14-day right to a full refund, reminders and price changes.");

export default function Cancelling() {
  return <LegalPage title="Cancelling and refunds" lede="How to end Pro or Tutor, and how to get your money back in the first 14 days." source={cancellingText()} />;
}
