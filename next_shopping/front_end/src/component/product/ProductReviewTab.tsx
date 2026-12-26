"use client";

import { 
    getProductReviews, 
    getReviewEligibility, 
    ProductReviewItem, 
    ReviewEligibilityResponse, 
    ReviewListResponse, 
    updateProductReview,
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
                if(elig) setEligibility(elig);

                
            } catch(error) {
                const message = error instanceof Error ? error.message : 'Failed to load reviews'
                openToast({ title : 'Erorr', description : message, variant : 'warning'});

            } finally {
                setLoading(false)
            }
        },
        [openToast, page, productId, sort]
    );

    React.useEffect(()=> {
        loadReviews(page, sort);

    }, [loadReviews, page, sort]);

    const resetForm = () => {
        setEditingId(null);
        setRating(5);
        setTitle('');
        setContent('');
        setisFormOpen(false);
    }

    const handleOpenCreate = () => {
        setEditingId(null);
        setRating(5);
        setTitle('');
        setContent('');
        setisFormOpen(true);
    }

    const handleOpenEdit = (item : ProductReviewItem) => {
        setEditingId(item.id);
        setRating(item.rating);
        setTitle(item.title);
        setContent(item.content);
        setisFormOpen(true);
    }

    const handleSubmit = async(e : React.FormEvent) => {
        e.preventDefault();
        if(!title.trim() || !content.trim()) {
            openToast({
                title : 'Error',
                description : 'Please enter both title and review content',
                variant : 'warning'
            });
            return;
        }

        setSubmitting(true);
        
        try {
            if(editingId) {
                await updateProductReview(productId, editingId, {
                    rating,
                    title : title.trim(),
                    content : content.trim()
                });
                openToast({
                    title : 'Updated',
                    description : 'Review updated.',
                    variant : 'success'
                })
            } else {

            }
        } catch (error) {

        } finally {
            setSubmitting(false)
        }
    }




    return (
        <div className='space-y-4'>
            <h3 className="text-lg font-bold text-gray-900">Reviews</h3>
            <div className="text-gray-500 text-sm" data-product-id={productId}>
                No Reviews yet.
            </div>
        </div>
    )
}