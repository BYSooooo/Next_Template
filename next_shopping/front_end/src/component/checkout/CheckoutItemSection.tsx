"use client";

import React from 'react';
import { CartItem } from "@/zustand/useCartStore";

interface CheckoutItemsSectionProps {
    items : CartItem[]
}

export default function CheckoutItemsSection({ items } :  CheckoutItemsSectionProps) {
    return (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 pb-3 border-b border-gray-100">
                Order Items ({items.length})
            </h2>
            <div className="divide-y divide-gray-100">
                {items.map((item) => {
                    const thumb =
                        item.images && item.images.length > 0
                            ? item.images[0].image_url
                            : "https://picsum.photos/seed/fallback/200/200";

                    return (
                        <div
                            key={item.id}
                            className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <img
                                    src={thumb}
                                    alt={item.name}
                                    className="w-14 h-14 rounded-xl object-cover bg-gray-100 shrink-0"
                                />
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-gray-900 truncate">
                                        {item.name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Qty: {item.quantity}
                                        {item.selectedOptionId
                                            ? ` · Option: ${item.selectedOptionId}`
                                            : ""}
                                    </p>
                                </div>
                            </div>

                            <span className="text-sm font-extrabold text-gray-900 shrink-0">
                                ${(item.discounted_price * item.quantity).toLocaleString()}
                            </span>
                        </div>
                    );
                })}
            </div>
        </section>
    )
}