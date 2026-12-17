"use client";

import React from "react";

interface ProductQnaTabProps {
    productId: string;
}

export default function ProductQnaTab({ productId }: ProductQnaTabProps) {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Q&amp;A</h3>
            <div className="text-gray-500 text-sm" data-product-id={productId}>
                No Questions asked yet.
            </div>
        </div>
    );
}