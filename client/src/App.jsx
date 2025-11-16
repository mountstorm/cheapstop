import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import SearchBar from './components/SearchBar';
import StoreCard from './components/StoreCard';
import LocationPrompt from './components/LocationPrompt';
import './index.css';

const API_URL = 'http://localhost:3001/api';

function App() {
  const [userLocation, setUserLocation] = useState(null);
  const [searchItems, setSearchItems] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [locationPermission, setLocationPermission] = useState('prompt');
  const [showAbout, setShowAbout] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [cityName, setCityName] = useState('');

  useEffect(() => {
    requestLocation();
  }, []);

  // Get city name from coordinates
  const getCityName = async (lat, lng) => {
    try {
      // Simple reverse geocoding - you can replace with Google API if you have key
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      const city = data.address?.city || data.address?.town || data.address?.village || 'Unknown';
      setCityName(city);
    } catch (err) {
      setCityName('Unknown Location');
    }
  };

  const requestLocation = () => {
    if ('geolocation' in navigator) {
      setLocationPermission('requesting');
      navigator.geolocation.getCurrentPosition(
          (position) => {
            const location = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            };
            setUserLocation(location);
            setLocationPermission('granted');
            getCityName(location.latitude, location.longitude);
            console.log('📍 Location acquired:', location);
          },
          (error) => {
            console.error('❌ Location error:', error);
            setLocationPermission('denied');
            setError('Please enable location services to find stores near you');
          }
      );
    } else {
      setLocationPermission('denied');
      setError('Geolocation is not supported by your browser');
    }
  };

  const handleSearch = async () => {
    if (!userLocation) {
      setError('Please enable location services first');
      return;
    }

    if (!searchItems.trim()) {
      setError('Please enter items to search for');
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const itemsArray = searchItems
          .split(',')
          .map(item => item.trim())
          .filter(item => item.length > 0);

      console.log('🔍 Searching for:', itemsArray);

      const response = await axios.post(`${API_URL}/search`, {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        items: itemsArray
      });

      console.log('✅ Search results:', response.data);
      setResults(response.data);
    } catch (err) {
      console.error('❌ Search error:', err);
      setError(err.response?.data?.message || 'Failed to search stores. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoToStore = useCallback((store) => {
    if (!userLocation) return;

    const origin = `${userLocation.latitude},${userLocation.longitude}`;
    const destination = `${store.latitude},${store.longitude}`;
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;

    window.open(url, '_blank', 'noopener,noreferrer');
  }, [userLocation]);

  const handleLogoClick = () => {
    setResults(null);
    setSearchItems('');
    setError(null);
  };

  return (
      <div className="min-h-screen pb-12 bg-white">
        {/* New Header Layout */}
        <header className="border-b-4 border-black py-4 bg-white">
          <div className="container mx-auto px-4 flex justify-between items-center">

            {/* Left: CheapStop Logo - Clickable */}
            <button
                onClick={handleLogoClick}
                className="flex items-center gap-2 hover:scale-105 transition-transform"
            >
              <div className="text-4xl">🛒</div>
              <h1 className="text-3xl font-black font-display">
                CheapStop
              </h1>
            </button>

            {/* Right: About + Location */}
            <div className="flex items-center gap-4">
              {/* About Button */}
              <button
                  onClick={() => setShowAbout(true)}
                  className="px-4 py-2 border-2 border-black rounded-lg bg-white hover:bg-gray-100 font-bold text-sm transition-all shadow-cartoon"
              >
                ℹ️ About
              </button>

              {/* Current Location - Clickable */}
              {userLocation && (
                  <button
                      onClick={() => setShowLocationPicker(true)}
                      className="text-right hover:bg-gray-50 px-4 py-2 rounded-lg border-2 border-black transition-all shadow-cartoon"
                  >
                    <p className="text-sm font-bold">📍 {cityName || 'Current Location'}</p>
                    <p className="text-xs text-gray-600">
                      {userLocation.latitude.toFixed(2)}°, {userLocation.longitude.toFixed(2)}°
                    </p>
                  </button>
              )}
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 max-w-6xl mb-4">
          {locationPermission !== 'granted' && (
              <LocationPrompt
                  status={locationPermission}
                  onRequestLocation={requestLocation}
              />
          )}

          {locationPermission === 'granted' && (
              <div className="mb-8 mt-8">
                <SearchBar
                    value={searchItems}
                    onChange={setSearchItems}
                    onSearch={handleSearch}
                    loading={loading}
                />
              </div>
          )}

          {error && (
              <div className="mb-8 card-cartoon bg-red-100 border-red-500 animate-bounce-in">
                <p className="text-red-700 font-bold text-center">❌ {error}</p>
              </div>
          )}

          {loading && (
              <div className="flex flex-col items-center justify-center py-12 animate-bounce-in">
                <div className="loader mb-4"></div>
                <p className="text-2xl font-bold text-gray-700">
                  🔍 Finding the best deals...
                </p>
                <p className="text-gray-600 mt-2">
                  Checking stores near you
                </p>
              </div>
          )}

          {results && !loading && (
              <div className="animate-bounce-in">
                {results.bestDeal && (
                    <div className="mb-8 card-cartoon bg-gray-100 border-black">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-2xl font-black text-gray-800 mb-2">
                            🏆 Best Deal Found!
                          </h2>
                          <p className="text-lg font-bold text-gray-700">
                            {results.bestDeal.storeName}
                          </p>
                          <p className="text-gray-600">
                            {results.bestDeal.distanceMiles.toFixed(1)} miles away • ${results.bestDeal.totalPrice.toFixed(2)}
                          </p>
                        </div>
                        <button
                            onClick={() => handleGoToStore(results.bestDeal)}
                            className="btn-primary animate-wiggle"
                        >
                          Go!
                        </button>
                      </div>
                    </div>
                )}

                <div className="mb-6">
                  <h3 className="text-3xl font-black text-gray-800 mb-2">
                    Found {results.totalStores} stores with your items
                  </h3>
                  <p className="text-gray-600 text-lg">
                    Searching for: <span className="font-bold">{results.query}</span>
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.stores.map((store, index) => (
                      <StoreCard
                          key={store.storeId}
                          store={store}
                          onGo={handleGoToStore}
                          isBestDeal={index === 0}
                      />
                  ))}
                </div>
              </div>
          )}

          {!loading && !results && locationPermission === 'granted' && !error && (
              <div className="text-center py-16 animate-bounce-in">
                <div className="text-9xl mb-6">🛒</div>
                <h2 className="text-4xl font-black text-gray-800 mb-4">
                  Ready to save money?
                </h2>
                <p className="text-xl text-gray-600 mb-8">
                  Enter items above and we'll find the cheapest store near you!
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  {['eggs, milk, bread', 'chicken, rice, vegetables', 'coffee, cereal, yogurt'].map((example) => (
                      <button
                          key={example}
                          onClick={() => setSearchItems(example)}
                          className="px-6 py-3 bg-white border-4 border-black font-bold
                           hover:bg-black hover:text-white transition-all shadow-cartoon"
                      >
                        {example}
                      </button>
                  ))}
                </div>
              </div>
          )}
        </div>

        {/* About Modal */}
        {showAbout && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white border-4 border-black rounded-lg p-8 max-w-2xl mx-4 shadow-sketch">
                <div className="text-center">
                  <h2 className="text-3xl font-black mb-6">About CheapStop 🛒</h2>

                  <div className="text-left space-y-6 mb-8">
                    <div>
                      <h3 className="font-black text-xl mb-3 text-gray-800">🎯 Our Mission</h3>
                      <p className="text-gray-700 leading-relaxed">
                        CheapStop exists to solve a real problem faced by millions of students and budget-conscious families every day.
                        We believe that finding affordable groceries shouldn't require hours of research or multiple store visits.
                        Our AI-powered platform instantly compares prices across major retailers to help you save money and time.
                      </p>
                    </div>

                    <div>
                      <h3 className="font-black text-xl mb-3 text-gray-800">👥 Our Team</h3>
                      <p className="text-gray-700 leading-relaxed">
                        Built by international students who live the reality of stretching every dollar.
                        We've experienced firsthand the stress of grocery shopping on a tight budget,
                        visiting multiple stores just to save a few dollars. That personal experience drives our passion
                        to create technology that makes life easier for students and families everywhere.
                      </p>
                    </div>

                    <div>
                      <h3 className="font-black text-xl mb-3 text-gray-800">💡 Why This Project?</h3>
                      <p className="text-gray-700 leading-relaxed">
                        Smart cities should work for everyone, especially those who need it most.
                        By leveraging AI and real-time data, we're democratizing access to the best grocery deals.
                        Every dollar saved on groceries is a dollar that can go toward education, healthcare, or building a better future.
                      </p>
                    </div>

                    <div>
                      <h3 className="font-black text-xl mb-3 text-gray-800">🚀 Emory Hacks 2025</h3>
                      <p className="text-gray-700 leading-relaxed">
                        Proud to compete in the Smart City Track, showcasing how technology can make urban living more
                        affordable and accessible. CheapStop represents our vision of a future where smart cities
                        help residents thrive, not just survive.
                      </p>
                    </div>
                  </div>

                  <button
                      onClick={() => setShowAbout(false)}
                      className="btn-primary"
                  >
                    Back to Shopping! 🛒
                  </button>
                </div>
              </div>
            </div>
        )}

        {/* Location Picker Modal */}
        {showLocationPicker && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white border-4 border-black rounded-lg p-8 max-w-md mx-4 shadow-sketch">
                <div className="text-center">
                  <h2 className="text-2xl font-black mb-4">📍 Change Location</h2>

                  <div className="text-left space-y-4 mb-6">
                    <p className="text-sm text-gray-700">
                      <strong>Current location:</strong> {cityName}
                    </p>
                    <p className="text-xs text-gray-600">
                      Coordinates: {userLocation.latitude.toFixed(4)}°, {userLocation.longitude.toFixed(4)}°
                    </p>

                    <div>
                      <label className="block text-sm font-bold mb-2">Enter new address:</label>
                      <input
                          type="text"
                          placeholder="e.g., 1234 Peachtree St, Atlanta, GA"
                          className="w-full px-3 py-2 border-2 border-black rounded text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                        onClick={() => {
                          requestLocation();
                          setShowLocationPicker(false);
                        }}
                        className="flex-1 px-4 py-2 border-2 border-black rounded bg-gray-100 hover:bg-gray-200 font-bold text-sm"
                    >
                      🔄 Refresh Location
                    </button>
                    <button
                        onClick={() => setShowLocationPicker(false)}
                        className="flex-1 px-4 py-2 border-2 border-black rounded bg-black text-white hover:bg-gray-800 font-bold text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
        )}

        <footer className="mt-8 text-center text-gray-600 border-t-4 border-black pt-4 pb-4">
          <p className="font-bold text-sm">
            Built at Emory Hacks 2025: Smart City Track.
            Disclaimer: WebApp is in testing mode, it is prone to make mistakes.
          </p>
        </footer>
      </div>
  );
}

export default App;