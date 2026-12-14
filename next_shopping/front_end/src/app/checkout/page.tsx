"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Form } from "@heroui/react";
import { useCartStore } from "@/zustand/useCartStore";
import { useToastStore } from "@/zustand/useToastStore";
import ShippingForm, {
    DELIVERY_MEMO_OPTIONS,
} from "@/component/checkout/ShippingForm";
import CheckoutItemsSection from "@/component/checkout/CheckoutItemSection";
import PaymentMethodSection, {
    PaymentMethod,
} from "@/component/checkout/PaymentMethodSection";
import CheckoutSummary from "@/component/checkout/CheckoutSummary";

export default function Page() {
    const router = useRouter();
    const { items, removeItem } = useCartStore();
    const { openToast } = useToastStore();

    const [isMounted, setIsMounted] = React.useState(false);

    const [recipientName, setRecipientName] = React.useState("");
    const [phone, setPhone] = React.useState("");
    const [zipCode, setZipCode] = React.useState("");
    const [address, setAddress] = React.useState("");
    const [addressDetail, setAddressDetail] = React.useState("");
    const [deliveryMemoType, setDeliveryMemoType] = React.useState<string>(
        DELIVERY_MEMO_OPTIONS[0]
    );
    const [customMemo, setCustomMemo] = React.useState("");

    const [paymentMethod, setPaymentMethod] =
        React.useState<PaymentMethod>("card");
    const [agreedTerms, setAgreedTerms] = React.useState(false);
    const [termsError, setTermsError] = React.useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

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

    if (items.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 py-16 px-4">
                <div className="max-w-xl mx-auto">
                    <Card className="bg-white rounded-2xl border border-gray-100 shadow-xs p-8 text-center">
                        <Card.Header className="justify-center">
                            <Card.Title className="text-xl font-bold text-gray-900">
                                No items to checkout
                            </Card.Title>
                        </Card.Header>
                        <Card.Content className="text-sm text-gray-500 mt-2">
                            Your cart is currently empty. Add items before proceeding to
                            checkout.
                        </Card.Content>
                        <Card.Footer className="justify-center mt-6">
                            <Button
                                className="bg-yellow-400 font-bold text-black"
                                onPress={() => router.push("/")}
                            >
                                Go to Shopping
                            </Button>
                        </Card.Footer>
                    </Card>
                </div>
            </div>
        );
    }

    const handleAgreedTermsChange = (checked: boolean) => {
        setAgreedTerms(checked);
        if (checked) setTermsError(null);
    };

    const handleSubmitOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        setTermsError(null);

        if (!recipientName.trim() || !phone.trim() || !address.trim()) {
            openToast({
                title: "Error",
                description: "Please fill in recipient name, phone number, and address.",
                variant: "warning",
            });
            return;
        }

        if (!agreedTerms) {
            setTermsError("Please agree to the order details and payment terms.");
            openToast({
                title: "Error",
                description: "Please agree to the order details and payment terms.",
                variant: "warning",
            });
            return;
        }

        setIsSubmitting(true);

        try {
            const finalMemo =
                deliveryMemoType === "Direct input"
                    ? customMemo.trim()
                    : deliveryMemoType;

            const orderPayload = {
                items: items.map((item) => ({
                    productId: item.id,
                    selectedOptionId: item.selectedOptionId,
                    quantity: item.quantity,
                    unitPrice: item.discounted_price,
                })),
                shipping: {
                    recipientName: recipientName.trim(),
                    phone: phone.trim(),
                    zipCode: zipCode.trim(),
                    address: address.trim(),
                    addressDetail: addressDetail.trim(),
                    memo: finalMemo,
                },
                paymentMethod,
                totalAmount: finalPaymentAmount,
            };

            console.log("Order payload:", orderPayload);

            items.forEach((item) => removeItem(item.id));
            openToast({
                title: "Completed",
                description: "Order Completed",
                variant: "success",
            });
            router.push("/");
        } catch {
            openToast({
                title: "Error",
                description: "Failed to process order. Please try again.",
                variant: "warning",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20 pt-8">
            <Form
                onSubmit={handleSubmitOrder}
                onInvalid={() => {
                    if (!agreedTerms) {
                        setTermsError(
                            "Please agree to the order details and payment terms."
                        );
                    }
                }}
                className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start"
            >
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <ShippingForm
                        recipientName={recipientName}
                        onRecipientNameChange={setRecipientName}
                        phone={phone}
                        onPhoneChange={setPhone}
                        zipCode={zipCode}
                        onZipCodeChange={setZipCode}
                        address={address}
                        onAddressChange={setAddress}
                        addressDetail={addressDetail}
                        onAddressDetailChange={setAddressDetail}
                        deliveryMemoType={deliveryMemoType}
                        onDeliveryMemoTypeChange={setDeliveryMemoType}
                        customMemo={customMemo}
                        onCustomMemoChange={setCustomMemo}
                    />

                    <CheckoutItemsSection items={items} />

                    <PaymentMethodSection
                        value={paymentMethod}
                        onChange={setPaymentMethod}
                    />
                </div>

                <CheckoutSummary
                    totalOriginalPrice={totalOriginalPrice}
                    totalDiscountAmount={totalDiscountAmount}
                    shippingFee={shippingFee}
                    finalPaymentAmount={finalPaymentAmount}
                    agreedTerms={agreedTerms}
                    onAgreedTermsChange={handleAgreedTermsChange}
                    termsError={termsError}
                    isSubmitting={isSubmitting}
                />
            </Form>
        </div>
    );
}