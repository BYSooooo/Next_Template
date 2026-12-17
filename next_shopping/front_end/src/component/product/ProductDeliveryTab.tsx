"use client";

import React from "react";

interface ProductDeliveryTabProps {
    deliveryType?: string;
}

export default function ProductDeliveryTab({ deliveryType }: ProductDeliveryTabProps) {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Shipping &amp; Returns</h3>
            <div className="text-sm text-gray-600 space-y-2">
                {deliveryType === "EARLY_MORNING" && (
                    <p className="text-emerald-700 font-semibold">
                        Early Delivery available for eligible orders.
                    </p>
                )}
                <p>
                    <strong>Shipping : </strong>
                    Standard Ground Shipping ($4.99, Free over $50)
                </p>
                <p>
                    <strong>Returns : </strong>
                    30-day money-back guarantee
                </p>
            </div>
        </div>
    );
}