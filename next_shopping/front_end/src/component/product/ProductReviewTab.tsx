"use client";

import { 
    getProductReviews, 
    getReviewEligibility, 
    ReviewEligibilityResponse, 
    ReviewListResponse, 
    ReviewSort } from '@/lib/api/product/review';
import { useToastStore } from '@/zustand/useToastStore';
import React from 'react';

interface ProductReviewTabProps {
    productId : string
};

const RATING_LABELS : Record<1|2|3|4|5, string> = {
    5: '5 ★',
    4: '4 ★',
    3: '3 ★',
    2: '2 ★',
    1: '1 ★'
};

function StarRow({rating} : { rating : number}) {
    return (
        <span 
            className='text-amber-400 text-sm tracking-tight'
            aria-label={`${rating} out of 5`}>
            {'★'.repeat(rating)}
            <span className="text-gray-200">
                {'★'.repeat(Math.max(0, 5 - rating))}
            </span>
        </span>
    )
}

export default function ProductReviewTab({productId} : ProductReviewTabProps) {

    const { openToast} = useToastStore();

    const [reviewsData, setReviewsData] = React.useState<ReviewListResponse | null>(null);
    const [eligibility, setEligibility] = React.useState<ReviewEligibilityResponse | null>(null);
    const [loading, setLoading] = React.useState(true);

    const [page, setPage] = React.useState('1');
    const [sort, setSort] = React.useState<ReviewSort>('latest');
    const limit = 5;

    const [isFormOpen, setisFormOpen] = React.useState(false);
    const [editingId, setEditingId] = React.useState<string|null>(null);
    const [rating, setRating] = React.useState(5);
    const [title, setTitle] = React.useState('');
    const [content, setContent] = React.useState('');
    const [submitting, setSubmitting] = React.useState(false);

    const loadReviews = React.useCallback(
        async(targetPage = page, targetSort = sort) => {
            setLoading(true);

            try {
                const [list, elig] = await Promise.all([
                    getProductReviews(productId, { page : targetPage, limit, sort : targetSort}),
                    getReviewEligibility(productId).catch(()=> null)
                ]);
                setReviewsData(list);
                
            }
        }
    )



    return (
        <div className='space-y-4'>
            <h3 className="text-lg font-bold text-gray-900">Reviews</h3>
            <div className="text-gray-500 text-sm" data-product-id={productId}>
                No Reviews yet.
            </div>
        </div>
    )
}