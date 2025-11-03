module nft::nft;

use sui::object::{Self, UID, ID};
use sui::tx_context::{Self, TxContext};
use sui::transfer;
use sui::event;
use sui::url::{Self, Url};
use std::string::{Self, String};

/// An NFT that can be minted by anybody
public struct NFT has key, store {
    id: UID,
    /// Name for the token
    name: String,
    /// Description of the token (can be empty)
    description: String,
    /// Image URL for wallet/explorer display (wallets recognize this field)
    image_url: Url,
}

// ===== Events =====

/// Emitted when an NFT is minted
public struct NFTMinted has copy, drop {
    // The Object ID of the NFT
    object_id: ID,
    // The creator of the NFT
    creator: address,
    // The name of the NFT
    name: String,
}

// ===== Public view functions =====

/// Get the NFT's `name`
public fun name(nft: &NFT): &String {
    &nft.name
}

/// Get the NFT's `description`
public fun description(nft: &NFT): &String {
    &nft.description
}

/// Get the NFT's `image_url`
public fun image_url(nft: &NFT): &Url {
    &nft.image_url
}

// ===== Entrypoints =====

/// Create a new NFT and transfer it to the transaction sender
/// Description can be empty (pass empty vector<u8>)
#[allow(lint(self_transfer))]
public fun mint_to_sender(
    name: vector<u8>,
    description: vector<u8>,
    image_url: vector<u8>,
    ctx: &mut TxContext,
) {
    let sender = tx_context::sender(ctx);
    let nft = NFT {
        id: object::new(ctx),
        name: string::utf8(name),
        description: string::utf8(description), // Can be empty string
        image_url: url::new_unsafe_from_bytes(image_url),
    };

    let object_id = object::id(&nft);

    event::emit(NFTMinted {
        object_id,
        creator: sender,
        name: nft.name,
    });

    transfer::public_transfer(nft, sender);
}

/// Transfer `nft` to `recipient`
public fun transfer(nft: NFT, recipient: address, _: &mut TxContext) {
    transfer::public_transfer(nft, recipient);
}

/// Update the `description` of `nft` to `new_description`
public fun update_description(
    nft: &mut NFT,
    new_description: vector<u8>,
    _: &mut TxContext,
) {
    nft.description = string::utf8(new_description);
}

