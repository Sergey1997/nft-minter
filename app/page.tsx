import { WalletButton } from "@/components/wallet-button";
import { MintNftForm } from "@/components/mint-nft-form";
import { NftGallery } from "@/components/nft-gallery";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-black dark:to-zinc-950">
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-7xl">
        {/* Header */}
        <header className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6 mb-6">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-2">
                Mint Your First NFT on Sui
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                Create and manage your NFTs on the Sui blockchain
              </p>
            </div>
            <div className="shrink-0">
              <WalletButton />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-2">
          {/* Mint NFT Section */}
          <div className="order-2 lg:order-1">
            <MintNftForm />
          </div>

          {/* My NFTs Section */}
          <div className="order-1 lg:order-2">
            <NftGallery />
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 sm:mt-12 text-center text-xs sm:text-sm text-muted-foreground">
          <p>All transactions are executed on Sui Testnet</p>
          <p className="mt-1">
            Make sure to deploy your Move contract and set the package ID in
            your environment variables
          </p>
        </div>
      </div>
    </div>
  );
}
