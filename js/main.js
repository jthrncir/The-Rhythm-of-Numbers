const CHANNEL_ID = "UCItin8KxrBzH0W8mltB1HqA";
const MAX_VIDEOS = 5; // Set between 1 and 10

const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const API_URL = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(RSS_URL)}`;

function getThumbnailUrl(video) {
    try {
        const videoId = new URL(video.link).searchParams.get("v");
        if (videoId) {
            return `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
        }
    } catch (_) {
        // Fall back to rss2json's parsed thumbnail if URL parsing fails
    }
    return video.thumbnail || "";
}

async function loadLatestVideos() {
    const listEl = document.getElementById("latest-videos-list");
    if (!listEl) return;

    try {
        const response = await fetch(API_URL);
        const data = await response.json();

        if (!response.ok || data.status !== "ok") {
            throw new Error(data.message || `HTTP error ${response.status}`);
        }

        const videos = (data.items || [])
            .filter((video) => video.link && !video.link.includes("/shorts/"))
            .slice(0, MAX_VIDEOS);

        if (videos.length === 0) {
            throw new Error("No long-form videos found in the latest 15 uploads");
        }

        listEl.innerHTML = "";

        videos.forEach((video) => {
            const link = document.createElement("a");
            link.href = video.link;
            link.title = video.title; // Shows the title on hover without visible text
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.className =
                "group block overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 transition hover:border-slate-700 hover:bg-slate-900";

            const img = document.createElement("img");
            img.src = getThumbnailUrl(video);
            img.alt = video.title;
            img.loading = "lazy";
            img.className =
                "aspect-video w-full object-cover transition duration-300 group-hover:scale-105";

            // Fall back to standard HQ thumbnail if maxresdefault doesn't exist for a video
            img.onerror = () => {
                if (img.src.includes("maxresdefault.jpg")) {
                    img.src = img.src.replace("maxresdefault.jpg", "hqdefault.jpg");
                }
            };

            link.appendChild(img);
            listEl.appendChild(link);
        });
    } catch (error) {
        console.error("Failed to load latest videos:", error);
        listEl.innerHTML = `
      <a href="https://www.youtube.com/channel/${CHANNEL_ID}/videos" target="_blank" rel="noopener noreferrer"
         class="col-span-full block rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-700 hover:bg-slate-900 hover:text-white">
        Watch the latest videos on YouTube &rarr;
      </a>
    `;
    }
}

loadLatestVideos();