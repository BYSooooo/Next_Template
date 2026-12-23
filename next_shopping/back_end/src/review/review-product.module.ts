import { Module } from "@nestjs/common";
import { SupabaseModule } from "src/supabase/supabase.module";
import { ProductReviewController } from "./review-product.controller";
import { ProductReviewService } from "./review-product.service";

@Module({
    imports : [SupabaseModule],
    controllers : [ProductReviewController],
    providers : [ProductReviewService],
    exports : [ProductReviewService]
})

export class ProductReviewModule {};