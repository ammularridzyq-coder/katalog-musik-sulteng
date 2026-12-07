// Integrasi server-side: Wikipedia REST API dan iTunes Search API.
async function getJson(url) {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "MusikSultengStudentProject/1.0" },
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok)
      return { tersedia: false, alasan: `HTTP ${response.status}` };
    return { tersedia: true, data: await response.json() };
  } catch (err) {
    return {
      tersedia: false,
      alasan:
        err.name === "TimeoutError"
          ? "Public API timeout"
          : "Public API tidak dapat dihubungi",
    };
  }
}

async function wikipediaMusisi(nama, judulWikipedia) {
  const title = encodeURIComponent(judulWikipedia || nama.replaceAll(" ", "_"));
  const result = await getJson(
    `https://id.wikipedia.org/api/rest_v1/page/summary/${title}`,
  );
  if (!result.tersedia) return result;
  const d = result.data;
  return {
    tersedia: true,
    sumber: "Wikipedia",
    judul: d.title,
    ringkasan: d.extract || null,
    url: d.content_urls?.desktop?.page || null,
  };
}

async function itunesAlbum(judul, namaMusisi) {
  const term = encodeURIComponent(`${judul} ${namaMusisi}`);
  const result = await getJson(
    `https://itunes.apple.com/search?term=${term}&entity=album&limit=5`,
  );
  if (!result.tersedia) return result;
  return {
    tersedia: true,
    sumber: "iTunes Search API",
    hasil: (result.data.results || []).map((x) => ({
      judul: x.collectionName,
      musisi: x.artistName,
      tahun: x.releaseDate?.slice(0, 4),
      url: x.collectionViewUrl,
      artwork: x.artworkUrl100,
    })),
  };
}

module.exports = { wikipediaMusisi, itunesAlbum };
