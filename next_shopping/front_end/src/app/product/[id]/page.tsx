"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getProductDetail, ProductDetailResponse } from '@/lib/api/product/product';
import { useCartStore } from '@/zustand/useCartStore';
import { Button } from '@heroui/react';
import { useToastStore } from '@/zustand/useToastStore';
import { routerServerGlobal } from 'next/dist/server/lib/router-utils/router-server-context';

const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function Page() {
    const params = useParams();
    const productId  = params.id as string;
    const router = useRouter();

    const { addItem, clearCart } = useCartStore();
    const { openToast } = useToastStore();

    const [ loading, setLoading ] = React.useState(true); 
    const [ product, setProduct ] = React.useState<ProductDetailResponse | null >(null);
    const [ selectedImage, setSelectedImage ] = React.useState("");
    const [ selectedOptionid, setSelectedOptionId] = React.useState("");
    const [ quantity, setQuantity ] = React.useState<number>(1);
    const [ activeTab, setActiveTab ] = React.useState<'detail' | 'review' | 'qna' | 'delivery'>('detail');

    React.useEffect(()=> {

        if(!productId) return;

        getProductDetail(productId)
            .then((data)=> {
                if(!data) return;

                setProduct(data);
                
                if(data.images && data.images.length > 0) {
                    setSelectedImage(data.images[0].image_url)
                }

                if(data.options && data.options.length > 0) {
                    setSelectedOptionId(data.options[0].id);
                }
            })
            .catch((err) => {
                return console.log(err);
            })
            .finally(()=> {
                setLoading(false)
            })
        },[productId]);

        if(loading) {
            return <div className="p-12 text-center text-gray-500 font-medium">Loading...</div>
        }

        if(!product) {
            return <div className='p-12 text-center text-red-500 font-bold'>Can not found Product Info</div>
        }

        const selectedOption = product.options.find((option)=> option.id === selectedOptionid) || product.options[0];
        const additionalPrice = selectedOption ? selectedOption.additional_price : 0;
        
        const unitPrice = Number(product.discounted_price || product.price) + additionalPrice;
        const totalPrice = unitPrice * quantity;

        const handleQuantityChange = (type: 'plus' | 'minus') => {
            if(type === 'minus' && quantity > 1) {
                setQuantity((prev) => prev - 1);
            } else if (type === 'plus' && quantity < product.stock_quantity) {
                setQuantity((prev) => prev + 1);
            }
        };

        const buildCartProduct = () : ProductDetailResponse => ({
            ...product,
            price : Number(product.price) + additionalPrice,
            discounted_price : unitPrice
        })

        const handleAddToCart = ()=>{
            if(product.stock_quantity <= 0) {
                alert("Out of stock.")
                return;
            }

            const itemToAdd : ProductDetailResponse = {
                ...product,
                price : Number(product.price) + additionalPrice,
                discounted_price : unitPrice
            };

            openToast({
                title : 'Success',
                description : 'add the product to cart successfully.',
                variant : 'success'
            })

            addItem(itemToAdd, quantity, selectedOption?.id);
        }

        const handleBuyNow = ()=> {
            if(product.stock_quantity <= 0) {
                openToast({
                    title : "Out of stock",
                    variant : 'warning',
                    description : "This product is out of stock and cannot be purchased."
                })
                return;
            }
            clearCart();
            const itmeToAdd = buildCartProduct();

            addItem(itmeToAdd, quantity, selectedOption?.id);
            router.push("/checkout")

        }

        return (
            <div className='max-w-6xl mx-auto px-4 py-8 text-gray-800 font-sans'>
                <nav className='text-xs text-gray-500 mb-6 flex items-center gap-2'>
                    {product.category_path.map((cat, idx)=> (
                        <React.Fragment key={cat.id}>
                            { idx > 0 && <span>&gt;</span>}
                            <span className={idx === product.category_path.length - 1 ? 'font-bold text-gray-800' : '' }>
                                {cat.name}
                            </span>
                        </React.Fragment>
                    ))}
                </nav>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-10 mb-16'>
                    <div className='space-y-4'>
                        <div className='w-full aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200'>
                            {selectedImage ? (
                                <img 
                                    src={selectedImage}
                                    alt={product.name}
                                    className='w-full h-full object-cover'
                                />
                            ) : (
                                <div className='w-full h-full flex items-center justify-center text-gray-400'>
                                    No Image
                                </div>  
                            )}
                        </div>

                        {product.images.length > 1 && (
                            <div className='flex gap-2 overflow-x-auto pb-2'>
                                {product.images.map((image)=> (
                                    <button 
                                        key={image.id}
                                        onClick={()=> setSelectedImage(image.image_url)}
                                        className={`w-20 h-20 rounded-md overflow-hidden border-2 shrink-0 ${
                                            selectedImage === image.image_url ? 'border-black' : 'border-gray-200'
                                        }`}
                                        >
                                        <img 
                                            src={image.image_url}
                                            alt="Thumbnail"
                                            className='w-full h-full object-cover'/>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className='flex flex-col justify-between'>
                        <div className='space-y-4'>
                            {product.delivery_type === 'EARLY_MORNING' && (
                                <span className='inline-block bg-green-100 text-green-800 text-xs font-bold px-2.5 py-1 rounded'>
                                    Early Delivery
                                </span>
                            )}
                            <div className='text-2xl font-bold text-gray-900'>
                                {product.name}
                            </div>

                            <div className='border-b border-gray-100 pb-4'>
                                <div className='flex items-baseline gap-2'>
                                    {product.discount_rate > 0 && (
                                        <span className="text-2xl font-extrabold text-red-500">
                                            {product.discount_rate}% OFF
                                        </span>
                                    )}
                                    <span className='text-3xl font-extrabold text-gray-900'>
                                        {formatCurrency(unitPrice)}
                                    </span>
                                    {product.discount_rate > 0 && (
                                        <span className='text-sm text-gray-400 line-through'>
                                            {formatCurrency(Number(product.price) + additionalPrice)}
                                        </span>
                                    )}
                                </div>
                            </div>

                            { product.origin && (
                                <div className='text-xs text-gray-500'>
                                    Country of Origin : <span className='font-medium text-gray-700'> 
                                        {product.origin}
                                    </span>
                                </div>
                            )}

                            { product.options && product.options.length > 0 && (
                                <div className='space-y-2 pt-2'>
                                    <label className='block text-sm font-semibold text-gray-700'>Select</label>
                                    <select
                                        value={selectedOptionid}
                                        onChange={(e)=> setSelectedOptionId(e.target.value)}
                                        className='w-full p-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2'>
                                        {product.options.map((option)=> (
                                            <option key={option.id} value={option.id}>
                                                {option.option_name}
                                                { Number(option.additional_price) > 0 
                                                    ? ` (+${formatCurrency(Number(option.additional_price))})`
                                                    : ''
                                                }

                                            </option>
                                        ))}

                                    </select>
                                </div>
                            )}

                            <div className='flex items-center justify-between pt-4 border-t border-gray-100'>
                                <span className='text-sm font-semibold text-gray-700'>
                                    EA
                                </span>
                                <div className='flex items-center border border-gray-300 rounded-lg overflow-hidden'>
                                    <button 
                                        onClick={()=> handleQuantityChange('minus')}
                                        className='px-3 py-1.5 bg-gray-50 text-gray-600 hover:bg-gray-100 font-bold'>
                                            -
                                    </button>
                                    <span className='px-4 text-sm font-medium'>
                                        {quantity}
                                    </span>
                                    <button
                                        onClick={() => handleQuantityChange('plus')}
                                        className="px-3 py-1.5 bg-gray-50 text-gray-600 hover:bg-gray-100 font-bold">
                                            +
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className='space-y-4 pt-6 border-t border-gray-200 mt-6'>
                            <div className='flex justify-between items-end'>
                                <span className='text-sm font-semibold text-gray-600'>
                                    Total Price
                                </span>
                                <span className='text-2xl font-black text-black'>
                                    {formatCurrency(totalPrice)}
                                </span>
                            </div>
                            <div className='grid grid-cols-2 gap-3'>
                                <Button 
                                    variant='outline'
                                    size='lg'
                                    onPress={()=>handleAddToCart()}
                                    className='w-full py-4 border border-black text-black font-bold rounded-lg hover:bg-gray-50 transition'>
                                    Add to Cart    
                                </Button>
                                <Button
                                    size='lg'
                                    onPress={()=>handleBuyNow()} 
                                    className='w-full py-4 bg-black text-white font-bold rounded-lg hover:bg-gray-800 transition'>
                                    Buy now
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className='border-b border-gray-200 mb-8'>
                    <div className='flex gap-8 text-sm font-semibold'>
                        {[
                            { key : "detail",   label : 'Details'  },
                            { key : "review",   label : 'Reviews'  },
                            { key : "qna",      label : 'Q&A'     },
                            { key : "delivery", label : 'Shipping & Returns'}
                        ].map((tab)=> (
                            <button
                                key={tab.key}
                                onClick={()=> setActiveTab(tab.key as any)}
                                className={
                                    `pb-4 border-b-2 transition-colors 
                                    ${activeTab === tab.key
                                        ? 'border-black text-black' 
                                        : 'border-transparent text-gray-400 hover:text-gray-600'
                                    }`}>
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="min-h-75">
                    { activeTab === "detail" && (
                        <div className='space-y-6'>
                            <h3 className='text-lg font-bold'>Product Details</h3>
                            <div className='flex flex-col items-center gap-4'>
                                {product.images
                                    .filter((img)=> img.image_type === 'GALLERY' || img.image_type === 'DETAIL')
                                    .map((img)=> (
                                        <img
                                            key={img.id}
                                            src={img.image_url}
                                            alt='Detail image'
                                            className='max-w-full rounded-lg'>
                                        </img>
                                    ))}
                            </div>
                        </div>
                    )}
                    {activeTab === 'review' && <div className="text-gray-500">No Reviews yet.</div>}
                    {activeTab === 'qna' && <div className="text-gray-500">No Questions asked yet.</div>}
                    {activeTab === 'delivery' && (
                        <div className="text-sm text-gray-600 space-y-2">
                            <p>
                                <strong>Shipping : </strong> 
                                    Standard Ground Shipping ($4.99, Free over $50)
                            </p>
                            <p>
                                <strong>Returns : </strong>
                                    30-day money-back gaurantee
                            </p>
                        </div>
                    )}
                </div>
            </div>
        )

}