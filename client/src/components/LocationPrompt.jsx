function LocationPrompt({ status, onRequestLocation }) {
  if (status === 'granted') return null;

  return (
    <div className="card-cartoon bg-cartoon-blue text-white mb-8 animate-bounce-in">
      <div className="text-center">
        <div className="text-6xl mb-4">📍</div>
        
        {status === 'prompt' && (
          <>
            <h2 className="text-3xl font-black mb-2">
              We need your location!
            </h2>
            <p className="text-lg mb-6">
              CheapStop needs your location to find the nearest stores with the best deals.
            </p>
            <button
              onClick={onRequestLocation}
              className="btn-primary bg-white text-cartoon-blue border-white hover:bg-gray-100"
            >
              📍 Enable Location
            </button>
          </>
        )}

        {status === 'requesting' && (
          <>
            <h2 className="text-3xl font-black mb-2">
              Waiting for permission...
            </h2>
            <p className="text-lg">
              Please allow location access in your browser
            </p>
            <div className="loader mx-auto mt-4 border-white border-t-cartoon-blue"></div>
          </>
        )}

        {status === 'denied' && (
          <>
            <h2 className="text-3xl font-black mb-2">
              Location Access Denied
            </h2>
            <p className="text-lg mb-4">
              We can't find stores near you without location access.
            </p>
            <p className="text-sm mb-6">
              Please enable location in your browser settings and try again.
            </p>
            <button
              onClick={onRequestLocation}
              className="btn-primary bg-white text-cartoon-blue border-white hover:bg-gray-100"
            >
              🔄 Try Again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default LocationPrompt;
