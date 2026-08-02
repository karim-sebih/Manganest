import { Outlet, useLocation, useNavigate, useParams } from "react-router";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function ChapterLayout() {
    const { t } = useTranslation();

    const location = useLocation();
    const navigate = useNavigate();
    const { id } = useParams();

    const state = location.state || {};

    const [openSidebar, setOpenSidebar] = useState(false);
    const [chapters, setChapters] = useState(null);
    const [currentIndex, setCurrentIndex] = useState(null);
    const [mangaId, setMangaId] = useState(state.mangaId || null);
    const [loading, setLoading] = useState(true);

    // lock scroll sidebar
    useEffect(() => {
        document.body.style.overflow = openSidebar ? "hidden" : "auto";
    }, [openSidebar]);

    // Helper : test si chapters "contiennent" un numéro utilisable
    const chaptersHaveNumbers = (chs) => {
        if (!Array.isArray(chs) || chs.length === 0) return false;
        // on cherche au moins un chapitre avec attributes.chapter
        return chs.some((c) => c?.attributes?.chapter != null);
    };

    // Init depuis state (si présent) + recalcul index
    useEffect(() => {
        if (!state.chapters) return;

        const ch = state.chapters;

        setChapters(ch);
        setMangaId(state.mangaId ?? null);

        const idx = ch.findIndex((c) => c?.id === id);
        setCurrentIndex(idx !== -1 ? idx : 0);

        // si on ne trouve pas le format attendu, on force un fetch ensuite
        if (!chaptersHaveNumbers(ch)) {
            setLoading(true);
        } else {
            setLoading(false);
        }
    }, [state.chapters, state.mangaId, id]);

    // Si pas de state.chapters OU pas de numbers => fetch feed Mangadex
    useEffect(() => {
        const shouldFetch =
            !state.chapters || // pas de données
            !chaptersHaveNumbers(state.chapters); // format incompatible

        if (!shouldFetch) return;

        async function fetchData() {
            try {
                setLoading(true);

                let realMangaId = mangaId;

                if (!realMangaId) {
                    const res = await fetch(`https://api.mangadex.org/chapter/${id}`);
                    const data = await res.json();

                    const mangaRel = data.data.relationships.find(
                        (r) => r.type === "manga"
                    );
                    realMangaId = mangaRel?.id;
                    setMangaId(realMangaId);
                }

                const res = await fetch(
                    `https://api.mangadex.org/manga/${realMangaId}/feed?translatedLanguage[]=en&order[chapter]=desc`
                );
                const data = await res.json();

                const chaps = data.data;
                setChapters(chaps);

                const foundIndex = chaps.findIndex((c) => c?.id === id);
                setCurrentIndex(foundIndex !== -1 ? foundIndex : 0);
            } catch (err) {
                console.error("Erreur fetch chapters:", err);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [id, mangaId, state.chapters]);

    if (loading || !chapters || currentIndex === null) {
        return (
            <div className="text-white flex items-center justify-center h-screen">
                {t("chapterLayout.loading")}
            </div>
        );
    }

    const currentChapter = chapters[currentIndex];
    const prevChapter = chapters[currentIndex + 1];
    const nextChapter = chapters[currentIndex - 1];

    return (
        <div className="bg-black min-h-screen text-white">
            {/* NAVBAR */}
            <div className="fixed top-0 left-0 right-0 bg-[#0F172A] p-4 flex justify-between items-center z-30">
                <button onClick={() => navigate(`/manga/${mangaId}`)}>
                    {t("chapterLayout.back")}
                </button>

                <span>
                    {t("chapterLayout.chapter")}{" "}
                    {currentChapter?.attributes?.chapter ?? "?"}
                </span>

                <button onClick={() => setOpenSidebar(!openSidebar)}>☰</button>
            </div>

            {/* OVERLAY */}
            {openSidebar && (
                <div
                    className="fixed inset-0 bg-black/50 z-40"
                    onClick={() => setOpenSidebar(false)}
                />
            )}

            {/* SIDEBAR */}
            <div
                className={`fixed top-0 right-0 h-full w-64 bg-[#020617] z-50 transform transition-transform duration-300
          ${openSidebar ? "translate-x-0" : "translate-x-full"}`}
            >
                <div className="p-4 pt-20">
                    <div className="flex justify-between mb-4">
                        <h2>{t("chapterLayout.chapters")}</h2>
                        <button onClick={() => setOpenSidebar(false)}>✕</button>
                    </div>

                    {/* NAV */}
                    <div className="flex justify-between mb-4">
                        <button
                            disabled={!prevChapter}
                            onClick={() => {
                                if (!prevChapter) return;

                                navigate(`/chapter/${prevChapter.id}`, {
                                    state: { mangaId, chapters, currentIndex: currentIndex + 1 },
                                });

                                setOpenSidebar(false);
                            }}
                            className="px-3 py-2 bg-[#1E293B] rounded disabled:opacity-40"
                        >
                            {t("chapterLayout.prev")}
                        </button>

                        <button
                            disabled={!nextChapter}
                            onClick={() => {
                                if (!nextChapter) return;

                                navigate(`/chapter/${nextChapter.id}`, {
                                    state: { mangaId, chapters, currentIndex: currentIndex - 1 },
                                });

                                setOpenSidebar(false);
                            }}
                            className="px-3 py-2 bg-[#1E293B] rounded disabled:opacity-40"
                        >
                            {t("chapterLayout.next")}
                        </button>
                    </div>

                    {/* LIST */}
                    <div className="overflow-y-auto max-h-[70vh] space-y-2">
                        {chapters.map((chap, i) => (
                            <div
                                key={chap.id}
                                onClick={() => {
                                    navigate(`/chapter/${chap.id}`, {
                                        state: { mangaId, chapters, currentIndex: i },
                                    });
                                    setOpenSidebar(false);
                                }}
                                className={`p-2 rounded cursor-pointer ${i === currentIndex ? "bg-blue-500" : "hover:bg-gray-700"
                                    }`}
                            >
                                {t("chapterLayout.chapter")}{" "}
                                {chap.attributes?.chapter ?? "?"}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="pt-16">
                <Outlet />
            </div>
        </div>
    );
}