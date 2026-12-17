async function google(path, payload) {
  const response = await fetch('https://translation.googleapis.com/language/translate/v2'+path, {
    method: 'POST',
    headers: {'Content-Type':'application/json','X-Goog-Api-Key':process.env.TRANSLATION_API_KEY},
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error('Cloud Translation HTTP '+response.status);
  return (await response.json()).data;
}

export async function translateReviews(reviews, previous, manual, request=google) {
  const cache = new Map(previous.filter(r=>r.translation).map(r=>[r.text,r.translation]));
  for (const review of reviews) {
    const q = review.text;
    if (Object.hasOwn(manual,q)) continue;
    if (!cache.has(q)) {
      const detected = await request('/detect',{q});
      const source = detected.detections[0][0]?.language;
      if (!source || source==='und') throw new Error('Unknown review language');
      const translation = {source};
      for (const target of ['es','en']) {
        if (source===target) continue;
        const result = await request('',{q,source,target,format:'text'});
        const text = result.translations[0]?.translatedText;
        if (!text?.trim()) throw new Error('Empty translation');
        translation[target] = text;
      }
      cache.set(q,translation);
    }
    review.translation = cache.get(q);
  }
}
