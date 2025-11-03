"use client";

import { useMemo } from "react";
import { useCurrentAccount, useSuiClientQuery } from "@mysten/dapp-kit";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NFT_PACKAGE_ID } from "@/lib/sui-config";
import { Loader2, ImageIcon } from "lucide-react";
import Image from "next/image";

interface NFT {
  id: string;
  name: string;
  description?: string;
  imageUrl: string;
  objectId: string;
}

export function NftGallery() {
  const account = useCurrentAccount();
  const { data, isPending, error, refetch } = useSuiClientQuery(
    "getOwnedObjects",
    {
      owner: account?.address || "",
      filter: NFT_PACKAGE_ID
        ? {
            StructType: `${NFT_PACKAGE_ID}::nft::NFT`,
          }
        : undefined,
      options: {
        showContent: true,
        showType: true,
        showOwner: true,
      },
    },
    {
      enabled: !!account && !!NFT_PACKAGE_ID,
      refetchInterval: false, // Don't auto-refetch, only on demand
    }
  );

  const nfts = useMemo(() => {
    if (!data?.data) return [];

    return data.data
      .map((obj: any) => {
        if (!obj.data) return null;

        const objectId = obj.data.objectId;
        const content = obj.data.content;
        if (content && "fields" in content && content.fields) {
          const fields = content.fields as {
            name?: string;
            description?: string;
            image_url?: any; // Image URL for wallet/explorer
            id?: { id: string };
          };

          // Extract image URL - wallets/explorers recognize image_url field for media display
          let imageUrl = "";
          
          const urlField = fields.image_url;
          
          if (urlField) {
            if (typeof urlField === "string") {
              imageUrl = urlField;
            } else if (urlField && typeof urlField === "object") {
              // Try different possible serialization formats
              imageUrl =
                urlField.url ||
                urlField.value ||
                (urlField.fields?.url as string) ||
                "";
            }
          }

          return {
            id: objectId,
            name: fields.name || "Unnamed NFT",
            description: fields.description || "",
            imageUrl,
            objectId: fields.id?.id || objectId,
          };
        }
        return null;
      })
      .filter((nft: NFT | null): nft is NFT => nft !== null);
  }, [data]);

  if (!account) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My NFTs</CardTitle>
          <CardDescription>
            Connect your wallet to view your NFTs
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  // Show empty state immediately if no NFTs without loading
  if (!isPending && !error && nfts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My NFTs</CardTitle>
          <CardDescription>You own 0 NFTs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p className="text-base font-medium mb-1">No NFTs found</p>
            <p className="text-sm">Mint your first NFT to get started!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>My NFTs</CardTitle>
        <CardDescription>
          {isPending
            ? "Loading your NFTs..."
            : `You own ${nfts.length} NFT${nfts.length !== 1 ? "s" : ""}`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isPending && nfts.length === 0 && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {error && (
          <div className="p-4 rounded-md bg-destructive/10 text-destructive text-sm">
            Failed to load NFTs: {error.message || "Unknown error"}
          </div>
        )}

        {!isPending && !error && nfts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {nfts.map((nft) => (
              <div
                key={nft.id}
                className="group border rounded-lg overflow-hidden hover:shadow-lg transition-all duration-200 bg-card"
              >
                <div className="aspect-square relative bg-muted overflow-hidden">
                  {nft.imageUrl ? (
                    <Image
                      src={nft.imageUrl}
                      alt={nft.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-200"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-1 line-clamp-1">
                    {nft.name}
                  </h3>
                  {nft.description && (
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                      {nft.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground font-mono break-all">
                    {nft.objectId.slice(0, 16)}...
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
