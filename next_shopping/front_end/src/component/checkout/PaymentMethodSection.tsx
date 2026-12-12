"use client";

import React from "react";
import { Button } from "@heroui/react";

export type PaymentMethod = "card" | "transfer" | "easy_pay";

interface PaymentMethodSectionProps {
    value: PaymentMethod;
    onChange: (method: PaymentMethod) => void;
}

const PAYMENT_METHODS: { id: PaymentMethod; label: string }[] = [
    { id: "card", label: "Credit / Debit Card" },
    { id: "easy_pay", label: "Easy Pay" },
    { id: "transfer", label: "Bank Transfer" },
];

export default function PaymentMethodSection({
    value,
    onChange,
}: PaymentMethodSectionProps) {
    return (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 pb-3 border-b border-gray-100">
                Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PAYMENT_METHODS.map((method) => {
                    const active = value === method.id;
                    return (
                        <Button
                            key={method.id}
                            type="button"
                            variant={active ? "primary" : "tertiary"}
                            onPress={() => onChange(method.id)}
                            className={`justify-start font-bold ${
                                active
                                    ? "bg-amber-50 text-amber-800 border border-amber-400"
                                    : "text-gray-600"
                            }`}
                        >
                            {method.label}
                        </Button>
                    );
                })}
            </div>
        </section>
    );
}