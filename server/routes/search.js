import express from 'express';
import { findNearbyStores } from '../services/gemini.js';
import { scrapeStore, calculateTotal } from '../services/scraper.js';

const router = express.Router();

router.post('/search', async (req, res) => {
  try {
    const { latitude, longitude, items } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ 
        error: 'Missing location data',
        message: 'Please enable location services' 
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ 
        error: 'Missing items',
        message: 'Please enter items to search for' 
      });
    }

    console.log(`🔍 Searching for ${items.length} items near (${latitude}, ${longitude})`);

    const stores = await findNearbyStores(latitude, longitude, 10);
    
    if (stores.length === 0) {
      return res.status(404).json({ 
        error: 'No stores found',
        message: 'No stores found in your area' 
      });
    }

    console.log(`📍 Found ${stores.length} stores, starting to scrape...`);

    const scrapePromises = stores.map(async (store) => {
      try {
        const products = await scrapeStore(store, items);
        const totalPrice = calculateTotal(products);

        return {
          storeId: store.chainId,
          storeName: store.chainName,
          address: `${store.address}, ${store.city}, ${store.state} ${store.zipCode}`,
          distanceMiles: store.distanceMiles,
          latitude: store.latitude,
          longitude: store.longitude,
          items: products,
          totalPrice: Math.round(totalPrice * 100) / 100,
          itemsFound: products.filter(p => p.inStock).length
        };
      } catch (error) {
        console.error(`❌ Failed to scrape ${store.chainName}:`, error.message);
        return null;
      }
    });

    const results = await Promise.all(scrapePromises);
    
    const validResults = results
      .filter(r => r !== null && r.itemsFound > 0)
      .sort((a, b) => a.totalPrice - b.totalPrice);

    if (validResults.length === 0) {
      return res.status(404).json({ 
        error: 'No results',
        message: 'Could not find any stores with the requested items' 
      });
    }

    console.log(`✅ Successfully scraped ${validResults.length} stores`);

    res.json({
      query: items.join(', '),
      userLocation: { latitude, longitude },
      totalStores: validResults.length,
      stores: validResults,
      bestDeal: validResults[0],
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Search error:', error);
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
});

router.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    message: 'CheapStop API is running!' 
  });
});

export default router;
