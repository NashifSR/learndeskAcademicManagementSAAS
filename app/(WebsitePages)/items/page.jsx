"use client";

import useAssets from "@/API/useAssets";
import {
    ShoppingCart,
    Check,
} from "lucide-react";
import { useState } from "react";


const Items = () => {

    const {
        assets,
        loading,
        error,
    } = useAssets({
        type: "package",
    });

    const [addedItems, setAddedItems] =
        useState({});



    const handleAddToCart = (item) => {

        const cartItem = {
            id: item._id,
            name: item.data?.name,
            amount: Number(
                item.data?.amount || 0
            ),
            type: item.type,
            quantity: 1,
        };


        const existingCart =
            JSON.parse(
                localStorage.getItem(
                    "cart"
                ) || "[]"
            );


        const existingItem =
            existingCart.find(
                (cartItem) =>
                    cartItem.id ===
                    item._id
            );


        console.log(
            "Item already in cart:",
            existingItem
        );


        const updatedCart = [
            ...existingCart,
            cartItem,
        ];


        localStorage.setItem(
            "cart",
            JSON.stringify(
                updatedCart
            )
        );


        console.log(
            "Cart:",
            updatedCart
        );


        // =====================================================
        // BUTTON FEEDBACK
        // =====================================================

        setAddedItems((prev) => ({
            ...prev,
            [item._id]: true,
        }));


        // Return button to normal
        // after a short delay.

        setTimeout(() => {

            setAddedItems((prev) => ({
                ...prev,
                [item._id]: false,
            }));

        }, 1200);

    };


    if (loading) {

        return (
            <div className="page-container empty-state">
                Loading...
            </div>
        );

    }


    if (error) {

        return (
            <div className="page-container">
                <div className="card error-message">
                    Failed to load packages.
                </div>
            </div>
        );

    }


    return (

        <div className="page-container mx-auto max-w-6xl">

            <div className="page-header">
                <div>
                    <h1 className="page-title">
                        Packages
                    </h1>

                    <p className="page-description">
                        Choose a package that fits your needs.
                    </p>
                </div>
            </div>


            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                {assets.map((item) => {

                    const name =
                        item.data?.name ||
                        "Unnamed Package";

                    const description =
                        item.data?.description ||
                        "";

                    const amount =
                        Number(
                            item.data?.amount || 0
                        );

                    const isAdded =
                        addedItems[
                            item._id
                        ];


                    return (

                        <div
                            key={item._id}
                            className="card flex flex-col"
                        >

                            <div className="flex-1">

                                <h2 className="text-lg font-semibold text-brand-dark">
                                    {name}
                                </h2>

                                <p className="mt-2 text-sm leading-6 text-brand-muted">
                                    {description}
                                </p>

                                <p className="mt-5 text-2xl font-bold text-brand-dark">
                                    BDT {amount.toFixed(2)}
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={() =>
                                    handleAddToCart(
                                        item
                                    )
                                }
                                className={`btn mt-6 w-full transition-all duration-200 ${
                                    isAdded
                                        ? "scale-[0.98] bg-emerald-600 text-white"
                                        : "btn-primary"
                                }`}
                            >

                                {isAdded ? (

                                    <>
                                        <Check
                                            size={16}
                                            className="animate-pulse"
                                        />

                                        Added to Cart
                                    </>

                                ) : (

                                    <>
                                        <ShoppingCart
                                            size={16}
                                        />

                                        Add to Cart
                                    </>

                                )}

                            </button>

                        </div>

                    );

                })}

            </div>

        </div>

    );

};


export default Items;