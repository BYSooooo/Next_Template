export interface ProductReviewItem {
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
    items : ProductReviewItem[];
    page : number;
    limit : number;
    total : number;
    averageRating : number;
    ratingCounts : Record<1|2|3|4|5, number>;
    currentUserId : string | null;
}

export interface ReviewEligibilityResponse {
    canReview : boolean;
    hasPurchased : boolean;
    alreadyReviewed : boolean;
}

export type ReviewSort = 'latest' | 'rating_desc' | 'rating_asc';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? '';

export async function getProductReviews(
    productId : string,
    params : { page? : number; limit? : number; sort? : ReviewSort } = {}
) : Promise<ReviewListResponse> {
    const search = new URLSearchParams({
        page : String(params.page ?? 1),
        limit : String(params.limit ?? 10),
        sort : params.sort ?? 'latest'
    });

    const res = await fetch(`${API_BASE}/product/${productId}/reviews?${search.toString()}`, {
        credentials : 'include',
        cache : 'no-store'
    });

    if(!res.ok) {
        throw new Error('Failed to load reviews')
    };

    return res.json()
}

export async function getReviewEligibility(
    productId : string
) : Promise<ReviewEligibilityResponse> {
    const res = await fetch(`${API_BASE}/product/${productId}/reviews/eligibility`, {
        credentials : 'include',
        cache : 'no-store'
    });

    if(res.status === 401) {
        return { canReview : false, hasPurchased : false, alreadyReviewed : false };
    };
    if(!res.ok) {
        throw new Error('Failed to check revew eligibility');
    }
    return res.json();
}

export async function createProductReview(
    productId : string,
    payload : { rating : number;  title : string; content : string}
): Promise<ProductReviewItem> {
    const res = await fetch(`${API_BASE}/product/${productId}/reviews`, {
        method : 'POST',
        headers : { 
            'Content-Type' : 'application/json'
        },
        credentials : 'include',
        body : JSON.stringify(payload)
    });

    const data = await res.json().catch(()=>({}));

    if(!res.ok) {
        throw new Error(data.message ?? 'Failed to create review')
    }
    return data;
}

export async function updateProductReview( 
    productId : string,
    reviewId : string,
    payload : { rating? : number; title? : string; content? : string}
) : Promise<ProductReviewItem> {
    const res = await fetch(`${API_BASE}/product/${productId}/reviews/${reviewId}`, {
        method : 'PATCH'
    })
}

export async function deleteProductReview(
    productId : string,
    reviewId : string
) : Promise<void> {
    const res = await fetch(`${API_BASE}/product/${productId}/reviews/${reviewId}`, {
        method : 'DELETE',
        credentials : 'include'
    });

    const data = await res.json().catch(()=> ({}));

    if(!res.ok) {
        throw new Error(data.message ?? 'Failed to delete review')
    }
}