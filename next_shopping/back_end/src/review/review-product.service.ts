// src/product-review/product-review.service.ts
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { SupabaseService } from 'src/supabase/supabase.service'

export interface ProductReviewItem {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewListResponse {
  items: ProductReviewItem[];
  page: number;
  limit: number;
  total: number;
  averageRating: number;
  ratingCounts: Record<1 | 2 | 3 | 4 | 5, number>;
  currentUserId: string | null;
}

export interface CreateReviewInput {
  rating : number;
  title : string;
  content : string;
}

export interface UpdateReviewInput {
  rating? : number;
  title? : string;
  content? : string;
}

export interface GetReviewsQueryInput {
  page? : number;
  limit? : number;
  sort? : 'latest' | 'rating_desc' | 'rating_asc'
}

@Injectable()
export class ProductReviewService {
  private readonly requirePurchaseHistory = false;

  constructor(private readonly supabaseService: SupabaseService) {}

  private async ensureProductExists(productId: string): Promise<void> {
    const { data, error } = await this.supabaseService.client
      .from('product')
      .select('id')
      .eq('id', productId)
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException(`Database Error: ${error.message}`);
    }
    if (!data) {
      throw new NotFoundException('Product not found');
    }
  }

  private async hasPurchasedProduct(
    userId: string,
    productId: string,
  ): Promise<boolean> {
    if (!this.requirePurchaseHistory) {
      return true;
    }

    void userId;
    void productId;
    return false;
  }

  private validateCreateInput(input : CreateReviewInput) : void {
    const rating = Number(input?.rating);
    
    if(!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new BadRequestException('rating must be an integer between 1 and 5');
    }
    if(!input?.title?.trim()) {
      throw new BadRequestException('title is required');
    }
    if(input.title.trim().length > 120) {
      throw new BadRequestException('title must be 120 characters or less');
    }
    if (!input?.content?.trim()) {
      throw new BadRequestException('content is required');
    }
    if (input.content.trim().length > 2000) {
      throw new BadRequestException('content must be 2000 characters or less');
    }
  } 

  private validateUpdateInput(input: UpdateReviewInput): void {
    if (input.rating !== undefined) {
      const rating = Number(input.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new BadRequestException('rating must be an integer between 1 and 5');
      }
    }
    if (input.title !== undefined) {
      const trimmed = input.title.trim();
      if (!trimmed) {
        throw new BadRequestException('title cannot be empty');
      }
      if (trimmed.length > 120) {
        throw new BadRequestException('title must be 120 characters or less');
      }
    }
    if (input.content !== undefined) {
      const trimmed = input.content.trim();
      if (!trimmed) {
        throw new BadRequestException('content cannot be empty');
      }
      if (trimmed.length > 2000) {
        throw new BadRequestException('content must be 2000 characters or less');
      }
    }
  }



