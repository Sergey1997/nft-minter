"use client";

import { useState } from "react";
import {
  useCurrentAccount,
  useSignTransaction,
  useSignAndExecuteTransaction,
  useSuiClient,
  useSuiClientQuery,
} from "@mysten/dapp-kit";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createMintNftTransaction } from "@/lib/nft-utils";
import { NFT_PACKAGE_ID, ENOKI_API_KEY } from "@/lib/sui-config";
import {
  sponsorTransactionWithEnoki,
  executeSponsoredTransaction,
} from "@/lib/enoki-utils";
import { Transaction } from "@mysten/sui/transactions";
import { Loader2 } from "lucide-react";

export function MintNftForm() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isMinting, setIsMinting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const account = useCurrentAccount();
  const { mutateAsync: signTransaction } = useSignTransaction();
  const { mutateAsync: signAndExecuteTransaction } =
    useSignAndExecuteTransaction();
  const client = useSuiClient();
  const queryClient = useQueryClient();

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!account) {
      setError("Please connect your wallet first");
      return;
    }

    if (!name.trim() || !imageUrl.trim()) {
      setError("Name and Image URL are required");
      return;
    }

    if (!NFT_PACKAGE_ID) {
      setError(
        "NFT Package ID not configured. Please set NEXT_PUBLIC_NFT_PACKAGE_ID in .env.local"
      );
      return;
    }

    setIsMinting(true);
    setError(null);
    setSuccess(null);

    try {
      const tx = createMintNftTransaction(
        NFT_PACKAGE_ID,
        name,
        imageUrl,
        description
      );

      // Check if Enoki is configured for gas sponsorship
      const useEnokiSponsorship = ENOKI_API_KEY;

      if (useEnokiSponsorship) {
        // Build transaction bytes as per Enoki docs
        const transactionBytes = await tx.build({
          client,
          onlyTransactionKind: true,
        });

        // Step 1: Sponsor the transaction with Enoki
        const { sponsoredBytes, digest } = await sponsorTransactionWithEnoki(
          transactionBytes,
          account.address
        );

        // Step 2: Create sponsored transaction and get user signature
        const sponsoredTx = Transaction.from(sponsoredBytes);
        const signResult = await signTransaction({
          transaction: sponsoredTx,
        });

        // Get signature from result - handle different possible formats
        let signature: string;
        if (typeof signResult === "string") {
          signature = signResult;
        } else if (signResult && "signature" in signResult) {
          signature = signResult.signature;
        } else {
          throw new Error(
            "Error signing transaction block: Invalid signature format"
          );
        }

        // Step 3: Execute the sponsored transaction via Enoki
        await executeSponsoredTransaction(digest, signature);

        setSuccess(
          `NFT minted successfully! Transaction: ${digest} (Gas sponsored by Enoki)`
        );
      } else {
        // Regular transaction without sponsorship
        const result = await signAndExecuteTransaction({
          transaction: tx,
        });

        setSuccess(`NFT minted successfully! Transaction: ${result.digest}`);
      }

      setName("");
      setDescription("");
      setImageUrl("");

      // Refresh NFT list without page reload
      // Wait a moment for the transaction to be indexed
      setTimeout(() => {
        queryClient.invalidateQueries({
          queryKey: ["sui-client", "getOwnedObjects"],
        });
      }, 1000);
    } catch (err: any) {
      setError(`Minting failed: ${err.message || "Unknown error"}`);
      console.error("Minting error:", err);
    } finally {
      setIsMinting(false);
    }
  };

  if (!account) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Mint Your NFT</CardTitle>
          <CardDescription>
            Connect your wallet to start minting NFTs
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mint Your NFT</CardTitle>
        <CardDescription>
          Enter the name and image URL for your NFT
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleMint} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">NFT Name *</Label>
            <Input
              id="name"
              type="text"
              placeholder="My Awesome NFT"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isMinting}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Input
              id="description"
              type="text"
              placeholder="A brief description of your NFT"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isMinting}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL *</Label>
            <Input
              id="imageUrl"
              type="url"
              placeholder="https://example.com/image.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              disabled={isMinting}
              required
            />
          </div>

          {error && (
            <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-md bg-green-500/10 text-green-600 dark:text-green-400 text-sm">
              {success}
            </div>
          )}

          <Button
            type="submit"
            disabled={isMinting || !name.trim() || !imageUrl.trim()}
            className="w-full"
          >
            {isMinting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Minting...
              </>
            ) : (
              "Mint NFT"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
