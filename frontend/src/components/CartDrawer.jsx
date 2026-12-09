export default function CartDrawer({ cart, cartCount, cartTotal, updateQty, address, setAddress, paymentMethod, setPaymentMethod, handleCheckout, user, onClose }) {
  return (
    <div className="fixed inset-0 z-40 bg-black/40 flex justify-end">
      <div className="bg-white w-full max-w-md h-full p-6 flex flex-col justify-between overflow-y-auto">
        <div>
          <div className="flex items-center justify-between pb-4 border-b">
            <h2 className="text-lg font-bold">Your Cart ({cartCount})</h2>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-900 cursor-pointer">✕</button>
          </div>
          {cart.length === 0 ? (
            <p className="text-slate-500 text-sm mt-8">Your cart is empty.</p>
          ) : (
            <div className="divide-y mt-2">
              {cart.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-slate-500">₹{item.price.toLocaleString('en-IN')} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 rounded bg-slate-100 font-bold cursor-pointer">-</button>
                    <span className="text-sm font-medium w-5 text-center">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 rounded bg-slate-100 font-bold cursor-pointer">+</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="pt-4 border-t space-y-3">
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Delivery Address" className="w-full px-3 py-2 border rounded-lg text-xs" />
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-xs">
              <option value="RAZORPAY">Razorpay Checkout</option>
              <option value="UPI">UPI Instant Pay</option>
              <option value="CARD">Credit / Debit Card</option>
            </select>
            <div className="flex justify-between font-bold text-base">
              <span>Total</span>
              <span>₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            <button onClick={handleCheckout} className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 cursor-pointer">
              {user ? 'Place Order' : 'Sign In to Checkout'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
