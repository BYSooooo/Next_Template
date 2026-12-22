import { Controller, Get, Param, ParseUUIDPipe, Query, Req } from "@nestjs/common";
import { GetReviewsQueryInput, ProductReviewService } from "./review-product.service";

interface RequestWithUser {
    user? : {
        id : string;
        role? : string;
    }
}

@Controller('product:/productId/reviews')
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
}