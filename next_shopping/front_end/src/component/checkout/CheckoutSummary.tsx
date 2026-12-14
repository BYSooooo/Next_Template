"use client";

import React from "react";
import { Button, Checkbox } from "@heroui/react";

interface CheckoutSummaryProps {
    totalOriginalPrice: number;
    totalDiscountAmount: number;
    shippingFee: number;
    finalPaymentAmount: number;
    agreedTerms: boolean;
    onAgreedTermsChange: (checked: boolean) => void;
    termsError: string | null;
    isSubmitting: boolean;
}

export default function CheckoutSummary({
    totalOriginalPrice,
    totalDiscountAmount,
    shippingFee,
    finalPaymentAmount,
    agreedTerms,
    onAgreedTermsChange,
    termsError,
    isSubmitting,
}: CheckoutSummaryProps) {
    return (
        <aside className="lg:col-span-1 bg-white shadow-sm rounded-2xl sticky top-6 border border-gray-100 p-6 space-y-5 text-gray-600">
            <h2 className="text-lg font-bold text-yellow-500 pb-3 border-b border-gray-100">
                Payment Summary
            </h2>

            <div className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between">
                    <span>Order Amount</span>
                    <span className="font-semibold text-gray-800">
                        + ${totalOriginalPrice.toLocaleString()}
                    </span>
                </div>
                <div className="flex justify-between">
                    <span>Discount</span>
                    <span className="font-semibold text-amber-600">
                        - ${totalDiscountAmount.toLocaleString()}
                    </span>
                </div>
                <div className="flex justify-between">
                    <span>Shipping Fee</span>
                    <span className="font-semibold text-gray-800">
                        + ${shippingFee.toLocaleString()}
                    </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-dashed border-gray-200 text-base font-bold text-gray-900">
                    <span>Total</span>
                    <span className="text-xl text-amber-600">
                        ${finalPaymentAmount.toLocaleString()}
                    </span>
                </div>
            </div>

            <div className="pt-3 border-t border-gray-100 space-y-1.5">
                <div className="flex items-center gap-2">
                    <Checkbox
                        isSelected={agreedTerms}
                        onChange={onAgreedTermsChange}
                        aria-label="Agree to terms"
                    />
                    <span className="text-xs text-gray-600">
                        I agree to the order details and payment terms.
                    </span>
                </div>

                {termsError && (
                    <p className="text-xs font-semibold text-red-500">
                        {termsError}
                    </p>
                )}
            </div>

            <Button
                type="submit"
                isDisabled={isSubmitting}
                className="bg-yellow-400 w-full font-bold text-black"
            >
                {isSubmitting
                    ? "Processing..."
                    : `Pay $${finalPaymentAmount.toLocaleString()}`}
            </Button>
        </aside>
    );
}