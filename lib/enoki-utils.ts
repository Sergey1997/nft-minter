"use client";

import { EnokiClient } from "@mysten/enoki";
import { ENOKI_API_KEY, NFT_PACKAGE_ID } from "./sui-config";
import { fromB64, toB64 } from "@mysten/sui/utils";

/**
 * Creates Enoki client for sponsored transactions
 * NOTE: Using private key client-side is fine for development,
 * but use a backend in production!
 */
export function createEnokiClient(): EnokiClient {
  if (!ENOKI_API_KEY) {
    throw new Error("Enoki API key is not configured");
  }

  return new EnokiClient({
    apiKey: ENOKI_API_KEY,
  });
}

/**
 * Sponsors a transaction using Enoki SDK
 * @param transactionBytes - The transaction bytes from tx.build({ client, onlyTransactionKind: true })
 * @param userAddress - The user's wallet address (sender)
 * @returns Sponsored transaction bytes and digest
 */
export async function sponsorTransactionWithEnoki(
  transactionBytes: Uint8Array,
  userAddress: string
): Promise<{ sponsoredBytes: Uint8Array; digest: string }> {
  const enokiClient = createEnokiClient();

  // Sponsor the transaction
  const sponsored = await enokiClient.createSponsoredTransaction({
    network: "testnet",
    transactionKindBytes: toB64(transactionBytes),
    sender: userAddress,
    allowedMoveCallTargets: [`${NFT_PACKAGE_ID}::nft::mint_to_sender`],
    allowedAddresses: [userAddress],
  });

  return {
    sponsoredBytes: fromB64(sponsored.bytes),
    digest: sponsored.digest,
  };
}

/**
 * Executes a sponsored transaction after user signs it
 * @param digest - The transaction digest from sponsorship
 * @param signature - The signature from the user's wallet
 */
export async function executeSponsoredTransaction(
  digest: string,
  signature: string
): Promise<any> {
  const enokiClient = createEnokiClient();

  const result = await enokiClient.executeSponsoredTransaction({
    digest,
    signature,
  });

  // Verify the transaction was executed
  if (!result || !result.digest) {
    throw new Error("Failed to execute sponsored transaction via Enoki");
  }

  return result;
}
