'use client';

import { useCartStore } from "@/zustand/useCartStore";
import { useRouter } from "next/navigation";

import React from 'react';

type PaymentMethod = 'card'|'transfer'|'easy_pay';

const DELIVERY_MEMO_OPTIONS = [
    'Please leave at the front door.',
    'Please leave with security / front desk.',
    'Call before delivery.',
    'Direct input'
]

export default function Page(){
    const router = useRouter();
    const { items, removeItem } = useCartStore();

    const [isMounted, setIsMounted] = React.useState(false);

    const [recipientName, setRecipientName] = React.useState('');
    const [phone, setPhone] = React.useState('');
    const [zipCode, setZipCode] = React.useState('');
    const [address, setAddress] = React.useState('');
    const [addressDetail, setAddressDetail] = React.useState('');
    const [deliveryMemoType, setDeliveryMemoType] = React.useState(DELIVERY_MEMO_OPTIONS[0]);
    const [customMemo, setCustomMemo] = React.useState('');

    const [paymentMethod, setPaymentMethod] = React.useState()
    const [agreedTerms, setAgreedTerms] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState<string|null>(null);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    React.useEffect(()=> {
        setIsMounted(true)
    },[])

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            
        </div>
    )

}