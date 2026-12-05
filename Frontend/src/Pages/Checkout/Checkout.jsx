import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import "./Checkout.css";
import { AuthContext } from "../../contexts/AuthContextValue";

function Checkout() {
  const navigate = useNavigate();
  const { isLoggedIn, loading: authLoading } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [toast, setToast] = useState(null);
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  const showToast = (message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 1000);
  };

  useEffect(() => {
    if (authLoading) return;

    if (isLoggedIn) {
      async function fetchCart() {
        try {
          const response = await fetch("http://localhost:3000/api/cart", {
            credentials: "include",
          });
          if (!response.ok) {
            throw new Error("Failed to load cart");
          }
          const data = await response.json();
          setCartItems(data || []);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      }

      fetchCart();
      return;
    }

    navigate("/login", {
      state: { returnTo: "/checkout" },
      replace: true,
    });
  }, [authLoading, isLoggedIn, navigate]);

  const handlePayment = async () => {
    setProcessing(true);
    setError(null);

    try {
      if (!isLoggedIn) {
        navigate("/login", {
          state: { returnTo: "/checkout" },
          replace: true,
        });
        return;
      }

      const response = await fetch(
        "http://localhost:3000/api/orders/checkout",
        {
          method: "POST",
          credentials: "include",
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Checkout failed");
      }

      setOrderConfirmation(data.order);
      setCartItems([]);
      setProcessing(false);
      showToast("Simulated order completed", "success");
    } catch (err) {
      setError(err.message || "Payment failed. Please try again.");
      setProcessing(false);
    }
  };

  const formatPrice = (price) => {
    if (price === undefined || price === null || price === "") return "";
    const numberPrice = Number(price);
    if (Number.isNaN(numberPrice)) return price;
    return `$${numberPrice.toFixed(2)}`;
  };

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.quantity || 1),
    0,
  );

  if (loading) {
    return <div className="checkout-page">Loading checkout...</div>;
  }

  if (error) {
    return <div className="checkout-page">Error: {error}</div>;
  }

  if (orderConfirmation) {
    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <h2>Simulated Order Complete</h2>
          <p className="guest-checkout-note">No real payment was processed.</p>
          <div className="checkout-summary">
            <div className="summary-row">
              <span>Order ID:</span>
              <span>#{orderConfirmation.id}</span>
            </div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>{formatPrice(orderConfirmation.total)}</span>
            </div>
          </div>
          <div className="checkout-actions">
            <button
              className="pay-now-btn"
              type="button"
              onClick={() => navigate("/orders")}
            >
              View Orders
            </button>
            <button
              className="back-to-cart-btn"
              type="button"
              onClick={() => navigate("/")}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <h2>Your cart is empty</h2>
          <button
            className="back-to-cart-btn"
            onClick={() => navigate("/cart")}
          >
            Back to Cart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      {toast && (
        <div
          className={`checkout-toast ${toast.type}`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
      <div className="checkout-container">
        <h2>Order Summary</h2>
        <p className="guest-checkout-note">
          Checkout is simulated. No real payment will be processed.
        </p>

        <div className="checkout-items">
          {cartItems.map((item) => (
            <div
              className="checkout-item"
              key={`${item.id}-${item.size || "Unspecified"}`}
            >
              <div className="item-details">
                <span className="item-name">{item.name}</span>
                <span className="item-size">
                  Size: {item.size || "Unspecified"}
                </span>
                <span className="item-qty">Qty: {item.quantity}</span>
              </div>
              <span className="item-total">
                {formatPrice(Number(item.price || 0) * (item.quantity || 1))}
              </span>
            </div>
          ))}
        </div>

        <div className="checkout-summary">
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping:</span>
            <span>FREE</span>
          </div>
          <div className="summary-row total">
            <span>Total:</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
        </div>

        <div className="checkout-actions">
          <button
            className="pay-now-btn"
            onClick={handlePayment}
            disabled={processing}
          >
            {processing ? "Processing..." : "Place Simulated Order"}
          </button>
          <button
            className="back-to-cart-btn"
            onClick={() => navigate("/cart")}
            disabled={processing}
          >
            Back to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
