import { Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { SupabaseService } from "src/supabase/supabase.service";

export interface ReviewProductItem {
    id : string;
    product_id : string;
    user_id : string;
    rating : number;
    title : string;
    content : string;
    created_at : string;
    updated_at : string;
}

export interface ReviewListResponse {
    items : ReviewProductItem[];
    page : number;
    limit : number;
    total : number;
    averageRating : number;
    ratingCounts : Record<1|2|3|4|5, number>;
    currentUserId : string | null;
}

@Injectable()
export class ReviewProductService {
    private readonly requirePurchaseHistory = false;

    constructor(private readonly supabaseService : SupabaseService) {};

    private async ensureProductExists(productId : string) : Promise<void> {
        const { data, error } = await this.supabaseService.client
            .from('product')
            .select('id')
            .eq('id', productId)
            .maybeSingle();

        if(error) {
            throw new InternalServerErrorException(`Database Error : ${error.message}`)
        };
        if(!data) {
            throw new NotFoundException('Product not found');
        }
    }

    private async hasPurchasedProduct(
        userId : string,
        productId : string
    ): Promise<boolean> {

        if(!this.requirePurchaseHistory) {
            return true
        }
        void userId;
        void productId;
        return false
    }

    async getEligibility(productId : string, userId? : string) {

    }
}