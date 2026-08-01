import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { CreateChapter } from "../api/chapter";
import { CreatePages } from "../api/page";
import { useTranslation } from "react-i18next";

export default function CreatorChapter() {
    const { t } = useTranslation();

    const navigate = useNavigate();
    const { mangaId } = useParams();

    const [chapterTitle, setChapterTitle] = useState("");
    const [chapterNumber, setChapterNumber] = useState("");
    const [pages, setPages] = useState([]);

    const [loading, setLoading] = useState(false);

    function handleFiles(e) {
        setPages(Array.from(e.target.files));
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setLoading(true);

            // create chapter
            const chapter = await CreateChapter({
                manga_id: mangaId,
                chapter_number: Number(chapterNumber),
                title: chapterTitle,
            });

            // upload pages
            if (pages.length > 0) {
                const formData = new FormData();

                pages.forEach((file) => {
                    formData.append("pages", file);
                });

                await CreatePages(chapter.id, formData);
            }

            navigate("/creator/dashboard");
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-black text-white flex justify-center items-center">
            <form
                onSubmit={handleSubmit}
                className="bg-[#020617] p-6 rounded w-full max-w-md space-y-4"
            >
                <h1 className="text-xl font-bold">{t("creatorChapter.createTitle")}</h1>

                <input
                    type="text"
                    placeholder={t("creatorChapter.chapterTitlePlaceholder")}
                    value={chapterTitle}
                    onChange={(e) => setChapterTitle(e.target.value)}
                    className="w-full p-2 rounded bg-gray-800"
                    required
                />

                <input
                    type="number"
                    placeholder={t("creatorChapter.chapterNumberPlaceholder")}
                    value={chapterNumber}
                    onChange={(e) => setChapterNumber(e.target.value)}
                    className="w-full p-2 rounded bg-gray-800"
                    required
                />

                <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFiles}
                    className="w-full"
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 p-2 rounded hover:bg-blue-700"
                >
                    {loading ? t("creatorChapter.creating") : t("creatorChapter.createButton")}
                </button>
            </form>
        </div>
    );
}