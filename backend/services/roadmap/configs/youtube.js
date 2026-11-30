import dotenv from "dotenv"
dotenv.config()
import axios from "axios"


const BASE_URL = "https://www.googleapis.com/youtube/v3/search"


const searchVideo = async (topic) => {
  const key = process.env.YOUTUBE_API_KEY?.trim()
  if (!key) return null

  try {
    const { data } = await axios.get(BASE_URL, {
      timeout: 8000,
      params: {
        key,
        part: "snippet",
        q: `${topic} tutorial`,
        maxResults: 1,
        type: "video",
        safeSearch: "moderate",
      },
    })

    const videoId = data.items?.[0]?.id?.videoId
    return typeof videoId === 'string' && /^[\w-]{11}$/.test(videoId)
      ? { url: `https://www.youtube.com/watch?v=${videoId}` }
      : null
  } catch (error) {
    console.warn("YouTube suggestions unavailable:", error.response?.status ?? error.code ?? "request failed")
    return null;

  }
}

export default searchVideo