  async getEligibility(productId: string, userId?: string) {
    await this.ensureProductExists(productId);

    if (!userId) {
      return {
        canReview: false,
        hasPurchased: false,
        alreadyReviewed: false,
      };
    }

    const [hasPurchased, existingRes] = await Promise.all([
      this.hasPurchasedProduct(userId, productId),
      this.supabaseService.client
        .from('product_review')
        .select('id')
        .eq('product_id', productId)
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

    if (existingRes.error) {
      throw new InternalServerErrorException(
        `Database Error: ${existingRes.error.message}`,
      );
    }

    const alreadyReviewed = Boolean(existingRes.data);
    return {
      canReview: hasPurchased && !alreadyReviewed,
      hasPurchased,
      alreadyReviewed,
    };
  }

  async getReviews(
    productId: string,
    query: GetReviewsQueryInput,
    currentUserId?: string,
  ): Promise<ReviewListResponse> {
    await this.ensureProductExists(productId);

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
    const sort =
      query.sort === 'rating_desc' || query.sort === 'rating_asc'
        ? query.sort
        : 'latest';
    
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let builder = this.supabaseService.client
      .from('product_review')
      .select('id, product_id, user_id, rating, title, content, created_at, updated_at', {
        count: 'exact',
      })
      .eq('product_id', productId);

    if (query.sort === 'rating_desc') {
      builder = builder
        .order('rating', { ascending: false })
        .order('created_at', { ascending: false });
    } else if (query.sort === 'rating_asc') {
      builder = builder
        .order('rating', { ascending: true })
        .order('created_at', { ascending: false });
    } else {
      builder = builder.order('created_at', { ascending: false });
    }

    const [listRes, ratingsRes] = await Promise.all([
      builder.range(from, to),
      this.supabaseService.client
        .from('product_review')
        .select('rating')
        .eq('product_id', productId),
    ]);

    if (listRes.error) {
      throw new InternalServerErrorException(
        `Database Error: ${listRes.error.message}`,
      );
    }
    if (ratingsRes.error) {
      throw new InternalServerErrorException(
        `Database Error: ${ratingsRes.error.message}`,
      );
    }

    const ratingCounts: Record<1 | 2 | 3 | 4 | 5, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    let ratingSum = 0;
    for (const row of ratingsRes.data ?? []) {
      const r = Number(row.rating) as 1 | 2 | 3 | 4 | 5;
      if (r >= 1 && r <= 5) {
        ratingCounts[r] += 1;
        ratingSum += r;
      }
    }

    const total = listRes.count ?? ratingsRes.data?.length ?? 0;
    const averageRating =
      total > 0 ? Number((ratingSum / total).toFixed(1)) : 0;

    return {
      items: (listRes.data ?? []) as ProductReviewItem[],
      page,
      limit,
      total,
      averageRating,
      ratingCounts,
      currentUserId: currentUserId ?? null,
    };
  }

  async createReview(
    productId: string,
    userId: string,
    body : CreateReviewInput,
  ): Promise<ProductReviewItem> {
    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

    this.validateCreateInput(body);
    await this.ensureProductExists(productId);

    const purchased = await this.hasPurchasedProduct(userId, productId);
    if (!purchased) {
      throw new ForbiddenException(
        'Only customers who purchased this product can write a review',
      );
    }

    const { data, error } = await this.supabaseService.client
      .from('product_review')
      .insert({
        product_id: productId,
        user_id: userId,
        rating : Number(body.rating),
        title: body.title.trim(),
        content: body.content.trim(),
      })
      .select(
        'id, product_id, user_id, rating, title, content, created_at, updated_at'
      )
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new ConflictException('You have already reviewed this product');
      }
      throw new InternalServerErrorException(`Database Error: ${error.message}`);
    }

    return data as ProductReviewItem;
  }

  async updateReview(
    productId: string,
    reviewId: string,
    userId: string,
    body : UpdateReviewInput,
  ): Promise<ProductReviewItem> {

    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

    this.validateUpdateInput(body);

    const { data: existing, error: findError } = await this.supabaseService.client
      .from('product_review')
      .select('id, user_id')
      .eq('id', reviewId)
      .eq('product_id', productId)
      .maybeSingle();

    if (findError) {
      throw new InternalServerErrorException(`Database Error: ${findError.message}`);
    }
    if (!existing) {
      throw new NotFoundException('Review not found');
    }
    if (existing.user_id !== userId) {
      throw new ForbiddenException('You can only edit your own review');
    }

    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (body.rating !== undefined) patch.rating = body.rating;
    if (body.title !== undefined) patch.title = body.title.trim();
    if (body.content !== undefined) patch.content = body.content.trim();

    const { data, error } = await this.supabaseService.client
      .from('product_review')
      .update(patch)
      .eq('id', reviewId)
      .eq('product_id', productId)
      .select('id, product_id, user_id, rating, title, content, created_at, updated_at')
      .single();

    if (error) {
      throw new InternalServerErrorException(`Database Error: ${error.message}`);
    }

    return data as ProductReviewItem;
  }

  async deleteReview(
    productId: string,
    reviewId: string,
    userId: string,
    isAdmin = false,
  ): Promise<{ deleted: boolean; id: string }> {
    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

    const { data: existing, error: findError } = await this.supabaseService.client
      .from('product_review')
      .select('id, user_id')
      .eq('id', reviewId)
      .eq('product_id', productId)
      .maybeSingle();

    if (findError) {
      throw new InternalServerErrorException(`Database Error: ${findError.message}`);
    }
    if (!existing) {
      throw new NotFoundException('Review not found');
    }
    if (!isAdmin && existing.user_id !== userId) {
      throw new ForbiddenException('You can only delete your own review');
    }

    const { error } = await this.supabaseService.client
      .from('product_review')
      .delete()
      .eq('id', reviewId)
      .eq('product_id', productId);

    if (error) {
      throw new InternalServerErrorException(`Database Error: ${error.message}`);
    }

    return { deleted: true, id: reviewId };
  }
}