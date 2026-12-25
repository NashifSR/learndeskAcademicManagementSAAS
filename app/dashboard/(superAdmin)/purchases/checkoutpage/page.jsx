"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import CheckOut from "@/API/ui/(pages)/finance/CheckOut";
import useAssets from "@/API/useAssets";
import usePayment from "@/API/usePayment";
import useAuth from "@/Auth/hooks/useAuth";

const CheckOutPage = () => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);

  // Fetch all user assets without restrictive filters so we can scan all course data
  const { assets = [], loading: assetsLoading } = useAssets();

  // Debug logging
  useEffect(() => {
    console.group("CheckOutPage Debug Info");
    console.log("All Fetched Assets:", assets);
    console.log("Assets Loading:", assetsLoading);
    console.groupEnd();
  }, [assets, assetsLoading]);

  const { initPayment, loading: paymentLoading } = usePayment();

  // Load cart from localStorage
  const syncCart = useCallback(() => {
    try {
      const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
      setCartItems(Array.isArray(storedCart) ? storedCart : []);
    } catch (err) {
      console.error("Failed to load cart:", err);
      setCartItems([]);
    }
  }, []);

  useEffect(() => {
    syncCart();
    window.addEventListener("cartUpdated", syncCart);
    return () => window.removeEventListener("cartUpdated", syncCart);
  }, [syncCart]);

  const handleRemoveItem = (id) => {
    try {
      const updated = cartItems.filter(
        (item) => (item.id || item.courseId || item._id) !== id
      );
      setCartItems(updated);
      localStorage.setItem("cart", JSON.stringify(updated));
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (err) {
      console.error("Failed to remove item:", err);
    }
  };

  /*
   * RESOLVE CART ITEMS AGAINST ALL FETCHED ASSETS
   * Scans all documents and checks inside asset.data.courses 
   * (or falls back to cart metadata if not found in a course array).
   */
  const checkoutItems = useMemo(() => {
    return cartItems
      .map((cartItem) => {
        const targetId = cartItem.id || cartItem.courseId || cartItem._id;
        let matchedCourse = null;

        for (const asset of assets) {
          const courses = asset.data?.courses || [];
          const found = courses.find(
            (c) => c.courseId === targetId || c._id === targetId || c.id === targetId
          );
          if (found) {
            matchedCourse = found;
            break;
          }
        }

        if (matchedCourse) {
          return {
            ...matchedCourse,
            id: matchedCourse.courseId || matchedCourse._id || matchedCourse.id,
            price: Number(matchedCourse.price || 0),
            quantity: Number(cartItem.quantity || 1),
          };
        }

        // Fallback: Use whatever metadata is already stored in the cart item
        return {
          ...cartItem,
          id: targetId,
          title: cartItem.title || cartItem.name || "Course Item",
          price: Number(cartItem.price || 0),
          quantity: Number(cartItem.quantity || 1),
        };
      })
      .filter(Boolean);
  }, [cartItems, assets]);

  // Calculate total amount
  const totalAmount = useMemo(() => {
    return checkoutItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }, [checkoutItems]);

  const handleCheckout = async () => {
    if (!user?.email) {
      alert("Please sign in before proceeding to payment.");
      return;
    }

    if (checkoutItems.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    try {
      const paymentItems = checkoutItems.map((item) => ({
        itemId: item.id,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
      }));

      const customer = {
        name: user?.name || user?.displayName || user?.email?.split("@")[0] || "Student",
        email: user?.email || "",
        phone: user?.phone || "+8801700000000",
        address: user?.address || "Bangladesh",
      };

      const response = await initPayment({
        items: paymentItems,
        origin: "web",
        customer,
        totalAmount,
      });

      if (response?.url) {
        window.location.href = response.url;
      } else {
        alert("Failed to connect to SSLCommerz payment gateway.");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert(
        error.response?.data?.error ||
          error.message ||
          "Something went wrong during checkout."
      );
    }
  };

  return (
    <CheckOut
      items={checkoutItems}
      totalAmount={totalAmount}
      onRemoveItem={handleRemoveItem}
      onCheckout={handleCheckout}
      loading={paymentLoading}
      assetsLoading={assetsLoading}
      rawCartCount={cartItems.length}
    />
  );
};

export default CheckOutPage;