"use client";

import React from 'react';

interface ProductReviewTabProps {
    productId : string
};

export default function ProductReviewTab({productId} : ProductReviewTabProps) {
    return (
        <div className='space-y-4'>
            <h3 className="text-lg font-bold text-gray-900">Reviews</h3>
            <div className="text-gray-500 text-sm" data-product-id={productId}>
                No Reviews yet.
            </div>
        </div>
    )
}