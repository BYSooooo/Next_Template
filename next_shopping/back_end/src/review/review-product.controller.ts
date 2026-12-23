import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req } from "@nestjs/common";
import { 
    type CreateReviewInput, 
    GetReviewsQueryInput, 
    ProductReviewService, 
    type UpdateReviewInput
} from "./review-product.service";

interface RequestWithUser {
    user? : {
        id : string;
        role? : string;
    }
}

@Controller('product/:productId/reviews')
export class ProductReviewController {
    constructor(private readonly  productReviewService : ProductReviewService) {};

    @Get()
    async getReviews(
        @Param('productId', ParseUUIDPipe) productId : string,
        @Query('page') page? : string,
        @Query('limit') limit? : string,
        @Query('sort') sort? : 'latest' | 'rating_desc' | 'rating_asc',
        @Req() req? : RequestWithUser
    ) {
        const query : GetReviewsQueryInput = {
            page : page ? Number(page) : undefined,
            limit : limit ? Number(limit) : undefined,
            sort
        };

        return await this.productReviewService.getReviews(
            productId, query, req?.user?.id
        )
    }

    @Get('eligibility')
    async getEligibility(
        @Param('productId', ParseUUIDPipe) productId : string,
        @Req() req?: RequestWithUser
    ) {
        return await this.productReviewService.getEligibility(
            productId, req?.user?.id
        )
    }

    @Post()
    async createReview(
        @Param('productId', ParseUUIDPipe) productId : string,
        @Body() body: CreateReviewInput,
        @Req() req?: RequestWithUser
    ) {
        return await this.productReviewService.createReview(
            productId,
            req?.user?.id ?? '',
            body
        )
    }

    @Patch(':reviewId')
    async updateReview(
        @Param('productId', ParseUUIDPipe) productId : string,
        @Param('reviewId', ParseUUIDPipe) reviewId : string,
        @Body() body : UpdateReviewInput,
        @Req() req? : RequestWithUser
    ) {
        return await this.productReviewService.updateReview(
            productId,
            reviewId,
            req?.user?.id ?? '',
            body
        );
    }

    @Delete(':reviewId')
    async deleteReview(
        @Param('productId', ParseUUIDPipe) productId: string,
        @Param('reviewId', ParseUUIDPipe) reviewId: string,
        @Req() req?: RequestWithUser,
    ) {
        return await this.productReviewService.deleteReview(
            productId, reviewId, req?.user?.id ?? '', req?.user?.role === 'ADMIN'
        )
    }
}