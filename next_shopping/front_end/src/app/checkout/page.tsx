'use client';

import { useCartStore } from "@/zustand/useCartStore";
import { useToastStore } from "@/zustand/useToastStore";
import { Button, Card, Form, Input, Label, TextField, Select, ListBox, Checkbox } from "@heroui/react";
import { useRouter } from "next/navigation";

import React from 'react';
import { FieldError } from "react-aria-components";

type PaymentMethod = 'card' | 'transfer' | 'easy_pay';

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
    const [termsError, setTermsError] = React.useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const { openToast } = useToastStore();

    React.useEffect(() => {
        setIsMounted(true);
    }, []);

    const totalOriginalPrice = items.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
    );
    const totalDiscountedPrice = items.reduce(
        (acc, item) => acc + item.discounted_price * item.quantity,
        0
    );
    const totalDiscountAmount = totalOriginalPrice - totalDiscountedPrice;
    
    const shippingFee =
        totalDiscountedPrice === 0 || totalDiscountedPrice >= 50000 ? 0 : 3000;
    
        const finalPaymentAmount = totalDiscountedPrice + shippingFee;

    if (!isMounted) {
        return <div className="min-h-screen bg-gray-50" />;
    }

    if(items.length === 0) {
        return (
            <div className="min-h-screen bg-gray-500 py-16 px-4">
                <div className="max-w-xl mx-auto">
                    <Card className="bg-white rounded-2xl border border-gray-100 shadow-xs p-8 text-center">
                        <Card.Header className="justify-center">
                            <Card.Title className="text-xl font-bold text-gray-900">
                                No items to checkout
                            </Card.Title>
                        </Card.Header>
                        <Card.Content className="text-sm text-gray-500 mt-2">
                            Your cart is currently empty. Add items before proceeding to checkout.
                        </Card.Content>
                        <Card.Footer className="justify-center mt-6">
                            <Button 
                                className='bg-yellow-400 font-bold text-black'
                                onPress={() => router.push('/')}>
                                Go to Shopping
                            </Button>
                        </Card.Footer>
                    </Card>
                </div>
            </div>
        )
    };

    const handleSubmitOrder = async(e : React.FormEvent) => {
        e.preventDefault();
        
        if(!recipientName.trim() || !phone.trim() || !address.trim()){
            openToast({ title : 'Error', description : 'Please fill in recipient name, and address.', variant : 'warning'})    
            return;
        }

        if(!agreedTerms) {
            openToast({ title : 'Error', description : 'Please agree to the order and payment terms.', variant : 'warning'});
            return;
        }

        setIsSubmitting(true);

        try {
            const finalMemo = deliveryMemoType === 'Direct input' 
                ? customMemo.trim() 
                : deliveryMemoType;
            
            const orderPayload = {
                items : items.map((item)=> ({
                    productId : item.id,
                    selectedOptionId : item.selectedOptionId,
                    quantity : item.quantity,
                    unitPrice : item.discounted_price
                })),
                shipping : {
                    recipientName : recipientName.trim(),
                    phone : phone.trim(),
                    zipCode : zipCode.trim(),
                    address : address.trim(),
                    addressDetail : addressDetail.trim(),
                    memo : finalMemo
                },
                paymentMethod,
                totalAmount : finalPaymentAmount,
            };

            items.forEach((item)=> removeItem(item.id));
            openToast({ title : "Completed", description : 'Order Completed', variant : 'success'})
                
        } catch(error) {
            openToast({ title : 'Error', description : 'Failed to process order. Please try again.', variant : 'warning'})
        } finally {
            setIsSubmitting(false);
        }
    }


    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <header>

            </header>
            <Form
                onSubmit={handleSubmitOrder}
                onInvalid={()=> {
                    if(!agreedTerms) {
                        //..
                    }
                }}
                className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 flex flex-col gap-6">
                    
                    <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-4">
                        <h2 className="text-lg font-bold text-gray-900 pb-3 border-b border-gray-100">
                            Shipping Information
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <TextField 
                                name="recipient Name"
                                isRequired
                                value={recipientName}
                                onChange={setRecipientName}
                                className="flex flex-col gap-1">
                                <Label className="text-xs font-semibold text-gray-700">
                                    Recipient name
                                </Label>
                                <Input 
                                    placeholder="Jane Doe"
                                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                                /> 
                                <FieldError className="text-xs text-red-500">
                                    Recipient name is required.    
                                </FieldError> 
                            </TextField>
                            <TextField
                                name="phone"
                                type="tel"
                                isRequired
                                value={phone}
                                onChange={setPhone}
                                className="flex flex-col gap-1">
                                <Label className="text-xs font-semibold text-gray-700">
                                    Phone Number
                                </Label>
                                <Input 
                                    placeholder="010-1234-1234"
                                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                                />
                                <FieldError className="text-xs text-red-500">
                                    Phone number is required.
                                </FieldError>
                            </TextField>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <TextField
                                name="zipCode"
                                value={zipCode}
                                onChange={setZipCode}
                                className="flex flex-col gap-1">
                                <Label className="text-xs font-semibold text-gray-700">
                                    Postal Code
                                </Label>
                                <Input
                                    placeholder="06236"
                                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                                />
                            </TextField>

                            <TextField 
                                name="address"
                                isRequired
                                value={address}
                                onChange={setAddress}
                                className="sm:col-span-2 flex flex-col gap-1">
                                <Label className="text-xs font-semibold text-gray-700">
                                    Address
                                </Label>
                                <Input
                                    placeholder="Street address"
                                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                                />
                                <FieldError className="text-xs text-red-500">
                                    Address is required.
                                </FieldError>
                            </TextField>
                        </div>

                        <TextField
                            name="addressDetail"
                            value={addressDetail}
                            onChange={setAddressDetail}
                            className="flex flex-col gap-1">
                            <Label className="text-xs font-semibold text-gray-700">
                                Address Detail
                            </Label>
                            <Input 
                                placeholder="Apt, suite, unit, etc."
                                className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                            />
                        </TextField>

                        <div className="flex flex-col gap-1.5">
                            <Select
                                value={deliveryMemoType}
                                onChange={(e)=> setDeliveryMemoType(e.toString())}>
                                <Label className="text-xs font-semibold text-gray-700">
                                    Delivery Note
                                </Label>
                                <Select.Trigger>
                                    <Select.Value />
                                    <Select.Indicator />
                                </Select.Trigger>
                                <Select.Popover>
                                    <ListBox>
                                        {DELIVERY_MEMO_OPTIONS.map((option)=> {
                                            return (
                                                <ListBox.Item
                                                    key={option.trim()} 
                                                    id={option.trim()} textValue={option}>
                                                    {option}
                                                    <ListBox.ItemIndicator />
                                                </ListBox.Item>
                                            )
                                        })}
                                    </ListBox>
                                </Select.Popover>
                            </Select>
                            {deliveryMemoType === 'Direct input' && (
                                <TextField>
                                    <Label className="mt-2 flex flex-col gap-1">
                                        Custom Note
                                    </Label>
                                    <Input 
                                        placeholder="Enter custom note."
                                        className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                                    />
                                </TextField>
                            )}
                        </div>
                    </section>

                    <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-4"> 
                        <h2 className="text-lg font-bold text-gray-900 pb-3 border-b border-gray-100">
                            Order Items ({items.length})
                        </h2>
                        <div className="divide-y divide-gray-100">
                            {items.map((item) => {
                                const thumb =
                                    item.images && item.images.length > 0
                                        ? item.images[0].image_url
                                        : 'https://picsum.photos/seed/fallback/200/200';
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
                                                        : ''}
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
                    <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-4">
                        <h2 className="text-lg font-bold">
                            Payment Method
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {[
                                { id : 'card', label : 'Credit / Debit Card'},
                                { id : 'easy_pay', label : 'Easy Pay'},
                                { id : 'transfer', label : 'Bank Transfer'}
                            ].map((method)=> {
                                const active = paymentMethod === method.id;
                                return (
                                    <Button
                                        key={method.id}
                                        type="button"
                                        variant={active ? 'primary' : 'tertiary'}
                                        onPress={() => setPaymentMethod(method.id as PaymentMethod)}
                                        className={`justify-start font ${
                                            active 
                                                ? 'bg-amber-50 text-amber-800 border border-amber-400' 
                                                : 'text-gray-600'
                                        }`}>
                                        {method.label}
                                    </Button>
                                )
                            })}
                        </div>
                    </section>
                </div>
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
                                onChange={(checked) => {
                                    setAgreedTerms(checked);
                                    if (checked) setTermsError(null);
                                }}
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
            </Form>
        </div>
    )

}