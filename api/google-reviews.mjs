const ratingByStar = {ONE:1, TWO:2, THREE:3, FOUR:4, FIVE:5};
let token;
let pendingToken;
let pendingReviews;

async function refreshAccessToken({clientId, clientSecret, refreshToken}) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token'
    }),
    signal: AbortSignal.timeout(6000)
  });
  if (!response.ok) throw new Error('OAuth refresh failed');
  const {access_token, expires_in} = await response.json();
  if (typeof access_token !== 'string' || !access_token) throw new Error('Missing access token');

  token = {
    value: access_token,
    expiresAt: Date.now() + Math.max(0, Number(expires_in) - 60) * 1000
  };
  return token;
}

async function getAccessToken(credentials) {
  if (token?.expiresAt > Date.now()) return token;
  pendingToken ??= refreshAccessToken(credentials).finally(() => { pendingToken = undefined; });
  return pendingToken;
}

async function fetchReviews({accountId, locationId, ...credentials}) {
  const url = new URL(`https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews`);
  url.searchParams.set('pageSize', '8');
  url.searchParams.set('orderBy', 'updateTime desc');
  const currentToken = await getAccessToken(credentials);
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${currentToken.value}`,
      'Accept-Language': 'en'
    },
    signal: AbortSignal.timeout(6000)
  });
  if (response.status === 401 && token === currentToken) token = undefined;
  if (!response.ok) throw new Error('Google reviews request failed');

  const {reviews, averageRating, totalReviewCount} = await response.json();
  if (!Array.isArray(reviews)) throw new Error('Missing reviews list');
  const cards = [];
  for (const review of reviews) {
    const rating = ratingByStar[review?.starRating];
    const text = typeof review?.comment === 'string' ? review.comment.trim() : '';
    if (!Number.isInteger(rating) || !text) continue;
    const author = review.reviewer?.isAnonymous ? '' : review.reviewer?.displayName;
    cards.push({author: typeof author === 'string' ? author : '', rating, text});
  }

  return {
    reviews: cards,
    averageRating: Number.isFinite(averageRating) && averageRating >= 1 && averageRating <= 5 ? averageRating : null,
    totalReviewCount: Number.isSafeInteger(totalReviewCount) && totalReviewCount > 0 ? totalReviewCount : null
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({error: 'method_not_allowed'});
  }

  const {
    GBP_CLIENT_ID: clientId,
    GBP_CLIENT_SECRET: clientSecret,
    GBP_REFRESH_TOKEN: refreshToken,
    GBP_ACCOUNT_ID: accountId,
    GBP_LOCATION_ID: locationId
  } = process.env;
  if (!clientId || !clientSecret || !refreshToken || !/^\d+$/.test(accountId ?? '') || !/^\d+$/.test(locationId ?? '')) {
    return res.status(503).json({error: 'reviews_unavailable'});
  }

  try {
    // Share an active request within this instance without retaining review data.
    pendingReviews ??= fetchReviews({clientId, clientSecret, refreshToken, accountId, locationId})
      .finally(() => { pendingReviews = undefined; });
    return res.status(200).json(await pendingReviews);
  } catch {
    return res.status(502).json({error: 'reviews_unavailable'});
  }
}
