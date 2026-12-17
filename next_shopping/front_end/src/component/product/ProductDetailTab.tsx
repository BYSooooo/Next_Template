"use client";

import React from 'react';
import { ProductDetailResponse } from '@/lib/api/product/product';

interface ProductDetailTabProps {
    images : ProductDetailResponse["images"];
}

export default function ProductDetailTab({images} : ProductDetailTabProps) {

    const detailImages = images.filter(
        (img) => img.image_type === "GALLERY" || img.image_type === "DETAIL"
    );

    return (
        <div className='space-y-6'>
            <h3 className='text-lg font-bold text-gray-900'>
                Product Details
            </h3>
            {detailImages.length > 0 ? (
                <div className='flex flex-col items-center gap-4'>
                    {detailImages.map((img) => (
                        <img 
                            key={img.id}
                            src={img.image_url}
                            alt="Detail image"
                            className='max-w-full rounded-lg'
                        />
                    ))}
                </div>
            ) : (
                <div className='text-gray-500 text-sm'>No detail images available.</div>
            )}
        </div>
    )
}