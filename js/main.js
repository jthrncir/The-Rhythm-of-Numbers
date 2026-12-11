const CHANNEL_ID = "UCItin8KxrBzH0W8mltB1HqA";
const MAX_VIDEOS = 5; // Set between 1 and 10

const LONG_FORM_PLAYLIST_ID = CHANNEL_ID.replace(/^UC/, "UULF");
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${LONG_FORM_PLAYLIST_ID}`;
const API_URL = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(RSS_URL)}`;

async function loadLatestVideos() {
    const listEl = document.getElementById("latest-videos-list");
    if (!listEl) return;

    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        const videos = (data.items || []).slice(0, MAX_VIDEOS);

        if (videos.length === 0) {
            throw new Error("No videos returned");
        }

        listEl.innerHTML = "";

        videos.forEach((video) => {
            const link = document.createElement("a");
            link.href = video.link;
            link.textContent = video.title;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.className =
                "block rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-700 hover:bg-slate-900 hover:text-white";

            listEl.appendChild(link);
        });
    } catch (error) {
        console.error("Failed to load latest videos:", error);
        listEl.innerHTML = `
      <a href="https://www.youtube.com/channel/${CHANNEL_ID}/videos" target="_blank" rel="noopener noreferrer"
         class="block rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-700 hover:bg-slate-900 hover:text-white">
        Watch the latest videos on YouTube &rarr;
      </a>
    `;
    }
}

loadLatestVideos();