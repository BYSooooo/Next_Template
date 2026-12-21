// src/product-review/product-review.service.ts
import {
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

@Injectable()
export class ProductReviewService {
  // 주문 테이블 도입 전까지는 false, 도입 후 true로 전환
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

    // TODO: orders / order_items DDL 추가 후 실제 구매 이력 조회로 교체
    void userId;
    void productId;
    return false;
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
    query: any,
    currentUserId?: string,
  ): Promise<ReviewListResponse> {
    await this.ensureProductExists(productId);

    const from = (query.page - 1) * query.limit;
    const to = from + query.limit - 1;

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
      page: query.page,
      limit: query.limit,
      total,
      averageRating,
      ratingCounts,
      currentUserId: currentUserId ?? null,
    };
  }

  async createReview(
    productId: string,
    userId: string,
    dto: any,
  ): Promise<ProductReviewItem> {
    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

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
        rating: dto.rating,
        title: dto.title.trim(),
        content: dto.content.trim(),
      })
      .select('id, product_id, user_id, rating, title, content, created_at, updated_at')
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
    dto: any,
  ): Promise<ProductReviewItem> {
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
    if (existing.user_id !== userId) {
      throw new ForbiddenException('You can only edit your own review');
    }

    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (dto.rating !== undefined) patch.rating = dto.rating;
    if (dto.title !== undefined) patch.title = dto.title.trim();
    if (dto.content !== undefined) patch.content = dto.content.trim();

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