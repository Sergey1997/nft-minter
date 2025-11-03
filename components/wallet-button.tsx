"use client";

import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit";

export function WalletButton() {
  return (
    <div>
      <ConnectButton />
    </div>
  );
}
