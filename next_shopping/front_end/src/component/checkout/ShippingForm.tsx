"use client";

import React from "react";

import {
    FieldError,
    Input,
    Label,
    ListBox,
    Select,
    TextField,
} from "@heroui/react";

export const DELIVERY_MEMO_OPTIONS = [
    "Please leave at the front door.",
    "Please leave with security / front desk.",
    "Call before delivery.",
    "Direct input",
] as const;

interface ShippingFormProps {
    recipientName: string;
    onRecipientNameChange: (value: string) => void;
    phone: string;
    onPhoneChange: (value: string) => void;
    zipCode: string;
    onZipCodeChange: (value: string) => void;
    address: string;
    onAddressChange: (value: string) => void;
    addressDetail: string;
    onAddressDetailChange: (value: string) => void;
    deliveryMemoType: string;
    onDeliveryMemoTypeChange: (value: string) => void;
    customMemo: string;
    onCustomMemoChange: (value: string) => void;
}

export default function ShippingForm({
    recipientName,
    onRecipientNameChange,
    phone,
    onPhoneChange,
    zipCode,
    onZipCodeChange,
    address,
    onAddressChange,
    addressDetail,
    onAddressDetailChange,
    deliveryMemoType,
    onDeliveryMemoTypeChange,
    customMemo,
    onCustomMemoChange,
}: ShippingFormProps) {
    return (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 pb-3 border-b border-gray-100">
                Shipping Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                    name="recipientName"
                    isRequired
                    value={recipientName}
                    onChange={onRecipientNameChange}
                    className="flex flex-col gap-1"
                >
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
                    onChange={onPhoneChange}
                    className="flex flex-col gap-1"
                >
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
                    onChange={onZipCodeChange}
                    className="flex flex-col gap-1"
                >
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
                    onChange={onAddressChange}
                    className="sm:col-span-2 flex flex-col gap-1"
                >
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
                onChange={onAddressDetailChange}
                className="flex flex-col gap-1"
            >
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
                    onChange={(value) => onDeliveryMemoTypeChange(String(value))}
                >
                    <Label className="text-xs font-semibold text-gray-700">
                        Delivery Note
                    </Label>
                    <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                        <ListBox>
                            {DELIVERY_MEMO_OPTIONS.map((option) => (
                                <ListBox.Item
                                    key={option.trim()}
                                    id={option.trim()}
                                    textValue={option}
                                >
                                    {option}
                                    <ListBox.ItemIndicator />
                                </ListBox.Item>
                            ))}
                        </ListBox>
                    </Select.Popover>
                </Select>

                {deliveryMemoType === "Direct input" && (
                    <TextField
                        name="customMemo"
                        value={customMemo}
                        onChange={onCustomMemoChange}
                        className="mt-2 flex flex-col gap-1"
                    >
                        <Label className="text-xs font-semibold text-gray-700">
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
    );
}