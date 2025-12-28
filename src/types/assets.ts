export type AssetType = 'FUNGIBLE' | 'NFT';

export interface Asset {
    id: string;
    merchant_id: string;
    name: string;
    type: AssetType;
    image_url: string;
    contract_address?: string;
    ticker?: string;
    collection_name?: string;
    metadata?: Record<string, any>;
    created_at: string;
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
