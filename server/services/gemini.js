import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Use Gemini to find nearby stores based on user location
 * @param {number} latitude - User's latitude
 * @param {number} longitude - User's longitude
 * @param {number} radius - Search radius in miles (default: 10)
 * @returns {Promise<Array>} - Array of nearby stores with details
 */
export async function findNearbyStores(latitude, longitude, radius = 10) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `You are a precise location finder. Given coordinates ${latitude}, ${longitude}, find REAL grocery stores within ${radius} miles.

CRITICAL REQUIREMENTS:
1. Use EXACT real-world store locations with PRECISE coordinates
2. Calculate ACCURATE distances using Haversine formula
3. Include major chains: Walmart, Target, Kroger, Publix, CVS, Walgreens, Costco, Whole Foods, Safeway, Albertsons

Return ONLY valid JSON array:
[
  {
    "chainId": "walmart-[unique-id]",
    "chainName": "Walmart Supercenter",
    "address": "EXACT street address",
    "city": "City",
    "state": "XX",
    "zipCode": "XXXXX",
    "latitude": PRECISE_LAT,
    "longitude": PRECISE_LNG,
    "distanceMiles": ACCURATE_DISTANCE,
    "websiteUrl": "https://www.walmart.com",
    "storeNumber": "actual store number if known"
  }
]

IMPORTANT: 
- Coordinates must be accurate to 4 decimal places minimum
- Distance must be calculated correctly (Haversine)
- Include 6-10 closest stores
- NO approximations - use real locations only`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse JSON from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in Gemini response');
    }

    const stores = JSON.parse(jsonMatch[0]);
    
    // Validate and recalculate distances to ensure accuracy
    const validatedStores = stores.map(store => ({
      ...store,
      distanceMiles: calculateDistance(latitude, longitude, store.latitude, store.longitude)
    })).sort((a, b) => a.distanceMiles - b.distanceMiles);
    
    console.log(`✅ Gemini found ${validatedStores.length} stores, closest is ${validatedStores[0]?.distanceMiles.toFixed(1)} miles away`);
    return validatedStores;

  } catch (error) {
    console.error('❌ Gemini API error:', error.message);
    
    // Fallback to hardcoded stores
    console.log('⚠️ Using fallback store data...');
    return getFallbackStores(latitude, longitude);
  }
}

/**
 * Fallback store data for demo purposes
 */
function getFallbackStores(userLat, userLng) {
  const stores = [
    {
      chainId: 'walmart-atl-midtown',
      chainName: 'Walmart Supercenter',
      address: '1105 Howell Mill Rd NW',
      city: 'Atlanta',
      state: 'GA',
      zipCode: '30318',
      latitude: 33.7890,
      longitude: -84.3946,
      websiteUrl: 'https://www.walmart.com'
    },
    {
      chainId: 'target-atl-buckhead',
      chainName: 'Target',
      address: '3535 Peachtree Rd NE',
      city: 'Atlanta',
      state: 'GA',
      zipCode: '30326',
      latitude: 33.8490,
      longitude: -84.3671,
      websiteUrl: 'https://www.target.com'
    },
    {
      chainId: 'kroger-atl-virginia',
      chainName: 'Kroger',
      address: '725 Ponce De Leon Ave NE',
      city: 'Atlanta',
      state: 'GA',
      zipCode: '30306',
      latitude: 33.7721,
      longitude: -84.3632,
      websiteUrl: 'https://www.kroger.com'
    },
    {
      chainId: 'cvs-atl-downtown',
      chainName: 'CVS Pharmacy',
      address: '300 Peachtree St NE',
      city: 'Atlanta',
      state: 'GA',
      zipCode: '30308',
      latitude: 33.7610,
      longitude: -84.3880,
      websiteUrl: 'https://www.cvs.com'
    },
    {
      chainId: 'walgreens-atl-midtown',
      chainName: 'Walgreens',
      address: '915 Monroe Dr NE',
      city: 'Atlanta',
      state: 'GA',
      zipCode: '30308',
      latitude: 33.7800,
      longitude: -84.3750,
      websiteUrl: 'https://www.walgreens.com'
    },
    {
      chainId: 'publix-atl-ansley',
      chainName: 'Publix Super Market',
      address: '1579 Monroe Dr NE',
      city: 'Atlanta',
      state: 'GA',
      zipCode: '30324',
      latitude: 33.7989,
      longitude: -84.3705,
      websiteUrl: 'https://www.publix.com'
    }
  ];

  // Calculate distances
  return stores.map(store => ({
    ...store,
    distanceMiles: calculateDistance(userLat, userLng, store.latitude, store.longitude)
  })).sort((a, b) => a.distanceMiles - b.distanceMiles);
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 3959; // Earth's radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10; // Round to 1 decimal
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}
