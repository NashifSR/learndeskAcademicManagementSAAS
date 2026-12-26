"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { X, Trash2, ShoppingBag, ArrowRight, Hash } from "lucide-react";
import useAssets from "@/API/useAssets";

// Helper to normalize lean or legacy cart entry IDs
const extractCartId = (entry) =>
  typeof entry === "string" ? entry : entry?.id || entry?.courseId || entry?._id;

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems = [],
  setCartItems,
}) {
  const router = useRouter();

  // Fetch unified education track documents from MongoDB
  const { assets = [], loading: assetsLoading } = useAssets({
    category: "education",
  });

  // Load and normalize cart from LocalStorage when drawer opens
  useEffect(() => {
    if (!isOpen) return;

    try {
      const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const combined = storedCart.reduce((acc, item) => {
        const id = extractCartId(item);
        if (!id) return acc;
        
        const existing = acc.find((i) => extractCartId(i) === id);
        const qty = Number(item.quantity || 1);
        if (existing) {
          existing.quantity += qty;
        } else {
          acc.push({ ...item, id, quantity: qty });
        }
        return acc;
      }, []);

      setCartItems(combined);
    } catch (err) {
      console.error("Failed to parse cart:", err);
    }
  }, [isOpen, setCartItems]);

  // Central helper for updating local state and localStorage
  const updateCart = (newItems) => {
    setCartItems(newItems);
    localStorage.setItem("cart", JSON.stringify(newItems));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const handleIncrease = (id) => {
    const updated = cartItems.map((item) =>
      extractCartId(item) === id ? { ...item, quantity: (item.quantity || 1) + 1 } : item
    );
    updateCart(updated);
  };

  const handleDecrease = (id) => {
    const updated = cartItems
      .map((item) =>
        extractCartId(item) === id ? { ...item, quantity: (item.quantity || 1) - 1 } : item
      )
      .filter((item) => item.quantity > 0);
    updateCart(updated);
  };

  const handleRemove = (id) => {
    updateCart(cartItems.filter((item) => extractCartId(item) !== id));
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    onClose();
    router.push("/dashboard/purchases/checkoutpage");
  };

  if (!isOpen) return null;

  /*
   * MAP LEAN CART ITEMS TO AUTHORITATIVE BACKEND COURSE DATA
   */
  const resolvedCartItems = cartItems
    .map((cartItem) => {
      const targetId = extractCartId(cartItem);
      let matchedCourse = null;

      for (const asset of assets) {
        const courses = asset.data?.courses || [];
        const found = courses.find(
          (c) => c.courseId === targetId || c._id === targetId
        );
        if (found) {
          matchedCourse = found;
          break;
        }
      }

      // Fallback if course data is already embedded in cartItem
      const title = matchedCourse?.title || cartItem.title || cartItem.data?.name || "Training Subject";
      const subjectCode = matchedCourse?.subjectCode || cartItem.subjectCode;
      const price = Number(matchedCourse?.price || cartItem.price || cartItem.data?.amount || 0);

      return {
        id: targetId,
        title,
        subjectCode,
        price,
        quantity: Number(cartItem.quantity || 1),
        semester: matchedCourse?.semester || cartItem.semester,
      };
    })
    .filter(Boolean);

  const subtotal = resolvedCartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-brand-dark/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="flex w-screen max-w-md flex-col bg-brand-card shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-brand-border p-5">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-brand-dark text-white">
                <ShoppingBag size={18} />
                {resolvedCartItems.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-brand-primary ring-2 ring-white" />
                )}
              </div>
              <h2 className="text-base font-bold text-brand-dark">Enrollment Cart</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="rounded-lg p-1.5 text-brand-muted transition hover:bg-brand-bg hover:text-brand-dark"
            >
              <X size={20} />
            </button>
          </div>

          {/* Cart Content */}
          <div className="flex-1 divide-y divide-brand-border overflow-y-auto p-5">
            {assetsLoading ? (
              <div className="flex h-full items-center justify-center py-12 text-center text-sm text-brand-muted">
                Syncing cart with database...
              </div>
            ) : resolvedCartItems.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center text-brand-muted">
                <ShoppingBag size={40} className="mb-3 text-brand-muted/40" />
                <p className="text-sm font-medium text-brand-dark">Your cart is empty</p>
                <p className="mt-1 text-xs text-brand-muted">
                  Browse the Polytechnic catalog and enroll in subjects.
                </p>
              </div>
            ) : (
              resolvedCartItems.map((item, index) => (
                <CartItem
                  key={`${item.id}-${index}`}
                  item={item}
                  onIncrease={handleIncrease}
                  onDecrease={handleDecrease}
                  onRemove={handleRemove}
                />
              ))
            )}
          </div>

          {/* Footer */}
          {resolvedCartItems.length > 0 && (
            <div className="border-t border-brand-border bg-brand-bg/50 p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-brand-muted">
                  Subtotal
                </span>
                <span className="text-xl font-extrabold text-brand-dark">
                  ৳{subtotal.toLocaleString()}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-dark py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-primary"
              >
                <span>Proceed to Secure Checkout</span>
                <ArrowRight size={16} />
              </button>
              <p className="mt-3 text-center text-[11px] text-brand-muted">
                🔒 Verified server pricing • SSLCommerz ready
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Sub-component for individual item rows
function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  const quantity = Number(item.quantity || 0);
  const price = Number(item.price || 0);
  const itemTotal = price * quantity;

  return (
    <div className="flex items-center justify-between py-4">
      <div className="min-w-0 pr-3">
        <div className="flex items-center gap-1.5">
          {item.subjectCode && (
            <span className="inline-flex items-center gap-0.5 rounded bg-brand-dark px-1.5 py-0.5 text-[9px] font-bold text-white">
              <Hash size={9} />
              {item.subjectCode}
            </span>
          )}
          <h3 className="truncate text-sm font-bold text-brand-dark">
            {item.title}
          </h3>
        </div>
        <p className="mt-1 text-xs text-brand-muted">
          {item.semester || "Training Subject"}
        </p>

        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onDecrease(item.id)}
            aria-label={`Decrease quantity`}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-brand-border text-xs font-semibold text-brand-dark transition hover:bg-brand-bg"
          >
            −
          </button>
          <span className="min-w-5 text-center text-xs font-bold text-brand-dark">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => onIncrease(item.id)}
            aria-label={`Increase quantity`}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-brand-border text-xs font-semibold text-brand-dark transition hover:bg-brand-bg"
          >
            +
          </button>
          <span className="ml-1 text-xs text-brand-muted">
            ৳{price.toLocaleString()} each
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="text-sm font-extrabold text-brand-dark">
          ৳{itemTotal.toLocaleString()}
        </span>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label="Remove item"
          className="rounded-lg p-1.5 text-brand-muted transition hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}