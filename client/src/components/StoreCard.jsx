function StoreCard({ store, onGo, isBestDeal }) {
  return (
    <div className={`card-cartoon ${isBestDeal ? 'border-cartoon-primary bg-cartoon-accent/20' : 'bg-white'}`}>
      {/* Store Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-2xl font-black text-gray-800 mb-1">
            {store.storeName}
          </h3>
          <p className="text-sm text-gray-600">
            📍 {store.distanceMiles.toFixed(1)} miles away
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {store.address}
          </p>
        </div>
        {isBestDeal && (
          <span className="badge-cartoon bg-cartoon-primary text-white">
            🏆 Best
          </span>
        )}
      </div>

      {/* Items List */}
      <div className="mb-4">
        <h4 className="font-bold text-gray-700 mb-2">Items:</h4>
        <div className="space-y-2">
          {store.items.map((item, index) => (
            <div
              key={index}
              className={`flex justify-between items-center p-2 rounded-lg border-2 ${
                !item.inStock 
                  ? 'bg-red-50 border-red-300' 
                  : item.stockLevel === 'low' 
                  ? 'bg-yellow-50 border-yellow-300'
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-700">
                    {item.inStock ? '✅' : '❌'} {item.name}
                  </span>
                  {item.stockLevel === 'low' && (
                    <span className="text-xs bg-yellow-400 text-black px-2 py-1 rounded-full font-bold border-2 border-black">
                      🔥 LOW STOCK
                    </span>
                  )}
                </div>
                {item.stockMessage && (
                  <p className={`text-xs mt-1 font-medium ${
                    !item.inStock ? 'text-red-600' : 
                    item.stockLevel === 'low' ? 'text-yellow-700' : 
                    'text-green-600'
                  }`}>
                    {item.stockMessage}
                  </p>
                )}
              </div>
              <span className="font-bold text-cartoon-primary ml-2">
                ${item.price.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Total and Action */}
      <div className="flex justify-between items-center pt-4 border-t-4 border-gray-200">
        <div>
          <p className="text-sm text-gray-600">Total Price</p>
          <p className="text-3xl font-black text-cartoon-primary">
            ${store.totalPrice.toFixed(2)}
          </p>
        </div>
        <button
          onClick={() => onGo(store)}
          className="btn-secondary hover:scale-105 transition-transform"
        >
          🗺️ Go!
        </button>
      </div>
    </div>
  );
}

export default StoreCard;
