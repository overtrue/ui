import { AccountBalances, sampleAccountBalances } from "@/registry/overtrue/account-balances";

export default function AccountBalancesDemo() {
  return <AccountBalances data={sampleAccountBalances} />;
}
