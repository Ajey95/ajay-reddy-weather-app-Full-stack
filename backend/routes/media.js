const express = require('express');
const router = express.Router();

// Mock YouTube/Map data since we don't have API keys for them in this environment
// In a real app, use Google Maps API and YouTube Data API.

router.get('/:location', async (req, res) => {
    const { location } = req.params;
    const pexelsKey = process.env.PEXELS_API_KEY;
    const mapboxKey = process.env.MAPBOX_API_KEY;

    const { condition, isDay, lat, lon, q, period } = req.query; // 'period' = morning/afternoon/evening/night

    // Reliable Fallbacks
    const FALLBACK_DAY = 'https://assets.mixkit.co/videos/preview/mixkit-clouds-and-blue-sky-2408-large.mp4';
    const FALLBACK_NIGHT = 'https://assets.mixkit.co/videos/preview/mixkit-starry-sky-at-night-8488-large.mp4';

    let videoUrl = (isDay === '1') ? FALLBACK_DAY : FALLBACK_NIGHT;

    // Zoom Earth removed as per user request (issues with embedding).
    // Reverting to Google Maps Satellite View
    let mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(location)}&t=k&z=13&ie=UTF8&iwloc=&output=embed`;

    try {
        if (pexelsKey) {
            const timeOfDay = isDay === '1' ? 'day' : 'night';
            const weatherCondition = condition || '';

            // PRIORITY 0: LLM Optimized Query (e.g. "Delhi foggy morning")
            // PRIORITY 1: City + Weather + Specific Period (e.g. "Paris Rain Morning")
            // PRIORITY 2: City + Specific Period (e.g. "Paris Morning")
            // PRIORITY 3: City Only (e.g. "Tokyo")

            // We'll try a specific search first. Pexels search is decent.
            const attempts = [];
            if (q) attempts.push(q); // Use the LLM's suggested query first!

            const timeDesc = period || timeOfDay; // Use specific period if available

            attempts.push(
                `${location} ${weatherCondition} ${timeDesc}`,
                `${location} ${timeDesc}`,
                `${location} city`
            );

            let foundVideo = false;

            for (const query of attempts) {
                if (foundVideo) break;

                try {
                    const pexelsRes = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape&size=medium`, {
                        headers: { Authorization: pexelsKey }
                    });
                    const pexelsData = await pexelsRes.json();

                    if (pexelsData.videos && pexelsData.videos.length > 0) {
                        const videoFile = pexelsData.videos[0].video_files.find(v => v.quality === 'hd') || pexelsData.videos[0].video_files[0];
                        if (videoFile) {
                            videoUrl = videoFile.link;
                            foundVideo = true;
                        }
                    }
                } catch (err) {
                    // Continue to next attempt
                }
            }

            // If still no video found after city attempts, we fall back to the generic weather video 
            // (which is already set as videoUrl default above, but let's make it specific to the weather condition if we want generic accuracy)
            if (!foundVideo) {
                const genericQuery = `${weatherCondition} ${timeOfDay} sky`;
                const pexelsRes = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(genericQuery)}&per_page=1&orientation=landscape`, {
                    headers: { Authorization: pexelsKey }
                });
                const pexelsData = await pexelsRes.json();
                if (pexelsData.videos && pexelsData.videos.length > 0) {
                    const videoFile = pexelsData.videos[0].video_files.find(v => v.quality === 'hd') || pexelsData.videos[0].video_files[0];
                    if (videoFile) videoUrl = videoFile.link;
                }
            }
        }
    } catch (e) {
        console.error('Media API Error:', e);
    }

    res.json({
        location,
        videoUrl,
        mapEmbedUrl,
        isLive: true // Zoom Earth is "Live" enough
    });
});

module.exports = router;
