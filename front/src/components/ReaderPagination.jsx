import { useTranslation } from "react-i18next";

export default function ReaderPagination({ prevChapter, nextChapter, navigate }) {
    const { t } = useTranslation();

    return (
        <div className="flex gap-6 my-10">
            <button
                disabled={!prevChapter}
                onClick={() => navigate(`/reader/${prevChapter.id}`)}
                className="px-6 py-3 bg-[#1E293B] rounded disabled:opacity-40"
            >
                ← {t("readerPagination.prev")}
            </button>

            <button
                disabled={!nextChapter}
                onClick={() => navigate(`/reader/${nextChapter.id}`)}
                className="px-6 py-3 bg-[#1E293B] rounded disabled:opacity-40"
            >
                {t("readerPagination.next")} →
            </button>
        </div>
    );
}