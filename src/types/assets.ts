export type AssetType = 'FUNGIBLE' | 'NFT';

export interface Asset {
    id?: string; // Frontend mapped ID
    name: string;
    type: AssetType;
    image_url: string;
    contract_address: string;
    ticker: string;
    collection_name?: string;
    initial_supply?: string;
    updatedAt: string;
    created_at?: string; // Frontend mapped
}

export interface CreateAssetRequest {
    name: string;
    type: AssetType;
    image_url: string;
    contract_address?: string;
    ticker?: string;
    collection_name?: string;
    initial_supply?: string;
}
