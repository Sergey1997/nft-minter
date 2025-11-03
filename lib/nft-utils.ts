"use client";

import { Transaction } from "@mysten/sui/transactions";

/**
 * Creates a transaction block for minting an NFT
 * @param packageId - The package ID of your deployed NFT module
 * @param name - Name of the NFT
 * @param imageUrl - URL of the NFT image
 * @param description - Optional description of the NFT (defaults to empty string)
 * @returns Transaction ready to execute
 */
export function createMintNftTransaction(
  packageId: string,
  name: string,
  imageUrl: string,
  description: string = ""
): Transaction {
  const tx = new Transaction();

  // Set gas budget explicitly to avoid dry-run errors
  tx.setGasBudget(100000000);

  // Convert strings to bytes (Move expects vector<u8>)
  const nameBytes = new TextEncoder().encode(name);
  const imageUrlBytes = new TextEncoder().encode(imageUrl);
  const descriptionBytes = new TextEncoder().encode(description);

  // Convert Uint8Array to Array<number> for proper serialization
  const nameBytesArray: number[] = Array.from(nameBytes);
  const imageUrlBytesArray: number[] = Array.from(imageUrlBytes);
  const descriptionBytesArray: number[] = Array.from(descriptionBytes);

  tx.moveCall({
    target: `${packageId}::nft::mint_to_sender`,
    arguments: [
      tx.pure("vector<u8>", nameBytesArray),
      tx.pure("vector<u8>", descriptionBytesArray),
      tx.pure("vector<u8>", imageUrlBytesArray),
    ],
  });

  return tx;
}

/**
 * Fetches all NFTs owned by an address
 * @param client - Sui client instance (from useSuiClient hook)
 * @param ownerAddress - Address of the NFT owner
 * @param packageId - Package ID to filter NFTs
 * @returns Array of NFT objects
 */
export async function fetchOwnedNfts(
  client: any,
  ownerAddress: string,
  packageId: string
) {
  try {
    // Get all objects owned by the address
    const objects = await client.getOwnedObjects({
      owner: ownerAddress,
      filter: {
        StructType: `${packageId}::nft::NFT`,
      },
      options: {
        showContent: true,
        showType: true,
        showOwner: true,
      },
    });

    // Fetch detailed information for each object
    const nftPromises = objects.data.map(async (obj: any) => {
      if (!obj.data) return null;

      const objectId = obj.data.objectId;
      const objectDetails = await client.getObject({
        id: objectId,
        options: {
          showContent: true,
          showType: true,
        },
      });

      if (
        objectDetails.data &&
        "content" in objectDetails.data &&
        objectDetails.data.content &&
        "fields" in objectDetails.data.content
      ) {
        const fields = objectDetails.data.content.fields as {
          name?: string;
          description?: string;
          image_url?: any; // Image URL for wallet/explorer
          id?: { id: string };
        };

        // Extract image URL from image_url field (wallets recognize this)
        const urlField = fields.image_url;
        let imageUrl = "";

        if (urlField) {
          if (typeof urlField === "string") {
            imageUrl = urlField;
          } else if (urlField && typeof urlField === "object") {
            // Try different possible structures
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
    });

    const nfts = await Promise.all(nftPromises);
    return nfts.filter((nft) => nft !== null);
  } catch (error) {
    console.error("Error fetching NFTs:", error);
    return [];
  }
}
