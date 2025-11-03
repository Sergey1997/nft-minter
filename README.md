# Sui NFT Minter

A modern web application for minting and viewing NFTs on the Sui blockchain. Built with Next.js 16, TypeScript, and shadcn/ui components.

## Features

- 🔗 **Wallet Integration**: Connect your Sui wallet (Sui Wallet, Suiet, etc.)
- 🎨 **Mint NFTs**: Create NFTs with custom name, optional description, and image URL
- 📦 **NFT Gallery**: View all your owned NFTs in a beautiful responsive gallery
- 🌐 **Testnet Support**: All transactions run on Sui testnet
- 💰 **Gas Sponsorship**: Optional Enoki integration for sponsored transactions
- 📱 **Mobile Responsive**: Works seamlessly on desktop and mobile devices

## Prerequisites

- **Node.js** 18+ and **pnpm** (or npm/yarn)
- **Sui CLI** installed ([Install Guide](https://docs.sui.io/guides/developer/getting-started/getting-started))
- A **Sui wallet extension** installed in your browser
  - [Sui Wallet](https://chrome.google.com/webstore/detail/sui-wallet/opcgpfmipidbgpenhmajoajpbobppdil)
  - [Suiet](https://chrome.google.com/webstore/detail/suiet-sui-wallet/khpkpbbcccdmmclmpigdgddabeilkdpd)

## Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Deploy the Move Contract

#### Option A: Using Sui CLI (Recommended)

```bash
cd move
sui move build
sui client publish --gas-budget 100000000 --skip-fetch-latest-git-deps
```

After publishing, copy the `packageId` from the output.

#### Option B: Using Sui IDE

1. Go to [Sui IDE](https://ide.sui.io/)
2. Copy the contents of `move/sources/nft.move`
3. Deploy to testnet
4. Copy the Package ID

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# Required: Your deployed NFT package ID
NEXT_PUBLIC_NFT_PACKAGE_ID=0xYOUR_PACKAGE_ID_HERE

# Optional: Enoki API key for gas sponsorship
NEXT_PUBLIC_ENOKI_API_KEY=your_enoki_private_key
```

**Note**: You can also set a default package ID in `lib/sui-config.ts` if you don't use environment variables.

### 4. Start the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Minting an NFT

1. **Connect Your Wallet**: Click the "Connect Wallet" button in the top right
2. **Fill in NFT Details**:
   - **Name** (required): Enter a name for your NFT
   - **Description** (optional): Add a description
   - **Image URL** (required): Provide a publicly accessible image URL
3. **Mint**: Click "Mint NFT" and approve the transaction in your wallet
4. **View**: Your NFT will appear in the gallery automatically after minting

### Viewing Your NFTs

- All NFTs you own are displayed in the "My NFTs" section
- Each NFT card shows:
  - The image (if URL is valid)
  - Name
  - Description (if provided)
  - Object ID

## Project Structure

```
nft/
├── app/
│   ├── layout.tsx          # Root layout with Sui wallet providers
│   ├── page.tsx            # Main page component
│   └── globals.css         # Global styles
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── wallet-button.tsx   # Wallet connection button
│   ├── mint-nft-form.tsx   # NFT minting form
│   ├── nft-gallery.tsx     # NFT display gallery
│   └── wallet-provider.tsx # Sui dApp Kit providers setup
├── lib/
│   ├── sui-config.ts       # Sui network & Enoki configuration
│   ├── nft-utils.ts        # NFT transaction utilities
│   ├── enoki-utils.ts      # Enoki sponsorship utilities
│   └── utils.ts            # General utilities
└── move/
    ├── Move.toml           # Move package configuration
    └── sources/
        └── nft.move        # NFT Move smart contract
```

## Smart Contract

The Move contract (`move/sources/nft.move`) provides:

- **NFT Struct**: Contains `id`, `name`, `description`, and `image_url`
- **Mint Function**: `mint_to_sender(name, description, image_url)` - Creates and transfers NFT to caller
- **View Functions**: `name()`, `description()`, `image_url()` - Get NFT metadata
- **Events**: Emits `NFTMinted` event when NFT is created

The contract uses:
- `Url` type for `image_url` (recognized by wallets/explorers for media display)
- Sui 2024 edition
- Standard Sui NFT pattern

## Technologies

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Beautiful UI components
- **@mysten/dapp-kit** - Sui wallet integration
- **@mysten/enoki** - Gas sponsorship (optional)
- **@mysten/sui** - Sui SDK
- **Move** - Sui smart contract language

## Gas Sponsorship (Optional)

This project supports Enoki for gas sponsorship, allowing users to mint NFTs without paying gas fees.

### Setup Enoki

1. Get an Enoki API key from [Enoki Dashboard](https://enoki.mystenlabs.com/)
2. Add to `.env.local`:
   ```env
   NEXT_PUBLIC_ENOKI_API_KEY=enoki_private_YOUR_KEY_HERE
   ```
3. Gas will be automatically sponsored for all mint transactions

**Note**: For production, use Enoki with a backend to protect your private API key.

## Troubleshooting

### "NFT Package ID not configured"
- Make sure `NEXT_PUBLIC_NFT_PACKAGE_ID` is set in `.env.local`
- Or check `lib/sui-config.ts` for the default value
- Restart the dev server after adding environment variables

### Wallet not connecting
- Ensure you have a Sui wallet extension installed
- Make sure you're on Sui testnet
- Try refreshing the page

### NFTs not showing
- Verify your package ID is correct
- Check that the contract is deployed on testnet
- Ensure your wallet is connected
- Check browser console for errors

### Transaction fails
- Make sure you have testnet SUI for gas (unless using Enoki)
- Verify the image URL is publicly accessible
- Check that the contract package ID matches your deployment

### Image not displaying
- Ensure the image URL is publicly accessible (no CORS restrictions)
- Check that the URL is valid and returns an image
- Wallets/explorers recognize the `image_url` field automatically

## Building for Production

```bash
pnpm build
pnpm start
```

## Deployment

### Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms

Make sure to:
- Set all `NEXT_PUBLIC_*` environment variables
- Build the project with `pnpm build`
- Serve the `.next` output directory

## License

MIT
